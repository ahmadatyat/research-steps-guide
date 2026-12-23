// Walks the main student journeys in a real browser (Chromium through Playwright) and measures them.
// The same file runs on any build of the site, so an old and a new build can be compared:
//   node scripts/journeys.mjs docs result.json [screenshots-folder]
// It taps what a student could see and tap, takes the shortest route the page offers, and counts the taps.
// Playwright is not a dependency of the site: this needs it installed on the machine.
import { createRequire } from 'node:module';
import http from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync } from 'node:fs';
import { join, resolve, extname } from 'node:path';
import { gzipSync } from 'node:zlib';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(process.argv[2] || 'docs');
const outFile = process.argv[3] || '';
const shots = process.argv[4] || '';
if (shots) mkdirSync(shots, { recursive: true });

// ---------------------------------------------------------------- a small server that answers like GitHub Pages
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const zipped = new Map();
const server = http.createServer((q, r) => {
  const path = decodeURIComponent(q.url.split('?')[0]).replace(/^\/research-steps-guide/, '');
  let file = join(root, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  let code = 200;
  if (!existsSync(file)) { file = join(root, '404.html'); code = 404; }
  const type = TYPES[extname(file)] || 'application/octet-stream';
  if (!zipped.has(file)) { const raw = readFileSync(file); zipped.set(file, /woff2/.test(type) ? raw : gzipSync(raw)); }
  r.writeHead(code, { 'content-type': type, 'cache-control': 'max-age=600', ...(/woff2/.test(type) ? {} : { 'content-encoding': 'gzip' }) });
  r.end(zipped.get(file));
});
await new Promise((ok) => server.listen(0, ok));
const base = `http://127.0.0.1:${server.address().port}/research-steps-guide/`;
const browser = await chromium.launch();

const SIZES = { phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, pc: { viewport: { width: 1440, height: 900 } } };
const subs = JSON.parse(readFileSync(join(root, 'assets/fit-data.js'), 'utf8').replace(/^window\.RS_FIT = /, '').replace(/;\s*$/, '')).subs;

async function context(size, store = {}, extra = {}) {
  const c = await browser.newContext({ ...SIZES[size], acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...extra });
  if (Object.keys(store).length) await c.addInitScript((s) => { if (!sessionStorage.getItem('seeded')) { for (const k in s) localStorage.setItem('rs.' + k, JSON.stringify(s[k])); sessionStorage.setItem('seeded', '1'); } }, store);
  c.setDefaultTimeout(4000);
  return c;
}
// One walk through the site. tap() counts; see() asks whether something is on screen and usable.
class Walk {
  constructor(page) { this.page = page; this.taps = 0; this.log = []; }
  loc(sel) { return (typeof sel === 'string' ? this.page.locator(sel) : sel).locator('visible=true').first(); }
  async see(sel, ms = 0) { const l = this.loc(sel); if (ms) await l.waitFor({ timeout: ms }).catch(() => {}); return (await l.count()) > 0; }
  async tap(sel, what) { await this.loc(sel).click(); this.taps++; this.log.push(what || String(sel)); await this.settle(); }
  async pick(sel, value, what) { await this.loc(sel).selectOption(value); this.taps += 2; this.log.push(what || 'choose ' + value); await this.settle(); }
  async go(path) { await this.page.goto(base + path); await this.settle(); }
  async settle() { await this.page.waitForLoadState('load').catch(() => {}); await this.page.waitForTimeout(260); }
  text(sel) { return this.loc(sel).innerText({ timeout: 800 }).catch(() => ''); }
  store(k) { return this.page.evaluate((x) => JSON.parse(localStorage.getItem('rs.' + x) || 'null'), k); }
}
const SHEET = 'dialog.task-dialog[open]';
const sheetTitle = (w) => w.text(`${SHEET} #task-dialog-title`);
const ticked = async (w) => { const s = (await w.store('sub')) || {}; return Object.values(s).reduce((n, st) => n + Object.values(st).filter((x) => x.d).length, 0); };
// From wherever the student is, open the next unticked task of this step.
async function openNextTask(w) {
  if (await w.see(SHEET)) return;
  if (await w.see('[data-step-next-task]')) return w.tap('[data-step-next-task]', 'open the next task');
  await w.tap('.task-lane.t-todo .sub [data-sub-body] > summary', 'open the next task');
}

const journeys = {
  // The first thing a new student does on Home.
  async 'Home to the first task open'(w) { await w.go(''); await w.tap('[data-route-open], [data-start-skip]', 'open task'); return { ok: await w.see(SHEET, 1500) }; },
  async 'Home to the first task done'(w) {
    await w.go(''); await w.tap('[data-route-open], [data-start-skip]', 'open task');
    await w.tap(`${SHEET} [data-task-done]`, 'mark done');
    return { ok: (await ticked(w)) === 1 };
  },
  async 'Finish five tasks in a row'(w) {
    await w.go(''); await w.tap('[data-route-open], [data-start-skip]', 'open task');
    for (let i = 0; i < 5; i++) { await openNextTask(w); await w.tap(`${SHEET} [data-task-done]`, 'mark done'); }
    return { ok: (await ticked(w)) === 5 };
  },
  async 'Finish a whole step and open the next one'(w) {
    const key = 'journey/research-question', n = subs[key].length;
    await w.go(key + '/');
    for (let i = 0; i < n; i++) { await openNextTask(w); await w.tap(`${SHEET} [data-task-done]`, 'mark done'); }
    if (await w.see(`${SHEET} [data-task-close]`)) await w.tap(`${SHEET} [data-task-close]`, 'close');
    await w.tap('[data-step-go-next], [data-route-next]', 'next step');
    return { ok: /literature-review/.test(w.page.url()) };
  },
  // A student with a systematic review should land on the review, not on an original study.
  async 'Get a route that fits a systematic review'(w) {
    await w.go('');
    await w.tap('[data-route-switch]', 'systematic review route');
    await w.tap('summary:has-text("Study design and progress")', 'study design');
    await w.pick('[data-fit-select]', 'systematic-review', 'choose systematic review');
    await w.tap('[data-route-open]', 'open task');
    return { ok: /systematic-review\/question/.test(w.page.url()) && (await w.store('design'))?.slug === 'systematic-review' };
  },
  // The student does not know the design yet: idea, question and design, then the first task.
  async 'From an idea to a route for my design'(w) {
    const idea = 'Sleep and exam scores in medical students';
    await w.go('');
    if (await w.see('[data-start]')) {
      await w.tap('[data-start]', 'start my project');
      await w.loc('[data-start-idea]').fill(idea);
      await w.tap('[data-start-next]', 'next'); await w.tap('[data-start-next]', 'next');
      await w.tap(w.page.getByRole('button', { name: /^Patients, people/ }), 'people');
      await w.tap(w.page.getByRole('button', { name: /^No, we only/ }), 'only observe');
      await w.tap(w.page.getByRole('button', { name: /^How common/ }), 'how common');
      await w.tap('[data-start-next]', 'create project'); await w.tap('[data-start-open]', 'open my first task');
    } else {
      await w.tap(w.page.getByRole('link', { name: 'Browse the Library' }), 'library');
      await w.tap('.library-tile[href$="designs/"]', 'study designs');
      await w.tap(w.page.getByRole('button', { name: /^Patients, people/ }), 'people');
      await w.tap(w.page.getByRole('button', { name: /^No, we only/ }), 'only observe');
      await w.tap(w.page.getByRole('button', { name: /^How common/ }), 'how common');
      await w.tap(w.page.getByRole('button', { name: /^Set as my/ }), 'set as my design');
      const on = '[data-quiz] a[data-quiz-route]';
      if (await w.see(on)) await w.tap(on, 'open my route'); else await w.tap('a.brand', 'home');
      await w.tap('[data-route-open]', 'open task');
    }
    const kept = await w.page.evaluate((x) => Object.keys(localStorage).some((k) => (localStorage.getItem(k) || '').includes(x)), idea);
    return { ok: (await w.store('design'))?.slug === 'cross-sectional' && (await w.see(SHEET, 1500)), note: kept ? 'the idea is saved' : 'there is nowhere to write the idea' };
  },
  // Working on step 04, closes the site, comes back tomorrow.
  async 'Come back later to the task I left'(w) {
    await w.go('journey/sampling/');
    const t = await w.text('.task-lane.t-todo .sub:nth-child(3) h3');
    await w.loc('.task-lane.t-todo .sub:nth-child(3) [data-sub-body] > summary').click(); await w.settle();
    await w.loc(`${SHEET} [data-sub-text]`).fill('Half a thought'); await w.page.waitForTimeout(200);
    await w.go('');
    if (await w.see('[data-resume]')) await w.tap('[data-resume]', 'carry on');
    else {
      await w.tap('.nav a[data-nav="steps"], .pbar a[data-nav="steps"]', 'steps');
      await w.tap('#stage-plan > summary', 'plan the study');
      await w.tap('.tile[data-key="journey/sampling"]', 'step 04');
      await w.tap('.task-lane.t-doing .sub [data-sub-body] > summary', 'open the task');
    }
    return { ok: (await sheetTitle(w)) === t && (await w.loc(`${SHEET} [data-sub-text]`).inputValue()) === 'Half a thought' };
  },
  async 'Take back a wrong Mark done'(w) {
    await w.go('journey/research-question/'); await openNextTask(w);
    await w.tap(`${SHEET} [data-task-done]`, 'mark done'); w.taps = 0; w.log = [];
    if (await w.see('[data-toast-undo]')) await w.tap('[data-toast-undo]', 'undo');
    else { await w.tap('.task-lane.t-ok .sub [data-sub-body] > summary', 'open the done task'); await w.tap(`${SHEET} [data-task-done]`, 'mark undone'); }
    return { ok: (await ticked(w)) === 0 };
  },
  async 'Copy an AI prompt from inside a task'(w) {
    await w.go('journey/research-question/'); await openNextTask(w); w.taps = 0; w.log = [];
    await w.tap(`${SHEET} [data-task-ai]`, 'ask my AI');
    await w.tap(`${SHEET} [data-ai-ok], #ai [data-ai-ok]`, 'privacy box');
    await w.tap(`${SHEET} [data-task-ai-copy], #ai [data-ai-copy]`, 'copy');
    const clip = await w.page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    return { ok: clip.length > 100, note: (await w.see(SHEET)) ? 'the task stays open' : 'the task closes and the page jumps' };
  },
  async 'Ctrl K or search: open a tool by name'(w) { return find(w, 'sample size calculator', /tools\/sample-size/); },
  async 'Open the calendar'(w) {
    await w.go(''); const c = w.loc('.nav [data-nav="calendar"], .pbar [data-nav="calendar"]');
    if (!(await c.count())) return { ok: false, note: 'the Calendar button is dead' };
    await w.tap(c, 'calendar'); return { ok: /calendar/.test(w.page.url()) };
  },
  async 'See my finished work as a paper'(w) {
    await w.go(''); const c = w.loc('.nav [data-nav="paper"], .pbar [data-nav="paper"]');
    if (!(await c.count())) return { ok: false, note: 'the Paper button is dead' };
    await w.tap(c, 'paper'); return { ok: /paper/.test(w.page.url()) };
  },
  async 'Use a tool and go back to my step'(w) {
    await w.go('journey/sampling/'); await w.go('tools/sample-size/'); w.taps = 0;
    if (await w.see('[data-back-step]')) await w.tap('[data-back-step]', 'back to my step');
    else await w.tap('a[href*="journey/sampling"]', 'also on');
    return { ok: /journey\/sampling/.test(w.page.url()) };
  },
  async 'Put a tool result into my task'(w) {
    await w.go('tools/sample-size/');
    await w.loc('[data-tool="sample-size"] input[type="number"]').fill('10'); await w.page.waitForTimeout(150); // the student's own number
    if (!(await w.see('[data-tool-keep]'))) return { ok: false, note: 'only copy and paste by hand' };
    await w.tap('[data-tool-keep]', 'save to my task');
    const s = JSON.stringify((await w.store('sub')) || {});
    return { ok: /Total|Sample size/.test(s) && /calculate/.test(s) };
  },
  async 'Start a team'(w) {
    await w.go('team/');
    await w.loc('[data-team-create] [name="name"]').fill('Sleep study'); await w.loc('[data-team-create] [name="you"]').fill('Student');
    await w.tap('[data-team-create] button[type="submit"]', 'start the team');
    return { ok: !!Object.keys((await w.store('teams')) || {}).length };
  },
};
async function find(w, words, want) {
  await w.go(''); await w.tap('[data-palette-open]', 'search'); await w.loc('[data-pal-q]').fill(words); await w.page.waitForTimeout(350);
  const hit = await w.page.locator('.pal-item').evaluateAll((a, re) => a.findIndex((x) => new RegExp(re).test(x.getAttribute('href'))), want.source);
  if (hit >= 0) { await w.tap(w.page.locator('.pal-item').nth(hit), 'open the result'); return { ok: want.test(w.page.url()), note: 'result ' + (hit + 1) }; }
  await w.tap(w.page.locator('.pal-item').last(), 'search every page');
  const n = await w.page.locator('[data-search-results] a').evaluateAll((a, re) => a.findIndex((x) => new RegExp(re).test(x.getAttribute('href'))), want.source);
  if (n < 0) return { ok: false, note: 'not found' };
  await w.tap(w.page.locator('[data-search-results] a').nth(n), 'open the result');
  return { ok: want.test(w.page.url()), note: 'only on the second search page, result ' + (n + 1) };
}

// ---------------------------------------------------------------- does the site keep a student's work safe?
const safety = {
  async 'Two tabs on one step: both answers are kept'() {
    const c = await context('pc'), a = await c.newPage(), b = await c.newPage(), u = base + 'journey/research-question/';
    await a.goto(u); await b.goto(u);
    const write = async (p, i, t) => { await p.locator('.task-lane .sub').nth(i).locator('[data-sub-body] > summary').click(); await p.locator(`${SHEET} [data-sub-text]`).fill(t); await p.locator(`${SHEET} [data-task-close]`).click(); await p.waitForTimeout(150); };
    await write(a, 0, 'from tab one'); await write(b, 3, 'from tab two');
    const s = await b.evaluate(() => localStorage.getItem('rs.sub')); await c.close();
    return /from tab one/.test(s) && /from tab two/.test(s);
  },
  async 'Back button: Home shows the new progress'() {
    const c = await context('pc'), p = await c.newPage(); await p.goto(base);
    const t = () => p.locator('[data-route-task]').innerText().catch(() => '');
    const home = await t(); await p.goto(base + 'journey/team/'); await p.locator('.task-lane.t-todo .sub [data-sub-done]').first().click(); await p.waitForTimeout(150);
    await p.goBack(); await p.waitForTimeout(300); const after = await t(); await c.close();
    return after !== home;
  },
  async 'Clear this step can be undone'() {
    const c = await context('pc', { sub: { 'journey/research-question': { [subs['journey/research-question'][0]]: { d: 1, t: 'an hour of writing' } } } }), p = await c.newPage();
    await p.goto(base + 'journey/research-question/'); await p.locator('.route-actions > summary').click();
    const b = p.locator('[data-subs-clear]'); await b.click(); await b.click(); await p.waitForTimeout(200);
    const u = p.locator('[data-toast-undo]'); if (await u.count()) await u.click(); await p.waitForTimeout(200);
    const s = await p.evaluate(() => localStorage.getItem('rs.sub') || ''); await c.close();
    return /an hour of writing/.test(s);
  },
  async 'Restoring a backup can be undone'() {
    const c = await context('pc', { topic: 'my own topic' }), p = await c.newPage(); await p.goto(base + 'progress/');
    await p.locator('[data-import]').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ app: 'researchsteps', version: 1, data: { 'rs.topic': '"another topic"' } })) });
    await p.waitForTimeout(1500);
    const u = p.locator('[data-toast-undo]'); if (await u.count()) { await u.click(); await p.waitForTimeout(1200); }
    const s = await p.evaluate(() => localStorage.getItem('rs.topic')); await c.close();
    return s === '"my own topic"';
  },
  async 'Says so when the browser cannot save'() {
    const c = await context('pc'), p = await c.newPage(); await p.goto(base + 'journey/research-question/');
    await p.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('full', 'QuotaExceededError'); }; });
    await p.locator('.task-lane .sub [data-sub-body] > summary').first().click(); await p.locator(`${SHEET} [data-sub-text]`).fill('will this be saved?'); await p.waitForTimeout(700);
    const t = await p.evaluate(() => document.body.innerText); await c.close();
    return /not saved|could not save|cannot save/i.test(t);
  },
  async 'Shows that typing was saved'() {
    const c = await context('pc'), p = await c.newPage(); await p.goto(base + 'journey/research-question/');
    await p.locator('.task-lane .sub [data-sub-body] > summary').first().click(); await p.locator(`${SHEET} [data-sub-text]`).fill('some work'); await p.waitForTimeout(900);
    const t = await p.locator(SHEET).innerText(); await c.close();
    return /\bsaved\b/i.test(t);
  },
  async 'Phone Back button closes the task, not the page'() {
    const c = await context('phone'), p = await c.newPage(); await p.goto(base + 'journey/'); await p.goto(base + 'journey/research-question/');
    await p.locator('.task-lane .sub [data-sub-body] > summary').first().click(); await p.waitForTimeout(500);
    await p.goBack().catch(() => {}); await p.waitForTimeout(500);
    const ok = /research-question/.test(p.url()) && !(await p.locator(SHEET).count()); await c.close();
    return ok;
  },
  async 'A wrong address still leads to search that works'() {
    const c = await context('pc'), p = await c.newPage(); await p.goto(base + 'journey/old/page/');
    await p.keyboard.press('Control+k'); await p.waitForTimeout(200);
    const href = await p.locator('.pal-item').nth(1).evaluate((a) => a.href); await c.close();
    return existsSync(join(root, new URL(href).pathname.replace('/research-steps-guide', ''), 'index.html'));
  },
};

