// Builds the static site into ./docs (served by GitHub Pages from main:/docs).
// No dependencies: run with `node scripts/build.mjs`.
import { mkdirSync, writeFileSync, rmSync, copyFileSync, readdirSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { site } from '../content/site.mjs';
import { journey } from '../content/journey.mjs';
import { systematicReview } from '../content/systematic-review.mjs';
import { designs, designFamilies } from '../content/designs.mjs';
import { guidelines } from '../content/guidelines.mjs';
import { glossary, glossaryRefs } from '../content/glossary.mjs';
import { tools, credits } from '../content/tools.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.env.OUT || join(root, 'docs');
// EXPLICIT_INDEX=1 writes links as .../index.html, for previews outside GitHub Pages.
const EXPLICIT = process.env.EXPLICIT_INDEX === '1';

const pathways = [journey, systematicReview];
const designBySlug = Object.fromEntries(designs.map((d) => [d.slug, d]));
const errors = [];

// ---------- helpers ----------
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function pathFor(token) {
  // token forms: @journey:slug, @sr:slug, @design:slug, @page:name, @home
  const m = /^@(journey|sr|design|page|home)(?::([a-z0-9-]+))?$/.exec(token);
  if (!m) return null;
  const [, kind, slug] = m;
  if (kind === 'home') return '';
  if (kind === 'page') return `${slug}/`;
  if (kind === 'design') {
    if (!designBySlug[slug]) return null;
    return `designs/${slug}/`;
  }
  const pw = kind === 'journey' ? journey : systematicReview;
  if (!slug) return `${pw.base}/`;
  if (!pw.steps.find((s) => s.slug === slug)) return null;
  return `${pw.base}/${slug}/`;
}

function rel(target, depth) {
  const prefix = depth === 0 ? './' : '../'.repeat(depth);
  const r = target ? prefix + target : prefix;
  return EXPLICIT && r.endsWith('/') ? r + 'index.html' : r;
}

// Inline text: escapes HTML, then **bold**, *italic*, [text](url or @token)
function inline(text, depth, where) {
  let s = esc(text);
  s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (all, label, url) => {
    if (url.startsWith('@')) {
      const p = pathFor(url);
      if (p === null) { errors.push(`Broken internal link ${url} in ${where}`); return label; }
      return `<a href="${rel(p, depth)}">${label}</a>`;
    }
    if (!/^https:\/\//.test(url)) { errors.push(`Non-https link ${url} in ${where}`); return label; }
    return `<a href="${url}" rel="noopener" target="_blank">${label}</a>`;
  });
  return s;
}

const icon = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  logo: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="13.5"/><path d="M9 21.5h4.5V17H18v-4.5h4.5"/></svg>',
  route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/></svg>',
  layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/></svg>',
};

// ---------- layout ----------
function meterHtml(pathway, currentIndex, depth) {
  const items = pathway.steps.map((s, i) => {
    const state = i === currentIndex ? 'current' : 'todo';
    const n = String(i + 1).padStart(2, '0');
    const aria = i === currentIndex ? ' aria-current="step"' : '';
    return `<li class="${state}" data-key="${pathway.base}/${s.slug}"><a href="${rel(`${pathway.base}/${s.slug}/`, depth)}"${aria} title="Step ${n}: ${esc(s.title)}"><span class="circle">${n}</span><span class="label">${esc(s.short)}</span></a></li>`;
  }).join('');
  const pos = currentIndex === null ? `${pathway.steps.length} steps` : `Step ${currentIndex + 1} of ${pathway.steps.length}`;
  return `<div class="meter-wrap"><div class="wrap"><div class="meter-head"><a href="${rel(`${pathway.base}/`, depth)}">${esc(pathway.name)}</a><span class="meter-pos" data-pw="${pathway.base}" data-total="${pathway.steps.length}">${pos}</span></div><nav class="meter" aria-label="${esc(pathway.name)} steps"><ol>${items}</ol></nav></div></div>`;
}

let lastLayout = null;
const searchDocs = [];
function layout({ title, description, depth, body, active = '', meter = '', scripts = [] }) {
  lastLayout = { title, description, body };
  const L = (t) => rel(t, depth);
  const cur = (k) => (active === k ? ' aria-current="page"' : '');
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} ${site.tagline}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || site.description)}">${EXPLICIT && depth === 0 && !title ? '\n<meta name="claude:search" content="Preview of researchsteps., a multi-page website that guides medical students and researchers through doing medical research step by step. Each step has its own page with insights, tips, common mistakes and notes by study design, with a step meter of numbered circles at the top. Grey and white design with rounded cards.">' : ''}
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:type" content="website">
<link rel="icon" href="${L('assets/favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${L('assets/style.css')}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <div class="wrap topbar-row">
    <a class="brand" href="${L('')}" aria-label="${esc(site.wordmark)} home">${icon.logo}<span>${esc(site.wordmark)}<span class="dot">.</span></span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
    <nav class="nav" id="site-nav" aria-label="Main">
      <a href="${L('journey/')}"${cur('journey')}>Research journey</a>
      <a href="${L('designs/')}"${cur('designs')}>Study designs</a>
      <a href="${L('systematic-review/')}"${cur('sr')}>Systematic reviews</a>
      <a href="${L('reporting-guidelines/')}"${cur('guidelines')}>Reporting guidelines</a>
      <a href="${L('tools/')}"${cur('tools')}>Tools</a>
      <a href="${L('search/')}"${cur('search')} class="nav-search" aria-label="Search the guide">${icon.search}<span>Search</span></a>
      <a class="pill-dark" href="${L('journey/' + journey.steps[0].slug + '/')}">Start step 01</a>
    </nav>
  </div>
  ${meter}
</header>
<main id="main">
${body}
</main>
<footer class="footer">
  <div class="wrap">
    <div class="footer-row">
      <div>
        <a class="brand" href="${L('')}">${icon.logo}<span>${esc(site.wordmark)}<span class="dot">.</span></span></a>
        <p class="muted">${esc(site.footerLine)}</p>
      </div>
      <nav aria-label="Guides"><span class="k">Guides</span>
        <a href="${L('journey/')}">Research journey</a>
        <a href="${L('systematic-review/')}">Systematic review pathway</a>
        <a href="${L('designs/')}">Study designs</a>
        <a href="${L('tools/')}">Tools</a>
      </nav>
      <nav aria-label="Reference"><span class="k">Reference</span>
        <a href="${L('reporting-guidelines/')}">Reporting guidelines</a>
        <a href="${L('glossary/')}">Glossary</a>
        <a href="${L('search/')}">Search</a>
        <a href="${L('about/')}">About this guide</a>
        <a href="${L('credits/')}">Credits</a>
      </nav>
    </div>
    <p class="small">${esc(site.disclaimer)}</p>
  </div>
