// Behavior tests for researchsteps. using jsdom (no real browser available here).
import { JSDOM, VirtualConsole } from 'jsdom';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2];
const js = readFileSync(join(root, 'assets/main.js'), 'utf8');
const fails = [];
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
  const html = readFileSync(join(root, path, 'index.html'), 'utf8').replace(/<script src="[^"]*main\.js" defer><\/script>/, '');
  const errors = [];
  const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => errors.push(String(e.message || e)));
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(html, { url: `https://example.test/research-steps-guide/${path}${search}${hash}`, runScripts: 'outside-only', virtualConsole: vc, pretendToBeVisual: true });
  const w = dom.window;
  for (const [k, v] of Object.entries(storage)) w.localStorage.setItem(k, v);
  w.print = () => { w.__printed = true; };
  w.confirm = () => true;
  try { w.eval(js); } catch (e) { errors.push('throw: ' + e.message); }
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
}
console.log(`Checked ${all.length} pages for script errors and structure.`);

// 2. checklist saves and the meter marks the step done
storage = {};
{
  const { w, d, save } = open('journey/research-question/');
  const boxes = [...d.querySelectorAll('.checklist input[type=checkbox]')];
  ok(boxes.length > 0, 'step 1 has checkboxes');
  boxes.forEach((b) => { b.checked = true; b.dispatchEvent(new w.Event('change')); });
  ok(d.querySelector('.meter li[data-key="journey/research-question"]').classList.contains('done'), 'meter marks step done after ticking all');
  ok(/All \d+ done/.test(d.querySelector('.check-count').textContent), 'count says all done');
  ok(/1 done/.test(d.querySelector('.meter-pos').textContent), 'meter head counts done steps: ' + d.querySelector('.meter-pos').textContent);
  d.querySelector('[data-print]').click();
  ok(w.__printed, 'print button calls print');
  save();
}
{
  const { d } = open('journey/literature-review/');
  ok(d.querySelector('.meter li[data-key="journey/research-question"]').classList.contains('done'), 'done state carries to the next page');
  ok(!d.querySelector('.meter li[data-key="journey/literature-review"]').classList.contains('done'), 'unticked step not done');
  ok([...d.querySelectorAll('.checklist input')].every((i) => !i.checked), 'other step starts unticked');
}
{
  const { w, d, save } = open('journey/');
  ok(d.querySelector('.tile[data-key="journey/research-question"]').classList.contains('is-done'), 'overview tile marked done');
  ok(d.querySelector('.progress .bar span').style.width !== '0%' && d.querySelector('.progress .bar span').style.width, 'progress bar filled: ' + d.querySelector('.progress .bar span').style.width);
  const reset = d.querySelector('[data-reset]');
  ok(!reset.hidden, 'reset button visible');
  reset.click();
  ok(!d.querySelector('.tile[data-key="journey/research-question"]').classList.contains('is-done'), 'reset clears tile');
  save();
  ok(!JSON.parse(storage['rs.checks'] || '{}')['journey/research-question'], 'reset clears storage');
}
// clear ticks button
{
  const { w, d, save } = open('systematic-review/search/');
  const b = d.querySelector('.checklist input');
  b.checked = true; b.dispatchEvent(new w.Event('change'));
  ok(/1 of/.test(d.querySelector('.check-count').textContent), 'partial count');
  d.querySelector('[data-check-clear]').click();
  ok(!b.checked && /0 of/.test(d.querySelector('.check-count').textContent), 'clear ticks works');
  save();
}

// 3. continue where you left off
{
  open('journey/ethics/').save();
  const { d } = open('');
  const r = d.querySelector('[data-resume]');
  ok(!r.hidden && /ethics/i.test(r.textContent), 'home shows continue link: ' + r.textContent.trim());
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
  ok(d.getElementById('tips').open, 'tips open by default');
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

// 9. mobile menu
{
  const { d } = open('');
  const btn = d.querySelector('.menu-btn');
  btn.click();
  ok(btn.getAttribute('aria-expanded') === 'true' && d.querySelector('.nav').classList.contains('open'), 'menu opens');
}

// 10. every step and design page has a guideline that matches its detailed steps
{
  let n = 0;
  for (const p of all.filter((x) => /^(journey|systematic-review|designs)\/[^/]+\/$/.test(x))) {
    const { d } = open(p);
    const g = d.querySelector('#guide');
    ok(g, `${p}: no guideline`);
    if (!g) continue;
    n++;
    const items = g.querySelectorAll('.flow-item');
    const detail = d.querySelectorAll('#do .steps-list > li, #key-steps .steps-list > li');
    ok(items.length >= 3 && items.length === detail.length, `${p}: guideline has ${items.length} items, detail has ${detail.length}`);
    ok(g.querySelectorAll('.rail span').length === items.length, `${p}: rail length`);
    for (const a of g.querySelectorAll('a.more')) ok(d.getElementById(a.getAttribute('href').slice(1)), `${p}: guideline link ${a.getAttribute('href')} has no target`);
    ok(g.querySelector('.flow-done strong')?.textContent.trim(), `${p}: no "done when" marker`);
    ok(d.querySelector('.toc a[href="#guide"]'), `${p}: guideline missing from the page contents`);
    const first = d.querySelector('article > section, article > details');
    ok(first === g, `${p}: guideline is not the first block`);
  }
  console.log(`Guideline checked on ${n} pages.`);
}

if (fails.length) { console.log(`\n${fails.length} FAILED:\n- ` + fails.join('\n- ')); process.exit(1); }
console.log('\nAll behavior tests passed.');