// ---------------------------------------------------------------- things students look for, typed into the search palette
const WORDS = [['sample size calculator', /tools\/sample-size/], ['prisma', /tools\/prisma-flow/], ['cohort', /designs\/cohort/], ['pico', /tools\/pico/], ['reference checker', /tools\/reference-check/], ['case report', /designs\/case-report/], ['templates', /templates/], ['cover letter', /templates/], ['glossary', /glossary/], ['ethics', /journey\/ethics/], ['confounding', /glossary/], ['strobe', /reporting-guidelines/], ['kappa', /tools\/two-by-two/], ['timeline', /tools\/timeline|calendar/], ['backup', /progress/], ['authorship', /journey\/team/], ['consent form', /journey\/(ethics|protocol|data-collection-tools)/], ['meta analysis', /systematic-review\/synthesis|designs\/systematic-review/], ['randomised trial', /designs\/rct/], ['literature search', /tools\/literature-search|journey\/literature-review/]];
async function searchCheck() {
  const c = await context('pc'), p = await c.newPage(); await p.goto(base); await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
  const missed = [];
  for (const [q, re] of WORDS) {
    await p.locator('[data-pal-q]').fill(q); await p.waitForTimeout(60);
    const hrefs = await p.locator('.pal-item').evaluateAll((a) => a.slice(0, 5).map((x) => x.getAttribute('href')));
    if (!hrefs.some((h) => re.test(h) && !/search\/\?q/.test(h))) missed.push(q);
  }
  await c.close();
  return { asked: WORDS.length, found: WORDS.length - missed.length, missed };
}

