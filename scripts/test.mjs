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
  w.confirm = () => { throw new Error('confirm() is blocked in preview frames and must not be used'); };
  w.alert = () => { throw new Error('alert() is blocked in preview frames and must not be used'); };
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
  const raw = readFileSync(join(root, p, 'index.html'), 'utf8');
  ok(!/ style="/.test(raw), `${p || 'home'}: has an inline style (every style must come from the design system)`);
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
  ok(d.querySelector('.tile[data-key="journey/research-question"]').classList.contains('is-done') && reset.classList.contains('is-armed'), 'first press of reset only arms it');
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
  ok(b.checked, 'first press of clear ticks only arms it');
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
  ok(!d.getElementById('tips').open, 'tips folded by default');
  ok(/tips/.test(d.querySelector('#tips .hint').textContent), 'folded tips show a count');
  ok(d.getElementById('tool').open, 'the tool is open by default');
}
{
  const { d } = open('journey/sampling/');
  const doSec = d.getElementById('do');
  ok(doSec && doSec.tagName === 'SECTION', 'the step-by-step instructions are always shown, not folded');
  ok(d.querySelector('.flow a.more[href="#do-3"]') && d.getElementById('do-3')?.closest('#do'), 'How on the guideline points at the matching instruction');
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

// 10. every step and design page has a guideline that matches its numbered instructions
let exampleCount = 0;
{
  let n = 0;
  for (const p of all.filter((x) => /^(pro\/)?(journey|systematic-review|designs)\/[^/]+\/$/.test(x))) {
    const { d } = open(p);
    const isDesign = /^(pro\/)?designs/.test(p);
    const g = d.querySelector('#guide');
    ok(g, `${p}: no guideline`);
    if (!g) continue;
    n++;
    const items = g.querySelectorAll('.flow-item');
    const detail = [...d.querySelectorAll('#do .do-list > li, #key-steps .do-list > li')];
    ok(items.length >= 3 && items.length === detail.length, `${p}: guideline has ${items.length} items, detail has ${detail.length}`);
    // numbered instructions: same numbers and titles as the strip, a bold title and a how sentence each
    const clean = (t) => t.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    detail.forEach((li, k) => {
      ok(li.id === `${li.closest('section').id === 'do' ? 'do' : 'key'}-${k + 1}`, `${p}: instruction ${k + 1} id`);
      ok(li.querySelector('.num')?.textContent === String(k + 1), `${p}: instruction ${k + 1} number`);
      const h = li.querySelector('h3');
      const title = clean(h?.textContent || '').replace(/^\d+\. /, '');
      ok(title && title === clean(items[k].querySelector('strong').textContent), `${p}: instruction ${k + 1} title "${title}" differs from the strip`);
      ok(clean(li.querySelector('.do-body > p')?.textContent || '').length > 10, `${p}: instruction ${k + 1} has no how sentence`);
    });
    const firsts = [...d.querySelectorAll('article > section, article > details')].map((e) => e.id);
    const doId = isDesign ? 'key-steps' : 'do';
    ok(firsts[firsts.indexOf('guide') + 1] === doId, `${p}: instructions do not follow the strip: ${firsts.join(',')}`);
    if (!isDesign) {
      const ex = d.querySelectorAll('#do .do-ex').length;
      ok(ex >= detail.length - 1, `${p}: only ${ex} examples for ${detail.length} instructions`);
      exampleCount += ex;
    }
    ok(g.querySelectorAll('.rail span').length === items.length, `${p}: rail length`);
    for (const a of g.querySelectorAll('a.more')) ok(d.getElementById(a.getAttribute('href').slice(1)), `${p}: guideline link ${a.getAttribute('href')} has no target`);
    ok(g.querySelector('.flow-done strong')?.textContent.trim(), `${p}: no "done when" marker`);
    ok(d.querySelector('.toc a[href="#guide"]'), `${p}: guideline missing from the page contents`);
    const first = d.querySelector('article > section, article > details');
    ok(first === g || (p.startsWith('pro/') && first.id === 'fast' && first.nextElementSibling === g), `${p}: guideline is not the first block`);
  }
  console.log(`Guideline and numbered instructions checked on ${n} pages (${exampleCount} instruction examples).`);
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
      [...t.d.querySelectorAll('[data-tool] [data-out]')].forEach((o) => ok(o.textContent.trim() || o.querySelector('svg'), `${p}: an embedded tool shows no result`));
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

// 9. Two versions: Beginner at the root, Pro under pro/
{
  const vendor = readFileSync(join(root, 'assets/vendor/sample_size_calculators.js'), 'utf8');
  const toolsJs = readFileSync(join(root, 'assets/tools.js'), 'utf8');
  const termsJs = readFileSync(join(root, 'assets/terms.js'), 'utf8');
  const termsData = readFileSync(join(root, 'assets/terms-data.js'), 'utf8');
  const fire = (w, el, t = 'input') => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const beginnerPages = all.filter((p) => !p.startsWith('pro/'));
  const proPages = all.filter((p) => p.startsWith('pro/'));
  ok(proPages.length === beginnerPages.length, `Pro has ${proPages.length} pages, Beginner ${beginnerPages.length}`);
  const exists = (p) => { try { return statSync(join(root, p, 'index.html')).isFile(); } catch { return false; } };
  let switches = 0;
  for (const p of all) {
    const html = readFileSync(join(root, p, 'index.html'), 'utf8');
    const isPro = p.startsWith('pro/');
    ok(html.includes(`data-mode="${isPro ? 'pro' : 'beginner'}"`), `${p || 'home'}: wrong data-mode`);
    ok(!html.includes('__TO_'), `${p || 'home'}: switch placeholder left in the page`);
    const m = [...html.matchAll(/<div class="mode-switch"[^>]*><a href="([^"]+)"[^>]*>Beginner<\/a><a href="([^"]+)"/g)][0];
    ok(m, `${p || 'home'}: no version switch`);
    if (!m) continue;
    const base = new URL(p, 'https://x.test/');
    const toB = new URL(m[1], base).pathname.slice(1), toP = new URL(m[2], base).pathname.slice(1);
    const twin = isPro ? p.slice(4) : 'pro/' + p;
    ok(toB === (isPro ? twin : p) && toP === (isPro ? p : twin), `${p || 'home'}: switch goes to ${toB} and ${toP}`);
    ok(exists(twin), `${p || 'home'}: its twin ${twin} is missing`);
    const cur = html.match(/data-mode-set="(beginner|pro)" aria-current="true"/);
    ok(cur && cur[1] === (isPro ? 'pro' : 'beginner'), `${p || 'home'}: the switch marks the wrong version`);
    switches++;
  }
  console.log(`Version switch checked on ${switches} pages; each goes to the same page in the other version.`);

  // remembered choice
  storage = {};
  {
    const t = open('');
    const pro = t.d.querySelector('.mode-choice [data-mode-set="pro"]');
    ok(pro && pro.getAttribute('href') === './pro/', 'home offers the Pro version');
    pro.dispatchEvent(new t.w.MouseEvent('click', { bubbles: true, cancelable: true }));
    t.save();
    ok(storage['rs.mode'] === '"pro"', 'choosing Pro is remembered');
    const again = open('');
    ok(again.errors.some((e) => /navigation/i.test(e)), 'the Beginner home page sends someone who chose Pro to the Pro home page');
    const proHome = open('pro/');
    ok(!proHome.errors.length, 'Pro home does not redirect: ' + proHome.errors.join(' | '));
    proHome.d.querySelector('.mode-switch [data-mode-set="beginner"]').dispatchEvent(new proHome.w.MouseEvent('click', { bubbles: true, cancelable: true }));
    proHome.save();
    ok(storage['rs.mode'] === '"beginner"', 'switching back to Beginner is remembered');
    ok(!open('').errors.length, 'after switching back, the Beginner home stays');
  }
  storage = {};

  // what differs on a step page
  {
    const b = open('journey/sampling/').d, p = open('pro/journey/sampling/').d;
    const order = (d) => [...d.querySelectorAll('article > section, article > details')].map((e) => e.id);
    ok(!b.querySelector('#fast') && p.querySelector('#fast'), 'only Pro has the fast track');
    ok(p.querySelectorAll('#fast .decide li').length === 3 && /STROBE 10/.test(p.querySelector('#fast .items').textContent) && /CONSORT 2010 7a/.test(p.querySelector('#fast .items').textContent), 'Pro fast track lists decisions and reporting items (STROBE 10, CONSORT 2010 7a)');
    ok(order(p)[0] === 'fast' && order(p)[1] === 'guide' && order(p)[2] === 'do', 'Pro opens with the fast track, the guideline, then the instructions: ' + order(p).join(','));
    ok(order(b)[0] === 'guide' && order(b)[1] === 'do' && order(b)[2] === 'example', 'Beginner opens with the guideline, the instructions, then the example: ' + order(b).join(','));
    ok(order(b).indexOf('mistakes') > order(b).indexOf('do') && order(b).indexOf('tips') > order(b).indexOf('do'), 'tips and mistakes stay below the instructions');
    ok(b.querySelector('#why').open && !p.querySelector('#why').open, 'why is open for beginners and folded for Pro');
    ok(!b.querySelector('#references').open && p.querySelector('#references').open, 'references are open in Pro');
    ok(b.querySelector('.tool-guide') && !p.querySelector('.tool-guide'), 'beginners get the three-step tool guide');
    ok(!b.querySelector('[name="ratio"]') && p.querySelector('[name="ratio"]') && p.querySelector('[name="icc"]'), 'only Pro has allocation ratio and cluster options');
    ok(b.querySelector('#example a[href$="examples/survey/#sampling"]') || b.querySelector('#example a[href*="examples/survey/"][href$="#sampling"]'), 'the step links to its part of the worked example');
    ok(p.querySelector('#example a[href*="examples/survey/"]').getAttribute('href').startsWith('../../examples/'), 'Pro example link stays in Pro');
    const html = readFileSync(join(root, 'pro/journey/sampling/index.html'), 'utf8');
    ok(/src="\.\.\/\.\.\/\.\.\/assets\/tools\.js"/.test(html), 'Pro pages use the shared assets');
    ok(/terms-data\.js/.test(readFileSync(join(root, 'journey/sampling/index.html'), 'utf8')) && !/terms-data\.js/.test(html), 'glossary hover only on Beginner pages');
    let all23 = 0;
    for (const pg of proPages.filter((x) => /^pro\/(journey|systematic-review)\/[a-z-]+\/$/.test(x))) { const d = open(pg).d; if (d.querySelector('#fast .decide li') && d.querySelector('#fast .item-chip') && d.querySelector('#example a')) all23++; }
    ok(all23 === 23, `fast track and example link on ${all23} of 23 Pro step pages`);
  }

  // glossary hover terms (Beginner)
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
    const p = open('pro/journey/sampling/');
    p.w.eval(termsData); p.w.eval(termsJs);
    ok(!p.d.querySelector('dfn.term'), 'no hover terms in Pro');
    console.log(`Glossary hover: ${terms.length} terms on the sampling step, e.g. ${names.slice(0, 4).join(', ')}.`);
  }

  // advanced sample size (Pro)
  {
    const t = open('pro/tools/sample-size/'); t.w.eval(vendor); t.w.eval(toolsJs);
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
    for (const [slug, base, nSteps] of [['survey', 'journey', 14], ['review', 'systematic-review', 9]]) {
      for (const v of ['', 'pro/']) {
        const { d, errors } = open(`${v}examples/${slug}/`);
        ok(!errors.length, `${v}example ${slug}: ${errors.join(' | ')}`);
        const steps = [...d.querySelectorAll('.ex-step')];
        ok(steps.length === nSteps, `${v}example ${slug} has ${steps.length} of ${nSteps} steps`);
        ok(steps.every((s) => s.querySelector('.ex-decided').textContent.trim() && s.querySelectorAll('.ex-filled > div').length >= 2 && s.querySelectorAll('.checks-done li').length >= 3), `${v}example ${slug}: every step has a decision, what was written and the checklist`);
        ok(steps.every((s) => s.querySelector(`h2 a[href*="${base}/"]`)), `${v}example ${slug}: every step links to its page`);
        ok(d.querySelector('.ex-notice') && /made up/i.test(d.querySelector('.ex-notice').textContent), `${v}example ${slug} says it is made up`);
        ok(v ? steps.every((s) => s.querySelector('.ex-pro') && s.querySelector('.items .item-chip')) : steps.every((s) => s.querySelector('.ex-why') && !s.querySelector('.ex-pro')), `${v}example ${slug}: ${v ? 'Pro shows expert notes and reporting items' : 'Beginner shows the reasoning'}`);
      }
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
    const home = open('').d, proHome = open('pro/').d;
    ok(home.querySelectorAll('a.ex-card').length === 2 && proHome.querySelectorAll('a.ex-card[href^="./examples/"]').length === 2, 'home links to both walkthroughs in each version');
    console.log('Worked examples checked: 2 walkthroughs, 23 steps, tool numbers match the tools, in both versions.');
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
    ok(rows().length === 14 && /^10 Jan 2027$/.test(rows()[0].children[2].textContent), `timeline example: ${rows().length} rows from ${rows()[0]?.children[2].textContent}`);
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
    for (const p of all.filter((x) => /^(pro\/)?designs\/[^/]+\/$/.test(x))) {
      const html = readFileSync(join(root, p, 'index.html'), 'utf8');
      ok(/id="self-test"/.test(html) && /id="find-studies"/.test(html) && /id="evidence"/.test(html), `${p}: self-test, PubMed and evidence sections`);
      n++;
    }
    ok(n === 34, 'design pages checked for the new sections: ' + n);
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
    ok(j.querySelectorAll('.phase').length === 5 && j.querySelectorAll('.phase .tile').length === 14, 'journey overview groups 14 steps into 5 phases');
    const st = open('journey/ethics/').d;
    ok(/Phase: Plan and get approval/.test(st.querySelector('.eyebrow').textContent) && /About \d+ min to read/.test(st.querySelector('.read-time').textContent), 'step shows its phase and reading time');
  }
  // Templates: page, step embeds, copy works
  {
    const t = withLearn('templates/');
    ok(t.d.querySelectorAll('.tpl').length === 6, 'templates page has 6 templates');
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
  console.log('Similar-site features checked: 2×2 table, timeline, hypotheses, pyramid, self-tests on 34 design pages, PubMed links, phases, templates, practice, progress.');
}

if (fails.length) { console.log(`\n${fails.length} FAILED:\n- ` + fails.join('\n- ')); process.exit(1); }
console.log('\nAll behavior tests passed.');
