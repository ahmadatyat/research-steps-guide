// Behavior tests for researchsteps. using jsdom (no real browser available here).
import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] || 'docs');
const js = readFileSync(join(root, 'assets/main.js'), 'utf8');
const fitJs = readFileSync(join(root, 'assets/fit-data.js'), 'utf8');
const workJsAll = readFileSync(join(root, 'assets/work.js'), 'utf8');
const pageJs = ['plan.js', 'ai-text.js', 'ai.js', 'library.js', 'start.js', 'calendar.js', 'paper.js'].map((f) => [f, readFileSync(join(root, 'assets', f), 'utf8')]);
const fails = [];
// Subtask ids of every step, and a ready-made rs.sub value: seedSub({ 'journey/ethics': 1, 'journey/sampling': 0.5 }).
const SUBS = JSON.parse(fitJs.replace(/^window\.RS_FIT = /, '').replace(/;\s*$/, '')).subs;
const seedSub = (o) => JSON.stringify(Object.fromEntries(Object.entries(o).map(([k, f]) => [k, Object.fromEntries(SUBS[k].slice(0, Math.round(SUBS[k].length * f)).map((id) => [id, { d: 1 }]))])));
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

function pages(dir, base = '') {
  const out = [];
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) out.push(...pages(p, base + f + '/'));
    else if (f === 'index.html') out.push(base);
  }
  return out;
}

let storage = {};
function open(path, search = '', hash = '') {
  const html = readFileSync(join(root, path, 'index.html'), 'utf8').replace(/<script src="[^"]*main\.js" defer><\/script>/, '').replace(/<script src="[^"]*fit-data\.js" defer><\/script>/, '');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String(e.message || e)));
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(html, { url: `https://example.test/research-steps-guide/${path}${search}${hash}`, runScripts: 'outside-only', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  w.print = () => { w.__printed = true; };
  w.confirm = () => { throw new Error('confirm() is blocked in preview frames and must not be used'); };
  w.alert = () => { throw new Error('alert() is blocked in preview frames and must not be used'); };
  try { w.eval(fitJs); w.eval(js); if (/assets\/work\.js/.test(html)) w.eval(workJsAll); for (const [f, src] of pageJs) if (html.includes('assets/' + f)) w.eval(src); } catch (e) { errors.push('throw: ' + e.message); }
  const save = () => { storage = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); storage[k] = w.localStorage.getItem(k); } };
  return { w, d: w.document, errors, save };
}