// ---------------------------------------------------------------- every page, phone and PC
function pagesIn(dir, at = '') { const out = []; for (const f of readdirSync(dir)) { if (statSync(join(dir, f)).isDirectory()) { if (f !== 'assets') out.push(...pagesIn(join(dir, f), at + f + '/')); } else if (f === 'index.html') out.push(at); } return out; }
const inPage = () => {
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('[hidden]') && e.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true }); };
  const all = [...document.querySelectorAll('a[href], button, input, select, textarea, summary')].filter(shown).filter((e) => !e.classList.contains('skip'));
  // A link inside a sentence is read, not aimed at; everything else should be 44 px. A label around a box counts as its target.
  const inText = (e) => e.tagName === 'A' && getComputedStyle(e).display === 'inline' && (e.parentElement.textContent.trim().length > e.textContent.trim().length + 3);
  const box = (e) => {
    const t = (/^(checkbox|radio|file)$/.test(e.type) && e.closest('label')) || e; let r = t.getBoundingClientRect();
    const a = getComputedStyle(t, '::after'), pad = a.content !== 'none' && a.position === 'absolute' && getComputedStyle(t).position !== 'static' ? parseFloat(a.height) || 0 : 0;
    return { w: Math.max(r.width, pad && parseFloat(a.width) || 0), h: Math.max(r.height, pad) };
  };
  const small = all.filter((e) => !inText(e) && !e.disabled).filter((e) => { const r = box(e); return r.h < 43.5 || r.w < 43.5; });
  return {
    controls: all.length, dead: all.filter((e) => e.disabled).length, small: small.length,
    smallList: small.slice(0, 6).map((e) => (e.className || e.tagName).toString().slice(0, 40) + '|' + e.textContent.trim().slice(0, 24)),
    words: document.querySelector('main').innerText.trim().split(/\s+/).length,
    sideways: document.documentElement.scrollWidth > innerWidth + 1,
    cls: Math.round((window.__cls || 0) * 1000) / 1000,
    load: Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),
  };
};
async function pageCheck(size) {
  const list = pagesIn(root), rows = {}, c = await context(size);
  await c.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  const work = async () => {
    const p = await c.newPage(); let errs = [];
    p.on('pageerror', (e) => errs.push(String(e.message))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    while (list.length) {
      const path = list.shift(); errs = [];
      await p.goto(base + path); await p.waitForTimeout(500);
      rows[path || 'home'] = { ...(await p.evaluate(inPage)), errors: errs.slice() };
    }
    await p.close();
  };
  await Promise.all([work(), work(), work()]); await c.close();
  return rows;
}
// Is the next task on screen, without scrolling, when a step opens?
async function firstTaskOnScreen(size) {
  const c = await context(size), p = await c.newPage(); let n = 0; const keys = Object.keys(subs);
  for (const k of keys) {
    await p.goto(base + k + '/');
    if (await p.evaluate(() => {
      const bar = document.querySelector('.pbar'), low = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
      return [...document.querySelectorAll('[data-step-next-task], .task-lane.t-todo [data-sub-body] > summary')].some((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && r.bottom <= low; });
    })) n++;
  }
  await c.close(); return { steps: keys.length, onScreen: n };
}
// Tap to next page on a slow phone connection (1.6 Mbit/s, 150 ms), first time each page is seen.
async function slowMoves() {
  const c = await context('phone'), p = await c.newPage(), cdp = await c.newCDPSession(p);
  await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 94000 });
  await p.goto(base); await p.waitForTimeout(2500);
  const times = [];
  for (const sel of ['.pbar a[data-nav="steps"]', '[data-route-open]', '[data-route-next]', '[data-route-next]', '[data-route-next]', '.pbar a[data-nav="home"]']) {
    await p.waitForTimeout(1500);
    if (await p.locator(SHEET).count()) { await p.locator(`${SHEET} [data-task-close]`).click(); await p.waitForTimeout(500); }
    const l = p.locator(sel).locator('visible=true').first();
    if (!(await l.count())) continue;
    await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    const from = p.url(), t0 = Date.now();
    await l.dispatchEvent('touchstart').catch(() => {});
    await l.click({ noWaitAfter: true });
    await p.waitForFunction((u) => location.href !== u && document.querySelector('main h1') && performance.getEntriesByName('first-contentful-paint').length, from, { polling: 20 }).catch(() => {});
    times.push(Date.now() - t0);
  }
  await c.close(); times.sort((a, b) => a - b);
  return { times, median: times[Math.floor(times.length / 2)] };
}

