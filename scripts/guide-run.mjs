// Runs one guide's tool inputs through the real tool (in a jsdom window) and reads the result as plain lines.
// Used by scripts/gen-guides.mjs to write the numbers into content/guides.mjs, and by scripts/test.mjs to check them.
export function runGuideTool(w, d, tool) {
  const fire = (el, t) => el.dispatchEvent(new w.Event(t, { bubbles: true }));
  const f = d.querySelector('[data-tool] form');
  if (tool.slug === 'pico') ['p', 'i', 'e', 'cn', 'c', 'o', 'ctx', 'time'].forEach((n) => { const e = f.querySelector(`[name="${n}"]`); if (e) e.value = ''; });
  if (tool.slug === 'prisma-flow') ['auto', 'rem'].forEach((n) => { const e = f.querySelector(`[name="${n}"]`); if (e) e.value = ''; });
  for (const [, name, value] of tool.in) {
    const e = f.querySelector(`[name="${name}"]`);
    if (!e) throw new Error(`${tool.slug}: no field ${name}`);
    e.value = value; fire(e, 'input'); fire(e, 'change');
  }
  fire(f, 'submit');
  const out = d.querySelector('[data-out]');
  const txt = (el) => (el ? el.textContent.replace(/ /g, ' ').replace(/\s+/g, ' ').trim() : '');
  if (tool.slug === 'pico') return [txt(out.querySelector('.tool-q'))];
  if (tool.slug === 'prisma-flow') {
    const svg = [...out.querySelectorAll('svg text')].map(txt).join(' ');
    const pick = (label) => { const m = svg.match(new RegExp(label + ' \\(n = ([\\d,]+)\\)')); return m ? `${label}: ${m[1]}` : `${label}: ?`; };
    const warn = d.querySelector('[data-warn]');
    return [pick('Records screened'), pick('Reports assessed for eligibility'), pick('Studies included in review'), warn && !warn.hidden ? 'Warning: ' + txt(warn) : 'All boxes add up'];
  }
  if (tool.slug === 'sample-size') {
    const figs = [...out.querySelectorAll('.tool-figs > div')].map((x) => `${txt(x.querySelector('.k'))}: ${txt(x.querySelector('strong'))}`);
    return figs;
  }
  // two-by-two and cost-effect: one line per result row
  return [...out.querySelectorAll('.tt-results tbody tr')].map((tr) => {
    const th = tr.querySelector('th').cloneNode(true); th.querySelectorAll('.tt-plain').forEach((x) => x.remove());
    const tds = tr.querySelectorAll('td');
    return `${txt(th)}: ${txt(tds[0])}${tds[1] && txt(tds[1]) ? ` (95% CI ${txt(tds[1])})` : ''}`;
  });
}