// 1. every page runs the script without errors, and has basic structure
const all = pages(root);
for (const p of all) {
  const { d, errors } = open(p);
  ok(!errors.length, `${p || 'home'}: script errors ${errors.join(' | ')}`);
  ok(d.querySelectorAll('h1').length === 1, `${p || 'home'}: has ${d.querySelectorAll('h1').length} h1`);
  ok(d.documentElement.lang === 'en', `${p}: no lang`);
  const ids = [...d.querySelectorAll('[id]')].map((e) => e.id);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  ok(!dup.length, `${p}: duplicate ids ${dup.join(',')}`);
  const emptyLinks = [...d.querySelectorAll('a[href]')].filter((a) => !a.textContent.trim() && !a.getAttribute('aria-label'));
  ok(!emptyLinks.length, `${p}: ${emptyLinks.length} links without text`);
  const inputs = [...d.querySelectorAll('input')].filter((i) => !i.closest('label') && !i.getAttribute('aria-label'));
  ok(!inputs.length, `${p}: ${inputs.length} inputs without a label`);
  const raw = readFileSync(join(root, p, 'index.html'), 'utf8');
  ok(!/ style="/.test(raw), `${p || 'home'}: has an inline style (every style must come from the design system)`);
}
console.log(`Checked ${all.length} pages for script errors and structure.`);

// 2. subtasks: one list per step; ticking every subtask is the only way a step becomes done
storage = {};
{
  const { w, d, save } = open('journey/research-question/');
  const rows = [...d.querySelectorAll('.sub[data-sub]')];
  ok(rows.length >= 6 && rows.length <= 10, 'step 01 has 6 to 10 subtasks: ' + rows.length);
  const tick = (li, on) => { const b = li.querySelector('[data-sub-done]'); b.checked = on; b.dispatchEvent(new w.Event('change', { bubbles: true })); };
  const type = (el, v) => { el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  type(rows[0].querySelector('[data-sub-text]'), 'Students say they are exhausted.');
  type(rows[0].querySelector('[data-sub-owner]'), 'Sara');
  rows.slice(0, -1).forEach((li) => tick(li, true));
  ok(w.RS.fraction('journey/research-question') === (rows.length - 1) / rows.length, 'all but one subtask ticked is partly done, not done');
  ok(new RegExp(`${rows.length - 1} of ${rows.length} done`).test(d.querySelector('[data-subs-count]').textContent), 'count shows the ticks: ' + d.querySelector('[data-subs-count]').textContent);
  ok(d.querySelector('[data-subs-done]').hidden, 'done banner hidden until every subtask is ticked');
  ok(/Time left/.test(d.querySelector('[data-time-left]').textContent), 'time left shrinks with ticks');
  tick(rows[rows.length - 1], true);
  ok(w.RS.fraction('journey/research-question') === 1, 'the step is done after every subtask is ticked');
  ok(/All \d+ done/.test(d.querySelector('[data-subs-count]').textContent), 'count says all done');
  ok(!d.querySelector('[data-subs-done]').hidden && /Question sheet/.test(d.querySelector('[data-subs-done]').textContent), 'done banner names the output');
  d.querySelector('[data-print]').click();
  ok(w.__printed, 'print button calls print');
  // the review request holds the subtasks and the written work, and asks the AI not to invent references
  { const tk = d.querySelector('#subtasks [data-ai-ok]'); tk.checked = true; tk.dispatchEvent(new w.Event('change', { bubbles: true })); }
  d.querySelector('[data-subs-ai]').click();
  const msg = d.querySelector('.subs .tool-code textarea').value;
  ok(/Students say they are exhausted/.test(msg) && /Question sheet/.test(msg) && /unverified/.test(msg), 'review request carries the work and the output');
  save();
  const sub = JSON.parse(storage['rs.sub'])['journey/research-question'];
  const first = sub[rows[0].getAttribute('data-sub')];
  ok(first.d === 1 && first.t === 'Students say they are exhausted.' && first.o === 'Sara', 'tick, text and owner are saved per subtask');
  ok(!storage['rs.checks'] && !storage['rs.plan'] && !storage['rs.where'], 'no second store of done states');
}
{
  const { d } = open('journey/literature-review/');
  const overview = open('journey/').d;
  ok(overview.querySelector('.tile[data-key="journey/research-question"]').classList.contains('is-done'), 'done state carries to the journey overview');
  ok(!overview.querySelector('.tile[data-key="journey/literature-review"]').classList.contains('is-done'), 'unticked step not done');
  ok([...d.querySelectorAll('[data-sub-done]')].every((i) => !i.checked), 'other step starts unticked');
  ok([...d.querySelectorAll('#sub-owners option')].some((o) => o.value === 'Sara'), 'owner names used before are offered again');
}
{
  const { d } = open('journey/research-question/');
  const row = d.querySelector('.sub[data-sub]');
  ok(row.querySelector('[data-sub-done]').checked && row.querySelector('[data-sub-text]').value === 'Students say they are exhausted.' && row.querySelector('[data-sub-owner]').value === 'Sara', 'saved work comes back on reload');
}
{
  const { w, d, save } = open('journey/');
  const tile = d.querySelector('.tile[data-key="journey/research-question"]');
  ok(tile.classList.contains('is-done'), 'step card marked done');
  ok(tile.querySelector('[data-ring]').textContent === '100' && /Done/.test(tile.querySelector('[data-step-status]').textContent), 'step card ring and status show done');
  ok(/0 of \d+ subtasks/.test(d.querySelector('.tile[data-key="journey/ethics"] [data-sub-line]').textContent), 'untouched step card shows 0 subtasks');
  ok(d.querySelector('.progress .bar span').style.width !== '0%' && d.querySelector('.progress .bar span').style.width, 'progress bar filled: ' + d.querySelector('.progress .bar span').style.width);
  const reset = d.querySelector('[data-reset]');
  ok(!reset.hidden, 'reset button visible');
  reset.click();
  ok(tile.classList.contains('is-done') && reset.classList.contains('is-armed'), 'first press of reset only arms it');
  reset.click();
  ok(!tile.classList.contains('is-done'), 'reset clears the card');
  save();
  const sub = JSON.parse(storage['rs.sub'] || '{}')['journey/research-question'] || {};
  ok(Object.values(sub).every((m) => !m.d), 'reset clears the ticks');
  ok(Object.values(sub).some((m) => m.t === 'Students say they are exhausted.'), 'reset keeps the written work');
}
// clear this step
{
  const { w, d, save } = open('systematic-review/search/');
  const b = d.querySelector('[data-sub-done]');
  b.checked = true; b.dispatchEvent(new w.Event('change', { bubbles: true }));
  ok(/1 of/.test(d.querySelector('[data-subs-count]').textContent), 'partial count');
  d.querySelector('[data-subs-clear]').click();
  ok(b.checked, 'first press of clear only arms it');
  d.querySelector('[data-subs-clear]').click();
  ok(!b.checked && /0 of/.test(d.querySelector('[data-subs-count]').textContent), 'clear this step works');
  save();
  ok(!JSON.parse(storage['rs.sub'] || '{}')['systematic-review/search'], 'a cleared step leaves nothing in storage');
}
// notes from the old work box are shown, not lost
{
  const keep = storage;
  storage = { 'rs.work': JSON.stringify({ 'journey/ethics': { text: 'Old draft of the consent form.', link: '', scores: [2, null] } }) };
  const { w, d } = open('journey/ethics/');
  const old = d.querySelector('[data-subs-legacy]');
  ok(!old.hidden && /Old draft of the consent form/.test(old.textContent), 'earlier notes are shown on the step');
  ok(w.RS.fraction('journey/ethics') === 0, 'old scores no longer count as progress');
  storage = keep;
  ok(open('journey/sampling/').d.querySelector('[data-subs-legacy]').hidden, 'no earlier notes box when there are none');
}

// 3. The route recommends the next unticked task and keeps all applicable steps in order.
{
  storage = {};
  const fresh = open('').d;
  ok(/journey\/team\/#sub-/.test(fresh.querySelector('[data-route-open]').getAttribute('href')), 'home opens the first team task');
  const firstStudy = seedSub({ 'journey/team': 1 });
  storage = { 'rs.sub': firstStudy };
  const route = open('').d;
  ok(/journey\/research-question\/#sub-/.test(route.querySelector('[data-route-open]').getAttribute('href')), 'home moves to the question when the team work is done');
  ok(route.querySelectorAll('[data-route-stage]').length === 4, 'home shows four stages');
  const question = open('journey/research-question/', '', route.querySelector('[data-route-open]').hash).d;
  ok(question.querySelector(question.defaultView.location.hash + ' [data-sub-body]').open, 'open task reveals the requested subtask');
  ok(question.querySelectorAll('[data-sub-body][open]').length === 1 && !question.querySelector('#learn').open, 'other task work and teaching stay closed');
  storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }) };
  const study = open('journey/study-design/').d;
  ok(/\/ethics\/$/.test(study.querySelector('[data-route-next]').href), 'next skips the steps the case report does not need');
  const skipped = open('journey/sampling/').d;
  ok(!skipped.querySelector('[data-route-skip]').hidden, 'a direct link to a skipped step shows a way back to the route');
  storage = {};
  open('systematic-review/question/').save();
  const review = open('').d;
  ok(/systematic-review\/question\/#sub-/.test(review.querySelector('[data-route-open]').getAttribute('href')), 'home remembers the review pathway');
  storage = { 'rs.sub': seedSub({ 'systematic-review/question': 1 }) };
  ok(/systematic-review\/protocol\/#sub-/.test(open('').d.querySelector('[data-route-open]').getAttribute('href')), 'an imported review resumes even if the browser has no last visit');
  const complete = Object.fromEntries(Object.keys(SUBS).filter((key) => key.startsWith('systematic-review/')).map((key) => [key, 1]));
  storage['rs.sub'] = seedSub(complete);
  ok(/Route complete/.test(open('').d.querySelector('[data-route-heading]').textContent), 'completion uses the saved subtasks');
  storage = {};
}

// 4. design finder: walk every path
{
  const { w, d } = open('designs/');
  const box = d.querySelector('[data-quiz]');
  const data = JSON.parse(d.getElementById('quiz-data').textContent);
  let results = new Set();
  const walk = (node, path) => {
    data.nodes[node].opts.forEach((o) => {
      if (o.result) { ok(data.results[o.result] && data.results[o.result].href, `quiz result ${o.result} has a link`); results.add(o.result); }
      else { ok(data.nodes[o.next], `quiz node ${o.next} exists`); walk(o.next, path.concat(o.l)); }
    });
  };
  walk('start', []);
  console.log(`Design finder reaches ${results.size} designs.`);
  // click through: published studies > focused
  const clickOpt = (text) => { const b = [...box.querySelectorAll('.quiz-opt')].find((x) => x.textContent.startsWith(text)); ok(b, 'quiz option ' + text); b && b.click(); };
  clickOpt('Studies that are already published');
  clickOpt('Focused');
  ok(/Systematic review/.test(box.querySelector('.quiz-q').textContent), 'quiz suggests systematic review');
  [...box.querySelectorAll('button')].find((b) => b.textContent === '← Back').click();
  ok(/How wide/.test(box.querySelector('.quiz-q').textContent), 'quiz back works');
  [...box.querySelectorAll('button')].find((b) => b.textContent === 'Start over').click();
  ok(/What will your study/.test(box.querySelector('.quiz-q').textContent), 'quiz start over works');
  clickOpt('Patients'); clickOpt('No, we only observe'); clickOpt('How common');
  ok(/Cross-sectional/.test(box.querySelector('.quiz-q').textContent), 'quiz suggests cross-sectional');
  [...box.querySelectorAll('button')].find((b) => /Set as my study design/.test(b.textContent)).click();
  ok(JSON.parse(w.localStorage.getItem('rs.design')).slug === 'cross-sectional', 'quiz sets my design');
  storage['rs.design'] = w.localStorage.getItem('rs.design');
}

// 5. my design shows first on step pages with a note for it
{
  let found = 0;
  for (const p of all.filter((x) => /^(journey|systematic-review)\/[a-z]/.test(x))) {
    const { d } = open(p);
    const mine = d.querySelectorAll('.design-note.mine');
    const hint = d.querySelector('[data-my-design-hint]');
    if (d.querySelector('.design-note[data-design="cross-sectional"]')) { found++; ok(mine.length === 1 && /shown first/.test(hint.textContent), `${p}: my design highlighted`); }
    else if (hint) ok(/no separate note/.test(hint.textContent), `${p}: hint explains no note`);
  }
  console.log(`My design note highlighted on ${found} step pages.`);
  const { d } = open('designs/cross-sectional/');
  const b = d.querySelector('[data-my-design]');
  ok(/✓/.test(b.textContent) && b.getAttribute('aria-pressed') === 'true', 'design page shows it is my design');
  b.click();
  ok(!/✓/.test(b.textContent), 'pressing again clears my design');
}

// 6. folded sections open from a link
{
  const { d } = open('journey/sampling/', '', '#references');
  ok(d.getElementById('references').open, 'hash opens folded references');
  ok(!d.getElementById('tips').open, 'tips folded by default');
  ok(/tips/.test(d.querySelector('#tips .hint').textContent), 'folded tips show a count');
  ok(d.getElementById('tool').open, 'the tool is open by default');
}
// 7. glossary filter
{
  const { w, d } = open('glossary/');
  const inp = d.querySelector('[data-gloss-filter]');
  inp.value = 'odds'; inp.dispatchEvent(new w.Event('input'));
  const vis = [...d.querySelectorAll('.gloss')].filter((g) => !g.hidden).length;
  ok(vis >= 1 && vis < d.querySelectorAll('.gloss').length, 'glossary filter narrows: ' + vis);
  inp.value = 'zzzzqq'; inp.dispatchEvent(new w.Event('input'));
  ok(!d.querySelector('[data-gloss-empty]').hidden, 'glossary shows empty message');
}

// 8. search
for (const q of ['recall bias', 'PROSPERO', 'sample size', 'ecological fallacy', 'sensitivity']) {
  const { d } = open('search/', '?q=' + encodeURIComponent(q));
  const n = d.querySelectorAll('.search-results li').length;
  ok(n > 0, `search "${q}" finds pages`);
  console.log(`Search "${q}": ${n} results, top: ${d.querySelector('.search-results a')?.textContent}`);
}

// 9. navigation: five items, one current, and the light or dark switch
{
  const { w, d, save } = open('journey/ethics/');
  const desktop = [...d.querySelectorAll('#site-nav .nl')].map((x) => x.textContent).join(',');
  ok(desktop === 'Home,Steps,Calendar,Paper,Team,Library,Progress', 'the desktop bar follows the v2 order: ' + desktop);
  ok(d.querySelectorAll('#site-nav a[aria-current="page"]').length === 1 && /Steps/.test(d.querySelector('#site-nav a[aria-current="page"]').textContent), 'Steps is current on a step page');
  ok(!d.querySelector('.mode-switch') && !d.querySelector('[data-mode-set]'), 'no Beginner and Pro switch');
  // theme: Light, Dark or Match system, from a small menu; the choice survives a reload
  const menu = d.querySelector('[data-theme-menu]'), pop = d.querySelector('[data-theme-pop]');
  ok(d.documentElement.getAttribute('data-theme') === 'light' && pop.hidden, 'light theme by default (the test window has no dark setting), menu closed');
  menu.click();
  ok(!pop.hidden && menu.getAttribute('aria-expanded') === 'true' && pop.querySelector('[data-theme-set="system"][aria-pressed="true"]'), 'the theme menu opens with Match system chosen');
  ok([...pop.querySelectorAll('[data-theme-set]')].map((b) => b.textContent.trim()).join(',') === 'Light,Dark,Match system', 'the menu offers Light, Dark and Match system');
  pop.querySelector('[data-theme-set="dark"]').click();
  ok(d.documentElement.getAttribute('data-theme') === 'dark' && pop.hidden && d.querySelectorAll('[data-theme-set="dark"][aria-pressed="true"]').length === 2, 'Dark turns on the dark theme, closes the menu and marks Dark in the menu and the sheet');
  save();
  ok(storage['rs.theme'] === '"dark"', 'theme choice is saved');
  ok(open('').d.documentElement.getAttribute('data-theme') === 'dark', 'theme survives a reload and carries to other pages');
  storage['rs.theme'] = '"system"';
  ok(open('').d.documentElement.getAttribute('data-theme') === 'light', 'Match system follows the device (light in the test window)');
  // the phone bar, the More sheet and the search palette
  {
    const t2 = open('journey/ethics/');
    const pb = [...t2.d.querySelectorAll('.pbar .nl, .pbar [data-sheet-open] > span')].map((x) => x.textContent.trim()).join(',');
    ok(pb === 'Home,Steps,Calendar,Paper,More', 'the phone bar follows the v2 order: ' + pb);
    ok(/calendar\/$/.test(t2.d.querySelector('.pbar [data-nav="calendar"]').getAttribute('href')) && /paper\/$/.test(t2.d.querySelector('.pbar [data-nav="paper"]').getAttribute('href')) && !t2.d.querySelector('.pbar button:disabled, .nav button:disabled'), 'Calendar and Paper open real pages; no dead buttons in the bars');
    ok(!t2.d.querySelector('.meter-wrap, .meter'), 'the numbered step bar is gone');
    const sheet = t2.d.querySelector('[data-sheet]');
    t2.d.querySelector('[data-sheet-open]').click();
    ok(!sheet.hidden && [...sheet.querySelectorAll('a.pop-item')].map((a) => a.textContent).join(',') === 'Team,Library,Progress,Help' && /Settings/.test(sheet.textContent), 'More opens with the v2 links and settings');
    t2.d.dispatchEvent(new t2.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    ok(sheet.hidden, 'Esc closes the sheet');
    const pal = t2.d.querySelector('[data-palette]');
    t2.d.querySelector('[data-palette-open]').click();
    ok(!pal.hidden && pal.querySelectorAll('.pal-item').length >= 8, 'the search pill opens the palette with pages to go to');
    const q = pal.querySelector('[data-pal-q]'); q.value = 'ethics'; q.dispatchEvent(new t2.w.Event('input'));
    const items = [...pal.querySelectorAll('.pal-item')];
    ok(items[0].classList.contains('pointed') && /Ethics|ethics/.test(items[0].textContent) && items.some((x) => /search\/\?q=ethics/.test(x.getAttribute('href'))), 'typing filters steps and pages, and offers a search of every page');
    t2.d.dispatchEvent(new t2.w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    ok(pal.hidden, 'Esc closes the palette');
    t2.d.dispatchEvent(new t2.w.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    ok(!pal.hidden, 'Ctrl K opens the palette');
    ok(!t2.d.querySelector('aside nav, .sidebar, .rail'), 'no sidebar or icon rail');
  }
  delete storage['rs.theme'];
  ok(/Home/.test(open('').d.querySelector('#site-nav a[aria-current="page"]').textContent) && /Library/.test(open('designs/').d.querySelector('#site-nav a[aria-current="page"]').textContent), 'Home and Library mark themselves current');
  const library = open('library/');
  ok(library.d.querySelectorAll('.library-tile').length >= 12, 'the library page links to every reference section');
  library.d.querySelector('[data-library-filter="Study designs"]').click();
  ok(library.d.querySelectorAll('[data-library-category]:not([hidden])').length === 1, 'library category selection hides other groups');
  const search = library.d.querySelector('[data-library-search]');
  search.value = 'laboratory notebook';
  search.dispatchEvent(new library.w.Event('input'));
  ok(!library.d.querySelector('[data-library-empty]').hidden && /laboratory%20notebook/.test(library.d.querySelector('[data-library-full-search]').href), 'empty filters offer a full-guide search for the same query');
}

// 10. step pages: one list of subtasks, one output, teaching text folded; design pages keep their guideline
let exampleCount = 0, subtaskCount = 0;
{
  let n = 0;
  ok(!all.some((x) => x.startsWith('pro/')), 'there is no second version of the site under pro/');
  const stepPages = all.filter((x) => /^(journey|systematic-review)\/[^/]+\/$/.test(x));
  ok(stepPages.length === 27, 'there are 18 journey steps and 9 review steps: ' + stepPages.length);
  for (const p of stepPages) {
    const { d } = open(p);
    n++;
    const lists = d.querySelectorAll('article ol.sub-list');
    ok(lists.length === 1, `${p}: ${lists.length} subtask lists`);
    ok(!d.getElementById('do') && !d.getElementById('plan') && !d.getElementById('your-work') && !d.getElementById('checklist') && !d.querySelector('.checklist') && !d.getElementById('guide'), `${p}: an old list is still on the page`);
    const rows = [...d.querySelectorAll('.sub[data-sub]')];
    ok(rows.length >= 6 && rows.length <= 10, `${p}: ${rows.length} subtasks`);
    subtaskCount += rows.length;
    const num = (d.querySelector('[data-step-title]').dataset.stepTitle.match(/step (\d\d):/) || [])[1];
    rows.forEach((li, k) => {
      ok(li.querySelectorAll('[data-sub-done]').length === 1 && li.querySelectorAll('textarea[data-sub-text]').length === 1 && li.querySelectorAll('input[data-sub-owner]').length === 1, `${p}: subtask ${k + 1} needs one tick, one box and one owner`);
      ok(li.querySelector('.sub-n').textContent === `${num}.${k + 1}`, `${p}: subtask ${k + 1} number ${li.querySelector('.sub-n').textContent}`);
      ok(li.querySelector('h3').textContent.trim().length > 5 && li.querySelector('.sub-how .qhelp-body p').textContent.trim().length > 10, `${p}: subtask ${k + 1} has no title or how-to`);
      ok(li.querySelector('.sub-box > span').textContent.trim().length > 2, `${p}: subtask ${k + 1} box has no label`);
      if (li.querySelector('.do-ex')) exampleCount++;
    });
    ok(d.querySelector('.subs-out strong')?.textContent.trim().length > 3, `${p}: no named output`);
    const first = d.querySelector('article > section, article > details');
    ok(first.id === 'subtasks', `${p}: the subtask list is not the first block`);
    const openNow = [...d.querySelectorAll('article > section, article > details[open]')].length;
    ok(openNow <= 6, `${p}: ${openNow} sections open by default`);
    for (const id of ['why', 'mistakes', 'more-detail', 'references']) ok(d.getElementById(id) && d.getElementById(id).tagName === 'DETAILS' && !d.getElementById(id).open, `${p}: #${id} should be a closed fold`);
    ok(d.querySelector('#more-detail .decide li') && d.querySelector('#more-detail .item-chip'), `${p}: the more detail fold needs decisions and reporting items`);
    ok(![...d.querySelectorAll('#more-detail .item-chip .g')].some((g) => /CONSORT 2010/.test(g.textContent)), `${p}: CONSORT 2010 numbering`);
  }
  ok(open('journey/team/').d.querySelector('[data-step-title]').dataset.stepTitle.includes('step 00') && open('journey/dissemination/').d.querySelector('[data-step-title]').dataset.stepTitle.includes('step 17'), 'the journey runs from step 00 to step 17');
  ok(open('systematic-review/question/').d.querySelector('[data-step-title]').dataset.stepTitle.includes('step 01'), 'the review pathway starts at step 01');
  const order = [...open('journey/').d.querySelectorAll('.tile.stepc')].map((t) => t.getAttribute('data-key').split('/')[1]).join(' ');
  ok(order === 'team research-question literature-review study-design sampling data-collection-tools analysis-plan protocol ethics registration-pilot data-gathering data-analysis interpretation choose-journal writing journal-submission peer-review dissemination', 'journey order: ' + order);
  console.log(`Subtask lists checked on ${n} step pages (${subtaskCount} subtasks, ${exampleCount} with an example).`);
  let dn = 0;
  for (const p of all.filter((x) => /^designs\/[^/]+\/$/.test(x))) {
    const { d } = open(p);
    const g = d.querySelector('#guide');
    ok(g, `${p}: no guideline`);
    if (!g) continue;
    dn++;
    const items = g.querySelectorAll('.flow-item');
    const detail = [...d.querySelectorAll('#key-steps .do-list > li')];
    ok(items.length >= 3 && items.length === detail.length, `${p}: guideline has ${items.length} items, detail has ${detail.length}`);
    for (const a of g.querySelectorAll('a.more')) ok(d.getElementById(a.getAttribute('href').slice(1)), `${p}: guideline link ${a.getAttribute('href')} has no target`);
  }
  console.log(`Design guidelines checked on ${dn} pages.`);
}

// 11. tools
{
  const vendor = readFileSync(join(root, 'assets/vendor/sample_size_calculators.js'), 'utf8');
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const openTool = (path, withVendor) => {
    const t = open(path);
    try { if (withVendor) t.w.eval(vendor); t.w.eval(toolsJs); } catch (e) { t.errors.push('throw: ' + e.message); }
    return t;
  };
  const setVal = (w, el, v) => { el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); };
  storage = {};

  // sample size
  {
    const { w, d, errors } = openTool('tools/sample-size/', true);
    ok(!errors.length, 'sample size: script errors ' + errors.join(' | '));
    ok(w.SE.power.n_bin_sup(0.05, 0.1, 20, 30) === 389, 'vendored formula matches its own published test value (389)');
    ok(w.SE.power.n_bin_sup(0.05, 0.1, 90, 95) === 579, 'vendored formula matches Pocock example (579)');
    const out = d.querySelector('[data-out]').textContent;
    ok(/324/.test(out) && /648/.test(out), 'binary superiority default with 10% dropout gives 324 per group, 648 total: ' + out.slice(0, 120));
    const f = d.querySelector('[data-tool] form');
    const mode = f.querySelector('[name="mode"]');
    mode.value = 'prop'; mode.dispatchEvent(new w.Event('change', { bubbles: true }));
    const out2 = d.querySelector('[data-out]').textContent;
    ok(/428/.test(out2) && /385/.test(out2), 'single proportion 50% ±5 at 95% gives 385, 428 with 10% non-response: ' + out2.slice(0, 120));
    ok(f.querySelector('.mode-trial').hidden && !f.querySelector('.mode-prop').hidden, 'survey mode hides trial fields');
    mode.value = 'trial'; mode.dispatchEvent(new w.Event('change', { bubbles: true }));
    const o = f.querySelector('[name="outcome"]'); o.value = 'cont'; o.dispatchEvent(new w.Event('change', { bubbles: true }));
    const out3 = d.querySelector('[data-out]').textContent;
    ok(/Per group/.test(out3) && !f.querySelector('[data-show="cont-sup"]').hidden && f.querySelector('[data-show="bin-sup"]').hidden, 'continuous outcome shows its own fields');
  }

  // PRISMA flow
  {
    const { w, d, errors } = openTool('tools/prisma-flow/');
    ok(!errors.length, 'prisma: script errors ' + errors.join(' | '));
    const f = d.querySelector('[data-tool] form');
    const set = (n, v) => setVal(w, f.querySelector(`[name="${n}"]`), v);
    set('db', '500'); set('reg', '20'); set('dup', '100'); set('exc', '380'); set('notret', '5');
    set('reasons', 'Wrong population, 20\nWrong outcome, 10'); set('studies', '5'); set('reports', '5');
    const svg = d.querySelector('[data-out] svg');
    const txt = svg ? [...svg.querySelectorAll('text')].map((t) => t.textContent).join(' ').replace(/\u00a0/g, ' ') : '';
    ok(svg && /Records screened \(n = 420\)/.test(txt) && /Reports sought for retrieval \(n = 40\)/.test(txt) && /assessed for eligibility \(n = 35\)/.test(txt), 'prisma diagram works out screened 420, sought 40, assessed 35');
    ok(/Wrong population \(n = 20\)/.test(txt), 'prisma shows exclusion reasons');
    ok(d.querySelector('[data-warn]').hidden, 'consistent numbers give no warning');
    set('reasons', 'Wrong population, 25\nWrong outcome, 10');
    ok(!d.querySelector('[data-warn]').hidden, 'numbers that do not add up give a warning');
    const cb = f.querySelector('[name="other"]'); cb.checked = true; cb.dispatchEvent(new w.Event('change', { bubbles: true }));
    set('web', '10'); set('osought', '6'); set('onotret', '1');
    ok(/other methods/.test(d.querySelector('[data-out] svg').textContent), 'other methods column appears');
  }

  // PICO
  {
    const { w, d, errors } = openTool('tools/pico/');
    ok(!errors.length, 'pico: script errors ' + errors.join(' | '));
    const f = d.querySelector('[data-tool] form');
    const set = (n, v) => setVal(w, f.querySelector(`[name="${n}"]`), v);
    set('p', 'adults with type 2 diabetes, T2DM'); set('i', 'metformin'); set('c', 'placebo'); set('o', 'HbA1c');
    const out = d.querySelector('[data-out]').textContent;
    ok(/In adults with type 2 diabetes, does metformin, compared with placebo, change HbA1c\?/.test(out), 'pico question sentence: ' + out.slice(0, 100));
    ok(/\("adults with type 2 diabetes" OR T2DM\)\s*AND \(metformin\)/.test(out) && !/HbA1c\)/.test(out.split('Search skeleton')[1] || ''), 'pico search skeleton leaves the outcome out by default');
    const fr = f.querySelector('[name="frame"]'); fr.value = 'pcc'; fr.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(f.querySelector('[data-field="i"]').hidden && !f.querySelector('[data-field="cn"]').hidden, 'PCC shows concept and hides intervention');
  }

  // Risk of bias
  {
    const { w, d, errors } = openTool('tools/risk-of-bias/');
    ok(!errors.length, 'rob: script errors ' + errors.join(' | '));
    const sels = [...d.querySelectorAll('[data-rob-grid] select[data-r="0"]')];
    ok(sels.length === 6, 'RoB 2 row has 5 domains plus overall');
    ['low', 'low', 'some', 'low', 'high'].forEach((v, i) => { sels[i].value = v; sels[i].dispatchEvent(new w.Event('change', { bubbles: true })); });
    const svg = d.querySelector('[data-out] svg');
    const filled = [...svg.querySelectorAll('circle')].filter((c) => c.getAttribute('fill') === '#b91c1c').length;
    ok(filled >= 2, 'overall is worked out as the worst domain (high)');
    d.querySelector('[data-rob-add]').click();
    ok(d.querySelectorAll('[data-rob-grid] tbody tr').length === 4, 'add a study (3 example trials + 1)');
    const tool = d.querySelector('[data-rob-tool]'); tool.value = 'robinsi'; tool.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(d.querySelectorAll('[data-rob-grid] select[data-r="0"]').length === 8, 'ROBINS-I row has 7 domains plus overall');
  }

  // worked examples, buttons and the preview-frame fallbacks
  {
    storage = {};
    const { w, d } = openTool('tools/prisma-flow/');
    const txt = [...d.querySelectorAll('[data-out] svg text')].map((t) => t.textContent).join(' ').replace(/\u00a0/g, ' ');
    ok(/Records screened \(n = 980\)/.test(txt) && /assessed for eligibility \(n = 154\)/.test(txt) && /Studies included in review \(n = 58\)/.test(txt), 'prisma opens with a worked example (980 screened, 154 assessed, 58 studies)');
    ok(d.querySelector('[data-warn]').hidden, 'the prisma example adds up');
    const f = d.querySelector('[data-tool] form');
    const clr = f.querySelector('[data-tool-reset]'); clr.click();
    ok(f.querySelector('[name="db"]').value === '' && f.querySelector('[name="reasons"]').value === '', 'Clear all empties every box');
    f.querySelector('[data-tool-example]').click();
    ok(f.querySelector('[name="db"]').value === '1250', 'Load example fills the example again');
    f.querySelector('button[type="submit"]').click();
    ok(d.querySelector('.tool-result').classList.contains('flash'), 'Draw diagram flashes the result');
    d.documentElement.classList.add('framed');
    d.querySelector('[data-copy-svg]').click();
    const code = d.querySelector('.tool-code');
    ok(code.classList.contains('open') && /^<svg/.test(code.querySelector('textarea').value), 'where copying is blocked, the SVG code is shown selected to copy by hand');
    ok(/blocked/.test(d.querySelector('[data-status]').textContent), 'and a short note says what to do');
    d.querySelector('[data-download]').click();
    ok(true, 'download button does not throw where downloads are unavailable');
  }
  {
    storage = {};
    const { d } = openTool('tools/pico/');
    ok(/In adults with type 2 diabetes, does SGLT2 inhibitors, compared with placebo, change hospitalisation for heart failure\?/.test(d.querySelector('[data-out]').textContent), 'pico opens with a worked example');
    d.querySelector('[data-copy]').click();
    ok(d.querySelector('.tool-code').classList.contains('open') && /^Question:/.test(d.querySelector('.tool-code textarea').value), 'pico copy falls back to selectable text');
  }
  {
    storage = {};
    const { d } = openTool('tools/risk-of-bias/');
    ok(d.querySelectorAll('[data-rob-grid] tbody tr').length === 3 && d.querySelectorAll('[data-out] svg circle[fill="#b91c1c"]').length >= 2, 'risk-of-bias chart opens with three example trials, one high risk');
    const bar = d.querySelector('.rob-bar .bar span');
    ok(bar && bar.style.width && bar.style.background, 'domain bars are sized through the style object');
    d.querySelector('[data-run]').click();
    ok(d.querySelector('.tool-result').classList.contains('flash'), 'Show chart flashes the result');
  }
  {
    storage = {};
    const { d } = openTool('tools/sample-size/', true);
    d.querySelector('[data-tool] form button[type="submit"]').click();
    ok(d.querySelector('.tool-result').classList.contains('flash') && /648/.test(d.querySelector('[data-out]').textContent), 'Calculate shows the result (648 total)');
  }
  // the tools work on the step pages themselves, not only on their own pages
  {
    storage = {};
    const page = (path, vendor) => { const t = openTool(path, vendor); ok(!t.errors.length, `${path}: script errors ${t.errors.join(' | ')}`); return t.d; };
    const s1 = page('journey/sampling/', true);
    ok(/648/.test(s1.querySelector('#tool [data-out]').textContent), 'sample size works inside the sampling step');
    const s2 = page('systematic-review/risk-of-bias/');
    ok(s2.querySelector('#tool [data-out] svg'), 'risk-of-bias chart works inside the review step');
    const s3 = page('systematic-review/question/');
    ok(s3.querySelector('[data-tool] [data-out]'), 'the PICO builder is embedded on the review question step');
    let embedded = 0;
    for (const p of all) {
      const raw = readFileSync(join(root, p, 'index.html'), 'utf8');
      if (!/data-tool="/.test(raw) || p.startsWith('tools/')) continue;
      embedded++;
      const needsVendor = /data-tool="sample-size"/.test(raw);
      ok(/assets\/tools\.js/.test(raw) && (!needsVendor || /sample_size_calculators\.js/.test(raw)), `${p}: embeds a tool but does not load its script`);
      const t = openTool(p, needsVendor);
      ok(!t.errors.length, `${p}: embedded tool script errors ${t.errors.join(' | ')}`);
      [...t.d.querySelectorAll('[data-tool]:not([data-tool="litsearch"]) [data-out]')].forEach((o) => ok(o.textContent.trim() || o.querySelector('svg'), `${p}: an embedded tool shows no result`));
      t.d.querySelectorAll('[data-tool="litsearch"] [data-lit-empty]').forEach((o) => ok(!o.hidden && /Press Search/.test(o.textContent), `${p}: the literature search says to press Search`));
    }
    console.log(`Tools embedded and working on ${embedded} guide pages.`);
  }

  // callouts link to tools
  {
    const { d } = open('journey/sampling/');
    ok(d.querySelector('#tool a[href*="tools/sample-size/"]'), 'sampling step links to the sample size tool');
    const sr = open('systematic-review/risk-of-bias/').d;
    ok(sr.querySelector('#tool a[href*="tools/risk-of-bias/"]'), 'risk of bias step links to the chart tool');
  }
  console.log('Tools checked: sample size, PRISMA flow, PICO, risk of bias.');
}

// 9b. One site: what used to be Pro sits in More detail folds
{
  const vendor = readFileSync(join(root, 'assets/vendor/sample_size_calculators.js'), 'utf8');
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const termsJs = readFileSync(join(root, 'assets/terms.js'), 'utf8');
  const termsData = readFileSync(join(root, 'assets/terms-data.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  for (const p of all) {
    const html = readFileSync(join(root, p, 'index.html'), 'utf8');
    ok(!html.includes('__TO_') && !html.includes('data-mode') && !/mode-switch|mode-choice/.test(html), `${p || 'home'}: a Beginner and Pro leftover`);
    ok(!/\b(Beginner|Pro) version\b/.test(html), `${p || 'home'}: the text still talks about a Beginner or Pro version`);
  }
  storage = {};

  // what a step page holds
  {
    const b = open('journey/sampling/').d;
    const order = [...b.querySelectorAll('article > section, article > details')].map((e) => e.id);
    ok(order[0] === 'subtasks' && b.querySelector('#step-tools #tool') && b.querySelector('#step-ai #ai'), 'the task list comes first with tools and AI grouped separately');
    ok(b.querySelector('#learn #mistakes') && b.querySelector('#learn #more-detail') && !b.querySelector('#learn').open, 'teaching lives in the closed Learn this step card');
    ok(b.querySelectorAll('#more-detail .decide li').length === 3 && /STROBE 10/.test(b.querySelector('#more-detail .items').textContent) && /CONSORT 2025 16a/.test(b.querySelector('#more-detail .items').textContent), 'more detail lists decisions and reporting items (STROBE 10, CONSORT 2025 16a): ' + b.querySelector('#more-detail .items').textContent);
    ok(['why', 'insights', 'tips', 'mistakes', 'by-design', 'references', 'example', 'more-detail'].every((id) => !b.getElementById(id) || (b.getElementById(id).matches('details') && !b.getElementById(id).open)), 'every explanation is a closed fold');
    ok(b.querySelector('.tool-guide'), 'the three-step tool guide is shown');
    ok(b.querySelector('[name="ratio"]') && b.querySelector('[name="icc"]') && /More detail/.test(b.querySelector('fieldset.adv legend').textContent), 'allocation ratio and cluster options sit under More detail');
    ok(b.querySelector('#example a[href*="examples/survey/"][href$="#sampling"]'), 'the step links to its part of the worked example');
    ok(/terms-data\.js/.test(readFileSync(join(root, 'journey/sampling/index.html'), 'utf8')), 'glossary hover is on step pages');
  }

  // glossary hover terms
  {
    const t = open('journey/sampling/');
    t.w.eval(termsData); t.w.eval(termsJs);
    const terms = [...t.d.querySelectorAll('dfn.term')];
    ok(terms.length >= 3 && terms.length <= 12, `sampling step underlines ${terms.length} glossary terms`);
    ok(terms.every((x) => x.getAttribute('data-def').length > 20 && t.d.getElementById(x.getAttribute('aria-describedby')) && x.tabIndex === 0), 'every term has a definition, a description link and can take focus');
    ok(terms.every((x) => !x.closest('a, label, h1, h2, h3, .tool-host, .checklist, summary')), 'terms are never inside links, headings, labels or tools');
    const names = terms.map((x) => x.textContent.toLowerCase());
    ok(new Set(names).size === names.length, 'each term is underlined once');
    ok(!t.errors.length, 'terms script: ' + t.errors.join(' | '));
    console.log(`Glossary hover: ${terms.length} terms on the sampling step, e.g. ${names.slice(0, 4).join(', ')}.`);
  }

  // sample size: unequal groups and clusters
  {
    const t = open('tools/sample-size/'); t.w.eval(vendor); t.w.eval(toolsJs);
    const f = t.d.querySelector('[data-tool] form');
    const set = (n, v) => { const e = f.querySelector(`[name="${n}"]`); e.value = v; fire(t.w, e, 'change'); };
    const n = t.w.SE.power.n_bin_sup(0.05, 0.2, 20, 30);
    set('ratio', '2');
    const total = 2 * n * 9 / 8, nc = Math.ceil(total / 3), ne = Math.ceil(total * 2 / 3);
    const lc = Math.ceil(nc / 0.9), le = Math.ceil(ne / 0.9);
    const out = t.d.querySelector('[data-out]').textContent;
    ok(out.includes(`Control${lc}`) && out.includes(`Experimental${le}`) && out.includes(`Total${(lc + le).toLocaleString('en-US')}`), `2:1 allocation gives ${lc} control and ${le} experimental: ${out.slice(0, 160)}`);
    set('ratio', '1'); set('m', '20'); set('icc', '0.05');
    const de = 1 + 19 * 0.05, c2 = Math.ceil(Math.ceil(n * de) / 0.9);
    ok(t.d.querySelector('[data-out]').textContent.includes(`Control${c2}`) && /design effect of 1\.95/.test(t.d.querySelector('[data-out]').textContent), `cluster design effect 1.95 gives ${c2} per group`);
    set('mode', 'prop'); set('prop_p', '50'); set('prop_d', '5'); set('conf', '1.96'); set('prop_N', ''); set('dropout', '10');
    const s2 = t.d.querySelector('[data-out]').textContent;
    ok(/750/.test(s2) && /834/.test(s2), 'survey with design effect 1.95 needs 750, 834 with 10% non-response: ' + s2.slice(0, 140));
    set('m', ''); set('icc', '');
    ok(/385/.test(t.d.querySelector('[data-out]').textContent), 'clearing the cluster fields brings back 385');
    ok(!t.errors.length, 'advanced sample size: ' + t.errors.join(' | '));
  }
  storage = {};

  // worked examples: every step present, linked, and the tool numbers match the real tools
  {
    for (const [slug, base, nSteps] of [['survey', 'journey', 18], ['review', 'systematic-review', 9]]) {
      const { d, errors } = open(`examples/${slug}/`);
      ok(!errors.length, `example ${slug}: ${errors.join(' | ')}`);
      const steps = [...d.querySelectorAll('.ex-step')];
      ok(steps.length === nSteps, `example ${slug} has ${steps.length} of ${nSteps} steps`);
      ok(steps.every((s) => s.querySelector('.ex-decided').textContent.trim() && s.querySelectorAll('.ex-filled > div').length >= 2), `example ${slug}: every step has a decision and what was written`);
      ok(steps.every((s) => s.querySelector(`h2 a[href*="${base}/"]`)), `example ${slug}: every step links to its page`);
      ok(d.querySelector('.ex-notice') && /made up/i.test(d.querySelector('.ex-notice').textContent), `example ${slug} says it is made up`);
      ok(steps.every((s) => s.querySelector('.ex-why') && s.querySelector('.ex-fold .item-chip') && s.querySelector('.ex-fold p').textContent.trim().length > 20), `example ${slug}: every step has the reasoning, and the expert note with reporting items in a fold`);
    }
    const ex = open('examples/survey/').d, rv = open('examples/review/').d;
    const exOut = (d, id) => [...d.querySelectorAll(`#${id} .ex-out li`)].map((l) => l.textContent);
    // sample size
    {
      const t = open('journey/sampling/'); t.w.eval(vendor); t.w.eval(toolsJs);
      const f = t.d.querySelector('[data-tool] form');
      const set = (n, v) => { const e = f.querySelector(`[name="${n}"]`); e.value = v; fire(t.w, e, 'change'); };
      set('mode', 'prop'); set('prop_p', '45'); set('prop_d', '5'); set('conf', '1.96'); set('prop_N', '1200'); set('dropout', '20');
      const o = t.d.querySelector('[data-out]');
      const lines = exOut(ex, 'sampling');
      ok(lines[0] === 'Sample size: ' + o.querySelectorAll('.tool-figs strong')[0].textContent && lines[1] === 'Before non-response: ' + o.querySelectorAll('.tool-figs strong')[1].textContent && lines[2] === o.querySelector('p').textContent, 'survey sample size in the example matches the tool: ' + lines.join(' / '));
    }
    storage = {};
    // PICO, both examples
    for (const [d, id, vals] of [[ex, 'research-question', { frame: 'peco', p: 'medical students', e: 'poor sleep quality', c: 'good sleep quality', o: 'high burnout' }], [rv, 'question', { frame: 'pico', p: 'university students, college students, undergraduates', i: 'exercise, physical activity, aerobic training, resistance training', c: 'usual care, waitlist, no exercise', o: 'depressive symptoms, depression' }]]) {
      const t = open('tools/pico/'); t.w.eval(toolsJs);
      const f = t.d.querySelector('[data-tool] form');
      ['p', 'i', 'e', 'cn', 'c', 'o', 'ctx', 'time'].forEach((n) => { const e = f.querySelector(`[name="${n}"]`); e.value = ''; });
      for (const [k, v] of Object.entries(vals)) { const e = f.querySelector(`[name="${k}"]`); e.value = v; fire(t.w, e, 'change'); }
      const q = t.d.querySelector('.tool-q').textContent, sk = t.d.querySelector('.tool-pre').textContent.replace(/\s+/g, ' ');
      const lines = exOut(d, id);
      ok(lines[0] === q && lines[1] === 'Search skeleton: ' + sk, `PICO in the ${id} example matches the tool: ${lines.join(' / ')}`);
      storage = {};
    }
    // PRISMA
    {
      const t = open('tools/prisma-flow/'); t.w.eval(toolsJs);
      const f = t.d.querySelector('[data-tool] form');
      const vals = { db: 1840, reg: 64, dup: 512, auto: '', rem: '', exc: 1296, notret: 4, reasons: 'Not randomised, 34\nNot university students, 19\nOutcome not depressive symptoms, 14\nConference abstract only, 9', studies: 14, reports: 16 };
      for (const [k, v] of Object.entries(vals)) { const e = f.querySelector(`[name="${k}"]`); e.value = v; fire(t.w, e); }
      const svg = [...t.d.querySelectorAll('[data-out] svg text')].map((x) => x.textContent).join(' ').replace(/\u00a0/g, ' ');
      const lines = exOut(rv, 'screening').join(' ');
      ok(/Records screened \(n = 1,392\)/.test(svg) && /\(n = 96\)/.test(svg) && /\(n = 92\)/.test(svg) && t.d.querySelector('[data-warn]').hidden, 'the review example counts give a PRISMA diagram with no warning');
      ok(/1,392/.test(lines) && /96/.test(lines) && /92/.test(lines) && /add up/.test(lines), 'the example reports the same totals as the diagram');
      storage = {};
    }
    // links from home and the examples hub
    const home = open('').d;
    ok(home.querySelectorAll('a.ex-card[href*="examples/"]').length === 2, 'home links to both walkthroughs');
    console.log('Worked examples checked: 2 walkthroughs, 27 steps, tool numbers match the tools.');
  }
}


// 12. Features built from similar sites: 2×2 table, timeline, hypotheses, pyramid, self-tests, PubMed, phases, templates, practice, progress
{
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const learnJs = readFileSync(join(root, 'assets/learn.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const withTools = (p) => { const t = open(p); try { t.w.eval(toolsJs); } catch (e) { t.errors.push('throw: ' + e.message); } return t; };
  const withLearn = (p) => { const t = open(p); try { t.w.eval(learnJs); } catch (e) { t.errors.push('throw: ' + e.message); } return t; };
  const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
  storage = {};
  // 2×2: diagnostic example (90, 30, 10, 270) gives sensitivity 90%, specificity 90%, PPV 75%, LR+ 9
  {
    const { w, d, errors } = withTools('tools/two-by-two/');
    ok(!errors.length, '2x2: script errors ' + errors.join(' | '));
    const val = (name) => { const td = [...d.querySelectorAll('[data-measure]')].find((x) => x.getAttribute('data-measure').startsWith(name)); return td ? td.textContent : ''; };
    const ci = (name) => { const td = [...d.querySelectorAll('[data-measure]')].find((x) => x.getAttribute('data-measure').startsWith(name)); return td ? td.nextElementSibling.textContent : ''; };
    ok(val('Sensitivity') === '90%' && val('Specificity') === '90%' && val('Positive predictive value') === '75%' && val('Positive likelihood ratio') === '9.00', `2x2 diagnostic example: sens ${val('Sensitivity')}, spec ${val('Specificity')}, PPV ${val('Positive predictive value')}, LR+ ${val('Positive likelihood ratio')}`);
    // Wilson 95% CI for 90/100 is 82.6% to 94.5%
    ok(ci('Sensitivity') === '82.6% to 94.5%', '2x2 Wilson CI for 90/100: ' + ci('Sensitivity'));
    ok(d.querySelector('[data-col="1"]').textContent === 'Disease present' && d.querySelector('[data-row="1"]').textContent === 'Test positive', '2x2 labels match the diagnostic layout');
    const f = d.querySelector('[data-tool] form');
    // prevalence 5%: PPV = 0.9*0.05 / (0.9*0.05 + 0.1*0.95) = 32.1%
    const prev = f.querySelector('[name="prev"]'); prev.value = '5'; fire(w, prev);
    ok(val('Positive predictive value (at 5% prevalence)') === '32.1%', '2x2 PPV at 5% prevalence: ' + val('Positive predictive value'));
    // cohort: 30/100 vs 15/100 gives RR 2.00 (1.15 to 3.48), RD 15 points, NNH 7
    const mode = f.querySelector('[name="mode"]'); mode.value = 'cohort'; fire(w, mode, 'change');
    for (const [k, v] of Object.entries({ a: 30, b: 70, c: 15, d: 85 })) { const e = f.querySelector(`[name="${k}"]`); e.value = String(v); fire(w, e); }
    ok(val('Risk ratio') === '2.00' && ci('Risk ratio') === '1.15 to 3.48', `2x2 cohort RR: ${val('Risk ratio')} (${ci('Risk ratio')})`);
    ok(val('Risk difference') === '15.0 points' && val('Number needed to harm') === '7', `2x2 cohort RD ${val('Risk difference')}, NNH ${val('Number needed to harm')}`);
    ok(d.querySelector('[data-row="1"]').textContent === 'Exposed or treated' && f.querySelector('[data-show-mode="diag"]').hidden, '2x2 cohort relabels the rows and hides prevalence');
    // case-control: OR only, (40*80)/(60*20) = 2.67
    mode.value = 'cc'; fire(w, mode, 'change');
    for (const [k, v] of Object.entries({ a: 40, b: 20, c: 60, d: 80 })) { const e = f.querySelector(`[name="${k}"]`); e.value = String(v); fire(w, e); }
    ok(val('Odds ratio') === '2.67' && !val('Risk ratio'), `2x2 case-control gives the OR (${val('Odds ratio')}) and no RR`);
    // zero cell: 0.5 added and said so
    const a = f.querySelector('[name="a"]'); a.value = '0'; fire(w, a);
    ok(/0\.5 was added/.test(d.querySelector('[data-out]').textContent), '2x2 zero cell gets the 0.5 correction note');
    // a bad cell shows a message, not NaN
    a.value = '-3'; fire(w, a);
    ok(/whole number/.test(d.querySelector('[data-out]').textContent) && !/NaN/.test(d.querySelector('[data-out]').textContent), '2x2 rejects a negative count');
    storage = {};
  }
  // timeline: example plan fits the deadline, editing weeks moves the dates, a long plan warns
  {
    const { w, d, errors } = withTools('tools/timeline/');
    ok(!errors.length, 'timeline: script errors ' + errors.join(' | '));
    const rows = () => [...d.querySelectorAll('.tl-table tbody tr')];
    ok(rows().length === 18 && /^10 Jan 2027$/.test(rows()[0].children[2].textContent), `timeline example: ${rows().length} rows from ${rows()[0]?.children[2].textContent}`);
    ok(d.querySelector('[data-warn]').hidden, 'timeline example ends by the deadline');
    const total = [...d.querySelectorAll('[data-w]')].reduce((n, e) => n + +e.value, 0);
    ok(total === 49, 'timeline example spreads 49 weeks: ' + total);
    const w1 = d.querySelector('[data-w="0"]'); w1.value = '30'; fire(w, w1);
    ok(!d.querySelector('[data-warn]').hidden && /after your deadline/.test(d.querySelector('[data-warn]').textContent), 'timeline warns when the plan runs past the deadline');
    ok(rows()[1].children[2].textContent === '8 Aug 2027', 'step 2 starts after 30 weeks: ' + rows()[1].children[2].textContent);
    const pw = d.querySelector('[name="pw"]'); pw.value = 'systematic-review'; fire(w, pw, 'change');
    ok(rows().length === 9 && d.querySelector('[data-warn]').hidden, 'timeline switches to the 9 review steps and refits the weeks');
    storage = {};
  }
  // PICO hypotheses
  {
    const { d } = withTools('tools/pico/');
    d.querySelector('[data-tool] [data-copy]').click();
    ok(/Null hypothesis \(H0\): In adults with type 2 diabetes/.test(d.querySelector('.tool-code textarea').value), 'PICO copy text holds the hypotheses');
    ok(/does not differ between SGLT2 inhibitors and placebo/.test(d.querySelector('[data-hyp="h0"]')?.textContent || ''), 'PICO builder adds a null hypothesis: ' + d.querySelector('[data-hyp="h0"]')?.textContent);
    
    storage = {};
  }
  // Pyramid on the designs hub, and on each design page
  {
    const hub = open('designs/').d;
    ok(hub.querySelectorAll('#pyramid .tier').length === 8 && hub.querySelector('#pyramid .tier-2 a[href*="designs/rct/"]'), 'designs hub shows an 8-tier pyramid with links');
    ok(hub.querySelectorAll('.off-pyramid li').length === 7, 'designs hub lists 7 designs off the pyramid');
    const rct = open('designs/rct/').d;
    ok(rct.querySelector('#evidence .tier.here.tier-2') && /level 2 of 8/.test(rct.querySelector('#evidence .hint').textContent), 'the RCT page marks level 2 on its pyramid');
    const q = open('designs/qualitative/').d;
    ok(/Not on the pyramid/.test(q.querySelector('#evidence').textContent) && !q.querySelector('#evidence .tier'), 'the qualitative page explains why it is not on the pyramid');
  }
  // Self-tests: on every design page, feedback on pick, score saved, shown on My progress
  {
    let n = 0;
    for (const p of all.filter((x) => /^designs\/[^/]+\/$/.test(x))) {
      const html = readFileSync(join(root, p, 'index.html'), 'utf8');
      ok(/id="self-test"/.test(html) && /id="find-studies"/.test(html) && /id="evidence"/.test(html), `${p}: self-test, PubMed and evidence sections`);
      n++;
    }
    ok(n === 17, 'design pages checked for the new sections: ' + n);
    const t = withLearn('designs/cohort/');
    ok(!t.errors.length, 'learn.js on a design page: ' + t.errors.join(' | '));
    const qs = [...t.d.querySelectorAll('#self-test .mcq-q')];
    ok(qs.length === 2, 'cohort self-test has 2 questions');
    const wrong = qs[0].querySelector(`input[value="${(+qs[0].dataset.a + 1) % 4}"]`); wrong.checked = true; fire(t.w, wrong, 'change');
    ok(qs[0].classList.contains('wrong') && !qs[0].querySelector('.mcq-why').hidden && /Not quite/.test(qs[0].querySelector('.mcq-why').textContent), 'a wrong pick shows "Not quite" and the reason');
    ok(qs[0].querySelector('label.is-right input').value === qs[0].dataset.a, 'a wrong pick also marks the right option');
    for (const q of qs) { const r = q.querySelector(`input[value="${q.dataset.a}"]`); r.checked = true; fire(t.w, r, 'change'); }
    ok(/2 of 2 right\. Passed/.test(t.d.querySelector('[data-mcq-score]').textContent), 'all right says passed: ' + t.d.querySelector('[data-mcq-score]').textContent);
    t.save();
    ok(JSON.parse(storage['rs.tests'])['designs/cohort'].right === 2, 'the score is saved');
    const pr = withLearn('progress/');
    const li = pr.d.querySelector('[data-tkey="designs/cohort"]');
    ok(li.classList.contains('done') && /Passed, 2 of 2/.test(li.textContent), 'My progress shows the passed self-test');
    ok(/1 of \d+ self-tests passed/.test(pr.d.querySelector('[data-progress-sum]').textContent), 'progress summary: ' + pr.d.querySelector('[data-progress-sum]').textContent);
    storage = {};
  }
  // PubMed link follows the topic
  {
    const t = withLearn('designs/case-control/');
    const inp = t.d.querySelector('[data-pubmed] input'); inp.value = 'bladder cancer'; fire(t.w, inp);
    const href = t.d.querySelector('[data-pubmed-link]').href;
    ok(href.startsWith('https://pubmed.ncbi.nlm.nih.gov/?term=') && decodeURIComponent(href.split('term=')[1]) === '(bladder cancer) AND case-control studies[mh]', 'PubMed link: ' + decodeURIComponent(href.split('term=')[1]));
  }
  // Phases on the journey, reading time on steps
  {
    const j = open('journey/').d;
    const stages = [...j.querySelectorAll('details[data-route-stage]')];
    ok(stages.length === 4 && j.querySelectorAll('[data-route-stage] .tile').length === 18, 'journey groups the same 18 steps under four stages');
    ok(stages.every((stage) => !stage.open), 'the stage lists are collapsed at first load');
    const st = open('journey/ethics/').d;
    ok(/Plan the study/.test(st.querySelector('.eyebrow').textContent), 'an ethics step shows the plan stage');
  }
  // Templates: page, step embeds, copy works
  {
    const t = withLearn('templates/');
    ok(t.d.querySelectorAll('.tpl').length === 9, 'templates page has 9 templates');
    for (const id of ['sap', 'dmp', 'ai-disclosure']) ok(t.d.getElementById('tpl-' + id), `template ${id} is on the templates page`);
    ok(open('journey/analysis-plan/').d.querySelector('#templates textarea#tpl-sap') && open('journey/analysis-plan/').d.querySelector('#templates textarea#tpl-dmp') && open('journey/journal-submission/').d.querySelector('#templates textarea#tpl-ai-disclosure') && open('journey/team/').d.querySelector('#templates textarea#tpl-authorship-agreement'), 'the new templates sit on their steps, and the authorship agreement on step 00');
    let copied = '';
    Object.defineProperty(t.w.navigator, 'clipboard', { value: { writeText: (x) => { copied = x; return Promise.resolve(); } }, configurable: true });
    t.d.querySelector('[data-copy-from="tpl-response-to-reviewers"]').click();
    ok(/^Dear Editor,/.test(copied) && /Comment 1\.1/.test(copied), 'Copy template copies the response-to-reviewers text');
    const pr = open('journey/peer-review/').d;
    ok(pr.querySelector('#templates textarea#tpl-response-to-reviewers'), 'the peer review step embeds the response-to-reviewers template');
  }
  // Practice page
  {
    const t = withLearn('practice/');
    ok(t.d.querySelectorAll('.practice').length === 2 && t.d.querySelectorAll('.practice .mcq-q').length === 8, 'practice page: 2 abstracts, 8 questions');
    ok(/made up for practice/.test(t.d.querySelector('.callout').textContent), 'practice abstracts are labelled as made up');
  }
  // Credits list the four sites
  {
    const c = open('credits/').d;
    ok(c.querySelectorAll('#similar-sites .site-card').length === 4, 'credits list the four similar sites');
  }
  console.log('Similar-site features checked: 2×2 table, timeline, hypotheses, pyramid, self-tests on 17 design pages, PubMed links, phases, templates, practice, progress.');
}


// 13. Subtasks in depth, where am I, smarter timeline, project file and Google Drive
{
  const workJs = readFileSync(join(root, 'assets/work.js'), 'utf8');
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const driveJs = readFileSync(join(root, 'assets/drive.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const withWork = (p) => open(p);
  const clip = (w) => { const c = { text: '' }; Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: (x) => { c.text = x; return Promise.resolve(); } }, configurable: true }); return c; };
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const settle = async () => { for (let i = 0; i < 30; i++) await tick(); };
  const checks = [];
  storage = {};
  // every subtask is labelled with its kind
  {
    let steps = 0;
    for (const key of Object.keys(SUBS)) {
      const d = open(`${key}/`).d;
      ok([...d.querySelectorAll('#subtasks .plan-k')].every((e) => /^(Do|Search|Write|Check|Ask)$/.test(e.textContent)) && d.querySelectorAll('#subtasks .plan-k').length === SUBS[key].length, `${key}: every subtask is labelled Do, Search, Write, Check or Ask`);
      ok([...d.querySelectorAll('.sub[data-sub]')].map((li) => li.getAttribute('data-sub')).join() === SUBS[key].join(), `${key}: the page and fit-data.js list the same subtasks`);
      steps++;
    }
    ok(steps === 27, 'subtask kinds checked on 27 step pages: ' + steps);
    checks.push(`subtask kinds on ${steps} step pages`);
  }
  // the topic fills the searches, a tick is saved and lowers the time left
  {
    const t = withWork('journey/literature-review/');
    ok(!t.errors.length, 'subtasks: script errors ' + t.errors.join(' | '));
    const a = t.d.querySelector('#subtasks [data-q-link="pubmed"]');
    ok(a.href === 'https://pubmed.ncbi.nlm.nih.gov/' && a.classList.contains('is-waiting'), 'before a topic, the search link opens PubMed itself');
    const top = t.d.querySelector('#subtasks [data-topic]'); top.value = 'type 2 diabetes'; fire(t.w, top);
    ok(/type 2 diabetes/.test(decodeURIComponent(a.href.split('term=')[1] || '')), 'topic fills the PubMed search: ' + a.href);
    ok(/^Typical time: 2 to 4 weeks$/.test(t.d.querySelector('[data-time-left]').textContent), 'typical time before any tick: ' + t.d.querySelector('[data-time-left]').textContent);
    const boxes = [...t.d.querySelectorAll('#subtasks [data-sub-done]')];
    const half = boxes.length / 2;
    boxes.slice(0, Math.floor(half)).forEach((b) => { b.checked = true; fire(t.w, b, 'change'); });
    t.save();
    ok(t.d.querySelector('[data-subs-count]').textContent === `${Math.floor(half)} of ${boxes.length} done`, 'count ' + t.d.querySelector('[data-subs-count]').textContent);
    ok(/^Time left for this step: about .+ \(typical 2 to 4 weeks\)$/.test(t.d.querySelector('[data-time-left]').textContent), 'ticks lower the time left: ' + t.d.querySelector('[data-time-left]').textContent);
    ok(Object.values(JSON.parse(storage['rs.sub'])['journey/literature-review']).filter((m) => m.d).length === Math.floor(half) && JSON.parse(storage['rs.topic']) === 'type 2 diabetes', 'ticks and topic are saved');
    ok(open('journey/').d.querySelector('.tile[data-key="journey/literature-review"]').classList.contains('is-partly'), 'a half-done list marks the step partly done on the journey overview');
    const again = withWork('journey/literature-review/');
    ok(again.d.querySelectorAll('#subtasks [data-sub-done]:checked').length === Math.floor(half) && again.d.querySelector('#subtasks [data-topic]').value === 'type 2 diabetes', 'ticks and topic come back on reload');
    checks.push('subtask ticks, topic search and time left');
    storage = {};
  }
  // the review request
  {
    const t = withWork('journey/data-gathering/');
    const box = t.d.querySelector('[data-subs]');
    const ta = box.querySelector('[data-sub-text]'); ta.value = 'Recruited 120 of 200 participants so far; 3 deviations logged.'; fire(t.w, ta);
    const c = clip(t.w);
    { const tk = box.querySelector('[data-ai-ok]'); tk.checked = true; fire(t.w, tk, 'change'); }
    box.querySelector('[data-subs-ai]').click();
    await settle();
    ok(/Subtasks and my work:\n1\. /.test(c.text) && /Recruited 120 of 200/.test(c.text) && /Locked dataset/.test(c.text) && /\(nothing written yet\)/.test(c.text), 'the review request holds every subtask, the work and the output');
    ok(/Copied/.test(box.querySelector('[data-status]').textContent), 'copy says it copied');
    checks.push('the review request');
    storage = {};
  }
  // where am I
  {
    storage = { 'rs.sub': seedSub({ 'journey/team': 1, 'journey/research-question': 1, 'journey/literature-review': 1, 'journey/study-design': 0.5, 'journey/data-gathering': 1 }) };
    const t = withWork('where-am-i/');
    ok(!t.errors.length, 'where: script errors ' + t.errors.join(' | '));
    const out = t.d.querySelector('[data-where-out]');
    ok(/Step 03: /.test(out.querySelector('.where-now')?.textContent || ''), 'where: the first unfinished step is the current one: ' + out.querySelector('.where-now')?.textContent);
    ok(/4 of 18 steps done, 1 partly done/.test(out.textContent), 'where: counts done and partly done: ' + out.textContent.slice(0, 200));
    ok(/Done out of order/.test(out.textContent) && /ethics/i.test(out.querySelector('.tool-warn')?.textContent || ''), 'where: data gathering before ethics approval is flagged');
    ok(/saves about \d+ weeks/.test(out.querySelector('.where-time').textContent), 'where: shows the weeks saved: ' + out.querySelector('.where-time').textContent);
    const li = t.d.querySelector('.where-item[data-key="journey/study-design"]');
    ok(/of \d+ subtasks ticked/.test(li.querySelector('[data-where-state]').textContent), 'where: a half-ticked step shows its count: ' + li.querySelector('[data-where-state]').textContent);
    ok(t.d.querySelector('.where-item[data-key="journey/team"] [data-where-done]').hidden && !t.d.querySelector('.where-item input[type=radio]'), 'where: a done step has no button, and there are no separate answers');
    const btn = li.querySelector('[data-where-done]');
    btn.click();
    ok(/Step 03: /.test(out.querySelector('.where-now').textContent), 'where: marking a step done needs a second press');
    btn.click(); t.save();
    ok(/Step 04: /.test(out.querySelector('.where-now').textContent), 'where: marking a step done moves the current step: ' + out.querySelector('.where-now').textContent);
    ok(Object.values(JSON.parse(storage['rs.sub'])['journey/study-design']).length === SUBS['journey/study-design'].length && !storage['rs.where'], 'where: it ticks every subtask of the step and keeps no second answer');
    ok(open('journey/study-design/').d.querySelectorAll('[data-sub-done]:checked').length === SUBS['journey/study-design'].length, 'where: the step page shows those ticks');
    checks.push('where am I: current step, out-of-order warning, time saved, mark a step done');
    storage = {};
  }
  // timeline counts work done
  {
    storage = { 'rs.sub': seedSub({ 'journey/team': 1, 'journey/research-question': 0.5 }) };
    const t = open('tools/timeline/'); try { t.w.eval(toolsJs); } catch (e) { t.errors.push('throw: ' + e.message); }
    ok(!t.errors.length, 'timeline credit: script errors ' + t.errors.join(' | '));
    const rows = [...t.d.querySelectorAll('.tl-table tbody tr')];
    ok(rows.length === 18 && rows[0].classList.contains('is-done') && /Done/.test(rows[0].textContent) && t.d.querySelector('[data-w="0"]').value === '0', 'timeline: 18 steps; a done step takes 0 weeks and shows Done');
    ok(/1 step done, 1 partly done/.test(t.d.querySelector('.tool-result')?.textContent || t.d.body.textContent), 'timeline: the summary counts work done');
    const cr = t.d.querySelector('[name="credit"]'); cr.checked = false; fire(t.w, cr, 'change');
    ok(+t.d.querySelector('[data-w="0"]').value > 0 && !t.d.querySelector('.tl-table tbody tr.is-done'), 'timeline: unticking "count my work" plans every step from scratch');
    checks.push('timeline credit for done and partly done steps');
    storage = {};
  }
  // project file: Drive switched off, backup, copy, Claude, and Drive with a mock Google
  {
    const cfg = readFileSync(join(root, 'assets/config.js'), 'utf8');
    const q = SUBS['journey/research-question'];
    const work = { 'journey/research-question': Object.fromEntries(q.map((id, i) => [id, i === 0 ? { d: 1, t: 'Does early mobilisation shorten stay after hip fracture surgery?', o: 'Sara' } : { d: 1 }])) };
    const seed = { 'rs.sub': JSON.stringify(work), 'rs.theme': '"dark"' };
    storage = { ...seed };
    const off = open('progress/'); try { off.w.eval(cfg); off.w.eval(driveJs); } catch (e) { off.errors.push('throw: ' + e.message); }
    ok(!off.errors.length, 'project file: script errors ' + off.errors.join(' | '));
    ok(!off.d.querySelector('[data-drive-off]').hidden && off.d.querySelector('[data-drive-save]').disabled, 'Drive: with no sign-in key the page says so and the buttons are off');
    const c = clip(off.w);
    off.d.querySelector('[data-copy-all]').click(); await settle();
    ok(/Step 01: .+\(Done\)\. Output: Question sheet/.test(c.text) && /\[x\] 01\.1 .+\(owner: Sara\)\n\s+Does early mobilisation/.test(c.text), 'copy all: lists steps with state, output, subtasks, owner and work: ' + c.text.slice(0, 260));
    { const tk = off.d.querySelector('#use-ai [data-ai-ok]'); tk.checked = true; fire(off.w, tk, 'change'); }
    off.d.querySelector('[data-claude-all]').click(); await settle();
    ok(/which step I am really at/.test(c.text) && /early mobilisation/.test(c.text), 'whole-project request for Claude holds the project');
    const P = off.w.RS_project, b = P.bundle();
    ok(b.app === 'researchsteps' && b.data['rs.sub'] && !b.data['rs.theme'], 'backup bundle holds the progress keys and not the theme choice');
    let threw = ''; try { P.restore({ app: 'other', data: {} }); } catch (e) { threw = e.message; }
    ok(/not a researchsteps file/.test(threw), 'backup: a foreign file is refused');
    const n = P.restore({ app: 'researchsteps', data: { 'rs.topic': '"asthma"', 'rs.bad': 'not json', 'evil': '"x"' } });
    ok(n === 1 && off.w.localStorage.getItem('rs.topic') && !off.w.localStorage.getItem('rs.bad') && !off.w.localStorage.getItem('evil') && !off.w.localStorage.getItem('rs.sub') && off.w.localStorage.getItem('rs.theme') === '"dark"', 'backup: restore keeps valid rs keys only, replaces progress and keeps the theme choice');
    // Google Drive with a mock Google sign-in and Drive API
    storage = { ...seed };
    const t = open('progress/');
    const calls = [], files = {};
    let nextId = 1, tokens = 0;
    t.w.google = { accounts: { oauth2: { initTokenClient: (o) => ({ requestAccessToken: () => { tokens++; ok(o.scope === 'https://www.googleapis.com/auth/drive.file', 'Drive asks only for the drive.file permission'); o.callback({ access_token: 'tok' }); } }) } } };
    const resp = (body, type = 'application/json') => ({ ok: true, status: 200, headers: { get: () => type }, json: async () => body, text: async () => (typeof body === 'string' ? body : JSON.stringify(body)) });
    t.w.fetch = async (url, o = {}) => {
      calls.push({ url, method: o.method, body: o.body, auth: o.headers && o.headers.Authorization });
      const u = new URL(url);
      if (u.pathname === '/drive/v3/files' && o.method === 'GET') {
        const q = u.searchParams.get('q'); const name = /name='([^']+)'/.exec(q)[1];
        const f = Object.values(files).find((x) => x.name === name);
        return resp({ files: f ? [{ id: f.id, name: f.name, webViewLink: f.link }] : [] });
      }
      if (u.pathname === '/drive/v3/files' && o.method === 'POST') { const m = JSON.parse(o.body); const id = 'f' + nextId++; files[id] = { id, name: m.name, mime: m.mimeType }; return resp({ id }); }
      const up = /^\/upload\/drive\/v3\/files(?:\/(\w+))?$/.exec(u.pathname);
      if (up) {
        const meta = JSON.parse(o.body.split('\r\n\r\n')[1].split('\r\n--')[0]);
        const content = o.body.split('\r\n\r\n')[2].split('\r\n--')[0];
        let id = up[1];
        if (!id) { id = 'f' + nextId++; files[id] = { id, name: meta.name, mime: meta.mimeType, parents: meta.parents }; }
        files[id].content = content;
        if (files[id].mime === 'application/vnd.google-apps.document') files[id].link = 'https://docs.google.com/document/d/' + id + '/edit';
        return resp({ id, webViewLink: files[id].link });
      }
      const get = /^\/drive\/v3\/files\/(\w+)$/.exec(u.pathname);
      if (get && u.searchParams.get('alt') === 'media') return resp(files[get[1]].content, 'text/plain');
      return { ok: false, status: 404, headers: { get: () => 'application/json' }, json: async () => ({}), text: async () => '' };
    };
    try { t.w.eval(cfg.replace(/googleClientId:\s*''/, "googleClientId: 'test-client.apps.googleusercontent.com'")); t.w.eval(driveJs); } catch (e) { t.errors.push('throw: ' + e.message); }
    ok(!t.errors.length, 'Drive: script errors ' + t.errors.join(' | '));
    ok(t.d.querySelector('[data-drive-off]').hidden && !t.d.querySelector('[data-drive-save]').disabled, 'Drive: with a sign-in key the buttons are on');
    t.d.querySelector('[data-drive-save]').click(); await settle();
    const st = t.d.querySelector('[data-drive-status]');
    const list = Object.values(files);
    const folder = list.find((f) => f.mime === 'application/vnd.google-apps.folder'), json = list.find((f) => f.name === 'researchsteps-data.json'), doc = list.find((f) => f.mime === 'application/vnd.google-apps.document');
    ok(folder && folder.name === 'researchsteps' && json && json.parents[0] === folder.id && doc && doc.parents[0] === folder.id, 'Drive save: makes a researchsteps folder with the data file and a Google Doc: ' + JSON.stringify(list.map((f) => f.name)));
    ok(json && JSON.parse(json.content).data['rs.sub'] === seed['rs.sub'], 'Drive save: the data file holds the progress');
    ok(doc && /<h3>Step 01: [^<]+<\/h3>/.test(doc.content) && /early mobilisation/.test(doc.content) && /<i>\(Sara\)<\/i>/.test(doc.content), 'Drive save: the Google Doc shows each step, its subtasks, the owner and the work');
    ok(/Saved to Google Drive at \d\d:\d\d/.test(st.textContent) && st.querySelector('a[href^="https://docs.google.com/document/d/"]'), 'Drive save: says when and links the document: ' + st.textContent);
    ok(calls.every((x) => x.auth === 'Bearer tok') && tokens === 1, 'Drive: every call carries the sign-in token, asked for once');
    const before = Object.keys(files).length;
    t.d.querySelector('[data-drive-save]').click(); await settle();
    ok(Object.keys(files).length === before && calls.some((x) => x.method === 'PATCH'), 'Drive save again: updates the same files instead of making new ones');
    // load: change local progress, then load the Drive copy back
    t.w.localStorage.setItem('rs.sub', '{}');
    const lb = t.d.querySelector('[data-drive-load]');
    lb.click(); await settle();
    ok(/Press the button again/.test(st.textContent) && t.w.localStorage.getItem('rs.sub') === '{}', 'Drive load: finds the copy and asks before replacing');
    lb.click(); await settle();
    ok(t.w.localStorage.getItem('rs.sub') === seed['rs.sub'], 'Drive load: second press restores the saved progress');
    // an API error is shown, not swallowed
    t.w.fetch = async () => ({ ok: false, status: 403, headers: { get: () => 'application/json' }, json: async () => ({}), text: async () => '' });
    t.d.querySelector('[data-drive-save]').click(); await settle();
    ok(/error 403/.test(st.textContent), 'Drive: an error from Google is shown with its code: ' + st.textContent);
    checks.push('project file: backup, restore checks, copy, Claude request, Drive save, update and load (mock Google)');
    storage = {};
  }
  console.log('Work features checked: ' + checks.join('; ') + '.');
}

// Guides: one made-up project per design; tool numbers re-run through the real tools
{
  const repo = join(root, '..');
  const { guides } = await import(join(repo, 'content/guides.mjs'));
  const { guideOut } = await import(join(repo, 'content/guides-out.mjs'));
  const { designs } = await import(join(repo, 'content/designs.mjs'));
  const { runGuideTool } = await import(join(repo, 'scripts/guide-run.mjs'));
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8'), vendor = readFileSync(join(root, 'assets/vendor/sample_size_calculators.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  ok(guides.length === designs.length && designs.every((d) => guides.some((g) => g.design === d.slug)), `one guide for every design (${guides.length} guides, ${designs.length} designs)`);
  ok(new Set(guides.map((g) => g.field)).size === guides.length, 'every guide is in a different field');
  let runs = 0;
  for (const v of ['']) {
    const hub = open(`${v}guides/`).d;
    ok(hub.querySelectorAll('a.gd-card').length === guides.length, `${v}guides hub lists every guide`);
    ok(hub.querySelector('#site-nav a[aria-current="page"]')?.textContent.trim() === 'Library', `${v}guides hub marks Library in the top bar`);
    for (const g of guides) {
      const d = designs.find((x) => x.slug === g.design);
      const { d: doc, errors } = open(`${v}guides/${g.slug}/`);
      ok(!errors.length, `${v}guide ${g.slug}: ${errors.join(' | ')}`);
      const steps = [...doc.querySelectorAll('.gd-step')];
      ok(steps.length === d.keySteps.length && doc.querySelectorAll('.gd-strip a').length === d.keySteps.length, `${v}guide ${g.slug}: ${steps.length} steps for ${d.keySteps.length} key steps`);
      ok(steps.every((s, k) => s.querySelector('.gd-did').textContent.trim() && s.querySelector(`a[href*="designs/${d.slug}/"][href$="#key-${k + 1}"]`) && [...s.querySelectorAll('details.qhelp:not([open]) > summary')].some((x) => x.textContent === 'Why this way?')), `${v}guide ${g.slug}: every step says what was done, links its key step and hides the why`);
      ok(/Made-up project/.test(doc.querySelector('.gd-notice')?.textContent || ''), `${v}guide ${g.slug} says it is made up`);
      ok(!!g.gap === !!doc.querySelector('details#gap.qa'), `${v}guide ${g.slug}: the gap note is shown when there is one`);
      g.steps.forEach((st, k) => {
        if (!st.tool) return;
        const shown = [...steps[k].querySelectorAll('.gd-out li')].map((l) => l.textContent);
        ok(JSON.stringify(shown) === JSON.stringify(guideOut[`${g.slug}#${k}`]), `${v}guide ${g.slug} step ${k + 1}: the page shows the stored tool result`);
        ok(steps[k].querySelector(`a[href*="tools/${st.tool.slug}/"]`), `${v}guide ${g.slug} step ${k + 1}: links to the tool`);
      });
    }
    const dp = open(`${v}designs/rct/`).d;
    ok(dp.querySelector('.page-head a[href*="guides/vaccine-sms-trial/"]'), `${v}design page links to its guide`);
  }
  for (const g of guides) g.steps.forEach((st, k) => {
    if (!st.tool) return;
    const t = open(`tools/${st.tool.slug}/`);
    try { if (st.tool.slug === 'sample-size') t.w.eval(vendor); t.w.eval(toolsJs); } catch (e) { t.errors.push('throw: ' + e.message); }
    const got = runGuideTool(t.w, t.d, st.tool);
    ok(JSON.stringify(got) === JSON.stringify(guideOut[`${g.slug}#${k}`]), `guide ${g.slug} step ${k + 1}: the real tool gives the stored result. Got ${got.join(' / ')}`);
    ok(!/Warning/.test(got.join(' ')), `guide ${g.slug} step ${k + 1}: the tool raised a warning: ${got.join(' / ')}`);
    runs++; storage = {};
  });
  // hub filter
  {
    const t = open('guides/');
    const inp = t.d.querySelector('[data-filter-cards]');
    inp.value = 'neurology'; fire(t.w, inp);
    const vis = [...t.d.querySelectorAll('a.gd-card')].filter((c) => !c.hidden);
    ok(vis.length === 1 && /Guillain/.test(vis[0].textContent), 'guides filter finds the neurology guide');
    ok([...t.d.querySelectorAll('[data-filter-group]')].filter((s) => !s.hidden).length === 1, 'guides filter hides empty groups');
    inp.value = 'zzzz'; fire(t.w, inp);
    ok(!t.d.querySelector('[data-filter-empty]').hidden, 'guides filter says when nothing matches');
  }
  // new tool behaviour: kappa, outcome direction, cost-effectiveness
  {
    const t = open('tools/two-by-two/'); t.w.eval(toolsJs);
    const k = runGuideTool(t.w, t.d, { slug: 'two-by-two', in: [['', 'mode', 'agree'], ['', 'a', '40'], ['', 'b', '10'], ['', 'c', '5'], ['', 'd', '145']] });
    ok(k[0].startsWith("Cohen's kappa: 0.79") && /Observed agreement: 92.5%/.test(k[1]) && /Disagreements to resolve: 15/.test(k[3]), 'kappa: 0.79 with 92.5% agreement and 15 disagreements: ' + k.join(' / '));
    storage = {};
    const g = open('tools/two-by-two/'); g.w.eval(toolsJs);
    const good = runGuideTool(g.w, g.d, { slug: 'two-by-two', in: [['', 'mode', 'cohort'], ['', 'goal', 'good'], ['', 'a', '80'], ['', 'b', '20'], ['', 'c', '60'], ['', 'd', '40']] });
    ok(good.some((l) => l.startsWith('Number needed to treat (NNT): 5')), 'a wanted outcome that rises gives an NNT, not an NNH: ' + good.join(' / '));
    storage = {};
    const b = open('tools/two-by-two/'); b.w.eval(toolsJs);
    const bad = runGuideTool(b.w, b.d, { slug: 'two-by-two', in: [['', 'mode', 'cohort'], ['', 'goal', 'bad'], ['', 'a', '80'], ['', 'b', '20'], ['', 'c', '60'], ['', 'd', '40']] });
    ok(bad.some((l) => l.startsWith('Number needed to harm (NNH): 5')), 'an event to prevent that rises gives an NNH');
    storage = {};
    const c = open('tools/cost-effect/'); c.w.eval(toolsJs);
    const ce = runGuideTool(c.w, c.d, { slug: 'cost-effect', in: [['', 'newName', 'Nurse-led clinic'], ['', 'oldName', 'Usual care'], ['', 'newCost', '1450'], ['', 'oldCost', '1200'], ['', 'newEff', '0.82'], ['', 'oldEff', '0.78'], ['', 'unit', 'QALYs'], ['', 'cur', 'USD'], ['', 'wtp', '20000'], ['', 'swing', '25']] });
    ok(ce.includes('ICER: 6,250 USD per QALY') && ce.includes('Net monetary benefit: 550 USD') && ce.includes('Cost difference ±25%: 488 USD to 613 USD') && ce.includes('Quadrant: north-east'), 'cost-effectiveness: ICER 6,250, net benefit 550, range 488 to 613: ' + ce.join(' / '));
    const dom = runGuideTool(c.w, c.d, { slug: 'cost-effect', in: [['', 'newCost', '1000'], ['', 'oldCost', '1200'], ['', 'swing', '']] });
    ok(dom.includes('Quadrant: south-east') && dom.includes('ICER: not reported'), 'cost-effectiveness: a cheaper, better option dominates and gets no ratio');
    ok(open('designs/economic-evaluation/').d.querySelector('[data-tool="cost-effect"]'), 'the cost-effectiveness calculator is on the economic evaluation page');
    storage = {};
    const o = open('tools/overlap/'); o.w.eval(toolsJs);
    const ov = runGuideTool(o.w, o.d, { slug: 'overlap', in: [['', 'c', '8'], ['', 'r', '40'], ['', 'n', '88']] });
    ok(ov[0] === 'Corrected covered area (CCA): 17.1%' && /Very high/.test(o.d.querySelector('[data-out] .tt-plain').textContent), 'overlap: 8 reviews, 40 studies, 88 inclusions gives 17.1%, very high: ' + ov.join(' / '));
    const ov2 = runGuideTool(o.w, o.d, { slug: 'overlap', in: [['', 'counts', '10\n12\n8'], ['', 'r', '20']] });
    ok(ov2[0] === 'Corrected covered area (CCA): 25.0%' && /c = 3, r = 20, N = 30/.test(ov2[3]), 'overlap: pasted counts fill in reviews and inclusions: ' + ov2.join(' / '));
    runGuideTool(o.w, o.d, { slug: 'overlap', in: [['', 'counts', ''], ['', 'c', '3'], ['', 'r', '20'], ['', 'n', '90']] });
    ok(/cannot all be right/.test(o.d.querySelector('[data-out]').textContent), 'overlap: impossible numbers are caught');
    ok(open('designs/umbrella-review/').d.querySelector('[data-tool="overlap"]'), 'the overlap calculator is on the umbrella review page');
    storage = {};
  }
  console.log(`Guides checked: ${guides.length} guides, steps match each design, ${runs} tool runs re-checked against the real tools; kappa, outcome direction, cost-effectiveness and review overlap checked.`);
}

// Steps that fit each study design
{
  const { fit } = await import(join(root, '..', 'content', 'fit.mjs'));
  const { designs } = await import(join(root, '..', 'content', 'designs.mjs'));
  const workJs = readFileSync(join(root, 'assets/work.js'), 'utf8');
  const learnJs = readFileSync(join(root, 'assets/learn.js'), 'utf8');
  const fire = (w, el, t = 'change') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  ok(designs.every((d) => fit[d.slug]), 'fit: every design has a step fit entry');
  for (const prefix of ['']) {
    storage = {};
    // no design chosen: the picker asks, no note shows
    const a = open(prefix + 'journey/sampling/');
    const box = a.d.querySelector('[data-fit-box]');
    ok(box && box.querySelectorAll('.fit-note').length === designs.length, `${prefix}fit: the sampling page has a note for each of ${designs.length} designs`);
    ok([...box.querySelectorAll('.fit-note')].every((n) => n.hidden) && /Pick your study design/.test(box.querySelector('[data-fit-sum]').textContent), `${prefix}fit: with no design chosen it asks and shows no note`);
    // choose a systematic review on the sampling page
    const sel = box.querySelector('[data-fit-select]'); sel.value = 'systematic-review'; fire(a.w, sel);
    const shown = [...box.querySelectorAll('.fit-note')].filter((n) => !n.hidden);
    ok(shown.length === 1 && shown[0].classList.contains('k-change') && /Set the eligibility criteria/.test(shown[0].textContent), `${prefix}fit: for a systematic review, sampling becomes "Set the eligibility criteria"`);
    ok(shown[0].querySelector('a[href*="systematic-review/protocol"]'), `${prefix}fit: the review note links to the matching review step`);
    a.save();
    ok(JSON.parse(storage['rs.design']).slug === 'systematic-review', `${prefix}fit: the choice is saved for every page`);
    const reviewFit = open(prefix + 'journey/').d;
    ok(reviewFit.querySelector('.tile[data-key="journey/ethics"].fit-skip'), `${prefix}fit: the journey card marks ethics as not needed for a review`);
    ok(reviewFit.querySelector('.tile[data-key="journey/sampling"].fit-change'), `${prefix}fit: the journey card marks sampling as changed`);
    // case report: sampling is skipped and points to the next step it needs
    storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }) };
    const c = open(prefix + 'journey/sampling/');
    const cn = [...c.d.querySelectorAll('.fit-note')].filter((n) => !n.hidden)[0];
    ok(cn && cn.classList.contains('k-skip') && /one patient/.test(cn.textContent), `${prefix}fit: for a case report, sampling is skipped with the reason`);
    const go = cn && cn.querySelector('a.btn');
    ok(go && /ethics/.test(go.getAttribute('href')) && /step 08/i.test(go.textContent), `${prefix}fit: the skip note jumps to the next step a case report needs (08, consent): ` + (go && go.textContent));
    ok(c.d.querySelector('[data-fit-select]').value === 'case-report', `${prefix}fit: the picker shows the saved design on other pages`);
    // RCT: everything applies
    storage = { 'rs.design': JSON.stringify({ slug: 'rct', name: 'Randomized controlled trial' }) };
    const r = open(prefix + 'journey/sampling/');
    ok([...r.d.querySelectorAll('.fit-note')].filter((n) => !n.hidden)[0]?.classList.contains('k-as'), `${prefix}fit: for a trial the sampling step applies as written`);
    // the journey overview: tiles marked, progress total drops skipped steps
    storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }) };
    const j = open(prefix + 'journey/');
    const skipped = Object.values(fit['case-report'].journey).filter((e) => e[0] !== 'change').length;
    ok(j.d.querySelectorAll('.tile.fit-skip').length >= skipped && /Skip for your Case report/.test(j.d.querySelector('.tile.fit-skip .fit-tag').textContent), `${prefix}fit: journey tiles mark the ${skipped} steps a case report skips`);
    ok(/For you:/.test(j.d.querySelector('.tile.fit-change .fit-tag').textContent), `${prefix}fit: changed tiles say what the step becomes`);
    // where am I leaves skipped steps out
    storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }), 'rs.sub': seedSub({ 'journey/research-question': 1 }) };
    const wa = open(prefix + 'where-am-i/');
    ok(!wa.errors.length, `${prefix}fit where: script errors ` + wa.errors.join(' | '));
    const wo = wa.d.querySelector('[data-where-out]').textContent;
    ok(new RegExp(`1 of ${18 - skipped} steps done`).test(wo) && new RegExp(`${skipped} steps are left out`).test(wo), `${prefix}fit: Where am I counts only the steps a case report needs: ` + wo.slice(0, 160));
    ok(wa.d.querySelector('.where-item[data-key="journey/sampling"]').classList.contains('where-off'), `${prefix}fit: Where am I greys out a skipped step`);
    // reviews: Where am I opens on the review pathway
    storage = { 'rs.design': JSON.stringify({ slug: 'scoping-review', name: 'Scoping review' }) };
    const ws = open(prefix + 'where-am-i/');
    ok(ws.d.querySelector('[data-where-select]').value === 'systematic-review', `${prefix}fit: Where am I opens on the review pathway for a scoping review`);
    ok(ws.d.querySelector('.where-item[data-key="systematic-review/certainty"]').classList.contains('where-off'), `${prefix}fit: GRADE is left out for a scoping review`);
    // progress page
    storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }) };
    const pg = open(prefix + 'progress/'); try { pg.w.eval(learnJs); } catch (e) { pg.errors.push('throw: ' + e.message); }
    ok(/Not needed for Case report/.test(pg.d.querySelector('[data-pkey="journey/sampling"] .st').textContent), `${prefix}fit: My progress says a skipped step is not needed`);
    // design pages list the steps
    storage = {};
    for (const d of designs) {
      const dp = open(prefix + `designs/${d.slug}/`);
      const lis = dp.d.querySelectorAll('#which-steps .fit-li');
      const home = fit[d.slug].home || 'journey';
      ok(lis.length === (home === 'journey' ? 18 : 9), `${prefix}fit: ${d.slug} lists ${lis.length} steps of its route`);
    }
    const sk = open(prefix + 'designs/case-report/').d.querySelector('#which-steps');
    ok(/Skip/.test(sk.textContent) && /Collect the records and build a timeline/.test(sk.textContent), `${prefix}fit: the case report page shows skipped and changed steps`);
    ok(open(prefix + 'designs/umbrella-review/').d.querySelector('.page-head a.btn-dark[href*="systematic-review/"]'), `${prefix}fit: umbrella review links to the review pathway`);
  }
  console.log('Step fit checked: pickers, notes, journey cards, Where am I, My progress and design pages.');
  storage = {};
}