// ---------------------------------------------------------------- run everything
const result = { site: root, taps: {}, safety: {}, pages: {}, firstTask: {} };
async function runJourneys(size) {
  const names = Object.keys(journeys), got = (result.taps[size] = {});
  const work = async () => {
    while (names.length) {
      const name = names.shift(), c = await context(size), w = new Walk(await c.newPage());
      const errs = []; w.page.on('pageerror', (e) => errs.push(e.message));
      let r; try { r = await journeys[name](w); } catch (e) { r = { ok: false, note: 'stuck: ' + String(e.message).split('\n')[0] }; }
      got[name] = { ok: !!r.ok, taps: w.taps, note: r.note || '', how: w.log, errors: errs };
      if (shots) await w.page.screenshot({ path: join(shots, `${size}-${name.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`) }).catch(() => {});
      await c.close();
    }
  };
  await Promise.all([work(), work()]);
}
result.slow = await slowMoves(); // timing first, while nothing else is running
await Promise.all([runJourneys('phone'), runJourneys('pc')]);
await Promise.all([
  ...Object.entries(safety).map(async ([k, f]) => { try { result.safety[k] = await f(); } catch (e) { result.safety[k] = false; result.safety[k + ' (error)'] = String(e.message).split('\n')[0]; } }),
  searchCheck().then((r) => { result.search = r; }),
]);
await Promise.all([pageCheck('phone').then((r) => { result.pages.phone = r; }), pageCheck('pc').then((r) => { result.pages.pc = r; }), firstTaskOnScreen('phone').then((r) => { result.firstTask.phone = r; })]);
await browser.close(); server.close();