</footer>
<script src="${L('assets/main.js')}" defer></script>${scripts.map((x) => `\n<script src="${L(x)}" defer></script>`).join('')}
</body>
</html>
`;
}

const plain = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
function write(path, html) {
  if (path && path !== 'search' && lastLayout) searchDocs.push({ p: path + '/', t: lastLayout.title || 'Home', d: lastLayout.description || '', x: plain(lastLayout.body).slice(0, 6000) });
  lastLayout = null;
  const file = join(out, path, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const list = (items, cls, depth, where) =>
  `<ul class="${cls}">${items.map((t) => `<li>${inline(t, depth, where)}</li>`).join('')}</ul>`;

function refsHtml(refs, depth, where) {
  if (!refs?.length) return '';
  return `<ol class="refs">${refs.map((r) => `<li>${inline(r.url ? `${r.t} [Link](${r.url})` : r.t, depth, where)}</li>`).join('')}</ol>`;
}

function section(id, title, inner, tag = '', fold = '', hint = '') {
  if (fold) {
    return { id, title, html: `<details class="block card flat fold" id="${id}"${fold === 'open' ? ' open' : ''}><summary><h2>${esc(title)}${tag ? ` <span class="tag">${esc(tag)}</span>` : ''}</h2>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</summary><div class="fold-body">${inner}</div></details>` };
  }
  return { id, title, html: `<section class="block card flat" id="${id}"><h2>${esc(title)}${tag ? ` <span class="tag">${esc(tag)}</span>` : ''}</h2>${inner}</section>` };
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const closed = (id, title, inner, hint) => section(id, title, inner, '', 'closed', hint);

function tocHtml(sections) {
  return `<aside class="toc" aria-label="On this page"><span class="k">On this page</span><ol>${sections.map((s) => `<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}</ol></aside>`;
}

// ---------- visual guideline (the at-a-glance flow at the top of step and design pages) ----------
const tickSvg = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function guidelineHtml({ heading, items, idPrefix, detailTitle, doneLabel, doneValue, after, depth, where }) {
  const rail = items.map(() => '<span></span>').join('');
  const flow = items.map((a, k) => {
    const t = a.t.replace(/\.\s*$/, '');
    return `<li class="flow-item"><span class="num" aria-hidden="true">${k + 1}</span><div class="flow-text"><strong>${inline(t, depth, where)}</strong><a class="more" href="#${idPrefix}-${k + 1}">How<span class="sr"> to do step ${k + 1}</span> ↓</a></div></li>`;
  }).join('');
  const done = doneValue ? `<div class="flow-done"><span class="tick">${tickSvg}</span><div><span class="k">${esc(doneLabel)}</span><strong>${inline(doneValue, depth, where)}</strong>${after ? `<span class="small">${after}</span>` : ''}</div></div>` : '';
  return { id: 'guide', title: 'Guideline', html: `<section class="block guide" id="guide" aria-labelledby="guide-h"><div class="guide-head"><span class="k">Guideline</span><h2 id="guide-h">${esc(heading)}</h2><p class="soft small">${items.length} things, in order. Tap How for the detail.</p></div><div class="rail" aria-hidden="true">${rail}</div><ol class="flow" role="list">${flow}</ol>${done}</section>` };
}

function stepsListHtml(items, idPrefix, depth, where) {
  return `<ol class="steps-list prose">${items.map((a, k) => `<li id="${idPrefix}-${k + 1}"><strong>${inline(a.t, depth, where)}</strong>${inline(a.d, depth, where)}</li>`).join('')}</ol>`;
}

// ---------- step page ----------
function stepPage(pw, i) {
  const s = pw.steps[i];
  const depth = 2;
  const where = `${pw.base}/${s.slug}`;
  const n = String(i + 1).padStart(2, '0');
  const sections = [];

  if (s.actions?.length) {
    const output = (s.facts || []).find((f) => f.k === 'Output');
    sections.push(guidelineHtml({ heading: `Step ${n} at a glance`, items: s.actions, idPrefix: 'do', detailTitle: 'What to do', doneLabel: "You're done when you have", doneValue: output?.v, after: s.checklist?.length ? `Then tick the <a href="#checklist">checklist</a> to mark this step done.` : '', depth, where }));
  }
  const stepTools = toolEmbeds(`${pw.base}/${s.slug}`, depth);
  sections.push(...stepTools.sections);
  if (s.why?.length) sections.push(closed('why', 'Why this step matters', `<div class="prose">${s.why.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`, plural(s.why.length, 'paragraph', 'paragraphs')));
  if (s.actions?.length) sections.push(closed('do', 'What to do, in detail', stepsListHtml(s.actions, 'do', depth, where), plural(s.actions.length, 'step', 'steps')));
  if (s.insights?.length) sections.push(closed('insights', 'Insights', `<div class="insights">${s.insights.map((a) => `<div class="insight"><strong>${inline(a.t, depth, where)}</strong><p>${inline(a.d, depth, where)}</p></div>`).join('')}</div>`, plural(s.insights.length, 'insight', 'insights')));
  if (s.tips?.length) sections.push(closed('tips', 'Tips', list(s.tips, 'ticks prose', depth, where), plural(s.tips.length, 'tip', 'tips')));
  if (s.pitfalls?.length) sections.push(closed('mistakes', 'Common mistakes', list(s.pitfalls, 'ticks crosses prose', depth, where), plural(s.pitfalls.length, 'mistake', 'mistakes')));
  if (s.designNotes?.length) {
    const rows = s.designNotes.map((dn) => {
      const d = designBySlug[dn.design];
      if (!d && !dn.label) errors.push(`Unknown design ${dn.design} in ${where}`);
      const name = d ? `<a href="${rel(`designs/${d.slug}/`, depth)}">${esc(d.name)}</a>` : esc(dn.label);
      return `<div class="design-note"${d ? ` data-design="${d.slug}"` : ''}><div class="d">${name}</div><p>${inline(dn.d, depth, where)}</p></div>`;
    }).join('');
    sections.push(closed('by-design', 'By study design', `<p class="my-design-hint soft" data-my-design-hint></p><div class="design-notes">${rows}</div>`, plural(s.designNotes.length, 'design', 'designs')));
  }
  if (s.checklist?.length) {
    const items = s.checklist.map((t, k) => `<li><label><input type="checkbox" data-i="${k}"><span>${inline(t, depth, where)}</span></label></li>`).join('');
    sections.push(section('checklist', 'Before you move on', `<div class="checklist" data-key="${pw.base}/${s.slug}" data-total="${s.checklist.length}"><p class="soft small">Tick what is true for your project. All ticked marks this step done on the meter.</p><ul class="checks prose">${items}</ul><div class="check-foot"><span class="check-count" aria-live="polite">${s.checklist.length} items</span><span class="btns"><button type="button" class="btn btn-ghost btn-sm" data-print>Print this step</button><button type="button" class="btn btn-line btn-sm" data-check-clear>Clear ticks</button></span></div></div>`));
  }
  if (s.refs?.length) sections.push(closed('references', 'References', refsHtml(s.refs, depth, where), plural(s.refs.length, 'source', 'sources')));

  const prev = i > 0 ? pw.steps[i - 1] : null;
  const next = i < pw.steps.length - 1 ? pw.steps[i + 1] : null;
  const pager = `<nav class="pager" aria-label="Step navigation">${prev ? `<a class="prev" href="${rel(`${pw.base}/${prev.slug}/`, depth)}"><span class="k">← Step ${String(i).padStart(2, '0')}</span><strong>${esc(prev.title)}</strong></a>` : ''}${next ? `<a class="next" href="${rel(`${pw.base}/${next.slug}/`, depth)}"><span class="k">Step ${String(i + 2).padStart(2, '0')} →</span><strong>${esc(next.title)}</strong></a>` : (pw.after ? `<a class="next" href="${rel(pathFor(pw.after.href), depth)}"><span class="k">Next →</span><strong>${esc(pw.after.label)}</strong></a>` : '')}</nav>`;

  const facts = (s.facts || []).map((f) => `<div class="fact"><span class="k">${esc(f.k)}</span><span class="v">${inline(f.v, depth, where)}</span></div>`).join('');

  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / <a href="${rel(`${pw.base}/`, depth)}">${esc(pw.name)}</a> / Step ${n}</div>
    <div class="eyebrow">Step ${n} of ${pw.steps.length} · ${esc(pw.name)}</div>
    <h1>${esc(s.title)}</h1>
    <p class="lede">${inline(s.lede, depth, where)}</p>
    ${facts ? `<div class="facts">${facts}</div>` : ''}
  </div>
  <div class="layout">
    <article data-step-key="${pw.base}/${s.slug}" data-step-title="${esc(pw.name)}, step ${n}: ${esc(s.title)}">${sections.map((x) => x.html).join('\n')}${pager}</article>
    ${tocHtml(sections)}
  </div>
</div>`;
  write(`${pw.base}/${s.slug}`, layout({ title: `${s.title} (Step ${n})`, description: s.lede.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), depth, body, active: pw.active, meter: meterHtml(pw, i, depth), scripts: stepTools.scripts }));
}

// ---------- pathway overview ----------
function pathwayOverview(pw) {
  const depth = 1;
  const where = pw.base;
  const tiles = pw.steps.map((s, i) => `<a class="tile" data-key="${pw.base}/${s.slug}" href="${rel(`${pw.base}/${s.slug}/`, depth)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><strong>${esc(s.title)}</strong><span class="s">${esc(s.summary)}</span></span></a>`).join('');
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / ${esc(pw.name)}</div>
    <div class="eyebrow">${esc(pw.eyebrow)}</div>
    <h1>${esc(pw.title)}</h1>
    <p class="lede">${inline(pw.lede, depth, where)}</p>
    <div class="btns"><a class="btn btn-dark" href="${rel(`${pw.base}/${pw.steps[0].slug}/`, depth)}">Start at step 01 ${icon.arrow}</a></div>
    <div class="progress" data-pw="${pw.base}" data-total="${pw.steps.length}"><div class="bar"><span></span></div><p class="progress-text small soft">Tick the checklist at the end of each step and your progress shows here. It is saved in this browser only.</p><button type="button" class="btn btn-ghost btn-sm" data-reset="${pw.base}" hidden>Reset progress</button></div>
  </div>
  <section class="section tight">
    <div class="grid tiles">${tiles}</div>
  </section>
  ${pw.notes?.length ? `<section class="card flat block"><h2>How to use this pathway</h2>${list(pw.notes, 'ticks prose', depth, where)}</section>` : ''}
</div>`;
  write(pw.base, layout({ title: pw.name, description: pw.lede.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), depth, body, active: pw.active, meter: meterHtml(pw, null, depth) }));
}

// ---------- design pages ----------
function designPage(d) {
  const depth = 2;
  const where = `designs/${d.slug}`;
  const sections = [];
  if (d.keySteps?.length) {
    const rep = (d.facts || []).find((f) => f.k === 'Reporting');
    sections.push(guidelineHtml({ heading: `${d.name} at a glance`, items: d.keySteps, idPrefix: 'key', detailTitle: 'Key steps for this design', doneLabel: 'Report it with', doneValue: rep?.v, after: `See <a href="${rel('reporting-guidelines/', depth)}">reporting guidelines</a> for the checklist and where to find it.`, depth, where }));
  }
  const designTools = toolEmbeds(`designs/${d.slug}`, depth);
  sections.push(...designTools.sections);
  if (d.how?.length) sections.push(closed('how', 'How it works', `<div class="prose">${d.how.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`, plural(d.how.length, 'paragraph', 'paragraphs')));
  if (d.keySteps?.length) sections.push(closed('key-steps', 'Key steps, in detail', stepsListHtml(d.keySteps, 'key', depth, where), plural(d.keySteps.length, 'step', 'steps')));
  if (d.strengths?.length || d.limitations?.length) sections.push(closed('strengths', 'Strengths and limitations', `<div class="grid two"><div><h3>Strengths</h3>${list(d.strengths || [], 'ticks prose', depth, where)}</div><div><h3>Limitations</h3>${list(d.limitations || [], 'ticks crosses prose', depth, where)}</div></div>`, `${(d.strengths || []).length} + ${(d.limitations || []).length}`));
  if (d.biases?.length) sections.push(closed('bias', 'Main sources of bias', `<div class="design-notes">${d.biases.map((b) => `<div class="design-note"><div class="d">${esc(b.t)}</div><p>${inline(b.d, depth, where)}</p></div>`).join('')}</div>`, plural(d.biases.length, 'bias', 'biases')));
  if (d.insights?.length) sections.push(closed('insights', 'Insights', `<div class="insights">${d.insights.map((a) => `<div class="insight"><strong>${inline(a.t, depth, where)}</strong><p>${inline(a.d, depth, where)}</p></div>`).join('')}</div>`, plural(d.insights.length, 'insight', 'insights')));
  if (d.tips?.length) sections.push(closed('tips', 'Tips', list(d.tips, 'ticks prose', depth, where), plural(d.tips.length, 'tip', 'tips')));
  if (d.pitfalls?.length) sections.push(closed('mistakes', 'Common mistakes', list(d.pitfalls, 'ticks crosses prose', depth, where), plural(d.pitfalls.length, 'mistake', 'mistakes')));
  if (d.refs?.length) sections.push(closed('references', 'References', refsHtml(d.refs, depth, where), plural(d.refs.length, 'source', 'sources')));

  const facts = (d.facts || []).map((f) => `<div class="fact"><span class="k">${esc(f.k)}</span><span class="v">${inline(f.v, depth, where)}</span></div>`).join('');
  const fam = designFamilies.find((f) => f.id === d.family);
  if (!fam) errors.push(`Unknown family ${d.family} for ${d.slug}`);
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / <a href="${rel('designs/', depth)}">Study designs</a> / ${esc(d.name)}</div>
    <div class="eyebrow">${esc(fam?.name || '')}</div>
    <h1>${esc(d.name)}</h1>
    <p class="lede">${inline(d.lede, depth, where)}</p>
    ${facts ? `<div class="facts">${facts}</div>` : ''}
    <div class="btns">${d.pathway ? `<a class="btn btn-dark" href="${rel(pathFor(d.pathway.href), depth)}">${esc(d.pathway.label)} ${icon.arrow}</a>` : ''}<button type="button" class="btn btn-line" data-my-design="${d.slug}" data-my-design-name="${esc(d.name)}">Set as my study design</button></div>
    <p class="small soft my-design-status" data-my-design-status></p>
  </div>
  <div class="layout">
    <article>${sections.map((x) => x.html).join('\n')}
      <div class="callout">Every design follows the same <a href="${rel('journey/', depth)}">research journey</a>. Each step has notes for this design.</div>
    </article>
    ${tocHtml(sections)}
  </div>
</div>`;
  write(`designs/${d.slug}`, layout({ title: d.name, description: d.lede.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), depth, body, active: 'designs', meter: meterHtml(journey, null, depth), scripts: designTools.scripts }));
}

function designsHub() {
  const depth = 1;
  const where = 'designs';
  const groups = designFamilies.map((f) => {
    const items = designs.filter((d) => d.family === f.id);
    if (!items.length) return '';
    return `<section class="section slim"><div class="section-head"><div><div class="eyebrow">${esc(f.name)}</div><h2 class="h-sm">${esc(f.title)}</h2></div><p>${inline(f.blurb, depth, where)}</p></div><div class="grid three">${items.map((d) => `<article class="card feature"><h3>${esc(d.name)}</h3><p>${inline(d.summary, depth, where)}</p><a class="more" href="${rel(`designs/${d.slug}/`, depth)}">Open the guide ${icon.right}</a></article>`).join('')}</div></section>`;
  }).join('');
  const R = (slug) => {
    const d = designBySlug[slug];
    if (!d) { errors.push(`Quiz names unknown design ${slug}`); return null; }
    return { slug, name: d.name, summary: d.summary.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), href: rel(`designs/${slug}/`, depth) };
  };
  const quiz = {
    start: { q: 'What will your study mainly use?', opts: [
      { l: 'Studies that are already published', next: 'secondary' },
      { l: 'Patients, people or their records', next: 'assign' },
      { l: 'Our own unit\'s care, checked against a guideline', result: 'clinical-audit' },
    ] },
    secondary: { q: 'How wide is your question?', opts: [
      { l: 'Focused: one population, intervention or exposure, and outcome', result: 'systematic-review' },
      { l: 'Broad: I want to map what has been studied and where the gaps are', result: 'scoping-review' },
      { l: 'Several systematic reviews already exist and I want to bring them together', result: 'umbrella-review' },
    ] },
    assign: { q: 'Will your team decide who receives an intervention?', opts: [
      { l: 'Yes, we give a treatment or program to some people', next: 'randomize' },
      { l: 'No, we only observe or ask', next: 'aim' },
    ] },
    randomize: { q: 'Can you allocate people by chance (randomly)?', opts: [
      { l: 'Yes', result: 'rct' },
      { l: 'No, for practical or ethical reasons', result: 'quasi-experimental' },
    ] },
    aim: { q: 'What do you mainly want to find out?', opts: [
      { l: 'How common a condition, behavior or knowledge level is right now', result: 'cross-sectional' },
      { l: 'Whether an exposure is linked to an outcome', next: 'rare' },
      { l: 'How accurate a test is', result: 'diagnostic-accuracy' },
      { l: 'Who is likely to develop an outcome', result: 'prediction-model' },
      { l: 'What happened in an unusual patient or a small group', next: 'howmany' },
      { l: 'How people experience something, and why', result: 'qualitative' },
      { l: 'Both how much something happens and why, using numbers and interviews', result: 'mixed-methods' },
      { l: 'Whether places or years with more of an exposure have more of an outcome, using group data only', result: 'ecological' },
      { l: 'Whether an option is worth its cost', result: 'economic-evaluation' },
    ] },
    rare: { q: 'Is the outcome rare, or does it take many years to appear?', opts: [
      { l: 'Yes, so start from people who already have it', result: 'case-control' },
      { l: 'No, so follow people from exposure to outcome', result: 'cohort' },
    ] },
    howmany: { q: 'How many patients?', opts: [
      { l: 'One', result: 'case-report' },
      { l: 'Several with the same condition or treatment', result: 'case-series' },
    ] },
  };
  const results = {};
  for (const node of Object.values(quiz)) for (const o of node.opts) if (o.result) results[o.result] = R(o.result);
  const quizJson = JSON.stringify({ nodes: quiz, results }).replace(/</g, '\\u003c');
  const quizHtml = `<section class="card block quiz" id="quiz"><div class="eyebrow">Design finder</div><h2>Find your study design in a few questions.</h2><div class="quiz-body" data-quiz><p class="soft">This finder needs JavaScript. The table below gives the same answers.</p></div><p class="small soft">It is a starting point for a talk with your supervisor, not a final answer. Read the guide it suggests to check that the design fits.</p></section><script type="application/json" id="quiz-data">${quizJson}</script>`;
  const chooser = `<section class="card block" id="choose"><h2>Which design fits your question?</h2><p class="soft">Start from the question, not from the design you already know. Then check the design's page for what it needs.</p><div class="table-scroll"><table class="data"><thead><tr><th>Your question sounds like…</th><th>Consider</th></tr></thead><tbody>${site.designChooser.map((r) => `<tr><td>${inline(r.q, depth, where)}</td><td>${inline(r.a, depth, where)}</td></tr>`).join('')}</tbody></table></div></section>`;
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Study designs</div>
    <div class="eyebrow">Study designs</div>
    <h1>Pick the design that answers your question.</h1>
    <p class="lede">Each guide covers how the design works, its key steps, strengths and limits, the biases to watch, and the reporting guideline journals expect.</p>
  </div>
  ${quizHtml}
  ${chooser}
  ${groups}
</div>`;
  write('designs', layout({ title: 'Study designs', description: 'Guides to every common medical study design, with tips, biases and reporting guidelines.', depth, body, active: 'designs', meter: meterHtml(journey, null, depth) }));
}

// ---------- reporting guidelines ----------
function guidelinesPage() {
  const depth = 1;
  const where = 'reporting-guidelines';
  const rows = guidelines.map((g) => `<tr><td>${inline(g.design, depth, where)}</td><td><strong>${esc(g.reporting)}</strong></td><td>${inline(g.protocol || '–', depth, where)}</td><td>${inline(g.appraisal, depth, where)}</td></tr>`).join('');
  const refs = guidelines.flatMap((g) => g.refs || []);
  const seen = new Set();
  const uniq = refs.filter((r) => (seen.has(r.t) ? false : seen.add(r.t)));
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Reporting guidelines</div>
    <div class="eyebrow">Reference table</div>
    <h1>Reporting guidelines and appraisal tools.</h1>
    <p class="lede">Find the checklist your journal will ask for, the guideline for your protocol, and the tool reviewers use to judge studies like yours. The full, current list is kept by the [EQUATOR Network](https://www.equator-network.org/).</p>
  </div>
  <section class="card block"><div class="table-scroll"><table class="data"><thead><tr><th>Study type</th><th>Reporting guideline</th><th>Protocol guideline</th><th>Common appraisal tool</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  <section class="card flat block"><h2>How to use these</h2>${list(site.guidelineTips, 'ticks prose', depth, where)}</section>
  <section class="card flat block"><h2>References</h2>${refsHtml(uniq, depth, where)}</section>
</div>`;
  write('reporting-guidelines', layout({ title: 'Reporting guidelines', description: 'Which reporting guideline, protocol guideline and appraisal tool fits each medical study type.', depth, body, active: 'guidelines' }));
}

