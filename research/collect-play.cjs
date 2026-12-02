// Usage: node collect-play.cjs latest  (or relevant). Requires Playwright and Google Chrome.
// Uses only the rendered Google Play review dialog, its sort menu and scroll area.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { chromium } = require('playwright');
const { classify } = require('./codebook.cjs');
const mode = process.argv[2] || 'latest';
const runName = mode + (process.argv.includes('--separate-run') ? '-checked' : '');
if (!['latest', 'relevant'].includes(mode)) throw new Error('Choose latest or relevant');
const label = mode === 'latest' ? '최신' : '관련성순';
const url = 'https://play.google.com/store/apps/details?id=com.scatterlab.messenger&hl=ko&gl=KR';
const output = path.join(__dirname, 'work');
const wait = t => new Promise(resolve => setTimeout(resolve, t));
fs.mkdirSync(output, { recursive: true });
const statusPath = path.join(output, runName + '-status.json');
const rowsPath = path.join(output, runName + '.jsonl');
const status = { source: url, mode, device: '전화', star_filter: 'all', started: new Date().toISOString(), scrolls: 0, unique: 0, ended: null, termination: null };
function checkpoint() { fs.writeFileSync(statusPath, JSON.stringify(status, null, 2)); }

async function collect() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--blink-settings=imagesEnabled=false','--js-flags=--max-old-space-size=512','--disable-extensions'] });
  try {
    const page = await browser.newPage({ locale: 'ko-KR', viewport: { width: 1000, height: 800 } });
    const cdp=await page.context().newCDPSession(page);
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: '리뷰 모두 보기' }).first().click();
    const dialog = page.getByRole('dialog').last();
    await dialog.waitFor();
    if (mode === 'latest') {
      await dialog.getByRole('button', { name: '관련성순' }).click();
      // Wait for the menu animation. Its off-screen template also contains this label.
      await page.getByRole('menuitemradio', { name: '최신' }).waitFor();
      await wait(750);
      const option = page.getByText('최신', { exact: true }).filter({ visible: true }).last();
      await option.click();
      await dialog.getByText('최신', { exact: true }).first().waitFor();
      await wait(1300);
    }
    const list = await dialog.locator('.fysCi').elementHandle();
    if(!list) throw new Error('Review scroll area not found');
    // Hide the offscreen cards after they have been read. Their native DOM and the
    // storefront's own scroll protocol are preserved. Only this fresh profile is used.
    await page.addStyleTag({content:'.RHo1pe.research-previous { display:none !important; }'});
    const seen = new Set();
    let previousCount = 0;
    let consecutiveQuiet = 0;
    await dialog.locator('header[data-review-id]').first().waitFor();
    fs.writeFileSync(rowsPath, '');
    while (true) {
      const batch = await list.evaluate((el, last) => {
        const cards = el.querySelectorAll('header[data-review-id]');
        const records = [];
        for (let i = cards.length < last ? 0 : last; i < cards.length; i++) {
          const h = cards[i];
          records.push({ id: h.dataset.reviewId, rating: h.querySelector('.iXRFPc')?.getAttribute('aria-label'), date: h.querySelector('.bp9Aid')?.textContent, body: h.parentElement?.querySelector('.h3YV2d')?.textContent ?? '' });
        }
        const start=Math.max(0,last-40), end=Math.max(start,cards.length-40);
        for(let i=start;i<end;i++) cards[i].parentElement.classList.add('research-previous');
        return { count: cards.length, records };
      }, previousCount);
      previousCount = batch.count;
      const lines = [];
      for (const item of batch.records) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        const [,year,month,day] = item.date?.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일/) || [];
        const [,stars] = item.rating?.match(/만점에\s*(\d)개/) || [];
        if (!year || !stars || !item.id) throw new Error('Public card fields changed');
        const body = item.body.trim();
        const record = { id: 'GP-' + item.id, source: 'google_play_kr', published: [year, month.padStart(2,'0'), day.padStart(2,'0')].join('-'), stars: Number(stars), source_url: url + '&reviewId=' + item.id, text_present: !!body, has_hangul: /[가-힣ㄱ-ㅎㅏ-ㅣ]/u.test(body), ...classify(body) };
        // A short hash checks duplicate long bodies without storing the review itself.
        record.long_text_hash = body.length >= 40 ? crypto.createHash('sha256').update(body.normalize('NFC').replace(/\s+/g,' ').trim()).digest('hex').slice(0,20) : null;
        lines.push(JSON.stringify(record));
      }
      if (lines.length) fs.appendFileSync(rowsPath, lines.join('\n') + '\n');
      status.unique = seen.size;
      status.last_published = lines.length ? JSON.parse(lines.at(-1)).published : status.last_published;
      if (!lines.length) consecutiveQuiet++; else consecutiveQuiet = 0;
      if (consecutiveQuiet >= 4) {
        status.termination = 'four_idle_checks_at_bottom';
        break;
      }
      // The pre-Zeta Nutty listing uses the same package. For newest-first, all later
      // positions are outside scope after two full consecutive pre-launch batches.
      if (mode === 'latest' && lines.length) {
        const dates = lines.map(line=>JSON.parse(line).published);
        status.prelaunch_batches = dates.every(date=>date < '2024-04-01') ? (status.prelaunch_batches || 0) + 1 : 0;
        if (status.prelaunch_batches >= 2) { status.termination = 'passed_zeta_launch_twice_latest_sort'; break; }
      }
      checkpoint();
      if(consecutiveQuiet){
        const more = dialog.getByRole('button', { name: /리뷰 더보기|리뷰 더 보기|리뷰 더 표시/ }).filter({ visible: true });
        if (await more.count()) await more.first().click();
      }
      await list.evaluate(el => el.scrollTo(0, el.scrollHeight));
      status.scrolls++;
      if(status.scrolls%8===0) await cdp.send('HeapProfiler.collectGarbage');
      if (status.scrolls % 100 === 0) console.log(mode, status.scrolls, seen.size, status.last_published);
      await wait(consecutiveQuiet ? 3200 : 1450);
    }
  } catch (error) {
    status.termination = 'error';
    status.error = String(error.message).slice(0,400);
    throw error;
  } finally {
    status.ended = new Date().toISOString();
    checkpoint();
    await browser.close();
    console.log(JSON.stringify(status));
  }
}
collect().catch(() => { process.exitCode = 1; });
