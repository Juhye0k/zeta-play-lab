// Merge collection checkpoints, apply verified notes and regenerate the static index.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { themes } = require('./codebook.cjs');
const root=__dirname, work=path.join(root,'work');
const readJSONL = file => fs.readFileSync(file,'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const notes = new Map();
for(const line of fs.readFileSync(path.join(root,'annotations.tsv'),'utf8').trim().split(/\r?\n/).slice(1)){
  const [id,stance,t,f,summary_ko]=line.split('\t');
  if(!summary_ko || notes.has(id)) throw Error('Invalid annotation '+id);
  notes.set(id,{stance,topics:t?t.split(','):[],fun_evidence:f?f.split(','):[],summary_ko,method:'reviewed'});
}
const union=new Map();
const exclusion={pre_zeta:0,no_hangul_or_empty:0,duplicate_long_body:0};
const observations={};
let longestNewestRun=[];
for(const name of ['latest','relevant','other']){
  const candidates=[name,name+'-checked'].filter(key=>fs.existsSync(path.join(work,key+'.jsonl')));
  if(!candidates.length) throw Error('Missing source '+name);
  const runs=[];
  const seenInMode=new Set();
  for(const run of candidates){
    const records=readJSONL(path.join(work,run+'.jsonl'));
    if(name==='latest' && records.length>=longestNewestRun.length) longestNewestRun=records;
    runs.push(JSON.parse(fs.readFileSync(path.join(work,run+'-status.json'),'utf8')));
    for(const r of records){
      seenInMode.add(r.id);
      if(union.has(r.id)){
        const previous=union.get(r.id);
        const seen_in=[...new Set([...previous.seen_in,name])];
        union.set(r.id,{...(r.matched_cues || !previous.matched_cues ? r : previous),seen_in});
        continue;
      }
      union.set(r.id,{...r,seen_in:[name]});
    }
  }
  const furthest=runs.reduce((best,r)=>r.unique>=best.unique?r:best,runs[0]);
  observations[name]=name==='other'?runs.at(-1):{...runs.at(-1),unique:seenInMode.size,last_published:furthest.last_published,runs};
}
const records=[];
const hashes=new Set();
const sorted=[...union.values()].sort((a,b)=>Number(notes.has(b.id))-Number(notes.has(a.id)) || a.id.localeCompare(b.id));
for(const r of sorted){
  if(r.source==='google_play_kr' && r.published<'2024-04-01'){exclusion.pre_zeta++;continue;}
  if(r.source==='google_play_kr' && (!r.text_present || !r.has_hangul)){exclusion.no_hangul_or_empty++;continue;}
  if(r.long_text_hash && hashes.has(r.long_text_hash)){exclusion.duplicate_long_body++;continue;}
  if(r.long_text_hash) hashes.add(r.long_text_hash);
  delete r.long_text_hash;
  delete r.has_hangul;
  r.stance=null;
  r.matched_cues??=null;
  Object.assign(r,notes.get(r.id) || {});
  for(const k of [...r.topics,...r.fun_evidence]) if(!(k in themes)) throw Error('unknown topic '+k);
  if(!r.text_present){r.fun_word=null;r.text_signal=null;}
  if(r.method==='reviewed' && r.stance==='unrated_text') r.stance='no_text';
  if(!r.method || !r.summary_ko) throw Error('annotation required '+r.id);
  records.push(r);
}
records.sort((a,b)=>b.published.localeCompare(a.published) || a.id.localeCompare(b.id));
const absent=[...notes.keys()].filter(id=>!records.some(r=>r.id===id));
const countBy=(subset,keyFn)=>{
  const out={};
  for(const r of subset) for(const label of [].concat(keyFn(r)??[])) out[label]=(out[label]||0)+1;
  return Object.fromEntries(Object.entries(out).sort((a,b)=>b[1]-a[1]));
};
const play=records.filter(r=>r.source==='google_play_kr');
const reviewed=records.filter(r=>r.method==='reviewed'&&r.text_present);
const bounds=a=>a.length?[a.map(x=>x.published).sort().at(0),a.map(x=>x.published).sort().at(-1)]:[];
const overlap=[...union.values()].filter(r=>r.seen_in.includes('relevant')&&r.seen_in.includes('latest')).length;
const manualPlay=play.filter(r=>r.method==='reviewed'&&r.text_present);
const mappedSignals={positive_signal:'positive',negative_signal:'negative',mixed_signal:'mixed'};
const predicted=manualPlay.filter(r=>mappedSignals[r.text_signal]);
const validation={
  reviewed_play:manualPlay.length, with_signal:predicted.length,
  matched_manual:predicted.filter(r=>mappedSignals[r.text_signal]===r.stance).length,
  pairs:countBy(manualPlay,r=>r.text_signal+' / '+r.stance),
};
const observedTimes=[observations.other.observed,...['latest','relevant'].flatMap(k=>observations[k].runs.map(s=>s.ended??s.started))];
const snapshotDate=new Date(Math.max(...observedTimes.map(Date.parse))+9*3600000).toISOString().slice(0,10);
// Audit the last complete calendar month in one continuous latest-first UI traversal.
// Merging two sorts first would erase the chronology needed to make this statement.
const currentMonthStart=new Date(snapshotDate.slice(0,7)+'-01T00:00:00Z');
const monthEnd=new Date(currentMonthStart.getTime()-86400000).toISOString().slice(0,10);
const monthStart=monthEnd.slice(0,7)+'-01';
const monthRows=longestNewestRun.filter(r=>r.published>=monthStart&&r.published<=monthEnd);
const monthIds=new Set(monthRows.map(r=>r.id));
const finalById=new Map(records.map(r=>[r.id,r]));
const monthlyKept=monthRows.map(r=>finalById.get(r.id)).filter(Boolean);
const previousMonthIndex=longestNewestRun.findIndex(r=>r.published<monthStart);
const orderedUnique=new Set(longestNewestRun.map(r=>r.id)).size;
const reversals=longestNewestRun.filter((r,i)=>i>0&&r.published>longestNewestRun[i-1].published).length;
const monthAudit={
  scope:'google_play_kr/전화/전체 별점/최신순 공개 화면', from:monthStart,to:monthEnd,
  traversed_both_bounds:longestNewestRun[0]?.published>=monthEnd && previousMonthIndex>0,
  chronological_reversals:reversals, sequence_rows:longestNewestRun.length, sequence_unique:orderedUnique,
  sequence_first:longestNewestRun[0]?.published,sequence_last:longestNewestRun.at(-1)?.published,
  observed_ids:monthIds.size, kept_in_corpus:monthlyKept.length, dropped:monthIds.size-monthlyKept.length,
  raw_by_date:countBy(monthRows,r=>r.published),kept_by_date:countBy(monthlyKept,r=>r.published),
  topic_mentions_kept:countBy(monthlyKept,r=>r.topics),directly_reviewed_kept:monthlyKept.filter(r=>r.method==='reviewed').length,
  kept_stars:countBy(monthlyKept,r=>r.stars),first_row_after_window:previousMonthIndex>0?{id:longestNewestRun[previousMonthIndex].id,date:longestNewestRun[previousMonthIndex].published}:null,
  extra_monthly_ids_in_merged_corpus:play.filter(r=>r.published>=monthStart && r.published<=monthEnd && !monthIds.has(r.id)).length,
  sha256_all_observed_ids_in_ui_order:crypto.createHash('sha256').update(monthRows.map(r=>r.id).join('\n')).digest('hex'),
};
monthAudit.bounded_ui_census=monthAudit.traversed_both_bounds && !reversals && longestNewestRun.length===orderedUnique && monthRows.length===monthIds.size;
const index={
  as_of_kst:snapshotDate, sources:observations, unique_play_observed:[...union.values()].filter(r=>r.source==='google_play_kr').length,
  overlap_between_play_sorts:overlap, exclusions:exclusion, records:records.length, source_counts:countBy(records,r=>r.source),
  written_records:records.filter(r=>r.text_present).length, manual_records:records.filter(r=>r.method==='reviewed').length,
  manual_with_text:reviewed.length, manual_positive_or_enabler_attributed:reviewed.filter(r=>r.fun_evidence.length).length,
  play_period:bounds(play), reviewed_period:bounds(reviewed), play_star_histogram:countBy(play,r=>r.stars),
  play_by_month:countBy(play,r=>r.published.slice(0,7)), play_topic_mentions:countBy(play,r=>r.topics),
  play_fun_word:play.filter(r=>r.fun_word).length, play_text_signals:countBy(play,r=>r.text_signal),
  reviewed_factors:countBy(reviewed,r=>r.fun_evidence), reviewed_stances:countBy(reviewed,r=>r.stance),
  historical_annotations_not_returned:absent,
  signal_check:validation,
  complete_calendar_month_from_newest_ui:monthAudit,
  topics:Object.fromEntries(Object.entries(themes).map(([k,[ko]])=>[k,ko])),
};
for(const [name,data] of [['reviews.jsonl',records.map(r=>JSON.stringify(r)).join('\n')+'\n'],['index.json',JSON.stringify(index,null,2)+'\n']]){
  const target=path.join(root,name);
  fs.writeFileSync(target+'.partial',data);
  fs.renameSync(target+'.partial',target);
}
const fmt=n=>Number(n).toLocaleString('ko-KR');
const {latest,relevant}=observations;
function finish(s) {
  if(!s.termination) return '점검 시점까지 진행 중';
  if(s.termination==='waiting_for_collection_choice') return '이 지점에서 스냅샷 보존. 목록 끝 미확인';
  if(s.termination==='closed_at_verified_checkpoint') return '검증된 체크포인트에서 종료. 목록 끝 미확인';
  if(s.termination==='four_idle_checks_at_bottom') return '하단 대기 4회 동안 추가 카드 없음';
  if(s.termination==='passed_zeta_launch_twice_latest_sort') return '최신순에서 제타 출시 전 기록에 도달';
  if(s.termination==='error') return '브라우저 또는 접근 오류로 중단';
  return '연구용 브라우저의 자원 한계로 중단';
}
const factors=Object.entries(index.reviewed_factors).filter(([k])=>k!=='pricing').slice(0,6).map(([k,n])=>themes[k][0]+' '+n+'건').join(', ');
const top=Object.entries(index.play_topic_mentions).slice(0,6).map(([k,n])=>themes[k][0]+' '+fmt(n)+'건').join(', ');
const month=Object.entries(index.play_by_month)[0];
const appleCount=index.source_counts.apple_kr??0, ch=observations.other.chattier;
const snapshot=[
  '<!-- snapshot:start -->',
  '**'+snapshotDate+' 기준 대한민국 공개 화면에서 중복 제거 후 '+fmt(index.records)+'건을 기록했다.** Google Play의 한국어 텍스트 '+fmt(play.length)+'건, 한국 App Store '+appleCount+'건, 챗티어 평가 '+(index.source_counts.chattier??0)+'건, 국내 커뮤니티 사용글 '+(index.source_counts.dcinside??0)+'건, 블로그 '+(index.source_counts.blog??0)+'건, 기자 체험기 '+(index.source_counts.press_firsthand??0)+'건이다. 글이 있는 자료는 '+fmt(index.written_records)+'건이다. 출처 전체 역사에서 이용자가 남긴 모든 리뷰를 뜻하지 않는다.',
  '',
  ...(monthAudit.bounded_ui_census ? ['날짜 순서를 사후 검증한 결과, **'+monthStart+'부터 '+monthEnd+'까지 한국 Play 전화·전체 별점·최신순 공개 목록에 표시된 리뷰 '+fmt(monthAudit.observed_ids)+'건을 전부 확인했고, 한국어 본문 '+fmt(monthAudit.kept_in_corpus)+'건을 수록했다.** 한 세션에서 '+monthAudit.sequence_first+'부터 '+monthAudit.sequence_last+'까지 '+fmt(monthAudit.sequence_rows)+'개 ID가 중복이나 날짜 역전 없이 이어졌다. 이 달의 '+Object.keys(monthAudit.raw_by_date).length+'일 모두 글이 있었고 이전 달로 넘어가는 첫 리뷰의 날짜는 '+monthAudit.first_row_after_window.date+'로 확인했다. 이 결과는 당시 공개 목록의 기간 전수다. 삭제·비노출 글과 다른 기기·정렬의 노출 여부는 알 수 없다. 일별 관측 건수, 수록 건수와 ID 순서 검증값은 [집계 JSON](index.json)의 `complete_calendar_month_from_newest_ui`에 있다.',''] : []),
  '| 공개 목록 | 관측한 범위 | 마지막 확인 |',
  '|---|---|---|',
  '| Google Play 최신순 | '+fmt(latest.unique)+'개 고유 ID | '+(latest.last_published??'미확인')+' 게시물까지. '+finish(latest)+' |',
  '| Google Play 관련성순 | '+fmt(relevant.unique)+'개 고유 ID | 마지막 묶음의 끝은 '+(relevant.last_published??'미확인')+'. 날짜순이 아니다. '+finish(relevant)+' |',
  '| Apple 한국 | 현재 피드 '+appleCount+'건 | '+(appleCount?'페이지별 결과는 집계 JSON에 기록':'최신·유용순 1·2페이지 모두 비었고 다음 링크 없음')+' |',
  '| 챗티어 | 표기된 '+ch.declared[0]+'건 중 '+ch.unique+'건 확인 | 본문·장단점 '+ch.with_text+'건, 별점·항목만 '+(ch.unique-ch.with_text)+'건 |',
  '| 블로그·국내 커뮤니티·기자 직접 체험 | 선별한 '+fmt((index.source_counts.blog??0)+(index.source_counts.dcinside??0)+(index.source_counts.press_firsthand??0))+'개 원문 | 개별 사례. 전체 게시글 수는 알 수 없음 |',
  '',
  'Play 두 정렬에서 겹친 ID는 '+fmt(overlap)+'개다. 관측한 고유 ID '+fmt(index.unique_play_observed)+'개 중 한글·본문 기준으로 '+fmt(exclusion.no_hangul_or_empty)+'개, 출시 전 '+fmt(exclusion.pre_zeta)+'개, 긴 본문이 같은 추가 중복 '+fmt(exclusion.duplicate_long_body)+'개를 제외했다. Play의 게시 시점은 '+index.play_period.join(' ~ ')+'이며, 가장 많이 수록한 '+month[0]+'의 글은 '+fmt(month[1])+'건이다. 스토어가 표시하는 총 평점에는 글 없는 평가가 섞이므로 조사 달성률을 계산할 분모로 쓰지 않았다.',
  '',
  '**본문을 읽고 평가한 '+fmt(index.manual_with_text)+'건 중 '+fmt(index.manual_positive_or_enabler_attributed)+'건에서 구체적인 재미나 이용상 이점이 확인됐다.** 복수 응답으로 '+factors+'이었다. 무료·비용 같은 이용 조건은 '+(index.reviewed_factors.pricing??0)+'건이었다. 작성 길이와 별점, 기능을 고려해 원문을 골랐으므로 이 수치는 재확인할 사례의 수를 나타낸다.',
  '',
  'Play '+fmt(play.length)+'건의 언급 건수는 '+top+'이었다. 수기 검토한 글에는 읽고 확인한 주제를, 나머지에는 표현 규칙을 적용했다. 예컨대 기억을 칭찬한 글과 망각을 지적한 글은 모두 기억에 포함된다. 수집한 글의 불만과 호감을 함께 나타내므로 제품의 인기 순위로 해석할 수 없다.',
  '',
  '표현 규칙을 검산한 Play 원문 '+validation.reviewed_play+'건 중 방향을 제시한 글은 '+validation.with_signal+'건이었다. 그중 '+validation.matched_manual+'건만 직접 읽은 전체 평가와 같았다. 별점, 긍·부정 단어, 주제 언급 횟수만으로 특정 기능을 좋아한다고 결론 내리지 않는 이유다.',
  '<!-- snapshot:end -->',
].join('\n');
const readme=path.join(root,'README.md');
if(fs.existsSync(readme)) {
  const doc=fs.readFileSync(readme,'utf8').replace(/<!-- snapshot:start -->[\s\S]*?<!-- snapshot:end -->/,()=>snapshot);
  fs.writeFileSync(readme,doc);
}
console.log(JSON.stringify({records:index.records,source_counts:index.source_counts,period:index.play_period,reviewed:reviewed.length,unique:index.unique_play_observed,exclusions:exclusion}));
