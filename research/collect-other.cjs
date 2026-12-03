const fs = require('node:fs');
const path = require('node:path');
const { classify } = require('./codebook.cjs');
const annualStores = process.argv.includes('--annual-stores');
const output = annualStores ? path.join(__dirname, 'work', 'annual') : path.join(__dirname, 'work');
const chattier = 'https://chattier.kr/s/zeta/reviews';
const clean = text => text.replace(/<[^>]+>/g, '').replace(/&#34;/g, '"').replace(/&amp;/g, '&').trim();
const articles = [
  ['BLOG-6MONTH','blog','2026-05-06','https://babydream0606.tistory.com/1'],
  ['BLOG-FIRST','blog','2026-09-13','https://playing03.tistory.com/83'],
  ['DC-ZETAW-27522','dcinside','2026-07-19','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=27522'],
  ['DC-ZETAAI-11363','dcinside','2026-11-26','https://enter.dcinside.com/mgallery/board/view/?id=zetaai&no=11363&page=1'],
  ['DC-ZETAM-3250','dcinside','2024-10-14','https://gall.dcinside.com/mgallery/board/view/?id=zetam&no=3250'],
  ['DC-ZETAW-11049','dcinside','2026-03-27','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=11049'],
  ['DC-ZETAW-68643','dcinside','2026-11-18','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=68643'],
  ['DC-ZETAW-70398','dcinside','2026-11-27','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=70398'],
  ['DC-ZETAW-69621','dcinside','2026-11-23','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=69621'],
  ['DC-ZETAW-17973','dcinside','2026-06-09','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=17973'],
  ['DC-ZETAW-67730','dcinside','2026-11-15','https://gall.dcinside.com/mini/board/view/?id=zetaw&no=67730'],
  ['DC-AICHAT-358925','dcinside','2026-07-17','https://gall.dcinside.com/mgallery/board/view/?id=aichatting&no=358925'],
  ['PRESS-5989855','press_firsthand','2025-12-03','https://weekly.donga.com/culture/article/all/13/5989855/1'],
];
const pause = () => new Promise(resolve => setTimeout(resolve, 1400));
async function main(){
  fs.mkdirSync(output,{recursive:true});
  const status = {observed:new Date().toISOString(),apple:[],chattier:{},firsthand:[]};
  const records = [];
  const appleIds=new Set();
  for (const sort of ['mostrecent','mosthelpful']) {
    let page=1;
    const feedFirst='https://itunes.apple.com/kr/rss/customerreviews/page=';
    while (true) {
      const url = 'https://itunes.apple.com/kr/rss/customerreviews/page='+page+'/id=1619030760/sortby='+sort+'/json';
      const response=await fetch(url), feed=(await response.json()).feed;
      const entries=feed?.entry || [];
      const next=feed?.link?.find(l=>l.attributes.rel==='next')?.attributes.href || null;
      status.apple.push({url,status:response.status,entries:entries.length,next});
      for(const e of entries){
        if(!e['im:rating']) continue;
        const rid=e.id?.label;
        if(!rid||appleIds.has(rid)) continue;
        appleIds.add(rid);
        const body=[e.title?.label,e.content?.label].filter(Boolean).join(' ');
        records.push({id:'AS-'+rid,source:'apple_kr',published:new Date(Date.parse(e.updated.label)+9*3600000).toISOString().slice(0,10),stars:Number(e['im:rating'].label),source_url:url,text_present:!!body,has_hangul:/[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(body),...classify(body)});
      }
      await pause();
      if(!next && (page>1 || entries.length)) break;
      if(next){
        const linked=new URL(next.replace(/^http:/,'https:'));
        const num=Number(linked.href.match(/page=(\d+)/)?.[1]);
        if(!linked.href.startsWith(feedFirst) || !Number.isInteger(num) || num<=page) break;
        page=num;
      }else{page++;} // Verify page two for an empty feed with no advertised next page.
    }
  }
  const appUrl='https://apps.apple.com/kr/app/id1619030760?see-all=reviews';
  const applePage=await fetch(appUrl);
  const lookupUrl='https://itunes.apple.com/lookup?id=1619030760&country=kr';
  const lookup=await fetch(lookupUrl);
  status.apple_page={url:appUrl,status:applePage.status,lookup_url:lookupUrl,lookup_count:(await lookup.json()).resultCount};
  let url=chattier;
  const visited=new Set();
  const declared=[];
  const ids=new Set();
  while (url && !visited.has(url)) {
    visited.add(url);
    const response=await fetch(url), html=await response.text();
    if(!response.ok) throw new Error('챗티어 '+response.status);
    const n=html.match(/이용자 평가\s*([\d,]+)개/);
    if(n) declared.push(Number(n[1].replaceAll(',','')));
    for(const m of html.matchAll(/<article class="rv" id="review-([^"]+)">([\s\S]*?)<\/article>/g)){
      if(ids.has(m[1])) continue;
      ids.add(m[1]);
      const item=m[2];
      const date=item.match(/datetime="([^"]+)/)?.[1];
      const rating=Number(item.match(/5점 만점에 (\d)점/)?.[1]);
      if(!date || !rating) throw new Error('챗티어 카드 형식 변경');
      const body=[...item.matchAll(/<p class="rv-(?:pro|con|body)">([\s\S]*?)<\/p>/g)].map(x=>clean(x[1].replace(/<b>[\s\S]*?<\/b>/g,''))).join(' ');
      const published=new Date(Date.parse(date)+9*3600000).toISOString().slice(0,10);
      records.push({id:'CT-'+m[1],source:'chattier',published,stars:rating,source_url:chattier+'#review-'+m[1],text_present:!!body,has_hangul:/[가-힣]/u.test(body),...classify(body)});
    }
    const next=html.match(/<a\b[^>]*rel="next"[^>]*href="([^"]+)"|<a\b[^>]*href="([^"]+)"[^>]*rel="next"/);
    url=next?new URL(clean(next[1]||next[2]),chattier).href:null;
    if(url) await pause();
  }
  status.chattier={url:chattier,pages:[...visited],declared,unique:ids.size,with_text:records.filter(r=>r.source==='chattier'&&r.text_present).length};
  if(declared.length && ids.size!==declared[0]) throw new Error('공개 평가 수와 카드 수가 다릅니다.');
  for(const [id,source,published,source_url] of annualStores ? [] : articles){
    const response=await fetch(source_url);
    await response.body?.cancel();
    status.firsthand.push({id,url:source_url,status:response.status});
    if(!response.ok) throw new Error(id+' '+response.status);
    records.push({id,source,published,stars:null,source_url,text_present:true,has_hangul:true,topics:[],text_signal:null,fun_word:null});
    await pause();
  }
  fs.writeFileSync(path.join(output,'other.jsonl'),records.map(r=>JSON.stringify(r)).join('\n')+'\n');
  fs.writeFileSync(path.join(output,'other-status.json'),JSON.stringify(status,null,2)+'\n');
  console.log(status);
}
main().catch(e=>{console.error(e);process.exitCode=1});