// ---------- glossary ----------
function glossaryPage() {
  const depth = 1;
  const where = 'glossary';
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const sorted = [...glossary].sort((a, b) => a.t.localeCompare(b.t));
  const letters = [...new Set(sorted.map((g) => g.t[0].toUpperCase()))];
  const groups = letters.map((L) => `<section class="gloss-group" id="letter-${L}" data-letter><h2>${L}</h2><dl>${sorted.filter((g) => g.t[0].toUpperCase() === L).map((g) => `<div class="gloss" id="${slug(g.t)}" data-term="${esc(g.t.toLowerCase())}"><dt>${esc(g.t)}</dt><dd>${inline(g.d, depth, where)}${g.see ? ` <a class="more" href="${rel(pathFor(g.see) ?? (errors.push(`Bad glossary link ${g.see}`), ''), depth)}">Read more ${icon.right}</a>` : ''}</dd></div>`).join('')}</dl></section>`).join('');
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Glossary</div>
    <div class="eyebrow">Reference</div>
    <h1>Research words, in plain English.</h1>
    <p class="lede">${sorted.length} terms you will meet in papers, protocols and peer review. Each one links to the page where the idea is used.</p>
  </div>
  <section class="card block">
    <label class="filter"><span class="k">Filter terms</span><input type="search" placeholder="Type a word, such as bias or odds" data-gloss-filter autocomplete="off"></label>
    <nav class="letters" aria-label="Jump to letter">${letters.map((L) => `<a href="#letter-${L}">${L}</a>`).join('')}</nav>
    <p class="soft small" data-gloss-empty hidden>No terms match. Try the <a href="${rel('search/', depth)}">site search</a>.</p>
    ${groups}
  </section>
  <section class="card flat block"><h2>References</h2>${refsHtml(glossaryRefs, depth, where)}</section>
</div>`;
  write('glossary', layout({ title: 'Glossary', description: 'Plain-English definitions of common medical research terms, each linked to the step where it matters.', depth, body, active: 'glossary' }));
}

// ---------- search ----------
function searchPage() {
  const depth = 1;
  const docs = searchDocs.map((d) => ({ ...d, p: rel(d.p, depth) }));
  const json = JSON.stringify(docs).replace(/</g, '\\u003c');
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Search</div>
    <div class="eyebrow">Search</div>
    <h1>Search the guide.</h1>
    <p class="lede">Search every step, study design and reference page. Search runs in your browser; nothing you type is sent anywhere.</p>
  </div>
  <section class="card block">
    <form class="search-form" role="search" data-search-form><label class="filter"><span class="k">Search for</span><input type="search" name="q" placeholder="For example: sample size, PROSPERO, recall bias" data-search-input autocomplete="off"></label></form>
    <p class="soft small" data-search-status aria-live="polite">This search needs JavaScript. You can also use the <a href="${rel('glossary/', depth)}">glossary</a> or the menu.</p>
    <ol class="search-results" data-search-results></ol>
  </section>
</div>
<script type="application/json" id="search-data">${json}</script>`;
  write('search', layout({ title: 'Search', description: 'Search the researchsteps. guide.', depth, body, active: 'search' }));
}

