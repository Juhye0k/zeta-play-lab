const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { classify } = require('../codebook.cjs');
const { matches } = require('./signals.cjs');

const work = path.resolve(__dirname, '../work/annual');
const start = '2025-12-04', end = '2026-12-03';
const within = day => start <= day && day <= end;
const json = name => JSON.parse(fs.readFileSync(path.join(work, name + '.json'), 'utf8'));
const lines = file => fs.readFileSync(file, 'utf8').trim().split(/\r?\n/).filter(Boolean);
const cachedRows = name => lines(path.join(work, name + '.jsonl')).map(JSON.parse);
const sorted = counts => Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1]));
const tally = (counts, key) => { counts[key] = (counts[key] ?? 0) + 1; };
const save = (file, string) => fs.writeFileSync(path.join(__dirname, file), string, 'utf8');
const decisions = new Map();
for (const line of lines(path.join(__dirname, 'decisions.tsv')).slice(1)) {
  const [group, id, verdict] = line.split('\t'), key = group + '/' + id;
  assert(!decisions.has(key) && ['0', '1'].includes(verdict));
  decisions.set(key, verdict === '1');
}

const runs = ['all', '1', '2', '3', '4', '5', 'mobile', 'tablet', 'chromebook', 'tv', 'most_relevant', 'rating'];
const audits = {}, corpus = new Map(), idsByRun = {};
for (const name of runs) {
  const audit = json(name), rows = cachedRows(name);
  assert(audit.ended && ['crossed_start', 'no_next_page'].includes(audit.stop), name);
  const chronological = !['most_relevant','rating'].includes(name);
  if (chronological) assert.equal(audit.date_reversals, 0, name);
  else assert.equal(audit.stop, 'no_next_page', name);
  const ids = new Set();
  for (const [i, row] of rows.entries()) {
    assert(within(row.date) && (!chronological || !i || row.date <= rows[i - 1].date), name);
    assert(!ids.has(row.id), row.id);
    if (corpus.has(row.id)) assert.deepEqual(corpus.get(row.id), row, 'Fields changed across passes for ' + row.id);
    corpus.set(row.id, row);
    ids.add(row.id);
  }
  assert.equal(ids.size, audit.in_window_unique);
  idsByRun[name] = ids;
  audits[name] = { ...audit, ordered_id_sha256: crypto.createHash('sha256').update([...ids].join('\n')).digest('hex') };
}
const allIds = idsByRun.all;
const difference = (a, b) => [...a].filter(id => !b.has(id));
const scoreIds = new Set(['1', '2', '3', '4', '5'].flatMap(k => [...idsByRun[k]]));
const deviceIds = new Set(['mobile', 'tablet', 'chromebook', 'tv'].flatMap(k => [...idsByRun[k]]));
const oldPlay = lines(path.resolve(__dirname, '../reviews.jsonl')).map(JSON.parse)
  .filter(r => r.source === 'google_play_kr' && within(r.published));
const previousOnly = oldPlay.filter(r => !corpus.has(r.id)).map(r => ({id:r.id, displayed_date:r.published}));
const groups = {character:['discovery','companionship'], immersion:['immersion','narrative','memory','status_panel'],
  creation:['authorship','agency','choices','editing','branch','persona','quest'], media:['snapshot','voice']};
const counts = { months:{}, days:{}, stars:{}, topics:{}, groups:{}, candidates:{}, confirmed:{} };
const publicRows = [], candidateKeys = new Set(), pending = [];
let withText = 0, withHangul = 0, candidateReviews = 0, confirmedReviews = 0;
for (const r of [...corpus.values()].sort((a,b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))) {
  const body = r.body.trim(), { topics, matched_cues } = classify(body);
  const candidate = matches(body), confirmed = [];
  for (const g of candidate) {
    const key = g + '/' + r.id;
    candidateKeys.add(key);
    tally(counts.candidates, g);
    if (!decisions.has(key)) pending.push(key);
    if (decisions.get(key)) { confirmed.push(g); tally(counts.confirmed, g); }
  }
  const hasHangul = /[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(body);
  if (body) withText++;
  if (hasHangul) withHangul++;
  if (candidate.length) candidateReviews++;
  if (confirmed.length) confirmedReviews++;
  tally(counts.months, r.date.slice(0,7)); tally(counts.days, r.date); tally(counts.stars, r.stars);
  for (const topic of topics) tally(counts.topics, topic);
  for (const [g, tags] of Object.entries(groups)) if (tags.some(t => topics.includes(t))) tally(counts.groups, g);
  publicRows.push({id:r.id, source:'google_play_kr', date:r.date, stars:r.stars, has_hangul:hasHangul,
    topics, cues:matched_cues, candidates:candidate, confirmed});
}
if (pending.length) {
  fs.writeFileSync(path.join(work, 'pending.json'), JSON.stringify(pending));
  throw Error('New candidate decisions needed: ' + pending.length);
}
assert.equal(difference(new Set(decisions.keys()), candidateKeys).length, 0, 'Stale decisions');
const other = json('other-status'), otherRows = cachedRows('other').filter(r => within(r.published));
const community = otherRows.filter(r => r.source === 'chattier');
const communityRows = community.map(r => ({id:r.id,source:r.source,date:r.published,stars:r.stars,
  text_present:r.text_present,topics:r.topics,source_url:r.source_url}));
assert.equal(other.chattier.declared[0], other.chattier.unique);
assert.equal(new Set(communityRows.map(r=>r.id)).size, communityRows.length);
const index = {start_kst:start,end_kst:end,play_locale:'ko-KR',play_total:corpus.size,with_text:withText,with_hangul:withHangul,
  first_available:publicRows[0].date, last_available:publicRows.at(-1).date, reviews_with_candidates:candidateReviews,
  reviews_with_confirmations:confirmedReviews, by_month:counts.months, by_date:counts.days, by_stars:counts.stars,
  topics:sorted(counts.topics), group_mentions:counts.groups, candidate_pairs:counts.candidates, confirmed_pairs:counts.confirmed,
  age_window_checks:audits, crosschecks:{all_only_vs_stars:difference(allIds,scoreIds),stars_only_vs_all:difference(scoreIds,allIds),
    devices_only_vs_all:difference(deviceIds,allIds), all_only_vs_devices:difference(allIds,deviceIds).length,
    other_sorts_only:difference(new Set([...idsByRun.most_relevant,...idsByRun.rating]),allIds),
    matched_previous:oldPlay.length-previousOnly.length, previous_snapshot_only:previousOnly,
    previous_display_date_differs:oldPlay.filter(r=>corpus.has(r.id) && corpus.get(r.id).date!==r.published).length},
  apple: {store_page:other.apple_page,feed:other.apple,checked_utc:other.observed},chattier:{...other.chattier,in_window:communityRows.length,
    in_window_with_text:communityRows.filter(r=>r.text_present).length}};
save('reviews.jsonl', publicRows.map(r=>JSON.stringify(r)).join('\n')+'\n');
save('chattier.jsonl', communityRows.map(r=>JSON.stringify(r)).join('\n')+'\n');
save('index.json', JSON.stringify(index,null,2)+'\n');
console.log(JSON.stringify({total:corpus.size,withHangul,groups:counts.groups,candidates:counts.candidates,
  confirmed:counts.confirmed,candidateReviews,confirmedReviews,priorOnly:previousOnly.length,devicesAdd:index.crosschecks.devices_only_vs_all.length}));