const sum = (size, f) => Object.values(result.pages[size]).reduce((n, r) => n + f(r), 0);
result.totals = Object.fromEntries(['phone', 'pc'].map((s) => [s, { pages: Object.keys(result.pages[s]).length, errors: sum(s, (r) => r.errors.length), sideways: sum(s, (r) => +r.sideways), dead: sum(s, (r) => r.dead), small: sum(s, (r) => r.small), worstShift: Math.max(...Object.values(result.pages[s]).map((r) => r.cls)) }]));
if (outFile) writeFileSync(outFile, JSON.stringify(result, null, 1));
for (const s of ['phone', 'pc']) { console.log(`\n== ${s}`); for (const [k, r] of Object.entries(result.taps[s])) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${String(r.taps).padStart(2)} taps  ${k}${r.note ? '  (' + r.note + ')' : ''}${r.errors.length ? '  ERRORS ' + r.errors.join('; ') : ''}`); }
console.log('\n== keeps work safe'); for (const [k, v] of Object.entries(result.safety)) console.log(`${v === true ? 'ok  ' : v === false ? 'FAIL' : '    '} ${k}${typeof v === 'string' ? ': ' + v : ''}`);
console.log('\n== search', JSON.stringify(result.search)); console.log('== first task on screen', JSON.stringify(result.firstTask)); console.log('== slow connection, tap to page (ms)', JSON.stringify(result.slow)); console.log('== all pages', JSON.stringify(result.totals));