// ---------- about ----------
function aboutPage() {
  const depth = 1;
  const where = 'about';
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / About</div>
    <div class="eyebrow">About this guide</div>
    <h1>${esc(site.about.title)}</h1>
  </div>
  <section class="card flat block prose">${site.about.paras.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</section>
  <section class="card flat block"><h2>How each page is built</h2>${list(site.about.structure, 'ticks prose', depth, where)}</section>
  <section class="card flat block"><h2>Limits of this guide</h2>${list(site.about.limits, 'ticks crosses prose', depth, where)}</section>
</div>`;
  write('about', layout({ title: 'About', description: site.description, depth, body }));
}

// ---------- tools ----------
const toolBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const toolsForPage = {};
for (const t of tools) for (const k of t.steps) (toolsForPage[k] ||= []).push(t);
const toolScripts = (list) => (list.some((t) => t.slug === 'sample-size') ? ['assets/vendor/sample_size_calculators.js', 'assets/tools.js'] : ['assets/tools.js']);
// The working tool sits on the page that needs it: the first one open, any others folded.
function toolEmbeds(key, depth) {
  const list = toolsForPage[key];
  if (!list) return { sections: [], scripts: [] };
  const sections = list.map((t, k) => {
    const id = k ? `tool-${k + 1}` : 'tool';
    return { id, title: t.name, html: `<details class="block card flat fold tool-section" id="${id}"${k ? '' : ' open'}><summary><h2><span class="tool-badge">Tool</span> ${esc(t.name)}</h2><span class="hint">Works here</span></summary><div class="tool-host">${toolForms[t.slug]()}</div><p class="small soft">${esc(t.short)} <a class="more" href="${rel(`tools/${t.slug}/`, depth)}">Full page</a></p></details>` };
  });
  return { sections, scripts: toolScripts(list) };
}
const field = (name, label, attrs = '', hint = '') => `<label class="f"><span>${label}</span><input name="${name}" ${attrs}>${hint ? `<small>${hint}</small>` : ''}</label>`;
const sel = (name, label, opts, value = '') => `<label class="f"><span>${label}</span><select name="${name}">${opts.map(([v, t]) => `<option value="${v}"${v === value ? ' selected' : ''}>${t}</option>`).join('')}</select></label>`;
const pct = 'type="number" inputmode="decimal" min="0" max="100" step="any"';
const anyN = 'type="number" inputmode="decimal" step="any"';
const cnt = 'type="number" inputmode="numeric" min="0" step="1"';
// Download works on the published site. Inside a preview frame downloads are blocked, so Copy SVG code takes its place.
const svgButtons = (name) => `<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-download="${name}">Download SVG</button><button type="button" class="btn btn-dark btn-sm copy-svg" data-copy-svg>Copy SVG code</button><button type="button" class="btn btn-ghost btn-sm" data-print>Print</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="SVG code"></textarea></div>`;
const toolForms = {
  'sample-size': () => `<div data-tool="sample-size" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example: 20% vs 30% event rate. Change any number.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>What are you planning?</legend>
      ${sel('mode', 'Calculation', [['trial', 'Compare two groups (trial)'], ['prop', 'Estimate one proportion (survey)']], 'trial')}
    </fieldset>
    <fieldset class="mode-trial">
      <legend>Trial</legend>
      <div class="f-row">${sel('outcome', 'Outcome', [['bin', 'Binary (yes or no, %)'], ['cont', 'Continuous (a mean)']], 'bin')}
      ${sel('design', 'Trial type', [['sup', 'Superiority'], ['eqv', 'Equivalence'], ['noninf', 'Non-inferiority']], 'sup')}</div>
      <div class="f-row"><span data-alpha-for="sup">${sel('alphaSup', 'Significance level (two-sided)', [['0.05', '5%'], ['0.01', '1%'], ['0.1', '10%']], '0.05')}</span>
      <span data-alpha-for="eq">${sel('alphaEq', 'Significance level (one-sided)', [['0.025', '2.5%'], ['0.05', '5%'], ['0.1', '10%']], '0.025')}</span>
      ${sel('power', 'Power', [['0.8', '80%'], ['0.9', '90%']], '0.8')}</div>
      <div class="f-row" data-show="bin-sup">${field('bin_sup_p1', 'Control group (%)', pct + ' value="20"')}${field('bin_sup_p2', 'Experimental group (%)', pct + ' value="30"')}</div>
      <div class="f-row" data-show="bin-eqv">${field('bin_eqv_p', 'Expected outcome in both groups (%)', pct + ' value="70"')}${field('bin_eqv_d', 'Equivalence limit (percentage points)', pct + ' value="10"')}</div>
      <div class="f-row" data-show="bin-noninf">${field('bin_noninf_ps', 'Standard group (%)', pct + ' value="70"')}${field('bin_noninf_pe', 'Experimental group (%)', pct + ' value="70"')}${field('bin_noninf_d', 'Non-inferiority limit (percentage points)', pct + ' value="10"')}</div>
      <div class="f-row" data-show="cont-sup">${field('cont_sup_m1', 'Control group mean', anyN + ' value="10"')}${field('cont_sup_m2', 'Experimental group mean', anyN + ' value="12"')}${field('cont_sup_sd', 'Standard deviation', anyN + ' min="0" value="5"')}</div>
      <div class="f-row" data-show="cont-eqv">${field('cont_eqv_sd', 'Standard deviation', anyN + ' min="0" value="5"')}${field('cont_eqv_d', 'Equivalence limit', anyN + ' min="0" value="2"')}</div>
      <div class="f-row" data-show="cont-noninf">${field('cont_noninf_sd', 'Standard deviation', anyN + ' min="0" value="5"')}${field('cont_noninf_d', 'Non-inferiority limit', anyN + ' min="0" value="2"')}</div>
    </fieldset>
    <fieldset class="mode-prop"><legend>Survey</legend>
      <div class="f-row">${field('prop_p', 'Expected proportion (%)', pct + ' value="50"', 'Use 50% if you have no estimate. It gives the largest sample.')}${field('prop_d', 'Margin of error (± percentage points)', pct + ' value="5"')}</div>
      <div class="f-row">${sel('conf', 'Confidence level', [['1.96', '95%'], ['2.576', '99%'], ['1.645', '90%']], '1.96')}${field('prop_N', 'Population size (optional)', cnt, 'Leave empty for a large population.')}</div>
    </fieldset>
    <fieldset><legend>Allow for losses</legend>${field('dropout', 'Expected dropout or non-response (%)', pct + ' value="10"')}</fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Calculate</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Reset</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Result</h2><div data-out></div></section></div>`,
  'prisma-flow': () => `<div data-tool="prisma" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example review. Clear it and type your own counts.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>Identification: databases and registers</legend>
      <div class="f-row">${field('db', 'Records from databases', cnt)}${field('reg', 'Records from registers', cnt)}</div>
      <div class="f-row">${field('dup', 'Duplicates removed', cnt)}${field('auto', 'Removed by automation tools', cnt)}${field('rem', 'Removed for other reasons', cnt)}</div>
    </fieldset>
    <fieldset><legend>Screening</legend>
      <div class="f-row">${field('exc', 'Records excluded at title and abstract', cnt)}${field('notret', 'Reports not retrieved', cnt)}</div>
      <label class="f"><span>Reports excluded at full text, one reason per line</span><textarea name="reasons" rows="4" placeholder="Wrong population, 12&#10;Wrong outcome, 8&#10;Conference abstract only, 5"></textarea><small>Write each reason, then a comma and the number.</small></label>
    </fieldset>
    <fieldset><legend>Included</legend><div class="f-row">${field('studies', 'Studies included in review', cnt)}${field('reports', 'Reports of included studies', cnt)}</div></fieldset>
    <fieldset><legend>Other methods</legend>
      <label class="f check"><input type="checkbox" name="other"><span>I also searched websites, organisations or citations</span></label>
      <div data-other><div class="f-row">${field('web', 'Records from websites', cnt)}${field('org', 'Records from organisations', cnt)}${field('cit', 'Records from citation searching', cnt)}</div>
      <div class="f-row">${field('osought', 'Reports sought for retrieval', cnt)}${field('onotret', 'Reports not retrieved', cnt)}</div>
      <label class="f"><span>Reports excluded, one reason per line</span><textarea name="oreasons" rows="3"></textarea></label></div>
    </fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Draw diagram</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear all</button></div>
  </form>
  <section class="card flat block tool-result"><h2>Your flow diagram</h2><p class="soft small">Screened, sought and assessed are worked out for you.</p><div class="tool-warn" data-warn role="status" hidden></div><div class="tool-svg" data-out></div>${svgButtons('prisma-2020-flow-diagram.svg')}</section></div>`,
  pico: () => `<div data-tool="pico" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example question. Clear it and write your own.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>Framework</legend>${sel('frame', 'Question type', [['pico', 'PICO: does a treatment or intervention work?'], ['peco', 'PECO: is an exposure linked to an outcome?'], ['pcc', 'PCC: what is known about a topic? (scoping review)']], 'pico')}</fieldset>
    <fieldset><legend>Your question</legend>
      <div data-field="p">${field('p', 'Population', 'type="text"', 'Who? Add synonyms after commas, e.g. adults with type 2 diabetes, T2DM')}</div>
      <div data-field="i">${field('i', 'Intervention', 'type="text"', 'e.g. metformin')}</div>
      <div data-field="e">${field('e', 'Exposure', 'type="text"', 'e.g. night shift work, shift work')}</div>
      <div data-field="cn">${field('cn', 'Concept', 'type="text"', 'e.g. telemedicine, telehealth')}</div>
      <div data-field="c">${field('c', 'Comparison', 'type="text"', 'e.g. placebo, usual care, no exposure')}</div>
      <div data-field="o">${field('o', 'Outcome', 'type="text"', 'e.g. HbA1c, glycaemic control')}</div>
      <div data-field="ctx">${field('ctx', 'Context', 'type="text"', 'e.g. primary care, low- and middle-income countries')}</div>
      <div data-field="o">${field('time', 'Time frame (optional)', 'type="text"', 'e.g. 12 months')}</div>
      <label class="f check" data-field="o"><input type="checkbox" name="searchO"><span>Include the outcome in the search</span></label>
    </fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Build question</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Your question</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  'risk-of-bias': () => `<div data-tool="rob" class="tool tool-rob"><div class="card flat block tool-form">
    <div class="tool-example"><span>Filled with three example trials. Start over to enter your own.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <label class="f"><span>Tool</span><select data-rob-tool><option value="rob2">RoB 2 (randomised trials)</option><option value="robinsi">ROBINS-I (non-randomised studies of interventions)</option></select></label>
    <p class="soft small">Changing the tool clears judgements, keeps names. Hover D1, D2… for the domain.</p>
    <div data-rob-grid></div>
    <div class="btns"><button type="button" class="btn btn-accent" data-run>Show chart</button><button type="button" class="btn btn-line btn-sm" data-rob-add>Add a study</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Start over</button></div>
  </div>
  <section class="card flat block tool-result"><h2>Your chart</h2><div data-out></div>${svgButtons('risk-of-bias-traffic-light.svg')}</section></div>`,
};

function toolPage(t) {
  const depth = 2;
  const where = `tools/${t.slug}`;
  const used = t.steps.map((k) => {
    const [base, slug] = k.split('/');
    const pw = pathways.find((p) => p.base === base);
    if (pw) { const st = pw.steps.find((x) => x.slug === slug); if (!st) errors.push(`Unknown step ${k} in tool ${t.slug}`); return st ? `<a href="${rel(`${k}/`, depth)}">${esc(pw.name)}: ${esc(st.title)}</a>` : ''; }
    const d = designBySlug[slug];
    if (!d) errors.push(`Unknown page ${k} in tool ${t.slug}`);
    return d ? `<a href="${rel(`${k}/`, depth)}">${esc(d.name)}</a>` : '';
  }).filter(Boolean);
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / <a href="${rel('tools/', depth)}">Tools</a> / ${esc(t.name)}</div>
    <div class="eyebrow">Tool</div>
    <h1>${esc(t.name)}</h1>
    <p class="lede">${inline(t.lede, depth, where)}</p>
    <p class="small soft">Runs in your browser. Nothing you type is sent anywhere.</p>
  </div>
  <div class="tool-host">${toolForms[t.slug]()}</div>
  <p class="small soft">Also on: ${used.join(' · ')}</p>
  ${closed('notes', 'Before you rely on it', list(t.notes, 'ticks prose', depth, where), plural(t.notes.length, 'point', 'points')).html}
  ${closed('references', 'References', refsHtml(t.refs, depth, where), plural(t.refs.length, 'source', 'sources')).html}
</div>`;
  const scripts = toolScripts([t]);
  write(`tools/${t.slug}`, layout({ title: t.name, description: t.lede, depth, body, active: 'tools', scripts }));
}

function toolsHub() {
  const depth = 1;
  const tiles = tools.map((t) => `<a class="tile" href="${rel(`tools/${t.slug}/`, depth)}"><span class="n">${esc(t.abbr)}</span><span><strong>${esc(t.name)}</strong><span class="s">${esc(t.short)}</span></span></a>`).join('');
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Tools</div>
    <div class="eyebrow">Tools</div>
    <h1>Small tools for the jobs every study has.</h1>
    <p class="lede">Each tool runs in your browser, keeps your inputs on your device, and links back to the steps where you need it. Some are built on open-source projects. See the <a href="${rel('credits/', depth)}">credits</a>.</p>
  </div>
  <section class="section tight"><div class="grid tiles">${tiles}</div></section>
</div>`;
  write('tools', layout({ title: 'Tools', description: 'Sample size, PRISMA 2020 flow diagram, PICO question builder and risk-of-bias chart, all in the browser.', depth, body, active: 'tools' }));
}

function creditsPage() {
  const depth = 1;
  const rows = credits.map((c) => `<tr><td><a href="${esc(c.url)}" rel="noopener">${esc(c.name)}</a><br><span class="small soft">${esc(c.by)}</span></td><td>${esc(c.license)}</td><td>${esc(c.use)}</td></tr>`).join('');
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Credits</div>
    <div class="eyebrow">Credits</div>
    <h1>Open-source projects behind the tools.</h1>
    <p class="lede">We looked on GitHub for projects that do similar work. This page lists what we used, how, and under which licence.</p>
  </div>
  <section class="card flat block"><div class="table-scroll"><table class="data"><thead><tr><th scope="col">Project</th><th scope="col">Licence</th><th scope="col">How this site uses it</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  <section class="card flat block prose"><h2>Licence notice</h2><p>The two-group sample size formulas are from sample_size_calculators.js, copyright © 2012 Sealed Envelope Ltd, used under the MIT licence. The full notice is kept at the top of <a href="${rel('assets/vendor/sample_size_calculators.js', depth)}">the copied file</a> and in <a href="${rel('assets/vendor/sample_size_calculators.LICENSE.txt', depth)}">its licence file</a>.</p><p>Where a project is marked "idea only", no code or text was copied. The tools on this site were written from scratch and follow the published guidance cited on each tool page.</p></section>
</div>`;
  write('credits', layout({ title: 'Credits', description: 'Open-source projects used or credited by researchsteps.', depth, body }));
}

// ---------- home ----------
function homePage() {
  const depth = 0;
  const where = 'home';
  const L = (t) => rel(t, depth);
  const jTiles = journey.steps.map((s, i) => `<a class="tile" data-key="journey/${s.slug}" href="${L(`journey/${s.slug}/`)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><strong>${esc(s.title)}</strong><span class="s">${esc(s.summary)}</span></span></a>`).join('');
  const features = [
    { icon: icon.route, n: '01', t: 'Follow the research journey.', d: `${journey.steps.length} steps from the first idea to a published paper, each with its own page.`, href: 'journey/', link: 'See every step' },
    { icon: icon.layers, n: '02', t: 'Choose your study design.', d: `${designs.length} design guides, from systematic reviews and trials to case reports and qualitative studies.`, href: 'designs/', link: 'Compare designs' },
    { icon: icon.list, n: '03', t: 'Report it the way journals expect.', d: 'The right reporting guideline and appraisal tool for each design, in one table.', href: 'reporting-guidelines/', link: 'Open the table' },
  ].map((f) => `<article class="card feature"><div class="top"><span class="icon-badge">${f.icon}</span><span class="num">${f.n}</span></div><h3>${esc(f.t)}</h3><p>${esc(f.d)}</p><a class="more" href="${L(f.href)}">${esc(f.link)} ${icon.right}</a></article>`).join('');
  const designTiles = designs.map((d) => `<a class="tile" href="${L(`designs/${d.slug}/`)}"><span class="n">${esc(d.abbr)}</span><span><strong>${esc(d.name)}</strong><span class="s">${esc(d.short)}</span></span></a>`).join('');
  const faqs = site.homeFaq.map((f) => `<details class="faq"><summary>${esc(f.q)}</summary><p>${inline(f.a, depth, where)}</p></details>`).join('');
  const body = `
<section class="hero">
  <div class="wrap">
    <div class="eyebrow">A clear guide to medical research</div>
    <h1>Do your research<span class="second">one clear step at a time.</span></h1>
    <p class="lede">${esc(site.heroLede)}</p>
    <div class="btns">
      <a class="btn btn-dark" href="${L(`journey/${journey.steps[0].slug}/`)}">Start the research journey ${icon.arrow}</a>
      <a class="btn btn-ghost" href="${L('designs/')}">Choose a study design ${icon.arrow}</a>
    </div>
    <p class="resume" data-resume hidden><a><span class="k">Continue where you left off</span><strong></strong></a></p>
    <p class="note">For medical students, research teams, residents and supervisors. Free to read, no account needed.</p>
  </div>
</section>
<section class="section tight"><div class="wrap"><div class="grid three">${features}</div></div></section>
<section class="section"><div class="wrap">
  <div class="section-head"><div><div class="eyebrow">The research journey</div><h2>From a question to a published paper.</h2></div><p>Every step has insights, tips, common mistakes, notes for each study design and a short checklist before you move on.</p></div>
  <div class="grid tiles">${jTiles}</div>
</div></section>
<section class="section"><div class="wrap">
  <div class="card">
    <div class="section-head"><div><div class="eyebrow">Systematic reviews</div><h2>A separate path for reviews.</h2></div><p>Reviews follow their own steps, from the protocol and PROSPERO to the search, screening, risk of bias, meta-analysis and GRADE.</p></div>
    <div class="grid tiles">${systematicReview.steps.map((s, i) => `<a class="tile" data-key="systematic-review/${s.slug}" href="${L(`systematic-review/${s.slug}/`)}"><span class="n">${String(i + 1).padStart(2, '0')}</span><span><strong>${esc(s.title)}</strong></span></a>`).join('')}</div>
  </div>
</div></section>
<section class="section"><div class="wrap">
  <div class="section-head"><div><div class="eyebrow">Study designs</div><h2>Every common design, explained.</h2></div><p>Not sure which one fits? Answer a few questions in the <a href="${L('designs/')}#quiz">design finder</a>, or use the table of common questions.</p></div>
  <div class="grid tiles">${designTiles}</div>
</div></section>
<section class="section"><div class="read">
  <div class="eyebrow">Before you start</div><h2>Questions people ask</h2>
  ${faqs}
</div></section>
<section class="section cta-band"><div class="wrap">
  <div class="eyebrow">Your first step</div>
  <h2>Start with a good question.<br><span class="muted">The rest gets easier.</span></h2>
  <div class="btns"><a class="btn btn-dark" href="${L(`journey/${journey.steps[0].slug}/`)}">Open step 01 ${icon.arrow}</a></div>
</div></section>`;
  write('', layout({ title: '', description: site.description, depth, body, meter: meterHtml(journey, null, depth) }));
}

function notFound() {
  // GitHub Pages serves /404.html for missing paths; use absolute-free links via the repo base.
  const base = site.basePath;
  const html = layout({ title: 'Page not found', depth: 0, body: `<div class="read"><div class="page-head"><div class="eyebrow">404</div><h1>This page isn't here.</h1><p class="lede">The link may be old. Try the <a href="${base}">home page</a> or the <a href="${base}journey/">research journey</a>.</p></div></div>` })
    .replaceAll('href="./', `href="${base}`).replaceAll('src="./', `src="${base}`);
  writeFileSync(join(out, '404.html'), html);
}

// ---------- run ----------
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets'), { recursive: true });
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
writeFileSync(join(out, '.nojekyll'), '');

homePage();
for (const pw of pathways) {
  pathwayOverview(pw);
  pw.steps.forEach((_, i) => stepPage(pw, i));
}
designsHub();
designs.forEach(designPage);
guidelinesPage();
aboutPage();
toolsHub();
for (const t of tools) toolPage(t);
creditsPage();
glossaryPage();
notFound();
searchPage();

if (errors.length) {
  console.error(`Build finished with ${errors.length} problem(s):\n- ` + errors.join('\n- '));
  process.exit(1);
}
const count = 1 + pathways.reduce((n, p) => n + 1 + p.steps.length, 0) + 1 + designs.length + 4 + 2 + tools.length;
console.log(`Built ${count} pages into docs/`);