// 24. Use your AI (work order 05): prompts per step, the privacy check, the AI use log, the disclosure draft, the reference checker
{
  const aiTextJs = readFileSync(join(root, 'assets/ai-text.js'), 'utf8');
  const refJs = readFileSync(join(root, 'assets/refcheck.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const clip = (w) => { const c = { text: '' }; Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: (x) => { c.text = x; return Promise.resolve(); } }, configurable: true }); return c; };
  const settle = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
  storage = {};
  // every step has the box, 5 to 10 prompts, and the three AI-at-this-step lists
  const counts = [];
  for (const key of Object.keys(SUBS)) {
    const { d, errors } = open(`${key}/`);
    ok(!errors.length, `${key}: AI script errors ${errors.join(' | ')}`);
    const box = d.querySelector('#ai[data-ai]');
    ok(box, `${key}: no Use your AI box`);
    if (!box) continue;
    const n = box.querySelectorAll('[data-ai-prompt] option').length;
    counts.push(`${key.replace('systematic-review/', 'review/').replace('journey/', '')} ${n}`);
    ok(n >= 5 && n <= 10, `${key}: ${n} prompts`);
    ok(['may', 'check', 'never'].every((c) => box.querySelector(`.ai-col.${c} li`)) && box.querySelector('.ai-where').textContent.length > 30, `${key}: the AI at this step lists are incomplete`);
    ok(box.querySelector('[data-ai-text]').textContent.includes('Use only the sources I give you'), `${key}: the prompt does not carry the source rule`);
    ok(box.querySelector('[data-ai-ok]') && d.querySelector('#subtasks [data-ai-ok]'), `${key}: a copy button without the privacy tick`);
  }
  console.log('Prompts per step: ' + counts.join(', ') + '.');
  ok(open('journey/peer-review/').d.querySelector('#ai .tool-warn') && /confidentiality/.test(open('journey/peer-review/').d.querySelector('#ai .tool-warn').textContent), 'the peer review step warns about confidentiality');
  for (const p of all) ok(!/claude\.ai/.test(readFileSync(join(root, p, 'index.html'), 'utf8')), `${p || 'home'}: still sends people to claude.ai only`);
  for (const f of ['work.js', 'drive.js', 'ai.js']) ok(!/new chat at claude\.ai/.test(readFileSync(join(root, 'assets', f), 'utf8')), `assets/${f}: copy text still names claude.ai only`);

  // the privacy scan: 20 made-up identifiers, and ordinary study text that must not warn
  {
    const w = new JSDOM('', { runScripts: 'outside-only' }).window; w.eval(aiTextJs); const T = w.RS_AI_TEXT;
    const seeded = ['Email the results to sara.haddad@uni-example.edu', 'Call the ward on +44 20 7946 0958', 'Mobile 0791 234 5678', 'Patient MRN 48213077', 'Hospital number: 7734 2210', 'NHS number 943 476 5919', 'DOB 03/04/1999', 'Seen on 12/07/2025 in clinic', 'Admitted 2025-03-14', 'Discharged on 5 March 2024', 'Visit on March 5, 2024', 'Record no. A1234567', 'Passport ID X9921034', 'Mr Haddad reported chest pain', 'Mrs Lopez, 54, smoker', 'Contact: omar.k@example.org', 'File #22-4471-9', 'Phone (555) 123-4567', 'Born on 1 January 1980', 'Case ID 2024-0193'];
    const hit = seeded.filter((x) => T.scan(x).length).length;
    ok(hit >= 18, `privacy warning fires on ${hit} of 20 seeded identifiers (needs at least 90%)`);
    const clean = ['We will survey 340 students in 2025 using the PSQI.', 'Page MJ et al. BMJ. 2021;372:n71. doi:10.1136/bmj.n71 PMID: 33782057', 'Sample size 385 with 10% non-response gives 428.', 'Burnout was high in 45% (95% CI 40% to 50%).'];
    ok(clean.every((x) => !T.scan(x).length), 'ordinary study text, references and PubMed IDs do not warn');
    console.log(`Privacy warning: ${hit} of 20 seeded identifiers, 0 of ${clean.length} clean texts.`);
    const long = T.assemble('Prompt.', 'x '.repeat(20000), 'My work');
    ok(long.length <= 14000 && /cut to fit/.test(long), 'a prompt with long work stays under 14,000 characters: ' + long.length);
    const none = T.disclosure([]);
    ok(none.none && /did not use/.test(none.cover), 'an empty log drafts "we did not use" with a warning to check');
    const d = T.disclosure([{ tool: 'Tool A', version: 'v1', date: '2026-02-01', kind: 'analysis', what: 'Suggested R code for the logistic model', prompt: 'Write R code...', checked: false }, { tool: 'Tool B', date: '2026-03-01', kind: 'writing', what: 'Checked grammar', checked: true }]);
    ok(/Tool A \(v1\) and Tool B/.test(d.cover) && /Methods and the Acknowledgements/.test(d.cover) && /No AI tool is listed as an author/.test(d.cover), 'the cover letter line names every tool and where the use is described');
    ok(/Tool A \(v1\) was used on 2026-02-01/.test(d.methods) && /supplementary/.test(d.methods) && /Write R code/.test(d.prompts) && /Checked grammar|checked grammar/.test(d.ack) && /1 log entry is not marked as checked/.test(d.note) && /GAMER/.test(d.note), 'analysis goes in the methods with its prompt, writing help in the acknowledgements, unchecked output is flagged');
  }

  // a prompt with the student's own work, the privacy check, then the log
  {
    const t = open('journey/research-question/');
    const box = t.d.querySelector('#ai');
    const sel = box.querySelector('[data-ai-prompt]');
    const data = JSON.parse(box.querySelector('[data-ai-data]').textContent);
    const withSub = data.prompts.find((p) => p.sub);
    sel.value = withSub.id; fire(t.w, sel, 'change');
    const subBox = t.d.querySelector(`.sub[data-sub="${withSub.sub}"] [data-sub-text]`);
    subBox.value = 'Burnout in our clinical-year students; ask Mrs Lopez at sara.haddad@uni-example.edu'; fire(t.w, subBox);
    ok(box.querySelector('[data-ai-text]').textContent.includes('Burnout in our clinical-year students'), 'the prompt carries the work from that subtask box');
    const c = clip(t.w);
    const btn = box.querySelector('[data-ai-copy]');
    ok(/Copy for Claude/.test(btn.textContent), 'the copy button names the chosen AI: ' + btn.textContent);
    const toolSel = box.querySelector('[data-ai-tool]'); toolSel.value = 'chatgpt'; fire(t.w, toolSel, 'change');
    ok(/Copy for ChatGPT/.test(btn.textContent), 'choosing ChatGPT changes the button');
    btn.click(); await settle();
    ok(!c.text && /Tick the privacy box first/.test(box.querySelector('[data-ai-status]').textContent), 'nothing is copied before the privacy box is ticked');
    const tick = box.querySelector('[data-ai-ok]'); tick.checked = true; fire(t.w, tick, 'change');
    btn.click(); await settle();
    const warn = box.querySelector('[data-ai-warn]');
    ok(!c.text && !warn.hidden && /email address/.test(warn.textContent) && /title and a name/.test(warn.textContent) && btn.textContent === 'Copy anyway', 'an email and a name in the work stop the copy and are named: ' + warn.textContent.slice(0, 120));
    btn.click(); await settle();
    ok(c.text.includes('Burnout in our clinical-year students') && /Paste it into a new chat in ChatGPT/.test(box.querySelector('[data-ai-status]').textContent), 'pressing again copies, and the status names ChatGPT');
    const f = box.querySelector('[data-ai-log-form]');
    ok(f.querySelector('[name="tool"]').value === 'ChatGPT' && /^\d{4}-\d\d-\d\d$/.test(f.querySelector('[name="date"]').value) && f.querySelector('[name="prompt"]').value === withSub.p, 'copying fills the log form with the tool, today and the prompt');
    f.querySelector('[name="version"]').value = 'test version';
    f.querySelector('[name="what"]').value = 'Suggested three narrower questions';
    f.querySelector('[name="checked"]').checked = true;
    f.dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    t.save();
    const log = JSON.parse(storage['rs.ailog'])['journey/research-question'];
    ok(log.length === 1 && log[0].tool === 'ChatGPT' && log[0].kind === 'planning' && log[0].checked && box.querySelectorAll('.ai-log-item').length === 1, 'the use is saved in the AI use log of that step');
    ok(JSON.parse(storage['rs.ai-tool']) === 'chatgpt', 'the chosen AI is remembered');
    // the subtask review request goes through the same check
    const sb = t.d.querySelector('[data-subs-ai]'); const c2 = clip(t.w); sb.click(); await settle();
    ok(!c2.text && /Tick the privacy box first/.test(t.d.querySelector('#subtasks [data-status]').textContent), 'the subtask review request also needs the privacy tick');
  }
  // the writing step drafts the statement from every step's log
  {
    const t = open('journey/writing/');
    const dis = t.d.querySelector('[data-ai-disclose]');
    ok(dis && /ChatGPT \(test version\)/.test(dis.textContent) && /Acknowledgements/.test(dis.textContent) && /Suggested three narrower questions|suggested three narrower questions/.test(dis.textContent), 'the writing step drafts the AI-use statement from the log on another step');
    ok(open('journey/journal-submission/').d.querySelector('[data-ai-disclose]') && open('systematic-review/reporting/').d.querySelector('[data-ai-disclose]') && !open('journey/ethics/').d.querySelector('[data-ai-disclose]'), 'the statement is on the writing, submission and review reporting steps only');
    const ex = open('examples/survey/').d.querySelector('#journal-submission .ex-ai');
    ok(ex && /Claude \(Sonnet 5\.5\)/.test(ex.textContent) && /Acknowledgements/.test(ex.textContent), 'the worked example shows the statement drafted from its log');
    const disAi = open('journey/writing/').d.querySelector('#ai [data-ai-data]');
    const p = JSON.parse(disAi.textContent).prompts.find((x) => x.id === 'ai-disclosure');
    ok(p, 'the writing step has a prompt that tidies the disclosure');
    storage = {};
  }

  // the reference checker, with mocked PubMed, OpenAlex and Europe PMC
  {
    const t = open('tools/reference-check/');
    const known = { '10.1136/bmj.n71': 'The PRISMA 2020 statement: an updated guideline for reporting systematic reviews' };
    const pubmed = { '24609605': 'Better reporting of interventions: template for intervention description and replication (TIDieR) checklist and guide' };
    const urls = [];
    t.w.fetch = async (u) => {
      urls.push(u);
      const url = new URL(u);
      const r = (o, status = 200) => ({ ok: status === 200, status, json: async () => o });
      if (/esummary/.test(u)) { const id = url.searchParams.get('id'); return r({ result: pubmed[id] ? { [id]: { title: pubmed[id] } } : { [id]: { error: 'cannot get document summary' } } }); }
      if (/api\.openalex\.org\/works\/https/.test(u)) { const doi = decodeURI(url.pathname.split('doi.org/')[1]); return known[doi] ? r({ title: known[doi] }) : r({}, 404); }
      if (/api\.openalex\.org\/works\?/.test(u)) return r({ results: [] });
      if (/europepmc/.test(u)) return r({ resultList: { result: [] } });
      return r({}, 404);
    };
    t.w.eval(refJs);
    const ta = t.d.querySelector('[data-tool="refcheck"] textarea');
    ta.value = ['Page MJ, McKenzie JE, et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ. 2021;372:n71. doi:10.1136/bmj.n71', 'Smith J, Lee K. Coffee intake and exam scores in medical students. J Imaginary Med. 2024. doi:10.9999/jim.2024.00123', 'Nguyen T, Baker L. Mobile phone reminders and clinic attendance in adolescents with asthma. BMJ. 2021;372:n71. doi:10.1136/bmj.n71', 'Hoffmann TC, Glasziou PP, et al. Better reporting of interventions: template for intervention description and replication (TIDieR) checklist and guide. BMJ. 2014. PMID: 24609605', 'Alvarez M, Chen W. Glucose patches and anxiety in nursing students in rural Patagonia. J Stud Health. 2022;8:44-51.'].join('\n');
    t.d.querySelector('[data-tool="refcheck"] form').dispatchEvent(new t.w.Event('submit', { bubbles: true, cancelable: true }));
    await settle(); await settle();
    const tags = [...t.d.querySelectorAll('.ref-item')].map((li) => li.querySelector('.ref-tag').textContent);
    ok(tags.join('|') === 'Found|Not found|Different paper|Found|Cannot confirm', 'checker verdicts: ' + tags.join('|'));
    ok(/2 of 5 found\. 3 need your attention/.test(t.d.querySelector('[data-tool="refcheck"] [data-status]').textContent), 'checker summary: ' + t.d.querySelector('[data-tool="refcheck"] [data-status]').textContent);
    ok(urls.every((u) => /^https:\/\/(eutils\.ncbi\.nlm\.nih\.gov|api\.openalex\.org|www\.ebi\.ac\.uk)\//.test(u)), 'the checker asks only PubMed, OpenAlex and Europe PMC');
    ok(open('journey/writing/').d.querySelector('[data-tool="refcheck"]') && open('systematic-review/reporting/').d.querySelector('[data-tool="refcheck"]'), 'the checker sits on the writing and review reporting steps');
  }
  storage = {};
  console.log('Use your AI checked: prompts on 27 steps, AI choice, privacy tick and warning, AI use log, disclosure draft, reference checker (mocked).');
}

// 21. Literature search: PubMed, Europe PMC and OpenAlex in one list, with mocked answers (the sandbox cannot reach the live services)
{
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));
  const answers = {
    esearch: { esearchresult: { count: '1234', idlist: ['111', '222'] } },
    esummary: { result: { uids: ['111', '222'],
      111: { uid: '111', title: 'Alpha trial of <i>drug</i> &amp; placebo.', authors: [{ name: 'Smith J' }, { name: 'Lee K' }], fulljournalname: 'The Lancet', pubdate: '2021 Mar 4', articleids: [{ idtype: 'doi', value: '10.1000/a' }, { idtype: 'pmc', value: 'PMC999' }], pubtype: ['Randomized Controlled Trial'] },
      222: { uid: '222', title: 'Beta review', authors: [{ name: 'Ng P' }], source: 'BMJ', pubdate: '2020', articleids: [], pubtype: ['Systematic Review'] } } },
    epmc: { hitCount: 56, resultList: { result: [
      { id: '111', source: 'MED', pmid: '111', doi: '10.1000/A', title: 'Alpha trial of drug and placebo.', authorString: 'Smith J, Lee K.', journalTitle: 'Lancet', pubYear: '2021' },
      { id: 'PPR1', source: 'PPR', doi: '10.1101/g', title: 'Gamma preprint', authorString: 'Diaz R.', pubYear: '2024' }] } },
    openalex: { meta: { count: 789 }, results: [
      { doi: 'https://doi.org/10.1000/b', display_name: 'Beta review', publication_year: 2020, ids: { pmid: 'https://pubmed.ncbi.nlm.nih.gov/222' }, authorships: [{ author: { display_name: 'Pei Ng' } }], primary_location: { source: { display_name: 'BMJ' } }, type: 'review' },
      { doi: null, display_name: '<img src=x onerror="window.__x=1">Delta "study"', publication_year: 2019, authorships: [], open_access: { oa_url: 'javascript:window.__x=2' } }] },
  };
  for (const prefix of ['']) {
    storage = { 'rs.pico.search': JSON.stringify('("adults with heart failure")\nAND (empagliflozin OR dapagliflozin)') };
    const t = open(prefix + 'tools/literature-search/');
    const urls = [];
    let down = false;
    t.w.fetch = async (u) => {
      urls.push(String(u)); if (process.env.DBG) console.log('FETCH', u);
      if (down && /openalex/.test(u)) throw new TypeError('Failed to fetch');
      const a = /esearch\.fcgi/.test(u) ? answers.esearch : /esummary\.fcgi/.test(u) ? answers.esummary : /europepmc/.test(u) ? answers.epmc : answers.openalex;
      return { ok: true, status: 200, json: async () => JSON.parse(JSON.stringify(a)) };
    };
    try { t.w.eval(toolsJs); } catch (e) { t.errors.push('throw: ' + e.message); }
    const { w, d } = t, root = d.querySelector('[data-tool="litsearch"]');
    ok(!t.errors.length, `${prefix}lit: script errors ` + t.errors.join(' | '));
    ok(root && !urls.length, `${prefix}lit: the tool is on its page and asks nothing before Search`);
    ok(/Your search words go only to the databases/.test(d.querySelector('.page-head').textContent), `${prefix}lit: the page says what is sent`);
    ok(d.querySelectorAll('[data-lit-open] .is-off').length === 6, `${prefix}lit: open-in buttons wait for search words`);
    const pb = root.querySelector('[data-lit-pico]');
    ok(pb && !pb.hidden, `${prefix}lit: Use my PICO search shows when the PICO builder has a search`);
    pb.click();
    const q = root.querySelector('[name="q"]');
    ok(q.value === '("adults with heart failure") AND (empagliflozin OR dapagliflozin)', `${prefix}lit: PICO search fills the box on one line: ` + q.value);
    q.value = '"heart failure"[tiab] AND empagliflozin'; q.dispatchEvent(new w.Event('input', { bubbles: true }));
    const fy = root.querySelector('[name="from"]'); fy.value = '2015'; fy.dispatchEvent(new w.Event('input', { bubbles: true }));
    const ty = root.querySelector('[name="type"]'); ty.value = 'sr'; ty.dispatchEvent(new w.Event('change', { bubbles: true }));
    const gs = [...root.querySelectorAll('[data-lit-open] a')].find((a) => a.textContent === 'Google Scholar');
    ok(gs && gs.href === 'https://scholar.google.com/scholar?q=' + encodeURIComponent('"heart failure" AND empagliflozin') + '&as_ylo=2015' && gs.target === '_blank', `${prefix}lit: Google Scholar button runs the same words without PubMed tags: ` + (gs && gs.href));
    const pmBtn = [...root.querySelectorAll('[data-lit-open] a')].find((a) => a.textContent === 'PubMed');
    ok(pmBtn && /systematic%20review%5Bpt%5D/.test(pmBtn.href) && /2015%3A3000%5Bdp%5D/.test(pmBtn.href), `${prefix}lit: the PubMed button keeps the filters: ` + (pmBtn && pmBtn.href));
    ok(root.querySelectorAll('[data-lit-copyopen]').length === 2, `${prefix}lit: Cochrane Library and Epistemonikos copy the words and open the site`);
    root.querySelector('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait();
    const es = urls.find((u) => /esearch\.fcgi/.test(u)), ep = urls.find((u) => /europepmc/.test(u)), oa = urls.find((u) => /openalex/.test(u));
    ok(es && /tool=researchsteps/.test(es) && /mindate=2015/.test(es) && /systematic%20review%5Bpt%5D/.test(es) && !/email/.test(es), `${prefix}lit: PubMed is asked with the filters, the site name and no email: ` + es);
    ok(ep && !/%5Btiab%5D/.test(ep) && /PUB_YEAR%3A%5B2015%20TO%203000%5D/.test(ep), `${prefix}lit: Europe PMC gets the words without PubMed tags, with the years: ` + ep);
    ok(oa && /from_publication_date:2015-01-01/.test(oa) && !/%5Btiab%5D/.test(oa), `${prefix}lit: OpenAlex gets the years: ` + oa);
    const items = [...root.querySelectorAll('[data-out] .lit-item')];
    ok(items.length === 4, `${prefix}lit: 6 answers become 4 records after merging by DOI and PubMed ID: ${items.length}`);
    const first = items[0];
    ok(/Alpha trial of drug & placebo/.test(first.querySelector('.lit-title').textContent) && /PubMed/.test(first.querySelector('.lit-tags').textContent) && /Europe PMC/.test(first.querySelector('.lit-tags').textContent), `${prefix}lit: the record found twice comes first, cleaned and tagged with both sources: ` + first.textContent.slice(0, 120));
    ok(first.querySelector('.lit-title a').href === 'https://pubmed.ncbi.nlm.nih.gov/111/' && [...first.querySelectorAll('.lit-links a')].some((a) => a.href === 'https://pmc.ncbi.nlm.nih.gov/articles/PMC999/'), `${prefix}lit: links to PubMed and the free full text`);
    ok(items.some((li) => /Beta review/.test(li.textContent) && /OpenAlex/.test(li.textContent) && /Systematic review/.test(li.textContent)), `${prefix}lit: OpenAlex record merged with PubMed by PubMed ID and keeps the type`);
    ok(items.some((li) => /Gamma preprint/.test(li.textContent) && /Preprint/.test(li.textContent)), `${prefix}lit: preprints are marked`);
    const delta = items.find((li) => /Delta/.test(li.textContent));
    ok(delta && !root.querySelector('[data-out] img') && w.__x === undefined && ![...root.querySelectorAll('[data-out] a')].some((a) => /^javascript:/i.test(a.getAttribute('href'))), `${prefix}lit: markup and javascript links from a database are never run`);
    const sts = [...root.querySelectorAll('[data-lit-status] li')].map((li) => li.textContent);
    ok(sts.length === 3 && /PubMed: 1,234 found, showing the first 2/.test(sts[0]) && /Europe PMC: 56 found/.test(sts[1]), `${prefix}lit: each source shows its own count: ` + sts.join(' | '));
    // save and export
    const cb = first.querySelector('[data-lit-save]'); cb.checked = true; cb.dispatchEvent(new w.Event('change', { bubbles: true }));
    const cb2 = items.find((li) => /Delta/.test(li.textContent)).querySelector('[data-lit-save]'); cb2.checked = true; cb2.dispatchEvent(new w.Event('change', { bubbles: true }));
    ok(root.querySelector('[data-lit-count]').textContent === '2' && JSON.parse(w.localStorage.getItem('rs.lit.saved')).length === 2 && root.querySelectorAll('[data-lit-saved] .lit-item').length === 2, `${prefix}lit: ticked records go to the saved list in this browser`);
    root.querySelector('.lit-saved [data-copy]').click(); await wait();
    const ris = root.querySelector('.lit-saved textarea').value;
    ok(/^TY {2}- JOUR\r?\nTI {2}- Alpha trial of drug & placebo/.test(ris) && /AU {2}- Smith J/.test(ris) && /DO {2}- 10\.1000\/a/.test(ris) && /AN {2}- 111/.test(ris) && (ris.match(/ER {2}- /g) || []).length === 2, `${prefix}lit: RIS for Zotero and Rayyan: ` + ris.slice(0, 80).replace(/\r\n/g, ' | '));
    let blob = null; w.URL.createObjectURL = (b) => { blob = b; return 'blob:x'; }; w.URL.revokeObjectURL = () => {};
    root.querySelector('[data-lit-csv]').click();
    const csv = blob ? await new Promise((r) => { const fr = new w.FileReader(); fr.onload = () => r(fr.result); fr.readAsText(blob); }) : '';
    ok(/^Title,Authors,Journal,Year,DOI,PMID/.test(csv) && /Delta ""study""/.test(csv), `${prefix}lit: CSV download with quotes escaped: ` + csv.slice(0, 60));
    // a source that cannot be reached
    down = true;
    root.querySelector('form').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await wait();
    const err = root.querySelector('[data-lit-src="openalex"]');
    ok(err.classList.contains('is-err') && /could not be reached/.test(err.textContent) && root.querySelectorAll('[data-out] .lit-item').length === 3, `${prefix}lit: one failed source leaves the others' results: ` + err.textContent);
    ok(root.querySelector('[data-out] [data-lit-save]').checked, `${prefix}lit: saved records stay ticked in new results`);
    // the saved list survives a reload; clearing takes two presses
    t.save();
    const t2 = open(prefix + 'tools/literature-search/'); t2.w.fetch = async () => { throw new Error('no'); }; t2.w.eval(toolsJs);
    const r2 = t2.d.querySelector('[data-tool="litsearch"]');
    ok(r2.querySelector('[data-lit-count]').textContent === '2' && r2.querySelector('[name="q"]').value === '"heart failure"[tiab] AND empagliflozin', `${prefix}lit: the search and saved list come back after a reload`);
    const clr = r2.querySelector('[data-lit-clear]'); clr.click();
    ok(r2.querySelector('[data-lit-count]').textContent === '2' && /Press again/.test(clr.textContent), `${prefix}lit: one press of Clear saved only asks again`);
    clr.click();
    ok(r2.querySelector('[data-lit-count]').textContent === '0', `${prefix}lit: a second press clears the list`);
    for (const pg of ['journey/literature-review/', 'systematic-review/search/', 'designs/systematic-review/', 'designs/scoping-review/', 'designs/umbrella-review/']) ok(open(prefix + pg).d.querySelector('[data-tool="litsearch"]'), `${prefix}lit: the search is on ${pg}`);
    ok(/Literature search/.test(open(prefix + 'tools/').d.querySelector('.tiles').textContent), `${prefix}lit: listed on the Tools page`);
  }
  console.log('Literature search checked with mocked answers: filters, merging, safety, saving, RIS and CSV, failures.');
  storage = {};
}


// 22. Teams: roles, who does what on each step and task, task board with leader approval, reviews, sign-off, sharing
{
  const teamJs = readFileSync(join(root, 'assets/team.js'), 'utf8');
  const pause = () => new Promise((r) => setTimeout(r, 5));
  for (const prefix of ['']) {
    storage = {};
    const t = open(prefix + 'team/');
    const { w, d } = t;
    ok(!t.errors.length, `${prefix}team: page loads: ${t.errors.join(' | ')}`);
    w.eval(teamJs); await w.RS_TEAM.ready; await pause();
    ok(d.querySelector('a[href$="team/"][aria-current="page"], a[href$="team/index.html"][aria-current="page"]'), `${prefix}team: Team is in the menu`);
    const rootEl = d.querySelector('[data-team]');
    const sub = (f) => f.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    const chg = (el, v) => { if (v !== undefined) { if (el.type === 'checkbox') el.checked = v; else el.value = v; } el.dispatchEvent(new w.Event('change', { bubbles: true })); };
    const teamNow = () => { const all = JSON.parse(w.localStorage.getItem('rs.teams')); return all[JSON.parse(w.localStorage.getItem('rs.team.active'))]; };
    const status = () => rootEl.querySelector('[data-team-status]').textContent;
    ok(rootEl.querySelector('[data-team-start]').open, `${prefix}team: with no team, Start or join is open`);
    // start a team (the name tries to inject HTML)
    const cf = rootEl.querySelector('[data-team-create]');
    cf.querySelector('[name=name]').value = 'ICU <img src=x onerror="window.__xss=1"> team';
    cf.querySelector('[name=you]').value = 'Lina';
    sub(cf); await pause();
    let T = teamNow();
    ok(T && T.members.length === 1 && T.members[0].role === 'leader', `${prefix}team: a team is made with you as leader`);
    ok(!rootEl.querySelector('[data-team-app] img') && /ICU <img/.test(rootEl.querySelector('.team-title h2').textContent) && !w.__xss, `${prefix}team: names are shown as text, never as HTML`);
    ok(!rootEl.querySelector('[data-team-start]').open, `${prefix}team: Start or join folds away once you have a team`);
    // add a member and a supervisor
    const add = (name, role) => { const f = rootEl.querySelector('[data-team-member-form]'); f.querySelector('[name=name]').value = name; f.querySelector('[name=role]').value = role; sub(f); };
    add('Omar', 'member'); await pause(); add('Dr Sara', 'supervisor'); await pause();
    T = teamNow();
    const id = (n) => T.members.find((m) => m.name === n).id;
    const lina = id('Lina'), omar = id('Omar'), sara = id('Dr Sara');
    ok(T.members.length === 3 && rootEl.querySelectorAll('.team-person').length === 3, `${prefix}team: leader adds a member and a supervisor`);
    // invite code for Omar
    rootEl.querySelector(`[data-team-invite="${omar}"]`).click(); await pause();
    const invite = rootEl.querySelector('[data-team-app] .tool-code textarea').value;
    ok(/^RSTEAM1\./.test(invite), `${prefix}team: invite code made for a member`);
    // rules live in one place
    const A = w.RS_TEAM.act;
    const copy = () => JSON.parse(JSON.stringify(T));
    ok(typeof A(copy(), omar, 'addMember', { name: 'X', role: 'member' }) === 'string', `${prefix}team: a member cannot add people`);
    ok(typeof A(copy(), sara, 'assign', { step: 'journey/sampling', people: {} }) === 'string', `${prefix}team: a supervisor cannot give out steps`);
    ok(typeof A(copy(), lina, 'setRole', { member: lina, role: 'member' }) === 'string', `${prefix}team: the last leader cannot step down`);
    ok(typeof A(copy(), lina, 'review', { step: 'journey/sampling', decision: 'approved' }) === 'string', `${prefix}team: a leader cannot approve a step`);
    ok(typeof A(copy(), omar, 'start', { step: 'journey/sampling' }) === 'string', `${prefix}team: a member cannot start a step nobody gave them`);
    ok(typeof A(copy(), omar, 'comment', { text: 'x', expert: true }) === 'string' && A(copy(), sara, 'comment', { text: 'x', expert: true }).ok, `${prefix}team: only a supervisor pins expert notes`);
    // the leader sets who does what on a step
    rootEl.querySelector('[data-team-tab="board"]').click();
    const row = rootEl.querySelector('.team-step[data-step="journey/sampling"]');
    const pp = row.querySelector('[data-pp]');
    pp.querySelector(`[data-pp-role="${omar}"]`).value = 'responsible';
    pp.querySelector(`[data-pp-job="${omar}"]`).value = 'Collects the data <b>';
    pp.querySelector(`[data-pp-role="${lina}"]`).value = 'checker';
    pp.querySelector('[data-pp-save]').click(); await pause();
    T = teamNow();
    const sp = T.steps['journey/sampling'].people;
    ok(sp[omar].role === 'responsible' && sp[omar].job === 'Collects the data <b>' && sp[lina].role === 'checker' && !sp[sara], `${prefix}team: each person gets a role and a job on the step`);
    const rowText = rootEl.querySelector('.team-step[data-step="journey/sampling"]').textContent;
    ok(/Omar\s*Responsible\s*Collects the data <b>/.test(rowText) && !rootEl.querySelector('.team-step b'), `${prefix}team: the step shows who does what: ` + rowText.slice(0, 120));
    chg(rootEl.querySelector('[data-team-due="journey/sampling"]'), '2027-01-20'); await pause();
    ok(teamNow().steps['journey/sampling'].due === '2027-01-20', `${prefix}team: leader sets a due date`);
    // Omar on this device: start and send for review, with his written work attached
    w.localStorage.setItem('rs.sub', JSON.stringify({ 'journey/sampling': { [SUBS['journey/sampling'][1]]: { t: 'Consecutive sampling, 120 patients' } } }));
    chg(rootEl.querySelector('[data-team-me]'), omar); await pause();
    let r2 = rootEl.querySelector('.team-step[data-step="journey/sampling"]');
    ok(r2.querySelector('[data-team-step="start"]') && r2.querySelector('[data-team-step="submit"]') && !r2.querySelector('[data-pp]'), `${prefix}team: a member sees Start and Send on their step, not the leader's controls`);
    ok(!rootEl.querySelector('.team-step[data-step="journey/ethics"] [data-team-step]'), `${prefix}team: a member gets no buttons on a step that is not theirs`);
    r2.querySelector('[data-team-step="submit"]').click(); await pause();
    T = teamNow();
    ok(T.steps['journey/sampling'].status === 'review' && T.steps['journey/sampling'].work.text === '2. Consecutive sampling, 120 patients' && T.steps['journey/sampling'].work.link === '', `${prefix}team: sending for review attaches what was written in the subtask boxes`);
    // the supervisor reviews
    chg(rootEl.querySelector('[data-team-me]'), sara); await pause();
    rootEl.querySelector('[data-team-tab="review"]').click();
    let form = rootEl.querySelector('[data-review-for="journey/sampling"]');
    ok(form && /Consecutive sampling/.test(rootEl.querySelector('.team-work').textContent), `${prefix}team: the supervisor sees the step and its work`);
    form.querySelector('[data-team-review="changes"]').click(); await pause();
    ok(/Say what needs to change/.test(status()) && teamNow().steps['journey/sampling'].status === 'review', `${prefix}team: asking for changes needs a note`);
    form = rootEl.querySelector('[data-review-for="journey/sampling"]');
    form.querySelector('[data-review-note]').value = 'Justify the sample size.';
    form.querySelector('[data-team-review="changes"]').click(); await pause();
    ok(teamNow().steps['journey/sampling'].status === 'changes', `${prefix}team: supervisor asks for changes`);
    chg(rootEl.querySelector('[data-team-me]'), omar); await pause();
    rootEl.querySelector('[data-team-tab="board"]').click();
    rootEl.querySelector('.team-step[data-step="journey/sampling"] [data-team-step="submit"]').click(); await pause();
    chg(rootEl.querySelector('[data-team-me]'), sara); await pause();
    rootEl.querySelector('[data-team-tab="review"]').click();
    form = rootEl.querySelector('[data-review-for="journey/sampling"]');
    form.querySelector('[data-review-score]').value = '85';
    form.querySelector('[data-team-review="approved"]').click(); await pause();
    T = teamNow();
    ok(T.steps['journey/sampling'].status === 'approved' && T.reviews.at(-1).score === 85 && T.reviews.length === 2, `${prefix}team: supervisor approves with a score`);
    ok(typeof A(copy(), omar, 'start', { step: 'journey/sampling' }) === 'string', `${prefix}team: an approved step is locked`);
    // tasks: a board with leader approval
    chg(rootEl.querySelector('[data-team-me]'), lina); await pause();
    rootEl.querySelector('[data-team-tab="tasks"]').click();
    const tf = rootEl.querySelector('[data-team-task-form]');
    tf.querySelector('[name=title]').value = 'Book the ethics meeting'; tf.querySelector('[name=assignee]').value = omar; tf.querySelector('[name=approve]').checked = true;
    sub(tf); await pause();
    const tf2 = rootEl.querySelector('[data-team-task-form]');
    tf2.querySelector('[name=title]').value = 'Print the forms'; tf2.querySelector('[name=assignee]').value = omar;
    sub(tf2); await pause();
    T = teamNow();
    const ethics = T.tasks.find((x) => x.title === 'Book the ethics meeting'), forms = T.tasks.find((x) => x.title === 'Print the forms');
    ok(ethics.approve && ethics.status === 'todo' && ethics.people[omar].role === 'responsible' && !forms.approve, `${prefix}team: leader adds tasks, one needing approval`);
    ok(rootEl.querySelectorAll('.kan-col').length === 4 && rootEl.querySelectorAll('[data-kan="todo"] .kan-card').length === 2, `${prefix}team: the board has four columns`);
    chg(rootEl.querySelector('[data-team-me]'), omar); await pause();
    const mv = rootEl.querySelector(`[data-task-move="${ethics.id}"]`);
    ok(/Ask to move/.test(mv.options[0].textContent), `${prefix}team: a task that needs approval says the move is a request`);
    chg(mv, 'done'); await pause();
    T = teamNow();
    ok(T.tasks.find((x) => x.id === ethics.id).status === 'todo' && T.tasks.find((x) => x.id === ethics.id).pending.to === 'done', `${prefix}team: the member's move waits for the leader: ` + status());
    chg(rootEl.querySelector(`[data-task-move="${forms.id}"]`), 'doing'); await pause();
    ok(teamNow().tasks.find((x) => x.id === forms.id).status === 'doing', `${prefix}team: a task without approval moves at once`);
    // drag and drop into Stuck
    const card = rootEl.querySelector(`[data-task-card="${forms.id}"]`);
    ok(card.getAttribute('draggable') === 'true', `${prefix}team: your task cards can be dragged`);
    const drop = new w.Event('drop', { bubbles: true, cancelable: true }); drop.dataTransfer = { getData: () => 'rstask:' + forms.id };
    rootEl.querySelector('[data-kan="stuck"]').dispatchEvent(drop); await pause();
    ok(teamNow().tasks.find((x) => x.id === forms.id).status === 'stuck', `${prefix}team: dropping a card on a column moves it`);
    chg(rootEl.querySelector('[data-team-me]'), sara); await pause();
    ok(!rootEl.querySelector(`[data-task-move="${forms.id}"]`) && !rootEl.querySelector('[data-task-decide]'), `${prefix}team: someone not on a task cannot move it or approve`);
    chg(rootEl.querySelector('[data-team-me]'), lina); await pause();
    ok(/1 move is waiting for your approval/.test(rootEl.querySelector('.team-panel').textContent), `${prefix}team: the leader sees what waits for approval`);
    rootEl.querySelector(`[data-task-decide="1"][data-task-id="${ethics.id}"]`).click(); await pause();
    T = teamNow();
    ok(T.tasks.find((x) => x.id === ethics.id).status === 'done' && !T.tasks.find((x) => x.id === ethics.id).pending, `${prefix}team: the leader approves the move`);
    // the leader gives a task more people
    const ep = rootEl.querySelector(`[data-pp="task"][data-pp-id="${ethics.id}"]`);
    ep.querySelector(`[data-pp-role="${sara}"]`).value = 'advisor'; ep.querySelector('[data-pp-save]').click(); await pause();
    ok(teamNow().tasks.find((x) => x.id === ethics.id).people[sara].role === 'advisor', `${prefix}team: roles on a task can be changed`);
    // sign-off only once every step the project needs is approved
    T = teamNow();
    ok(typeof A(copy(), sara, 'signOff', {}) === 'string', `${prefix}team: no sign-off while steps are open`);
    const big = copy();
    const keys = JSON.parse(d.querySelector('[data-team-data]').textContent).pathways[0].steps.map((x) => x.key);
    for (const k of keys) { if (big.steps[k]?.status !== 'approved') { A(big, lina, 'submit', { step: k }); A(big, sara, 'review', { step: k, decision: 'approved' }); } }
    ok(A(big, sara, 'signOff', { note: 'Ready' }).ok && big.signoff.by === sara, `${prefix}team: supervisor signs off once every step is approved (${keys.length} steps)`);
    ok(A(big, sara, 'reopen', { step: 'journey/sampling' }).ok && big.signoff === null, `${prefix}team: reopening a step takes the sign-off back`);
    // with a study design, steps it skips are not needed
    const des = copy(); A(des, lina, 'setDesign', { design: 'systematic-review' });
    ok(des.design === 'systematic-review' && typeof A(des, lina, 'setDesign', { design: 'nope' }) === 'string', `${prefix}team: leader sets the study design`);
    // removing a person takes two presses and takes them off steps and tasks
    rootEl.querySelector('[data-team-tab="people"]').click();
    const rm = rootEl.querySelector(`[data-team-rm="${sara}"]`); rm.click(); await pause();
    ok(teamNow().members.find((m) => m.id === sara && !m.removed), `${prefix}team: one press of Remove only asks again`);
    rootEl.querySelector(`[data-team-rm="${sara}"]`).click(); await pause();
    T = teamNow();
    ok(T.members.find((m) => m.id === sara).removed && !T.tasks.find((x) => x.id === ethics.id).people[sara], `${prefix}team: a second press removes them from the team and its tasks`);
    t.save();

    // Omar joins on his own device with the invite code, adds a comment; the leader merges his file
    const homeStorage = storage;
    storage = {};
    const o = open(prefix + 'team/'); o.w.eval(teamJs); await o.w.RS_TEAM.ready;
    const or = o.d.querySelector('[data-team]');
    const jf = or.querySelector('[data-team-join]'); jf.querySelector('textarea').value = invite;
    jf.dispatchEvent(new o.w.Event('submit', { bubbles: true, cancelable: true })); await pause();
    const oTeam = () => { const all = JSON.parse(o.w.localStorage.getItem('rs.teams')); return Object.values(all)[0]; };
    ok(oTeam() && or.querySelector('[data-team-me]').value === omar, `${prefix}team: an invite code puts the person in the team as themselves`);
    const ot = oTeam(); o.w.RS_TEAM.act(ot, omar, 'comment', { text: 'Ethics form sent' }); ot.updated = new Date(Date.now() + 1000).toISOString();
    const omarFile = JSON.stringify({ researchstepsTeam: ot });
    storage = homeStorage;
    const l = open(prefix + 'team/'); l.w.eval(teamJs); await l.w.RS_TEAM.ready;
    const lt = JSON.parse(l.w.localStorage.getItem('rs.teams'));
    const lead = Object.values(lt)[0]; l.w.RS_TEAM.act(lead, lina, 'comment', { text: 'Leader note' });
    const merged = l.w.RS_TEAM.merge(l.w.RS_TEAM.clean(lead), l.w.RS_TEAM.readShared(omarFile).team);
    ok(merged.comments.some((c) => c.text === 'Ethics form sent') && merged.comments.some((c) => c.text === 'Leader note') && merged.members.find((m) => m.id === sara).removed && merged.tasks.length === 2, `${prefix}team: merging two copies keeps everyone's work`);
    const lj = l.d.querySelector('[data-team-join]'); lj.querySelector('textarea').value = omarFile;
    lj.dispatchEvent(new l.w.Event('submit', { bubbles: true, cancelable: true })); await pause();
    ok(/Merged/.test(l.d.querySelector('[data-team-status]').textContent) && Object.values(JSON.parse(l.w.localStorage.getItem('rs.teams')))[0].comments.some((c) => c.text === 'Ethics form sent'), `${prefix}team: opening a member's file merges it in`);
    // a hostile file is cleaned on the way in
    const bad = l.w.RS_TEAM.readShared(JSON.stringify({ researchstepsTeam: { id: 'z', name: '<script>x</script>', members: [{ id: 'm1', name: '<img src=x onerror=alert(1)>', role: 'king' }, { id: 'm2', name: 'Ok', role: 'leader' }], steps: { 'journey/sampling': { status: 'hacked', people: { m2: { role: 'owner' }, m3: { role: 'helper' } } }, '../x': {} }, tasks: [{ id: 't', title: 'x', status: 'gone', assignee: 'm2' }] } }));
    ok(bad.team && bad.team.members.length === 1 && bad.team.steps['journey/sampling'].status === 'todo' && !Object.keys(bad.team.steps['journey/sampling'].people).length && !bad.team.steps['../x'] && bad.team.tasks[0].status === 'todo' && bad.team.tasks[0].people.m2.role === 'responsible', `${prefix}team: a team file is checked: unknown roles, steps and people are dropped`);
    ok(typeof l.w.RS_TEAM.readShared('hello') === 'string', `${prefix}team: text that is not a team says so`);
    l.save();

    // the box on a step page
    const sPage = open(prefix + 'journey/sampling/'); sPage.w.eval(teamJs); await pause(); await pause();
    const box = sPage.d.querySelector('[data-team-step-box]');
    ok(box && !box.hidden && /Approved/.test(box.textContent) && /Omar/.test(box.textContent) && /Responsible/.test(box.textContent), `${prefix}team: the step page shows the team, who does what and the status: ` + (box && box.textContent.slice(0, 120)));
    ok(sPage.d.querySelector('[data-team-link]').getAttribute('href').includes('team/'), `${prefix}team: the step box links to the team page`);
    storage = {};
    const sEmpty = open(prefix + 'journey/sampling/'); sEmpty.w.eval(teamJs); await pause();
    ok(sEmpty.d.querySelector('[data-team-step-box]').hidden, `${prefix}team: with no team, the step page shows no team box`);
  }
  console.log('Teams checked: roles, who does what on steps and tasks, task board with approval, reviews, sign-off, invite codes, merging and safety.');
  storage = {};
}


// 25. Seamless flow: nothing a student does is lost, the next task is always one press away, and Start, Calendar and Paper work
{
  const fire = (w, el, t, o = {}) => el.dispatchEvent(new w.Event(t, { bubbles: true, ...o }));
  const sub = (w) => JSON.parse(w.localStorage.getItem('rs.sub') || '{}');
  const toast = (d) => d.querySelector('.toast'), undo = (d) => d.querySelector('[data-toast-undo]').click();
  const RQ = 'journey/research-question';
  storage = {};
  // the same step in two tabs: the second save keeps what the first one wrote
  {
    const t = open(RQ + '/'), rows = [...t.d.querySelectorAll('.sub[data-sub]')];
    t.w.localStorage.setItem('rs.sub', JSON.stringify({ [RQ]: { problem: { t: 'from the other tab' } } }));
    const box = rows[3].querySelector('[data-sub-text]'); box.value = 'from this tab'; fire(t.w, box, 'input');
    const s = sub(t.w)[RQ];
    ok(s.problem.t === 'from the other tab' && s[rows[3].dataset.sub].t === 'from this tab', 'two tabs: saving one task never wipes another');
    t.w.dispatchEvent(new t.w.StorageEvent('storage', { key: 'rs.sub' }));
    ok(rows[0].querySelector('[data-sub-text]').value === 'from the other tab', 'two tabs: work from the other tab shows up here');
  }
  // undo: a tick, clearing a step, a reset, a step marked done on Where am I?
  {
    storage = { 'rs.sub': JSON.stringify({ [RQ]: { problem: { d: 1, t: 'an hour of writing', o: 'Ann' } } }) };
    const t = open(RQ + '/'), before = t.w.localStorage.getItem('rs.sub'), clr = t.d.querySelector('[data-subs-clear]');
    clr.click(); clr.click();
    ok(!sub(t.w)[RQ] && /cleared/.test(toast(t.d).textContent), 'clearing a step says so');
    undo(t.d);
    ok(t.w.localStorage.getItem('rs.sub') === before && t.d.querySelector('#sub-problem [data-sub-text]').value === 'an hour of writing', 'undo brings back the text, tick and owner');
    const tick = t.d.querySelector('#sub-reviews [data-sub-done]'); tick.click();
    ok(sub(t.w)[RQ].reviews.d === 1 && /Done\. 2 of 9/.test(toast(t.d).textContent), 'ticking a task says how far the step is');
    undo(t.d); ok(!sub(t.w)[RQ].reviews && !tick.checked, 'undo takes the tick back');
    const j = open('journey/'), r = j.d.querySelector('[data-reset]'); r.click(); r.click(); undo(j.d);
    ok(sub(j.w)[RQ].problem.d === 1, 'undo brings back ticks after Reset progress');
    const a = open('where-am-i/'), b = a.d.querySelector('.where-item[data-key="journey/ethics"] [data-where-done]'); b.click(); b.click();
    ok(Object.keys(sub(a.w)['journey/ethics'] || {}).length === SUBS['journey/ethics'].length, 'where am I: a step can be marked done'); undo(a.d);
    ok(!sub(a.w)['journey/ethics'] && sub(a.w)[RQ].problem.t, 'where am I: and that can be undone');
  }
  // saving fails: the student is told
  {
    storage = {}; const t = open(RQ + '/');
    t.w.Storage.prototype.setItem = () => { throw new Error('full'); };
    const box = t.d.querySelector('[data-sub-text]'); box.value = 'x'; fire(t.w, box, 'input');
    ok(/Not saved/.test(toast(t.d)?.textContent || '') && toast(t.d).getAttribute('role') === 'alert', 'a full browser is reported, not hidden');
  }
  // the task sheet: Mark done goes to the next task, then the next step (jsdom has no dialogs, so a small stand-in is used)
  {
    storage = {}; const t = open(RQ + '/'), P = t.w.HTMLDialogElement.prototype;
    P.showModal = function () { this.setAttribute('open', ''); };
    P.close = function (v) { if (!this.hasAttribute('open')) return; this.removeAttribute('open'); if (v !== undefined) this.returnValue = v; setTimeout(() => this.dispatchEvent(new t.w.Event('close')), 0); };
    if (!('open' in P)) Object.defineProperty(P, 'open', { get() { return this.hasAttribute('open'); } });
    const wait = () => new Promise((r) => setTimeout(r, 5));
    t.w.eval(readFileSync(join(root, 'assets/tasks.js'), 'utf8'));
    const dl = () => t.d.querySelector('dialog.task-dialog'), name = () => dl().querySelector('#task-dialog-title').textContent, q = (s) => t.d.querySelector(s);
    const first = q('[data-step-next-title]').textContent;
    q('[data-step-next-task]').click();
    ok(name() === first && /Task 1 of 9/.test(dl().textContent), 'the step opens its next task from the top of the page');
    const box = dl().querySelector('[data-sub-text]'); box.value = 'three problems'; fire(t.w, box, 'input');
    ok(/Saved in this browser/.test(dl().querySelector('[data-task-saved]').textContent), 'the sheet says the typing was saved');
    dl().querySelector('[data-task-ai]').click();
    const ai = dl().querySelector('[data-task-ai-panel]'), copyBtn = ai.querySelector('[data-task-ai-copy]');
    let clip = ''; Object.defineProperty(t.w.navigator, 'clipboard', { value: { writeText: (x) => { clip = x; return Promise.resolve(); } }, configurable: true });
    copyBtn.click(); ok(!ai.hidden && !clip && /privacy box first/.test(ai.textContent), 'AI in the sheet: nothing is copied before the privacy box is ticked');
    ai.querySelector('[data-ai-ok]').checked = true; copyBtn.click(); await wait();
    ok(/three problems/.test(clip) && !ai.querySelector('[data-task-ai-log]').hidden, 'AI in the sheet: the prompt carries the student\'s own text');
    ai.querySelector('[data-task-ai-log]').click();
    ok(JSON.parse(t.w.localStorage.getItem('rs.ailog'))[RQ].length === 1, 'AI in the sheet: the use is logged with one press');
    for (let i = 0; i < 9; i++) { ok(dl() && dl().open, `task ${i + 1} of 9 is open without looking for it`); dl().querySelector('[data-task-done]').click(); await wait(); }
    ok(!dl() && !q('[data-subs-done]').hidden && q('[data-step-next]').hidden && /literature-review/.test(q('[data-step-go-next]').href), 'after the last task the sheet closes and the next step is offered');
    ok(q('#sub-problem [data-sub-text]').value === 'three problems' && Object.values(sub(t.w)[RQ]).filter((x) => x.d).length === 9, 'nine presses of Mark done finish the step with the text in place');
  }
  // home: a first visit starts with the idea; later the half-finished task is offered
  {
    storage = {}; const n = open('').d;
    ok(!n.querySelector('[data-start-card]').hidden && n.querySelector('[data-next-task]').hidden && !n.querySelector('[data-start-skip]').closest('[hidden]'), 'a first visit offers Start my project, with a way to skip it');
    storage = { 'rs.last': JSON.stringify({ key: 'journey/sampling', sub: 'method', title: 'Research journey, step 04: Plan sampling and sample size' }), 'rs.sub': JSON.stringify({ 'journey/sampling': { method: { t: 'half' } } }) };
    const h = open('').d;
    ok(h.querySelector('[data-start-card]').hidden && !h.querySelector('[data-next-task]').hidden, 'a returning student gets the next task');
    ok(!h.querySelector('[data-resume-row]').hidden && /journey\/sampling\/#sub-method$/.test(h.querySelector('[data-resume]').href), 'and the task left half way');
    ok(/Back to step 04/.test(open('tools/sample-size/').d.querySelector('main').textContent), 'tool pages lead back to the step');
  }
  // start: idea, question and design become the project, without touching earlier work
  {
    storage = { 'rs.sub': JSON.stringify({ [RQ]: { primary: { t: 'my own wording' } } }) };
    const t = open('start/'), d = t.d, set = (s, v) => { const e = d.querySelector(s); e.value = v; fire(t.w, e, 'input'); }, next = () => d.querySelector('[data-start-next]').click(), pick = (re) => [...d.querySelectorAll('.quiz-opt')].find((b) => re.test(b.textContent)).click();
    set('[data-start-idea]', 'Sleep and marks'); next(); set('[data-start-p]', 'students'); set('[data-start-x]', 'poor sleep'); set('[data-start-o]', 'marks'); next();
    ok(d.querySelector('[data-start-next]').disabled, 'start: a design is needed to finish');
    pick(/^Patients/); pick(/^No, we only/); pick(/^How common/); set('[data-start-due]', '2028-06-30');
    next();
    const g = (k) => JSON.parse(t.w.localStorage.getItem('rs.' + k));
    ok(g('design').slug === 'cross-sectional' && g('topic') === 'poor sleep' && g('tool.pico').e === 'poor sleep' && g('tool.timeline').end === '2028-06-30', 'start: design, topic, question parts and dates are saved where the site uses them');
    ok(g('sub')[RQ].problem.t === 'Sleep and marks' && g('sub')[RQ].primary.t === 'my own wording' && !Object.values(g('sub')[RQ]).some((x) => x.d), 'start: fills empty boxes only and ticks nothing');
    ok(/journey\/team\/#sub-group/.test(d.querySelector('[data-start-open]').href), 'start: ends on the first task');
    t.save(); ok(!open('').d.querySelector('[data-next-task]').hidden, 'start: home then shows the next task');
  }
  // calendar: dates, moving a step, the design's steps only, a file for other calendars
  {
    storage = { 'rs.design': JSON.stringify({ slug: 'case-report', name: 'Case report' }) };
    const t = open('calendar/'), d = t.d, f = d.querySelector('[data-cal-form]').elements;
    f.start.value = '2027-01-04'; f.end.value = '2027-12-27'; d.querySelector('[data-cal-form]').dispatchEvent(new t.w.Event('submit', { cancelable: true }));
    const plan = () => JSON.parse(t.w.localStorage.getItem('rs.tool.timeline')), P = t.w.RS_PLAN;
    const off = P.rows(plan()).filter((r) => r.off);
    ok(off.length > 0 && off.every((r) => r.w === 0), 'calendar: steps the design skips get no time');
    const live = P.rows(plan()).filter((r) => r.w), last = live[live.length - 1];
    ok(live[0].n === '00' && Math.abs(last.to - P.parse('2027-12-27')) <= 7 * 864e5, 'calendar: the plan starts at step 00 and ends by the submit date');
    d.querySelector('[data-cal-tab="timeline"]').click();
    ok(d.querySelectorAll('[data-cal-blk]').length === live.length, 'calendar: the timeline shows every step');
    t.w.RS_CAL.shift(live[1].i, 2);
    const moved = P.rows(plan()).filter((r) => r.w);
    ok(moved[1].from - live[1].from === 14 * 864e5 && moved[2].from - live[2].from === 14 * 864e5 && +moved[0].from === +live[0].from, 'calendar: moving a step moves the ones after it');
    ok(/after your submit date/.test(d.querySelector('[data-cal-warn]').textContent) && !d.querySelector('[data-cal-warn]').hidden, 'calendar: warns when the plan runs past the submit date');
    undo(d); ok(+P.rows(plan()).filter((r) => r.w)[1].from === +live[1].from, 'calendar: a move can be undone');
    const ics = t.w.RS_CAL.ics();
    ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && (ics.match(/BEGIN:VEVENT/g) || []).length === live.length + 1 && /DTSTART;VALUE=DATE:20271227/.test(ics), 'calendar: the file holds every step and the submit date');
    storage = { 'rs.tool.timeline': JSON.stringify({ pw: 'journey', start: '2027-01-10', end: '2027-12-19', weeks: Array(18).fill(1) }) };
    ok(/When do you want to submit/.test(open('calendar/').d.querySelector('[data-cal-setup-line]').textContent), 'calendar: the planner\'s example is never taken for a real plan');
  }
  // paper: finished tasks land in their section; the text is escaped
  {
    storage = { 'rs.sub': JSON.stringify({ [RQ]: { problem: { d: 1, t: 'Sleep <b>matters</b>' }, objectives: { t: 'not ticked yet' } } }), 'rs.design': JSON.stringify({ slug: 'cohort', name: 'Cohort study' }) };
    const t = open('paper/'), d = t.d;
    ok(/1 of \d+ parts ready/.test(d.querySelector('[data-paper-sum]').textContent) && !d.querySelector('[data-paper-out="word"]').disabled, 'paper: counts the ready parts');
    ok(/INTRODUCTION/.test(t.w.RS_PAPER.text()) && /Sleep <b>matters/.test(t.w.RS_PAPER.text()) && !/not ticked yet/.test(t.w.RS_PAPER.text()), 'paper: only finished work is copied');
    ok(/Sleep &lt;b&gt;matters/.test(t.w.RS_PAPER.doc()) && !d.querySelector('[data-paper-items] .ex b'), 'paper: typed text is never run as HTML');
    ok(/STROBE/.test(d.querySelector('[data-paper-check]').textContent), 'paper: shows the checklist of the chosen design');
    storage = {}; ok(open('paper/').d.querySelector('[data-paper-out="word"]').disabled, 'paper: with nothing finished there is nothing to download');
  }
  // search: tools, designs, templates, words and tasks by name; the not-found page keeps working links
  {
    storage = {}; const t = open(''), pal = t.d.querySelector('[data-palette]');
    t.w.eval(readFileSync(join(root, 'assets/find-data.js'), 'utf8'));
    t.d.querySelector('[data-palette-open]').click();
    const top = (q) => { const i = pal.querySelector('[data-pal-q]'); i.value = q; fire(t.w, i, 'input'); return [...pal.querySelectorAll('.pal-item')].slice(0, 5).map((a) => a.getAttribute('href')).join(' '); };
    for (const [q, re] of [['sample size calculator', /tools\/sample-size/], ['randomised trial', /designs\/rct/], ['cover letter', /tpl-cover-letter/], ['confounding', /glossary\/#confounding/], ['strobe', /reporting-guidelines/], ['consent', /#sub-consent/], ['meta-analysis', /systematic-review/]]) ok(re.test(top(q)), `search finds "${q}": ${top(q).slice(0, 160)}`);
    for (const g of t.w.RS_FIND) for (const x of g[1]) { const [p, h] = x.h.split('#'); if (!all.includes(p)) fails.push('search leads to a missing page ' + x.h); else if (h && !new RegExp(`id="${h}"`).test(readFileSync(join(root, p, 'index.html'), 'utf8'))) fails.push('search leads to a missing place ' + x.h); }
    const nf = readFileSync(join(root, '404.html'), 'utf8');
    ok(!/"(h|root|search)":"\.\//.test(nf) && !/(href|src)="\.\//.test(nf), 'the not-found page has no links that depend on the address');
  }
  // tools: a result goes into its task under what is there; example values do not; the planner numbers steps from 00
  {
    const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
    storage = { 'rs.sub': JSON.stringify({ [RQ]: { frame: { t: 'first draft' } } }) };
    const t = open('tools/pico/'); t.w.eval(toolsJs);
    const keep = t.d.querySelector('[data-tool-keep]'); keep.click();
    ok(sub(t.w)[RQ].frame.t === 'first draft' && /example/.test(t.d.querySelector('[data-tool] [data-status]').textContent), 'the example question is never saved as the student\'s own');
    const p = t.d.querySelector('[name="p"]'); p.value = 'nurses'; fire(t.w, p, 'input'); keep.click();
    ok(/^first draft\n\nQuestion: In nurses/.test(sub(t.w)[RQ].frame.t), 'the question goes into the task under what was written'); undo(t.d);
    ok(sub(t.w)[RQ].frame.t === 'first draft', 'and can be taken out again');
    const tl = open('tools/timeline/'); tl.w.eval(toolsJs);
    ok(/^\s*00/.test(tl.d.querySelector('.tl-table tbody th').textContent), 'the planner numbers the journey from 00, like every other page');
  }
  storage = {};
  console.log('Seamless flow checked: two tabs, undo, full browser, task after task, resume, start, calendar, paper, search, tool results.');
}

// 23. Teams online: the Supabase store sends each change to its database function (mocked client; nothing is reached)
{
  const teamJs = readFileSync(join(root, 'assets/team.js'), 'utf8');
  const sbJs = readFileSync(join(root, 'assets/team-supabase.js'), 'utf8');
  const pause = () => new Promise((r) => setTimeout(r, 5));
  storage = {};
  const t = open('team/');
  const { w, d } = t;
  const calls = [];
  const T = { v: 1, id: 'tm1', name: 'Online team', project: '', pathway: 'journey', design: '', me: 'u1', members: [{ id: 'u1', name: 'Lina', role: 'leader' }, { id: 'u2', name: 'Omar', role: 'member' }, { id: 'u3', name: 'Sara', role: 'supervisor' }], steps: {}, tasks: [{ id: 'k1', title: 'Ethics', status: 'todo', approve: false, people: { u2: { role: 'responsible', job: '' } } }], reviews: [], comments: [], activity: [], signoff: null };
  w.RS_SUPABASE = { rpc: async (fn, args) => {
    calls.push([fn, args]);
    if (fn === 'my_teams') return { data: [{ id: 'tm1', name: 'Online team' }], error: null };
    if (fn === 'get_team') return { data: JSON.parse(JSON.stringify(T)), error: null };
    if (fn === 'create_invite') return { data: 'abc123', error: null };
    if (fn === 'remove_task') return { data: null, error: { message: 'Only a leader can remove tasks.' } };
    return { data: null, error: null };
  } };
  w.eval(sbJs); w.eval(teamJs); await w.RS_TEAM.ready; await pause();
  const rootEl = d.querySelector('[data-team]');
  ok(w.RS_TEAM_STORE && w.RS_TEAM_STORE.online && calls.some((c) => c[0] === 'get_team' && c[1].p_team === 'tm1'), 'team online: loads the team from the database');
  ok(!rootEl.querySelector('[data-team-me]') && /You are\s*Lina/.test(rootEl.querySelector('.team-me').textContent), 'team online: who you are comes from sign-in, not a picker');
  ok(rootEl.querySelector('.file-btn').hidden, 'team online: team files are hidden');
  rootEl.querySelector('[data-team-tab="tasks"]').click();
  const mv = rootEl.querySelector('[data-task-move="k1"]'); mv.value = 'doing'; mv.dispatchEvent(new w.Event('change', { bubbles: true })); await pause();
  ok(calls.some((c) => c[0] === 'move_task' && c[1].p_task === 'k1' && c[1].p_to === 'doing'), 'team online: moving a task calls move_task');
  rootEl.querySelector('[data-team-task-rm="k1"]').click(); await pause();
  ok(/Only a leader can remove tasks/.test(rootEl.querySelector('[data-team-status]').textContent), 'team online: the database\'s answer is shown when it says no');
  rootEl.querySelector('[data-team-tab="board"]').click();
  const pp = rootEl.querySelector('.team-step[data-step="journey/ethics"] [data-pp]');
  pp.querySelector('[data-pp-role="u2"]').value = 'helper'; pp.querySelector('[data-pp-save]').click(); await pause();
  ok(calls.some((c) => c[0] === 'assign_step' && c[1].p_key === 'journey/ethics' && c[1].p_people.u2.role === 'helper'), 'team online: who does what goes to assign_step');
  rootEl.querySelector('[data-team-tab="people"]').click();
  rootEl.querySelector('[data-team-invite="u2"]').click(); await pause();
  ok(calls.some((c) => c[0] === 'create_invite' && c[1].p_member === 'u2') && rootEl.querySelector('[data-team-app] .tool-code textarea').value === 'abc123', 'team online: invite codes come from the database');
  const big = JSON.parse(JSON.stringify(T)); big.me = 'u3';
  for (const st of JSON.parse(d.querySelector('[data-team-data]').textContent).pathways[0].steps) big.steps[st.key] = { status: 'approved', people: {} };
  const args = {}; ok(w.RS_TEAM.act(big, 'u3', 'signOff', args).ok && args.needed.length === 18, 'team online: sign-off sends the steps the project needs');
  console.log('Teams online checked with a mocked database: loading, moves, who does what, invites and refusals.');
  storage = {};
}

if (fails.length) { console.log(`\n${fails.length} FAILED:\n- ` + fails.join('\n- ')); process.exit(1); }
console.log('\nAll behavior tests passed.');
