// Builds the static site into ./docs (served by GitHub Pages from main:/docs).
// No dependencies: run with `node scripts/build.mjs`.
import { mkdirSync, writeFileSync, rmSync, copyFileSync, readdirSync, cpSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { site } from '../content/site.mjs';
import { journey } from '../content/journey.mjs';
import { systematicReview } from '../content/systematic-review.mjs';
import { designs, designFamilies } from '../content/designs.mjs';
import { guidelines } from '../content/guidelines.mjs';
import { glossary, glossaryRefs } from '../content/glossary.mjs';
import { tools, credits } from '../content/tools.mjs';
import { detailSteps, detailNotes } from '../content/detail.mjs';
import { examples, exampleNotice } from '../content/examples.mjs';
import { guides, guideNotice } from '../content/guides.mjs';
import { guideOut } from '../content/guides-out.mjs';
import { fit, fitKinds } from '../content/fit.mjs';
import { R as Refs } from '../content/refs.mjs';
import { kit } from '../content/workspace.mjs';
import { aiJourneyA } from '../content/ai-journey-a.mjs';
import { aiJourneyB } from '../content/ai-journey-b.mjs';
import { aiReview } from '../content/ai-review.mjs';
import vm from 'node:vm';
import { roles as teamRoles, parts as teamParts } from '../content/teams.mjs';
import { paperSections, paperChecklist } from '../content/paper.mjs';
import { pyramid, selfTests, pubmedFilters, phases, timelineWeights, templates, practice, similarSites } from '../content/borrowed.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = process.env.OUT || join(root, 'docs');
// EXPLICIT_INDEX=1 writes links as .../index.html, for previews outside GitHub Pages.
const EXPLICIT = process.env.EXPLICIT_INDEX === '1';

const pathways = [journey, systematicReview];
const designBySlug = Object.fromEntries(designs.map((d) => [d.slug, d]));
const errors = [];
// ---------- how each step fits each design ----------
const pwByBase = Object.fromEntries(pathways.map((p) => [p.base, p]));
for (const d of designs) if (!fit[d.slug]) errors.push(`No step fit for design ${d.slug}`);
for (const [slug, f] of Object.entries(fit)) {
  if (!designBySlug[slug]) errors.push(`Step fit for unknown design ${slug}`);
  if (f.home && !pwByBase[f.home]) errors.push(`Unknown home pathway ${f.home} for ${slug}`);
  for (const [base, steps] of Object.entries(f)) {
    if (base === 'home') continue;
    if (!pwByBase[base]) { errors.push(`Unknown pathway ${base} in fit for ${slug}`); continue; }
    for (const [st, e] of Object.entries(steps)) {
      if (!pwByBase[base].steps.find((x) => x.slug === st)) errors.push(`Unknown step ${base}/${st} in fit for ${slug}`);
      if (!fitKinds[e[0]] || (e[0] === 'change' ? e.length !== 3 : e.length !== 2)) errors.push(`Bad fit entry ${base}/${st} for ${slug}`);
    }
  }
}
const homeOf = (slug) => fit[slug]?.home || 'journey';
const fitOf = (slug, base, st) => fit[slug]?.[base]?.[st] || null;
// Step numbers: the research journey starts at 00 (the team step); the review pathway starts at 01.
const no = (pw, i) => String(pw.base === 'journey' ? i : i + 1).padStart(2, '0');
const noRange = (pw) => `${no(pw, 0)} to ${no(pw, pw.steps.length - 1)}`;

// ---------- helpers ----------
const esc = (s) => String(s ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function pathFor(token) {
  // token forms: @journey:slug, @sr:slug, @design:slug, @page:name, @home
  const m = /^@(journey|sr|design|page|home)(?::([a-z0-9/-]+))?$/.exec(token);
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

// Line icons in the preview v2 style: 24-unit grid, drawn at 16 px with a 1.6 stroke.
const ic = (d, cls = '') => `<svg${cls ? ` class="${cls}"` : ''} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const icon = {
  search: ic('M10 3a7 7 0 1 0 .1 0M15 15l6 6'),
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  route: ic('M6 16.5a2.5 2.5 0 1 0 .1 0M18 2.5a2.5 2.5 0 1 0 .1 0M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5'),
  layers: ic('M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5'),
  calendar: ic('M4 6h16v15H4zM4 10h16M8 3v5M16 3v5'),
  paper: ic('M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6'),
  help: ic('M12 3a9 9 0 1 0 .01 0M9.5 9a2.5 2.5 0 1 1 4 2l-1.5 1v1.5M12 17h.01'),
  menu: ic('M4 7h16M4 12h16M4 17h16', 'phone-menu-icon'),
  grid: ic('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'),
  home: ic('M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z'),
  book: ic('M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10'),
  people: ic('M9 4.8a3.2 3.2 0 1 0 .1 0M3 20a6 6 0 0 1 12 0M17.5 6.6a2.4 2.4 0 1 0 .1 0M16.5 14.6A4.6 4.6 0 0 1 21 19'),
  bars: ic('M5 20V11M12 20V4M19 20v-6'),
  steps: ic('M6 16.5a2.5 2.5 0 1 0 .1 0M18 2.5a2.5 2.5 0 1 0 .1 0M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5'),
  moon: ic('M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z', 'moon'),
  sun: ic('M12 8a4 4 0 1 0 .1 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5', 'sun'),
  system: ic('M3 5h18v11H3zM8 20h8M12 16v4'),
  more: ic('M5 12h.01M12 12h.01M19 12h.01'),
  close: ic('M6 6l12 12M18 6 6 18'),
  list: ic('M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2'),
};

const pageRoot = (depth) => `data-root="${'../'.repeat(depth)}" data-index="${EXPLICIT ? 'index.html' : ''}"`;
// ---------- layout ----------
const navItems = [
  ['home', '', 'Home', 'home'],
  ['steps', 'journey/', 'Steps', 'steps'],
  ['calendar', 'calendar/', 'Calendar', 'calendar'],
  ['paper', 'paper/', 'Paper', 'paper'],
  ['team', 'team/', 'Team', 'people'],
  ['library', 'library/', 'Library', 'book'],
  ['progress', 'progress/', 'Progress', 'bars'],
];
const moreLinks = [
  ['team/', 'Team', 'people'],
  ['library/', 'Library', 'book'],
  ['progress/', 'Progress', 'bars'],
  ['about/', 'Help', 'help'],
];
// What the search palette offers before anyone types: steps and the main pages.
function paletteData(depth) {
  const L = (t) => rel(t, depth);
  const steps = (pw) => pw.steps.map((s, i) => ({ t: `${no(pw, i)} ${s.title}`, s: pw.name, h: L(`${pw.base}/${s.slug}/`) }));
  return {
    search: L('search/'), root: L('').replace(/index\.html$/, ''), index: EXPLICIT ? 'index.html' : '',
    groups: [
      ['Go to', [['', 'Home'], ['journey/', 'Research journey'], ['systematic-review/', 'Systematic review pathway'], ['calendar/', 'Calendar'], ['paper/', 'Paper'], ['library/', 'Library'], ['team/', 'Team'], ['progress/', 'Progress'], ['where-am-i/', 'Where am I?'], ['about/', 'Help'], ['search/', 'Search every page']].map(([h, t]) => ({ t, h: L(h) }))],
      ['Research journey', steps(journey)],
      ['Systematic review', steps(systematicReview)],
    ],
  };
}
let lastLayout = null;
const searchDocs = [];
function layout({ title, description, depth, body, active = '', scripts = [] }) {
  lastLayout = { title, description, body };
  const L = (t) => rel(t, depth);
  const group = { journey: 'steps', sr: 'steps', designs: 'library', guidelines: 'library', tools: 'library', guides: 'library', glossary: 'library' }[active] || active || (title ? '' : 'home');
  const cur = (k) => (group === k ? ' aria-current="page"' : '');
  const navItem = ([key, href, label, glyph]) => `<a href="${L(href)}"${cur(key)} data-tip="${label}" data-nav="${key}">${icon[glyph]}<span class="nl">${label}</span></a>`;
  const fullTitle = title ? `${title} | ${site.name}` : `${site.name} ${site.tagline}`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || site.description)}">${EXPLICIT && depth === 0 && !title ? '\n<meta name="claude:search" content="Preview of researchsteps., a multi-page website that guides medical students and researchers through doing medical research step by step. Each step has its own page with insights, tips, common mistakes and notes by study design,. Each step is one list of subtasks with a box for the work. Grey and white design with rounded cards, light and dark.">' : ''}
<meta name="theme-color" content="#e5e5e2">
<script>try{var t=JSON.parse(localStorage.getItem('rs.theme')||'null');if(t!=='dark'&&t!=='light')t=window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-theme',t)}catch(e){}
// A page fade the browser decides to skip is not an error.
['pagereveal','pageswap'].forEach(function(n){addEventListener(n,function(e){var v=e.viewTransition,no=function(){};if(v)[v.ready,v.finished,v.updateCallbackDone].forEach(function(p){if(p)p.catch(no)})})})</script>
<link rel="preload" href="${L('assets/fonts/urbanist-latin.woff2')}" as="font" type="font/woff2" crossorigin>
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:type" content="website">
<link rel="icon" href="${L('assets/favicon.svg')}" type="image/svg+xml">
<style>@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }</style>
<link rel="stylesheet" href="${L('assets/style.css')}">
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"${site.basePath}*"},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="topbar">
  <div class="wrap topbar-row">
    <a class="brand" href="${L('')}" aria-label="${esc(site.wordmark)} home"><span class="mark" aria-hidden="true">rs</span><span class="brand-name">${esc(site.wordmark)}<small>Research guide</small></span></a>
    <nav class="nav" id="site-nav" data-nav-bar aria-label="Main">
      <i class="gl" aria-hidden="true"></i>
      ${navItems.map(navItem).join('\n      ')}
    </nav>
    <div class="tools">
      <button class="pill search" type="button" data-palette-open aria-label="Search the guide">${icon.search}${icon.menu}<span class="search-l">Search…</span><span class="kbd" aria-hidden="true">Ctrl K</span></button>
      <div class="pop-wrap">
        <button class="round" type="button" data-theme-menu aria-haspopup="true" aria-expanded="false" aria-label="Theme: light, dark or match system">${icon.moon}${icon.sun}</button>
        <div class="pop" data-theme-pop role="group" aria-label="Theme" hidden>
          <span class="pop-h">Theme</span>
          ${[['light', 'Light', 'sun'], ['dark', 'Dark', 'moon'], ['system', 'Match system', 'system']].map(([v, l, i]) => `<button type="button" class="pop-item" data-theme-set="${v}" aria-pressed="false">${icon[i].replace(/ class="(sun|moon)"/, '')}<span>${l}</span></button>`).join('')}
        </div>
      </div>
    </div>
  </div>
</header>
<nav class="pbar" data-nav-bar aria-label="Main, phone">
  <i class="gl" aria-hidden="true"></i>
  ${navItems.slice(0, 4).map(navItem).join('\n  ')}
  <button type="button" data-sheet-open data-nav="more" aria-haspopup="dialog"${['team', 'library', 'progress', 'search', 'help'].includes(group) ? ' aria-current="page"' : ''}>${icon.more}<span>More</span></button>
</nav>
<div class="ov sheet-ov" data-sheet hidden>
  <div class="bd" data-sheet-close></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label="More">
    <div class="grip" data-sheet-grip aria-hidden="true"></div>
    <div class="sheet-head"><h2 class="sheet-h">More</h2><button type="button" class="round" data-sheet-close aria-label="Close">${icon.close}</button></div>
    <div class="sheet-links">${moreLinks.map(([href, label, glyph]) => `<a class="pop-item" href="${L(href)}">${icon[glyph]}${label}</a>`).join('')}</div>
    <h3 class="pop-h">Settings</h3>
    <div class="sw" role="group" aria-label="Theme">${[['light', 'Light'], ['dark', 'Dark'], ['system', 'Match system']].map(([v, l]) => `<button type="button" data-theme-set="${v}" aria-pressed="false">${l}</button>`).join('')}</div>
  </div>
</div>
<div class="ov" data-palette hidden>
  <div class="bd" data-palette-close></div>
  <div class="dlg pal" role="dialog" aria-modal="true" aria-label="Search the guide">
    <input type="search" data-pal-q aria-label="Search steps and pages" placeholder="Search steps and pages" autocomplete="off">
    <button type="button" class="round pal-close" data-palette-close aria-label="Close search">${icon.close}</button>
    <div class="results" data-pal-results role="listbox" aria-label="Results"></div>
    <small class="pal-foot">Enter opens the highlighted page. Enter with nothing highlighted searches every page. Esc closes.</small>
    <script type="application/json" data-pal-data>${JSON.stringify(paletteData(depth)).replace(/</g, '\\u003c')}</script>
  </div>
</div>
<main id="main">
${body}
</main>
<footer class="footer"${['home', 'steps'].includes(group) ? ' hidden' : ''}>
  <div class="wrap">
    <div class="footer-row">
      <div>
        <a class="brand" href="${L('')}"><span class="mark" aria-hidden="true">rs</span><span class="brand-name">${esc(site.wordmark)}</span></a>
        <p class="muted">${esc(site.footerLine)}</p>
      </div>
      <nav aria-label="Guides"><span class="k">Guides</span>
        <a href="${L('library/')}">Library</a>
        <a href="${L('journey/')}">Research journey</a>
        <a href="${L('systematic-review/')}">Systematic review pathway</a>
        <a href="${L('designs/')}">Study designs</a>
        <a href="${L('tools/')}">Tools</a>
        <a href="${L('guides/')}">Guides by study design</a>
        <a href="${L('examples/')}">Worked examples</a>
        <a href="${L('practice/')}">Practice: read a paper</a>
      </nav>
      <nav aria-label="Reference"><span class="k">Reference</span>
        <a href="${L('reporting-guidelines/')}">Reporting guidelines</a>
        <a href="${L('templates/')}">Templates</a>
        <a href="${L('progress/')}">My progress</a>
        <a href="${L('team/')}">Team</a>
        <a href="${L('where-am-i/')}">Where am I?</a>
        <a href="${L('glossary/')}">Glossary</a>
        <a href="${L('search/')}">Search</a>
        <a href="${L('about/')}">About this guide</a>
        <a href="${L('credits/')}">Credits</a>
      </nav>
    </div>
    <p class="small">${esc(site.disclaimer)}</p>
  </div>
</footer>
<script src="${L('assets/fit-data.js')}" defer></script>
<script src="${L('assets/main.js')}" defer></script>${scripts.map((x) => `\n<script src="${L(x)}" defer></script>`).join('')}
</body>
</html>
`;
}

// What search reads and shows: the page's own text, without the breadcrumbs, buttons and boxes around it.
const readable = (h) => h.replace(/<template[\s\S]*?<\/template>/g, ' ').replace(/<div class="crumbs">[\s\S]*?<\/div>/g, ' ').replace(/<div class="route-step-meta">[\s\S]*?<\/div><\/div>/g, ' ').replace(/<p class="route-skip[\s\S]*?<\/p>/g, ' ').replace(/<h1>[\s\S]*?<\/h1>/, ' ').replace(/<(button|select|nav)[\s\S]*?<\/\1>/g, ' ');
const plain = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
function write(path, html) {
  if (path && path !== 'search' && lastLayout) searchDocs.push({ p: path + '/', t: lastLayout.title || 'Home', d: lastLayout.description || '', x: plain(readable(lastLayout.body)).slice(0, 6000) });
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
    const qa = title.endsWith('?') ? ' qa' : '';
    return { id, title, html: `<details class="block card flat fold${qa}" id="${id}"${fold === 'open' ? ' open' : ''}><summary><h2>${esc(title)}${tag ? ` <span class="tag">${esc(tag)}</span>` : ''}</h2>${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</summary><div class="fold-body">${inner}</div></details>` };
  }
  return { id, title, html: `<section class="block card flat" id="${id}"><h2>${esc(title)}${tag ? ` <span class="tag">${esc(tag)}</span>` : ''}</h2>${inner}</section>` };
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const closed = (id, title, inner, hint) => section(id, title, inner, '', 'closed', hint);
// A small question toggle that sits right next to the thing it explains.
// ---------- step fit: the design picker, the note on each step page, the list on each design page ----------
function fitSelect(label = 'My study design') {
  const groups = designFamilies.map((f) => {
    const ds = designs.filter((d) => d.family === f.id);
    return ds.length ? `<optgroup label="${esc(f.name)}">${ds.map((d) => `<option value="${d.slug}">${esc(d.name)}</option>`).join('')}</optgroup>` : '';
  }).join('');
  return `<label class="fit-pick"><span>${esc(label)}</span><select data-fit-select><option value="">Not chosen yet</option>${groups}</select></label>`;
}
function nextApplying(slug, pw, i) {
  for (let j = i + 1; j < pw.steps.length; j++) {
    const e = fitOf(slug, pw.base, pw.steps[j].slug);
    if (!e || e[0] === 'change') return j;
  }
  return null;
}
function fitNote(d, pw, i, depth, where) {
  const st = pw.steps[i], e = fitOf(d.slug, pw.base, st.slug), home = homeOf(d.slug);
  const away = home !== pw.base ? pwByBase[home] : null;
  const awayLine = away ? `<p class="small">${esc(d.name)} has its own route: <a href="${rel(`${away.base}/`, depth)}">${esc(away.name)}</a>.</p>` : '';
  if (!e) return `<div class="fit-note k-as" data-fit-for="${d.slug}" hidden><span class="fit-chip">Applies</span><div><strong>Do this step as written.</strong>${awayLine}</div></div>`;
  if (e[0] === 'change') return `<div class="fit-note k-change" data-fit-for="${d.slug}" hidden><span class="fit-chip">Changes</span><div><strong>For you this step is: ${esc(e[1])}</strong><p>${inline(e[2], depth, where)}</p>${awayLine}</div></div>`;
  const j = nextApplying(d.slug, pw, i);
  const go = j === null ? '' : `<a class="btn btn-dark btn-sm" href="${rel(`${pw.base}/${pw.steps[j].slug}/`, depth)}">Go to step ${no(pw, j)}, the next one you need ${icon.right}</a>`;
  const head = e[0] === 'skip' ? 'You can skip this step.' : 'This step is optional for you.';
  return `<div class="fit-note k-${e[0]}" data-fit-for="${d.slug}" hidden><span class="fit-chip">${fitKinds[e[0]].label}</span><div><strong>${head}</strong><p>${inline(e[1], depth, where)}</p>${go ? `<div class="btns">${go}</div>` : ''}${awayLine}</div></div>`;
}
function fitBox(pw, i, depth, where) {
  return `<div class="fit-box" data-fit-box>
  <div class="fit-row">${fitSelect('Does this step fit my study?')}<p class="fit-sum small soft" data-fit-sum>Pick your study design. Some steps change or drop out for some designs.</p></div>
  ${designs.map((d) => fitNote(d, pw, i, depth, where)).join('')}
</div>`;
}
function fitList(d, depth, where) {
  const pw = pwByBase[homeOf(d.slug)];
  let n = { as: 0, change: 0, skip: 0, optional: 0 };
  const rows = pw.steps.map((st, i) => {
    const e = fitOf(d.slug, pw.base, st.slug), k = e ? e[0] : 'as';
    n[k]++;
    const num = no(pw, i);
    const link = `<a href="${rel(`${pw.base}/${st.slug}/`, depth)}">${esc(st.title)}</a>`;
    const what = !e ? '' : e[0] === 'change' ? `<span class="fit-new">${esc(e[1])}</span>` : `<span class="fit-why">${inline(e[1], depth, where)}</span>`;
    return `<li class="fit-li k-${k}"><span class="n">${num}</span><span class="fit-chip">${k === 'as' ? 'Applies' : fitKinds[k].label}</span><span class="fit-t">${link}${what}</span></li>`;
  }).join('');
  const sum = [`${n.as} as written`, n.change && `${n.change} changed`, n.skip && `${n.skip} skipped`, n.optional && `${n.optional} optional`].filter(Boolean).join(', ');
  const inner = `<p class="small soft">${esc(pw.name)}: ${sum}. Set this as your study design and the route will suggest the work you need.</p><ol class="fit-ul" role="list">${rows}</ol>`;
  return section('which-steps', 'Which steps do I follow?', inner, '', 'open', `${pw.steps.length - n.skip} of ${pw.steps.length} steps`);
}
const qhelp = (question, html, cls = '') => `<details class="qhelp${cls ? ' ' + cls : ''}"><summary>${esc(question)}</summary><div class="qhelp-body">${html}</div></details>`;

// ---------- features taken from similar sites (content/borrowed.mjs) ----------
function mcqHtml(key, title, qs) {
  const id = key.replace(/[^a-z0-9]+/gi, '-');
  return `<div class="mcq" data-mcq="${esc(key)}" data-mcq-title="${esc(title)}">${qs.map((q, i) => {
    if (!(q.a >= 0 && q.a < q.options.length)) errors.push(`Bad answer index in ${key} question ${i + 1}`);
    return `<fieldset class="mcq-q" data-a="${q.a}"><legend><span class="n">${i + 1}</span>${esc(q.q)}</legend><div class="mcq-opts">${q.options.map((o, j) => `<label><input type="radio" name="${id}-${i}" value="${j}"><span>${esc(o)}</span></label>`).join('')}</div><p class="mcq-why" hidden><strong class="verdict"></strong>${esc(q.why)}</p></fieldset>`;
  }).join('')}<div class="mcq-foot"><p class="mcq-score" data-mcq-score role="status" aria-live="polite">Pass mark: ${Math.ceil(qs.length * 0.75)} of ${qs.length}.</p><button type="button" class="btn btn-line btn-sm" data-mcq-reset>Try again</button></div></div>`;
}
const tierOf = (slug) => pyramid.tiers.findIndex((t) => t.designs.includes(slug));
function pyramidHtml(depth, here = '') {
  const hereTier = here ? tierOf(here) : -1;
  return `<div class="pyramid${here ? ' mini' : ''}" role="list" aria-label="Evidence pyramid, strongest at the top">${pyramid.tiers.map((t, i) => {
    const links = t.designs.map((slug) => { const d = designBySlug[slug]; if (!d) { errors.push(`Pyramid names unknown design ${slug}`); return ''; } return here ? '' : `<a href="${rel(`designs/${slug}/`, depth)}">${esc(d.name)}</a>`; }).join('');
    const isHere = i === hereTier;
    return `<div class="tier tier-${i + 1}${isHere ? ' here' : ''}" role="listitem"${isHere ? ' aria-current="true"' : ''}><span class="tier-n">${i + 1}</span><span class="tier-name">${esc(here ? t.short : t.name)}${isHere ? ' <span class="you">This design</span>' : ''}</span>${links ? `<span class="tier-links">${links}</span>` : ''}</div>`;
  }).join('')}</div>`;
}
function evidenceSection(d, depth) {
  const t = tierOf(d.slug);
  const off = pyramid.off.find((o) => o.design === d.slug);
  if (t < 0 && !off) { errors.push(`Design ${d.slug} is neither on the pyramid nor listed off it`); return null; }
  const inner = t >= 0
    ? `<p>On the usual evidence pyramid, ${esc(d.name.toLowerCase())} ${pyramid.tiers[t].designs.length > 1 ? 'share' : 'sits on'} level ${t + 1} of ${pyramid.tiers.length}, counting from the top.</p>${pyramidHtml(depth, d.slug)}<p class="small soft">${esc(pyramid.beginner[2])} <a href="${rel('designs/', depth)}#pyramid">The full pyramid</a>.</p>`
    : `<p><strong>Not on the pyramid.</strong> ${esc(off.why)}</p><p class="small soft">The pyramid ranks designs for questions about treatments and causes. <a href="${rel('designs/', depth)}#pyramid">See where the others sit</a>.</p>`;
  return section('evidence', 'How strong is its evidence?', inner, '', 'closed', t >= 0 ? `level ${t + 1} of ${pyramid.tiers.length}` : 'its own scale');
}
function pubmedSection(d, depth) {
  const f = pubmedFilters[d.slug];
  if (!f) { errors.push(`No PubMed filter for ${d.slug}`); return null; }
  return section('find-studies', 'Find published examples', `<form class="pubmed" data-pubmed="${esc(f.f)}" novalidate><label class="f"><span>Your topic (optional)</span><input type="text" name="topic" placeholder="e.g. asthma in children" autocomplete="off"></label><span class="k">The PubMed search</span><code class="pubmed-q" data-pubmed-q>${esc(f.f)}</code><div class="btns"><a class="btn btn-dark btn-sm" data-pubmed-link href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(f.f)}" target="_blank" rel="noopener">Search PubMed ${icon.arrow}</a></div><p class="small soft">${esc(f.note)} Read two or three published ${esc(d.name.toLowerCase())}${/s$/.test(d.name) ? '' : 's'} in your field before you design your own: you will see what reviewers expect.</p></form>`, '', 'open', 'opens PubMed');
}
const templatesFor = {};
for (const t of templates) for (const k of t.steps) (templatesFor[k] ||= []).push(t);
function tplHtml(t, where, depth, head = 'h3') {
  return `<div class="tpl" id="tpl-${t.id}-box"><div class="tpl-head"><${head}>${esc(t.name)}</${head}><button type="button" class="btn btn-dark btn-sm" data-copy-from="tpl-${t.id}">Copy template</button></div><p class="small soft"><strong>When:</strong> ${esc(t.when)}</p>${list(t.tips, 'ticks prose compact', depth, where)}<textarea class="tpl-text" id="tpl-${t.id}" readonly rows="${Math.min(16, t.text.split('\n').length + 1)}" aria-label="${esc(t.name)} text">${esc(t.text)}</textarea></div>`;
}
const readTime = (html) => Math.max(1, Math.round(plain(html).split(' ').length / 200));
const phaseOf = (pw, i) => (pw.base === 'journey' ? phases.find((p) => i + 1 >= p.from && i + 1 <= p.to) : null);

function tocHtml(sections) {
  return `<aside class="toc" aria-label="On this page"><span class="k">On this page</span><ol>${sections.map((s) => `<li><a href="#${s.id}">${esc(s.title)}</a></li>`).join('')}</ol></aside>`;
}

// ---------- visual guideline (the at-a-glance flow at the top of step and design pages) ----------
const tickSvg = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function guidelineHtml({ heading, items, idPrefix, detailTitle, doneLabel, doneValue, after, depth, where, hasExamples }) {
  const rail = items.map(() => '<span></span>').join('');
  const flow = items.map((a, k) => {
    const t = a.t.replace(/\.\s*$/, '');
    return `<li class="flow-item"><span class="num" aria-hidden="true">${k + 1}</span><div class="flow-text"><strong>${inline(t, depth, where)}</strong><a class="more" href="#${idPrefix}-${k + 1}">How<span class="sr"> to do step ${k + 1}</span> ↓</a></div></li>`;
  }).join('');
  const done = doneValue ? `<div class="flow-done"><span class="tick">${tickSvg}</span><div><span class="k">${esc(doneLabel)}</span><strong>${inline(doneValue, depth, where)}</strong>${after ? `<span class="small">${after}</span>` : ''}</div></div>` : '';
  return { id: 'guide', title: 'Guideline', html: `<section class="block guide" id="guide" aria-labelledby="guide-h"><div class="guide-head"><span class="k">Guideline</span><h2 id="guide-h">${esc(heading)}</h2><p class="soft small">${items.length} things, in order. Tap one to see how${hasExamples ? ', with an example' : ''}.</p></div><div class="rail" aria-hidden="true">${rail}</div><ol class="flow" role="list">${flow}</ol>${done}</section>` };
}

// Numbered instructions: one action per number, a bold title, how to do it, and an example where there is one.
// The numbers and titles are the same as the guideline strip above them.
function instructionsHtml(items, idPrefix, exampleList, depth, where) {
  if (exampleList && exampleList.length !== items.length) errors.push(`${where}: ${exampleList.length} examples for ${items.length} instructions`);
  const lis = items.map((a, k) => {
    const ex = exampleList?.[k];
    const title = a.t.replace(/\.\s*$/, '');
    return `<li class="do-item" id="${idPrefix}-${k + 1}"><details class="do-fold"><summary><span class="num" aria-hidden="true">${k + 1}</span><h3><span class="sr">${k + 1}. </span>${inline(title, depth, where)}</h3><span class="do-q">How?</span></summary><div class="do-body"><p>${inline(a.d, depth, where)}</p>${ex ? `<p class="do-ex"><span class="k">Example</span><span>${inline(ex, depth, where)}</span></p>` : ''}</div></details></li>`;
  }).join('');
  return `<ol class="do-list" role="list">${lis}</ol>`;
}

// ---------- version helpers ----------
const termScripts = () => ['assets/terms-data.js', 'assets/terms.js'];
const itemChip = (it) => `<li class="item-chip"><span class="g">${esc(it.g)}${it.n !== '' ? ` ${esc(String(it.n))}` : ''}</span><span>${esc(it.t)}</span></li>`;
const exampleFor = (pw) => examples.find((e) => e.pathway === pw.base);
function exampleLinkSection(pw, s, depth) {
  const ex = exampleFor(pw);
  const st = ex?.steps[s.slug];
  if (!st) { errors.push(`No worked example for ${pw.base}/${s.slug}`); return null; }
  const href = `${rel(`examples/${ex.slug}/`, depth)}#${s.slug}`;
  const x = section('example', 'What did a real team do here?', `<div class="example-link"><span class="k">Worked example · ${esc(ex.label)}</span><p><strong>${inline(st.decided, depth, `example link ${s.slug}`)}</strong></p><p class="small soft">${esc(ex.title)}. Made up, to show what this step looks like when you do it.</p><a class="more" href="${href}">See it in the example ${icon.right}</a></div>`, '', 'closed', ex.label);
  return x;
}

// ---------- step page ----------

// ---------- your plan, your work, where am I ----------
const SEARCH_BASE = { pubmed: 'https://pubmed.ncbi.nlm.nih.gov/', scholar: 'https://scholar.google.com/' };
const SEARCH_NAME = { pubmed: 'PubMed', scholar: 'Google Scholar' };
const fmtWeeks = ([lo, hi]) => {
  const one = (w) => (w < 1 ? 'half a week' : w === 1 ? '1 week' : `${w} weeks`);
  if (lo === hi) return one(lo);
  return lo < 1 ? `half a week to ${one(hi)}` : `${lo} to ${hi} weeks`;
};
// The one list on a step page. Each subtask has a tick, a box for the work and an owner.
// A step is done when every subtask is ticked: that is the only meaning of "done" on the site.
const subIds = (key) => (kit[key]?.subtasks || []).map((x) => x.id);
function subtaskSection(pw, i, depth, where) {
  const s = pw.steps[i], key = `${pw.base}/${s.slug}`, k = kit[key], n = no(pw, i);
  if (!k) { errors.push(`No subtasks for ${key}`); return null; }
  if (!k.subtasks?.length || !k.ask || !k.weeks || !k.output?.name || !k.output?.d) { errors.push(`Incomplete kit for ${key}`); return null; }
  if (k.subtasks.length < 6 || k.subtasks.length > 10) errors.push(`${key} has ${k.subtasks.length} subtasks; it needs 6 to 10`);
  const seen = new Set();
  const order = pw.steps.map((x) => `${pw.base}/${x.slug}`);
  for (const [m] of k.must || []) { if (!kit[m]) errors.push(`Unknown prerequisite ${m} in ${key}`); else if (order.indexOf(m) < 0 || order.indexOf(m) >= i) errors.push(`${key} depends on ${m}, which is not an earlier step`); }
  const hasQ = k.subtasks.some((p) => p.q);
  const items = k.subtasks.map((p, j) => {
    if (!p.id || !/^[a-z][a-z0-9-]*$/.test(p.id) || seen.has(p.id)) errors.push(`Bad or repeated subtask id "${p.id}" in ${key}`);
    seen.add(p.id);
    if (!p.t || !p.d || !p.box || !KINDS.includes(p.k)) errors.push(`Subtask ${p.id} in ${key} needs k, t, d and box`);
    if (p.q && !SEARCH_BASE[p.in]) errors.push(`Unknown search target ${p.in} in ${key}`);
    if (p.url && !/^https:\/\//.test(p.url)) errors.push(`Non-https subtask link in ${key}`);
    const w = `${where} subtask ${p.id}`;
    const extra = p.q
      ? `<p class="plan-q"><code data-q="${esc(p.q)}">${esc(p.q.replaceAll('{topic}', 'your topic'))}</code><a class="btn btn-ghost btn-sm" data-q-link="${p.in}" href="${SEARCH_BASE[p.in]}" target="_blank" rel="noopener">Search ${SEARCH_NAME[p.in]} ${icon.arrow}</a></p>`
      : p.url ? `<p class="plan-q"><a class="btn btn-ghost btn-sm" href="${p.url}" target="_blank" rel="noopener">Open ${esc(p.label)} ${icon.arrow}</a></p>` : '';
    const title = p.t.replace(/\.\s*$/, '');
    return `<li class="sub" data-sub="${p.id}" id="sub-${p.id}">
  <div class="sub-top"><label class="sub-tick"><input type="checkbox" data-sub-done><span class="sr">Done: ${esc(title.replace(/[*[\]]/g, '').replace(/\(@?[^)]*\)/g, ''))}</span></label><span class="sub-n sr">${n}.${j + 1}</span><div class="sub-main"><span class="plan-k k-${p.k.toLowerCase()}">${esc(p.k)}</span><h3>${inline(title, depth, w)}</h3></div></div>
  <details class="sub-body" data-sub-body><summary>Open task</summary>
  <div data-task-editor>
  <details class="qhelp sub-how"><summary>How?</summary><div class="qhelp-body"><p>${inline(p.d, depth, w)}</p>${p.ex ? `<p class="do-ex"><span class="k">Example</span><span>${inline(p.ex, depth, w)}</span></p>` : ''}</div></details>${extra}
  <div class="sub-fields"><label class="f sub-box"><span>${esc(p.box)}</span><textarea rows="2" data-sub-text></textarea></label><label class="f sub-owner"><span>Owner</span><input type="text" data-sub-owner list="sub-owners" autocomplete="off" placeholder="Who does this"></label></div>
  </div></details>
</li>`;
  }).join('\n');
  const data = { step: `${pw.name}, step ${n}: ${s.title}`, output: k.output.name, subs: k.subtasks.map((p) => ({ id: p.id, t: p.t.replace(/[*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'), box: p.box })) };
  const html = `<section class="block card subs" id="subtasks" data-subs="${key}" aria-labelledby="subs-h">
<div class="subs-head"><h2 id="subs-h">Tasks</h2><span class="subs-count" data-subs-count role="status">0 of ${k.subtasks.length} done</span></div>
<div class="subs-next black" data-step-next hidden><div><span class="k">Do this now</span><strong data-step-next-title></strong></div><button type="button" class="pill" data-step-next-task>Open task ${icon.right}</button></div>
<div class="subs-done" data-subs-done hidden><span class="tick">${tickSvg}</span><div><strong>Step ${n} is done.</strong><span class="small">Every subtask is ticked. You have: ${esc(k.output.name)}.</span></div><a class="btn btn-dark" data-step-go-next href="${rel(pw.base + '/' + (pw.steps[i + 1] ? pw.steps[i + 1].slug + '/' : ''), depth)}"><span>Next step</span>${icon.right}</a></div>
<div class="subs-out"><span class="k">This step makes</span><p><strong>${esc(k.output.name)}.</strong> ${inline(k.output.d, depth, where)}</p></div>
${qhelp('How does this list work?', `<p>Do the subtasks in order. Write the work in each box, put a name on it, and tick it when it is done. The step is done when every subtask is ticked. Everything is saved in this browser; save a copy from <a href="${rel('progress/', depth)}#project-file">Progress</a>.</p>`)}
${hasQ ? `<label class="f plan-topic"><span>Your topic, used in the searches below</span><input type="text" data-topic placeholder="e.g. asthma in children" autocomplete="off"></label>` : ''}
<ol class="sub-list" role="list">
${items}
</ol>
<template data-task-dialog>
  <dialog class="task-dialog" aria-labelledby="task-dialog-title">
    <div class="task-dialog-main">
      <div class="task-dialog-grip" data-task-grip aria-hidden="true"></div>
      <div class="task-dialog-head"><span class="tag" data-task-state></span><span class="small soft" data-task-place></span><button type="button" class="round" data-task-close aria-label="Close task">${icon.close}</button></div>
      <h2 id="task-dialog-title" tabindex="-1"></h2>
      <div data-task-dialog-body></div>
      <p class="small soft task-saved" data-task-saved role="status"></p>
      <section class="task-ai" data-task-ai-panel hidden aria-label="Prompt for this task">
        <strong data-task-ai-title></strong>
        <pre class="ai-prompt" data-task-ai-text tabindex="0" aria-label="The prompt"></pre>
        ${privacyHtml()}
        <div class="btns"><button type="button" class="btn btn-line" data-task-ai-copy>Copy for Claude</button><button type="button" class="btn btn-line" data-task-ai-log hidden>Add to the AI use log</button><button type="button" class="btn btn-ghost" data-task-ai-more>All prompts</button></div>
        <p class="tool-status" data-task-ai-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Prompt to copy"></textarea></div>
      </section>
      <div class="task-dialog-actions"><button type="button" class="pill" data-task-ai>Ask my AI</button><button type="button" class="btn btn-dark" data-task-done>Mark done</button></div>
    </div>
  </dialog>
</template>
<datalist id="sub-owners"></datalist>
<div class="subs-foot"><span class="plan-time" data-time-left data-weeks="${k.weeks.join(',')}">Typical time: ${esc(fmtWeeks(k.weeks))}</span></div>
<div class="subs-legacy" data-subs-legacy hidden><span class="k">Your earlier notes for this step</span><p class="small soft">Written in the old work box. Copy what you need into the boxes above.</p><pre data-subs-legacy-text></pre></div>
<details class="qhelp route-actions"><summary>Step actions</summary><div class="qhelp-body">
${privacyHtml()}
<div class="btns"><button type="button" class="btn btn-line btn-sm" data-subs-ai data-ai-guard>Copy a review request for Claude</button><button type="button" class="btn btn-ghost btn-sm" data-print>Print this step</button><button type="button" class="btn btn-ghost btn-sm" data-subs-clear>Clear this step</button></div>
<p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div>
</div></details>
<script type="application/json" data-subs-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</section>`;
  return { id: 'subtasks', title: 'Subtasks', html };
}
const KINDS = ['Do', 'Search', 'Write', 'Check', 'Ask'];
// ---------- Use your AI (work order 05): prompts, the AI at this step box, the privacy check and the AI use log ----------
const aiByStep = { ...aiJourneyA, ...aiJourneyB, ...aiReview };
// The browser's text helpers (privacy scan, prompt assembly, disclosure draft) run here too, so the worked example shows a real draft.
const aiText = (() => { const ctx = { globalThis: {} }; ctx.window = ctx; vm.runInNewContext(readFileSync(join(root, 'assets/ai-text.js'), 'utf8'), ctx); return ctx.RS_AI_TEXT; })();
const AI_TOOLS = [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['other', 'Another AI']];
const aiToolSelect = (label = 'Your AI') => `<label class="f ai-tool"><span>${esc(label)}</span><select data-ai-tool>${AI_TOOLS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>`;
// The privacy check sits next to every button that copies work for an AI.
const privacyHtml = () => `<label class="f-check ai-ok"><input type="checkbox" data-ai-ok><span>Nothing here has names, record numbers, dates of birth or raw participant data.</span></label><p class="tool-warn" data-ai-warn hidden></p>`;
const stepNames = () => Object.fromEntries(pathways.flatMap((pw) => pw.steps.map((s, i) => [`${pw.base}/${s.slug}`, `${pw.base === 'journey' ? 'Step' : 'Review step'} ${no(pw, i)}, ${s.short}`])));
const DISCLOSE_AT = new Set(['journey/writing', 'journey/journal-submission', 'systematic-review/reporting']);
const KIND_OF = { 'journey/literature-review': 'literature', 'systematic-review/search': 'literature', 'systematic-review/screening': 'literature', 'systematic-review/extraction': 'literature', 'journey/data-gathering': 'analysis', 'journey/data-analysis': 'analysis', 'systematic-review/risk-of-bias': 'analysis', 'systematic-review/synthesis': 'analysis', 'systematic-review/certainty': 'analysis', 'journey/writing': 'writing', 'journey/journal-submission': 'writing', 'journey/peer-review': 'writing', 'journey/dissemination': 'writing', 'systematic-review/reporting': 'writing' };
const defaultKind = (key) => KIND_OF[key] || 'planning';
function disclosureBox(depth) {
  return `<div class="ai-disclose" data-ai-disclose><h3>Your AI-use statement, drafted from the log</h3><p class="small soft">Built from every entry in the AI use log, on every step. ICMJE asks you to describe AI use in the cover letter and in the paper: writing help in the acknowledgements, and AI used for data collection, analysis or figures in the methods, with the tool, version, date and prompt. The <a href="${rel('templates/', depth)}#tpl-ai-disclosure-box">AI-use disclosure template</a> has the same parts.</p><div class="ai-disc" data-ai-disclose-out></div>${privacyHtml()}<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-ai-disclose-copy>Copy the statement</button></div><p class="tool-status" data-ai-disclose-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Statement to copy"></textarea></div><script type="application/json" data-ai-names>${JSON.stringify({ names: stepNames() }).replace(/</g, '\\u003c')}</script></div>`;
}
function aiSection(pw, i, depth, where) {
  const s = pw.steps[i], key = `${pw.base}/${s.slug}`, a = aiByStep[key], k = kit[key], n = no(pw, i);
  if (!a) { errors.push(`No AI prompts for ${key}`); return null; }
  if (a.prompts.length < 5 || a.prompts.length > 10) errors.push(`${key} has ${a.prompts.length} AI prompts; it needs 5 to 10`);
  const subs = (k?.subtasks || []).map((x, j) => ({ id: x.id, n: `${n}.${j + 1}`, box: x.box, t: x.t.replace(/[*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\.$/, '') }));
  const ids = new Set();
  const prompts = a.prompts.map((p) => {
    if (!p.id || ids.has(p.id)) errors.push(`Repeated AI prompt id ${p.id} in ${key}`);
    ids.add(p.id);
    if (p.sub && !subs.find((x) => x.id === p.sub)) errors.push(`AI prompt ${p.id} in ${key} names unknown subtask ${p.sub}`);
    const sub = subs.find((x) => x.id === p.sub);
    if (p.p.length > 4000) errors.push(`AI prompt ${p.id} in ${key} is too long`);
    return { id: p.id, t: p.t, p: p.p, sub: p.sub || null, n: sub ? sub.n : '' };
  });
  const col = (h, list, cls) => `<div class="ai-col ${cls}"><span class="k">${h}</span><ul>${list.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
  const opts = prompts.map((p) => `<option value="${esc(p.id)}">${p.n ? `${p.n} · ` : 'Whole step · '}${esc(p.t)}</option>`).join('');
  const chips = prompts.map((p) => `<button type="button" class="chip" data-ai-pick="${esc(p.id)}">${esc(p.t)}</button>`).join('');
  const peer = s.slug === 'peer-review' ? `<p class="tool-warn"><strong>Check the journal's rules first.</strong> WAME says giving a manuscript to a chatbot breaches confidentiality for editors and reviewers, and some journals restrict sharing reviewer reports. Read your journal's policy before you paste reviewer comments or the manuscript into any AI.</p>` : '';
  const data = { key, kind: defaultKind(key), names: stepNames(), subs, prompts };
  const kindOpts = Object.entries(aiText.KINDS).map(([v, l]) => `<option value="${v}"${v === data.kind ? ' selected' : ''}>${esc(l)}</option>`).join('');
  const html = `<section class="block card ai-box" id="ai" data-ai="${key}" aria-labelledby="ai-h">
<div class="subs-head"><div><span class="k">Works with Claude, ChatGPT or Gemini</span><h2 id="ai-h">Use your AI</h2></div><span class="subs-count">${prompts.length} prompts</span></div>
<div class="ai-rules" aria-label="AI at this step">${col('AI may help with', a.may, 'may')}${col('You must check', a.check, 'check')}${col('Never', a.never, 'never')}</div>
<p class="small ai-where"><strong>Where to say you used it:</strong> ${esc(a.disclose)}</p>
${peer}
<div class="ai-pick">${aiToolSelect()}<label class="f ai-prompt-sel"><span>Prompt</span><select data-ai-prompt>${opts}</select></label></div>
<div class="ai-chips">${chips}</div>
<pre class="ai-prompt" data-ai-text></pre>
<p class="small soft" data-ai-len></p>
${privacyHtml()}
<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-ai-copy data-ai-copy-label>Copy for Claude</button></div>
<p class="tool-status" data-ai-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Prompt to copy"></textarea></div>
${qhelp('Why is there no "Open in" button?', '<p>A link that opens an AI chat with the prompt already typed only works for some AIs, and none of them could be tested here. Copy works with every AI: press Copy, open a new chat, paste.</p>')}
<h3 class="ai-log-h">AI use log</h3>
<p class="small soft">Write down each time an AI helped on this step. Journals ask for the tool, version, date and what it did; for analysis, also the full prompt.</p>
<form class="ai-log-form" data-ai-log-form novalidate>
<div class="ai-log-row"><label class="f"><span>AI tool</span><input name="tool" type="text" autocomplete="off" placeholder="e.g. Claude"></label><label class="f"><span>Version or model</span><input name="version" type="text" autocomplete="off" placeholder="as the app shows it"></label><label class="f"><span>Date</span><input name="date" type="date"></label></div>
<label class="f"><span>What kind of use</span><select name="kind">${kindOpts}</select></label>
<label class="f"><span>What it did</span><input name="what" type="text" autocomplete="off" placeholder="e.g. suggested clearer wording for the consent form"></label>
<label class="f"><span>The prompt (needed for analysis)</span><textarea name="prompt" rows="2"></textarea></label>
<label class="f-check"><input type="checkbox" name="checked"><span>I checked the output myself</span></label>
<div class="btns"><button type="submit" class="btn btn-line btn-sm">Add to the AI use log</button></div>
<p class="tool-status" data-ai-log-status role="status"></p>
</form>
<ul class="ai-log" data-ai-log-list role="list"></ul>
${DISCLOSE_AT.has(key) ? disclosureBox(depth) : ''}
<script type="application/json" data-ai-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</section>`;
  return { id: 'ai', title: 'Use your AI', html };
}
function detailSection(key, depth) {
  const p = detailSteps[key];
  if (!p) { errors.push(`No detail notes for ${key}`); return null; }
  const hasConsort = p.items.some((it) => /^CONSORT/.test(it.g));
  return closed('more-detail', 'More detail: what to decide, and what it reports', `<div class="fast-grid"><div><span class="k">Decide</span><ol class="decide">${p.decide.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></div><div><span class="k">Reporting items this step feeds</span><ul class="items" role="list">${p.items.map(itemChip).join('')}</ul>${hasConsort ? `<p class="small soft">${esc(detailNotes.consort)}</p>` : ''}<a class="more" href="${rel('reporting-guidelines/', depth)}">Which guideline fits ${icon.right}</a></div></div>`, plural(p.decide.length, 'decision', 'decisions'));
}

const routeStages = [
  { id: 'define', title: 'Define the question', starts: ['team', 'question'] },
  { id: 'plan', title: 'Plan the study', starts: ['study-design', 'protocol'] },
  { id: 'research', title: 'Do the research', starts: ['data-gathering', 'search'] },
  { id: 'report', title: 'Write, publish and share', starts: ['choose-journal', 'reporting'] },
];
function stagesFor(pw) {
  const starts = routeStages.map((stage) => pw.steps.findIndex((step) => step.slug === stage.starts[pw === journey ? 0 : 1]));
  if (starts[0] !== 0 || starts.some((start, i) => i > 0 && start <= starts[i - 1])) throw new Error('Invalid stage boundaries for ' + pw.base);
  return routeStages.map((stage, i) => ({ ...stage, steps: pw.steps.slice(starts[i], starts[i + 1]), start: starts[i] }));
}
const taskTitle = (task) => task.t.replace(/\.$/, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*/g, '');
function routeData(pws, depth, subtasks = false) {
  const data = pws.map((pw) => ({
    base: pw.base,
    name: pw === journey ? 'Original study' : 'Systematic review',
    href: rel(pw.base + '/', depth),
    stages: stagesFor(pw).map(({ id, title, steps }) => ({
      id, title,
      steps: steps.map((step) => {
        const key = pw.base + '/' + step.slug;
        return {
          key, title: step.title, href: rel(key + '/', depth),
          ...(subtasks ? { subtasks: kit[key].subtasks.map(taskTitle) } : {}),
        };
      }),
    })),
  }));
  return `<script type="application/json" data-route-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
}
function nextTaskCard(pw, depth) {
  const first = pw.steps[0], key = pw.base + '/' + first.slug;
  return `<section class="card black route-next" data-next-task aria-labelledby="route-next-h">
  <div><h2 id="route-next-h" data-route-heading>Your next task</h2><strong data-route-task>${esc(taskTitle(kit[key].subtasks[0]))}</strong><p data-route-context>${esc(routeStages[0].title)} · ${esc(first.short)}</p></div>
  <a class="pill" data-route-open href="${rel(key + '/', depth)}#sub-${kit[key].subtasks[0].id}"><span>Open task</span> ${icon.right}</a>
</section>
<p class="route-resume" data-resume-row hidden><a class="pill" data-resume href="${rel(key + '/', depth)}"><span>Carry on</span> ${icon.right}</a></p>`;
}
function routeStageLabel(stage) {
  return `<span class="route-stage-label"><strong>${esc(stage.title)}</strong><span class="tag t-todo" data-stage-status>To do</span></span><span class="track" aria-hidden="true"><i data-stage-track></i></span>`;
}
function routeOverviewStages(pw, depth) {
  return `<section class="route-map" aria-labelledby="route-map-h"><h2 id="route-map-h">Your route</h2>
  ${stagesFor(pw).map((stage) => `<details class="card route-stage" id="stage-${stage.id}" data-route-stage="${stage.id}" name="route-stages">
  <summary>${routeStageLabel(stage)}</summary>
  <div class="route-stage-body grid tiles">${stage.steps.map((step, i) => tileFor(pw, step, stage.start + i, depth)).join('')}</div>
  </details>`).join('\n')}
</section>`;
}

function stepPage(pw, i) {
  const s = pw.steps[i];
  const depth = 2;
  const where = `${pw.base}/${s.slug}`;
  const n = no(pw, i);
  const key = `${pw.base}/${s.slug}`;
  if (s.actions || s.checklist) errors.push(`${key} still has actions or a checklist; they belong in the subtask list`);
  const stepTools = toolEmbeds(key, depth);
  const S = {};
  S.subs = subtaskSection(pw, i, depth, where);
  S.why = section('why', 'Why does this step matter?', `<div class="prose"><p>${inline(s.lede, depth, where)}</p>${(s.why || []).map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`, '', 'closed', plural((s.why || []).length + 1, 'paragraph', 'paragraphs'));
  if (s.insights?.length) S.insights = closed('insights', 'What do experienced researchers know?', `<div class="insights">${s.insights.map((a) => `<div class="insight"><strong>${inline(a.t, depth, where)}</strong><p>${inline(a.d, depth, where)}</p></div>`).join('')}</div>`, plural(s.insights.length, 'insight', 'insights'));
  if (s.tips?.length) S.tips = closed('tips', 'Any quick tips?', list(s.tips, 'ticks prose', depth, where), plural(s.tips.length, 'tip', 'tips'));
  if (s.pitfalls?.length) S.mistakes = section('mistakes', 'What mistakes should I avoid?', list(s.pitfalls, 'ticks crosses prose', depth, where), '', 'closed', plural(s.pitfalls.length, 'mistake', 'mistakes'));
  if (s.designNotes?.length) {
    const rows = s.designNotes.map((dn) => {
      const d = designBySlug[dn.design];
      if (!d && !dn.label) errors.push(`Unknown design ${dn.design} in ${where}`);
      const name = d ? `<a href="${rel(`designs/${d.slug}/`, depth)}">${esc(d.name)}</a>` : esc(dn.label);
      return `<div class="design-note"${d ? ` data-design="${d.slug}"` : ''}><div class="d">${name}</div><p>${inline(dn.d, depth, where)}</p></div>`;
    }).join('');
    S.byDesign = closed('by-design', 'What changes for my study design?', `<p class="my-design-hint soft" data-my-design-hint></p><div class="design-notes">${rows}</div>`, plural(s.designNotes.length, 'design', 'designs'));
  }
  if (s.refs?.length) S.refs = section('references', 'Where does this come from?', refsHtml(s.refs, depth, where), '', 'closed', plural(s.refs.length, 'source', 'sources'));
  S.example = exampleLinkSection(pw, s, depth);
  S.detail = detailSection(key, depth);
  if (templatesFor[key]) S.templates = closed('templates', 'Is there a template for this?', templatesFor[key].map((t) => tplHtml(t, where, depth)).join('') + `<p class="small soft">All templates are on the <a href="${rel('templates/', depth)}">templates page</a>.</p>`, plural(templatesFor[key].length, 'template', 'templates'));
  S.ai = aiSection(pw, i, depth, where);
  const learning = [S.templates, S.example, S.mistakes, S.why, S.insights, S.tips, S.byDesign, S.detail, S.refs].filter(Boolean);
  const stage = stagesFor(pw).find((group) => group.steps.includes(s));
  const prev = pw.steps[i - 1], next = pw.steps[i + 1];
  const route = rel(pw.base + '/', depth);
  const pager = `<nav class="route-pager" aria-label="Step navigation">
${prev ? `<a class="pill" data-route-prev href="${rel(pw.base + '/' + prev.slug + '/', depth)}">Previous</a>` : ''}
    <a class="btn btn-dark" data-route-next href="${next ? rel(pw.base + '/' + next.slug + '/', depth) : route}"><span>${next ? 'Next step' : 'Back to your route'}</span>${icon.right}</a>
  </nav>`;

  const facts = (s.facts || []).filter((f) => f.k !== 'Output').map((f) => `<div class="fact"><span class="k">${esc(f.k)}</span><span class="v">${inline(f.v, depth, where)}</span></div>`).join('');
  const outFact = (s.facts || []).find((f) => f.k === 'Output');
  if (outFact && kit[key] && outFact.v !== kit[key].output.name) errors.push(`${key}: the Output fact "${outFact.v}" is not the step's output "${kit[key].output.name}"`);

  const body = `
<div class="wrap route-page">
  <div class="page-head route-head">
    <div class="route-step-meta"><a class="small soft" href="${route}">← Your route</a><div class="eyebrow">${esc(stage.title)} · Step ${n}</div></div>
    <h1>${esc(s.title)}</h1>
    <p class="lede">${inline(s.summary, depth, where)}</p>
  </div>
  <article class="route-step" data-step-key="${key}" data-step-title="${esc(pw.name)}, step ${n}: ${esc(s.title)}">
    <p class="route-skip callout" data-route-skip hidden><span data-route-skip-note></span> <a data-route-skip-link href="${route}">Continue on your route ${icon.right}</a></p>
    ${S.subs.html}
    ${pager}
    ${closed('study-design', 'Study design', fitBox(pw, i, depth, where)).html}
${pw.after && !next ? `<p><a class="more" href="${rel(pathFor(pw.after.href), depth)}">${esc(pw.after.label)} ${icon.right}</a></p>` : ''}
    ${closed('learn', 'Learn this step', (facts ? `<div class="facts">${facts}</div>` : '') + learning.map((item) => item.html).join('\n')).html}
${stepTools.sections.length ? closed('step-tools', 'Tools for this step', stepTools.sections.map((item) => item.html).join('\n')).html : ''}
    ${closed('step-ai', 'AI prompts and log', S.ai.html).html}
    <aside class="team-box card flat" data-team-step-box="${key}" data-team-title="step ${n} (${esc(s.title)})" hidden aria-label="Your team on this step"><div class="team-box-head"><span class="eyebrow">Your team</span><a class="small" data-team-link href="${rel('team/', depth)}">Open the team page</a></div><div data-team-box-body></div><p class="tool-status" data-team-status role="status"></p></aside>
  </article>
  ${routeData([pw], depth)}
</div>`;
  write(`${pw.base}/${s.slug}`, layout({ title: `${s.title} (Step ${n})`, description: s.lede.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), depth, body, active: pw.active, scripts: [...stepTools.scripts, ...(templatesFor[key] ? ['assets/learn.js'] : []), 'assets/work.js', 'assets/ai-text.js', 'assets/ai.js', 'assets/tasks.js', 'assets/team.js', ...termScripts()] }));
}

// ---------- pathway overview ----------
const tileFor = (pw, s, i, depth) => {
  const key = `${pw.base}/${s.slug}`, k = kit[key], ph = phaseOf(pw, i);
  return `<a class="tile stepc" data-key="${key}" href="${rel(`${key}/`, depth)}"><span class="stepc-top"><span class="n">Step ${no(pw, i)}</span>${ph ? `<span class="tagp">${esc(ph.name)}</span>` : ''}</span><span class="stepc-text"><strong>${esc(s.title)}</strong><span class="s">${esc(s.summary)}</span></span><span class="stepc-meter"><span class="ring" data-ring>0</span><span><span class="sm" data-sub-line>${k?.subtasks?.length || 0} subtasks</span><span class="stepc-status" data-step-status>Not started</span></span></span><span class="stepc-out"><span class="sm">Makes</span>${esc(k?.output?.name || '')}</span></a>`;
};
{ let at = 1; for (const ph of phases) { if (ph.from !== at) errors.push(`Phase ${ph.name} should start at step ${at}`); at = ph.to + 1; } if (at !== journey.steps.length + 1) errors.push('Phases do not cover every journey step'); }
function pathwayOverview(pw) {
  const depth = 1;
  const other = pw === journey ? systematicReview : journey;
  const body = `<div class="wrap route-page" data-route-path="${pw.base}">
  <div class="page-head route-head">
    <h1>${pw === journey ? 'Research journey' : 'Systematic review'}</h1>
    <p class="lede">Pick up your next task, or open a stage to see what’s ahead.</p>
  </div>
  ${nextTaskCard(pw, depth)}
  ${routeOverviewStages(pw, depth)}
  ${closed('route-options', 'Study design and progress', `
    <div class="fit-box fit-box-sm" data-fit-box><div class="fit-row">${fitSelect()}<p class="fit-sum small soft" data-fit-sum>Choose your design to tailor the route.</p></div></div>
    <p><a class="more" href="${rel(other.base + '/', depth)}">${other === journey ? 'Original study route' : 'Systematic review route'} ${icon.right}</a></p>
    <div class="progress" data-pw="${pw.base}" data-total="${pw.steps.length}"><div class="bar"><span></span></div><p class="progress-text small soft">Progress is saved in this browser.</p><button type="button" class="btn btn-ghost btn-sm" data-reset="${pw.base}" hidden>Reset progress</button></div>
    <p class="small soft"><a href="${rel('where-am-i/', depth)}">Find where you are</a> · <a href="${rel('tools/timeline/', depth)}">Plan your dates</a></p>`).html}
  ${pw.notes?.length ? closed('how-to-use', 'How do I use this route?', list(pw.notes, 'ticks prose', depth, pw.base)).html : ''}
  ${routeData([pw], depth, true)}
</div>`;
  write(pw.base, layout({ title: pw.name, depth, body, active: pw.active }));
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
  if (d.keySteps?.length) sections.push(section('key-steps', 'How to do it, step by step', instructionsHtml(d.keySteps, 'key', null, depth, where)));
  sections.push(fitList(d, depth, where));
  const designTools = toolEmbeds(`designs/${d.slug}`, depth);
  sections.push(...designTools.sections);
  if (d.how?.length) sections.push(closed('how', 'How does this design work?', `<div class="prose">${d.how.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`, plural(d.how.length, 'paragraph', 'paragraphs')));
  if (d.strengths?.length || d.limitations?.length) sections.push(closed('strengths', 'What are its strengths and limits?', `<div class="grid two"><div><h3>Strengths</h3>${list(d.strengths || [], 'ticks prose', depth, where)}</div><div><h3>Limitations</h3>${list(d.limitations || [], 'ticks crosses prose', depth, where)}</div></div>`, `${(d.strengths || []).length} + ${(d.limitations || []).length}`));
  sections.push(evidenceSection(d, depth));
  if (d.biases?.length) sections.push(section('bias', 'What can bias it?', `<div class="design-notes">${d.biases.map((b) => `<div class="design-note"><div class="d">${esc(b.t)}</div><p>${inline(b.d, depth, where)}</p></div>`).join('')}</div>`, '', 'closed', plural(d.biases.length, 'bias', 'biases')));
  if (d.insights?.length) sections.push(closed('insights', 'What do experienced researchers know?', `<div class="insights">${d.insights.map((a) => `<div class="insight"><strong>${inline(a.t, depth, where)}</strong><p>${inline(a.d, depth, where)}</p></div>`).join('')}</div>`, plural(d.insights.length, 'insight', 'insights')));
  if (d.tips?.length) sections.push(closed('tips', 'Any quick tips?', list(d.tips, 'ticks prose', depth, where), plural(d.tips.length, 'tip', 'tips')));
  if (d.pitfalls?.length) sections.push(section('mistakes', 'What mistakes should I avoid?', list(d.pitfalls, 'ticks crosses prose', depth, where), '', 'closed', plural(d.pitfalls.length, 'mistake', 'mistakes')));
  if (!selfTests[d.slug]) errors.push(`No self-test for ${d.slug}`);
  else sections.push(section('self-test', 'Can you answer these?', `<p class="soft small">${selfTests[d.slug].length} quick questions. Your best score is kept on <a href="${rel('progress/', depth)}">My progress</a>.</p>${mcqHtml(`designs/${d.slug}`, d.name, selfTests[d.slug])}`, '', 'open', plural(selfTests[d.slug].length, 'question', 'questions')));
  sections.push(pubmedSection(d, depth));
  if (d.refs?.length) sections.push(section('references', 'Where does this come from?', refsHtml(d.refs, depth, where), '', 'closed', plural(d.refs.length, 'source', 'sources')));
  for (let k = sections.length - 1; k >= 0; k--) if (!sections[k]) sections.splice(k, 1);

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
    <div class="btns">${d.pathway ? `<a class="btn btn-dark" href="${rel(pathFor(d.pathway.href), depth)}">${esc(d.pathway.label)} ${icon.arrow}</a>` : homeOf(d.slug) !== 'journey' ? `<a class="btn btn-dark" href="${rel(`${homeOf(d.slug)}/`, depth)}">Follow the ${esc(pwByBase[homeOf(d.slug)].name.toLowerCase())} ${icon.arrow}</a>` : ''}${guideFor(d.slug) ? `<a class="btn btn-line" href="${rel(`guides/${guideFor(d.slug).slug}/`, depth)}">See it done: ${esc(guideFor(d.slug).field)}</a>` : ''}<button type="button" class="btn btn-line" data-my-design="${d.slug}" data-my-design-name="${esc(d.name)}">Set as my study design</button></div>
    <p class="small soft my-design-status" data-my-design-status></p>
  </div>
  <div class="layout">
    <article>${sections.map((x) => x.html).join('\n')}
      <div class="callout">${homeOf(d.slug) === 'journey' ? `This design follows the <a href="${rel('journey/', depth)}">research journey</a>. The list above shows which of its steps change for it.` : `This design follows the <a href="${rel(`${homeOf(d.slug)}/`, depth)}">${esc(pwByBase[homeOf(d.slug)].name.toLowerCase())}</a>. The list above shows which of its steps change for it.`}</div>
    </article>
    ${tocHtml(sections)}
  </div>
</div>`;
  write(`designs/${d.slug}`, layout({ title: d.name, description: d.lede.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), depth, body, active: 'designs', scripts: [...designTools.scripts, 'assets/learn.js', ...termScripts()] }));
}

// The design finder's questions, used on the study designs page and on the start page.
const designQuiz = {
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
    return { slug, name: d.name, summary: d.summary.replace(/[*[\]]/g, '').replace(/\(@[^)]*\)/g, ''), href: rel(`designs/${slug}/`, depth), route: rel(`${homeOf(slug)}/`, depth) };
  };
  const quiz = designQuiz;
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
  <section class="card block" id="pyramid"><div class="eyebrow">Evidence pyramid</div><h2>Where each design sits.</h2><p class="soft small">Tap a design to open its guide.</p>${pyramidHtml(depth)}${qhelp('How do I read the pyramid?', `<p>For questions about whether a treatment works or what causes a disease, designs higher up usually carry less risk of bias.</p>${list(pyramid.beginner, 'ticks prose', depth, where)}`)}${qhelp('More detail: what the pyramid leaves out', list(pyramid.pro, 'ticks prose', depth, where))}${qhelp('Which designs are not on it, and why?', `<ul class="off-pyramid">${pyramid.off.map((o) => `<li><a href="${rel(`designs/${o.design}/`, depth)}">${esc(designBySlug[o.design]?.name || o.design)}</a><span>${esc(o.why)}</span></li>`).join('')}</ul>`)}${qhelp('Where does this come from?', refsHtml([Refs.muradPyramid, Refs.grade], depth, where))}</section>
  ${groups}
</div>`;
  write('designs', layout({ title: 'Study designs', description: 'Guides to every common medical study design, with tips, biases and reporting guidelines.', depth, body, active: 'designs' }));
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
  ${closed('how-to-use', 'How do I use these?', list(site.guidelineTips, 'ticks prose', depth, where), plural(site.guidelineTips.length, 'tip', 'tips')).html}
  ${closed('references', 'Where does this come from?', refsHtml(uniq, depth, where), plural(uniq.length, 'source', 'sources')).html}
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
  ${closed('references', 'Where does this come from?', refsHtml(glossaryRefs, depth, where), plural(glossaryRefs.length, 'source', 'sources')).html}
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
  ${closed('who', 'Who is this for, and what is it based on?', `<div class="prose">${site.about.paras.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`, plural(site.about.paras.length, 'paragraph', 'paragraphs')).html}
  ${closed('structure', 'How is each page built?', list(site.about.structure, 'ticks prose', depth, where), plural(site.about.structure.length, 'part', 'parts')).html}
  ${closed('limits', 'What can this guide not do?', list(site.about.limits, 'ticks crosses prose', depth, where), plural(site.about.limits.length, 'limit', 'limits')).html}
</div>`;
  write('about', layout({ title: 'About', description: site.description, depth, body, active: 'library' }));
}

// ---------- tools ----------
const toolBySlug = Object.fromEntries(tools.map((t) => [t.slug, t]));
const toolsForPage = {};
for (const t of tools) for (const k of t.steps) (toolsForPage[k] ||= []).push(t);
const toolScripts = (list) => [...(list.some((t) => t.slug === 'timeline') ? ['assets/plan.js'] : []), ...(list.some((t) => t.slug === 'sample-size') ? ['assets/vendor/sample_size_calculators.js'] : []), 'assets/tools.js', ...(list.some((t) => t.slug === 'reference-check') ? ['assets/refcheck.js'] : [])];
// The working tool sits on the page that needs it: the first one open, any others folded.
function toolEmbeds(key, depth) {
  const list = toolsForPage[key];
  if (!list) return { sections: [], scripts: [] };
  const sections = list.map((t, k) => {
    const id = k ? `tool-${k + 1}` : 'tool';
    return { id, title: t.name, html: `<details class="block card flat fold tool-section" id="${id}"${k ? '' : ' open'}><summary><h2><span class="tool-badge">Tool</span> ${esc(t.name)}</h2><span class="hint">Works here</span></summary><div class="tool-host">${toolGuide(t.slug)}${toolForms[t.slug]().replace('<div data-tool=', `<div ${pageRoot(depth)} data-tool=`)}</div><p class="small soft">${esc(t.short)} <a class="more" href="${rel(`tools/${t.slug}/`, depth)}">Full page</a></p></details>` };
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
// Three short steps above each tool.
const toolGuides = {
  'sample-size': ['Pick what you are planning: comparing two groups, or estimating one proportion.', 'Type the numbers from your literature review, such as the expected rates.', 'Press Calculate, then copy the result and every input into your protocol.'],
  'prisma-flow': ['Type the counts you recorded at each stage of screening.', 'Add one line per full-text exclusion reason, with its number.', 'Press Draw diagram. The totals are worked out for you, with a warning if they do not add up.'],
  pico: ['Pick the question type: PICO, PECO or PCC.', 'Fill each box. Add synonyms after commas; they go into the search.', 'Press Build question, then copy the sentence and the search skeleton.'],
  'two-by-two': ['Pick the kind of study: a test, a cohort or trial, a case-control study, or two reviewers screening the same records.', 'Type the four counts. The row and column names change to match your study.', 'Read each measure and the sentence under it, then copy the results.'],
  'literature-search': ['Type your search words, or press Use my PICO search if you filled in the PICO builder.', 'Press Search. PubMed, Europe PMC and OpenAlex results come back together, with duplicates merged.', 'Tick Save on the records you want, then download them for Zotero or Rayyan. Use the buttons to run the same search in Google Scholar and others.'],
  overlap: ['List every primary study in every review in one table (the citation matrix).', 'Type how many reviews, how many different studies, and how many inclusions in all, or paste each review\'s count.', 'Read the overlap band. High overlap means the reviews mostly repeat the same trials, so do not count them as separate evidence.'],
  'cost-effect': ['Type the mean cost and mean effect per patient for both options, from the same time horizon.', 'Type the threshold your payer uses for one unit of effect.', 'Read the quadrant and the net benefit. A positive net benefit means the new option is worth it at that threshold.'],
  timeline: ['Pick the pathway and type your start date and deadline.', 'Change the weeks for any step that will take longer or shorter in your project.', 'Copy the dated plan into your protocol.'],
  'risk-of-bias': ['Pick the tool that matches your study design.', 'Add each study and choose a judgement for each domain. Hover D1, D2… for its name.', 'Press Show chart. Overall takes the worst domain unless you choose.'],
};
const toolGuide = (slug) => (!toolGuides[slug] ? '' : qhelp('How do I use this tool?', `<ol class="tool-guide" aria-label="How to use this tool">${toolGuides[slug].map((t) => `<li>${esc(t)}</li>`).join('')}</ol>`, 'tool-help'));
// More detail: unequal allocation and clustering for the sample size calculator.
const ssAdvanced = () => (`<fieldset class="adv"><legend>More detail: unequal groups and clusters</legend>
      <div class="f-row mode-trial">${field('ratio', 'Allocation ratio, experimental to control (k)', anyN + ' min="0.1" value="1"', 'Total ≈ equal-allocation total × (1 + k)² / 4k. Exact for means, approximate for proportions.')}</div>
      <div class="f-row">${field('m', 'Cluster size (m)', anyN + ' min="1"', 'Leave empty if you do not sample or randomise clusters.')}${field('icc', 'Intracluster correlation (ICC)', anyN + ' min="0" max="1"', 'Design effect = 1 + (m − 1) × ICC.')}</div>
    </fieldset>`);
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
    ${ssAdvanced()}
    <fieldset><legend>Allow for losses</legend>${field('dropout', 'Expected dropout or non-response (%)', pct + ' value="10"')}</fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Calculate</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Reset</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Result</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-line btn-sm" data-tool-keep>Save to my task</button></div><p class="tool-status" data-status role="status"></p></section></div>`,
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
  <section class="card flat block tool-result" aria-live="polite"><h2>Your question</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button><button type="button" class="btn btn-line btn-sm" data-tool-keep>Save to my task</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  'two-by-two': () => `<div data-tool="two-by-two" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example test: 100 people with the disease, 300 without. Change any number.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>What kind of study?</legend>${sel('mode', 'Study type', [['diag', 'Diagnostic test (test against a reference standard)'], ['cohort', 'Cohort study or trial (risks, RR, NNT)'], ['cc', 'Case-control study (odds ratio only)'], ['agree', 'Two reviewers agreeing (Cohen\'s kappa)']], 'diag')}</fieldset>
    <fieldset><legend>Your counts</legend>
      <div class="table-scroll"><table class="tt-grid"><thead><tr><th scope="col"><span class="sr">Rows</span></th><th scope="col" data-col="1">Disease present</th><th scope="col" data-col="2">Disease absent</th></tr></thead>
      <tbody><tr><th scope="row" data-row="1">Test positive</th><td><input name="a" ${cnt} aria-label="Cell a"><span class="cell">a</span></td><td><input name="b" ${cnt} aria-label="Cell b"><span class="cell">b</span></td></tr>
      <tr><th scope="row" data-row="2">Test negative</th><td><input name="c" ${cnt} aria-label="Cell c"><span class="cell">c</span></td><td><input name="d" ${cnt} aria-label="Cell d"><span class="cell">d</span></td></tr></tbody></table></div>
      <div data-show-mode="cohort">${sel('goal', 'The outcome is', [['bad', 'Something to prevent (death, infection, relapse)'], ['good', 'Something wanted (recovery, vaccine completed)']], 'bad')}</div>
      <div data-show-mode="diag">${field('prev', 'Prevalence in the setting where the test will be used (%, optional)', pct, 'Leave empty to use the prevalence in your table. Fill it in if you chose cases and controls separately.')}</div>
    </fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Calculate</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Results</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  'cost-effect': () => `<div data-tool="cost-effect" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example: a nurse-led clinic against usual care. Change any number.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>The two options</legend>
      <div class="f-row">${field('newName', 'New option', 'type="text"')}${field('oldName', 'Comparator', 'type="text"')}</div>
      <div class="f-row">${field('newCost', 'Mean cost per patient, new', anyN)}${field('oldCost', 'Mean cost per patient, comparator', anyN)}</div>
      <div class="f-row">${field('newEff', 'Mean effect per patient, new', anyN)}${field('oldEff', 'Mean effect per patient, comparator', anyN)}</div>
      <div class="f-row">${field('unit', 'Effect unit', 'type="text"', 'e.g. QALYs, life-years, infections avoided')}${field('cur', 'Currency', 'type="text"', 'e.g. USD, GBP, JOD')}</div>
    </fieldset>
    <fieldset><legend>Decision</legend><div class="f-row">${field('wtp', 'Threshold: most you would pay for one unit of effect', anyN + ' min="0"', 'Use the threshold your health system or payer uses.')}${field('swing', 'Test a change in the cost difference (±%)', pct, 'A first one-way sensitivity check.')}</div></fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Calculate</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Results</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  'reference-check': () => `<div data-tool="refcheck" class="tool tool-ref"><form class="tool-form card flat block" novalidate>
    <label class="f"><span>Your reference list, one reference per line</span><textarea name="refs" rows="8" placeholder="Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 statement. BMJ. 2021;372:n71. doi:10.1136/bmj.n71"></textarea><small>Include the DOI or PubMed ID where there is one. Up to 200 references.</small></label>
    <div class="btns"><button type="submit" class="btn btn-dark btn-sm" data-refcheck-go>Check references</button><button type="button" class="btn btn-line btn-sm" data-tool-example>Load an example</button><button type="button" class="btn btn-ghost btn-sm" data-tool-reset>Clear</button></div>
    <p class="tool-status" data-status role="status" aria-live="polite"></p>
  </form><div class="tool-result card flat block" data-out aria-live="polite"><p class="soft small">Paste your list and press Check references. Each reference shows Found, Not found, Different paper or Cannot confirm.</p></div></div>`,
  'literature-search': () => `<div data-tool="litsearch" class="tool tool-lit"><form class="tool-form card flat block" role="search" novalidate>
    <div class="tool-example"><span>Try an example: SGLT2 inhibitors and heart failure.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>Your search</legend>
      <label class="f"><span>Search words</span><input name="q" type="search" autocomplete="off" placeholder='For example: "heart failure" AND (empagliflozin OR dapagliflozin)'><small>Use AND, OR and quotes. PubMed tags such as [tiab] work in PubMed and are left out for the others.</small></label>
      <div class="btns"><button type="button" class="btn btn-line btn-sm" data-lit-pico hidden>Use my PICO search</button></div>
      <div class="f-row">${field('from', 'From year', 'type="number" inputmode="numeric" min="1800" max="2100" step="1"')}${field('to', 'To year', 'type="number" inputmode="numeric" min="1800" max="2100" step="1"')}</div>
      ${sel('type', 'Article type (PubMed only)', [['', 'Any'], ['sr', 'Systematic reviews and meta-analyses'], ['rct', 'Randomised trials'], ['guide', 'Guidelines']])}
      <label class="f-check"><input type="checkbox" name="oa"><span>Free full text only</span></label>
      <div class="lit-src" role="group" aria-label="Search in"><span class="k">Search in</span>
        <label class="f-check"><input type="checkbox" name="pubmed" checked><span>PubMed</span></label>
        <label class="f-check"><input type="checkbox" name="epmc" checked><span>Europe PMC</span></label>
        <label class="f-check"><input type="checkbox" name="openalex" checked><span>OpenAlex</span></label>
      </div>
    </fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Search</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear</button></div>
    <p class="small soft">Pressing Search sends your words to PubMed, Europe PMC and OpenAlex. Nothing else leaves your browser.</p>
  </form>
  <section class="card flat block lit-open"><h2>Run the same search elsewhere</h2><p class="small soft" data-lit-open-hint>Type your search words to fill these in.</p><div class="btns" data-lit-open></div></section>
  <section class="card flat block tool-result" aria-live="polite"><h2>Results</h2><ul class="lit-status" data-lit-status></ul><p class="soft" data-lit-empty>Press Search to see results here.</p><ol class="lit-list" data-out></ol></section>
  <section class="card flat block lit-saved"><h2>Saved records <span class="lit-count" data-lit-count>0</span></h2><p class="soft small" data-lit-none>Tick Save on any result to keep it here. The list stays in this browser.</p><ol class="lit-list lit-list-saved" data-lit-saved></ol>
    <div class="btns"><button type="button" class="btn btn-dark btn-sm" data-lit-ris>Download RIS</button><button type="button" class="btn btn-dark btn-sm" data-lit-csv hidden>Download CSV</button><button type="button" class="btn btn-ghost btn-sm" data-copy>Copy as RIS text</button><button type="button" class="btn btn-line btn-sm" data-lit-clear>Clear saved</button></div>
    <p class="small soft">RIS opens in Zotero, EndNote, Mendeley and Rayyan.</p>
    <p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  overlap: () => `<div data-tool="overlap" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example: 8 reviews that include 40 different trials. Change any number.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>Your citation matrix</legend>
      <div class="f-row">${field('c', 'Reviews (c)', cnt)}${field('r', 'Different primary studies (r)', cnt, 'Count each study once, however many reviews include it.')}</div>
      <div class="f-row">${field('n', 'Total inclusions (N)', cnt, 'Add up how many studies each review includes.')}</div>
      <label class="f"><span>Or paste how many studies each review includes, one number per line (optional)</span><textarea name="counts" rows="4" placeholder="12&#10;9&#10;15"></textarea><span class="hint">This fills in reviews and total inclusions for you.</span></label>
    </fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Calculate</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Clear</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Results</h2><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section></div>`,
  timeline: () => {
    const plan = Object.fromEntries(pathways.map((pw) => [pw.base, { name: pw.name, steps: pw.steps.map((st) => { const w = timelineWeights[pw.base]?.[st.slug]; if (!w) errors.push(`No timeline weight for ${pw.base}/${st.slug}`); return { k: `${pw.base}/${st.slug}`, n: no(pw, pw.steps.indexOf(st)), t: st.title, w: w || 1 }; }) }]));
    return `<div data-tool="timeline" class="tool"><form class="tool-form card flat block" novalidate>
    <div class="tool-example"><span>Filled with an example: a one-year project starting in January. Change the dates to yours.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <fieldset><legend>Your project</legend>
      ${sel('pw', 'Pathway', pathways.map((pw) => [pw.base, pw.name]), 'journey')}
      <div class="f-row">${field('start', 'Start date', 'type="date"')}${field('end', 'Deadline', 'type="date"')}</div>
      <label class="f-check"><input type="checkbox" name="credit" checked><span>Count the work I have already done. Steps you finished get no time and partly done steps get less, using your subtask ticks and the <a href="${rel('where-am-i/', 2)}">Where am I?</a> answers.</span></label>
    </fieldset>
    <fieldset><legend>Weeks for each step</legend><p class="small soft">Change any number. The dates follow.</p><div class="tl-weeks" data-weeks></div></fieldset>
    <div class="btns"><button type="submit" class="btn btn-accent">Make the plan</button><button type="button" class="btn btn-line btn-sm" data-tool-reset>Reset weeks</button></div>
  </form>
  <section class="card flat block tool-result" aria-live="polite"><h2>Your plan</h2><div class="tool-note" data-note hidden><span>Your progress changed since this plan was made.</span> <button type="button" class="btn btn-ghost btn-sm" data-tl-refresh>Update the plan</button></div><div class="tool-warn" data-warn role="status" hidden></div><div data-out></div><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-copy>Copy as text</button><a class="btn btn-line btn-sm" href="${rel('calendar/', 2)}">Open the calendar</a></div><p class="tool-status" data-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div></section>
  <script type="application/json" data-plan>${JSON.stringify(plan).replace(/</g, '\\u003c')}</script></div>`;
  },
  'risk-of-bias': () => `<div data-tool="rob" class="tool tool-rob"><div class="card flat block tool-form">
    <div class="tool-example"><span>Filled with three example trials. Start over to enter your own.</span><button type="button" class="btn btn-ghost btn-sm" data-tool-example>Load example</button></div>
    <label class="f"><span>Tool</span><select data-rob-tool><option value="rob2">RoB 2 (randomised trials)</option><option value="robinsi">ROBINS-I, 2016 version (non-randomised studies of interventions)</option></select></label>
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
    <p class="small soft">${t.net ? 'Runs in your browser. Your search words go only to the databases you pick, when you press Search.' : 'Runs in your browser. Nothing you type is sent anywhere.'}</p>
  </div>
  <div class="tool-host">${toolGuide(t.slug)}${toolForms[t.slug]().replace('<div data-tool=', `<div ${pageRoot(depth)} data-tool=`)}</div>
  <p class="small soft">Also on: ${used.join(' · ')}</p>
  ${closed('notes', 'What should I know before relying on it?', list(t.notes, 'ticks prose', depth, where), plural(t.notes.length, 'point', 'points')).html}
  ${t.refs.length ? closed('references', 'Where does this come from?', refsHtml(t.refs, depth, where), plural(t.refs.length, 'source', 'sources')).html : ''}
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
    <p class="lede">Each tool runs in your browser, keeps your inputs on your device (the literature search sends only your search words to the databases), and links back to the steps where you need it. Some are built on open-source projects. See the <a href="${rel('credits/', depth)}">credits</a>.</p>
  </div>
  <section class="section tight"><div class="grid tiles">${tiles}</div></section>
</div>`;
  write('tools', layout({ title: 'Tools', description: 'Literature search, sample size, PRISMA 2020 flow diagram, PICO question builder, risk-of-bias chart, 2×2 table calculator and timeline planner, all in the browser.', depth, body, active: 'tools' }));
}

function creditsPage() {
  const depth = 1;
  const rows = credits.map((c) => `<tr><td><a href="${esc(c.url)}" rel="noopener">${esc(c.name)}</a><br><span class="small soft">${esc(c.by)}</span></td><td>${esc(c.license)}</td><td>${esc(c.use)}</td></tr>`).join('');
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Credits</div>
    <div class="eyebrow">Credits</div>
    <h1>Projects and sites behind this guide.</h1>
    <p class="lede">We looked on GitHub for projects that do similar work, and at four similar teaching sites. This page lists what we used, how, and under which licence, plus the free search services behind the literature search.</p>
  </div>
  <section class="card flat block"><div class="table-scroll"><table class="data"><thead><tr><th scope="col">Project</th><th scope="col">Licence</th><th scope="col">How this site uses it</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  <section class="block" id="similar-sites"><h2>Similar sites, and what we learned from them</h2>${qhelp('Was anything copied from them?', '<p>No. Where a site does something useful that this one did not, we built our own version in our own words. No text, pictures or code was copied from them. They are all worth reading.</p>')}${similarSites.map((x) => `<article class="card flat site-card"><h3><a href="${esc(x.url)}" rel="noopener">${esc(x.name)}</a></h3><p class="small soft">${esc(x.by)} · ${esc(x.license)}</p><dl class="site-dl"><div><dt>What it does well</dt><dd>${esc(x.unique)}</dd></div><div><dt>What we built from the idea</dt><dd>${esc(x.built)}</dd></div><div><dt>What we reused</dt><dd>${esc(x.reused)}</dd></div></dl></article>`).join('')}</section>
  <section class="card flat block prose"><details class="qhelp"><summary>Licence notice</summary><div class="qhelp-body"><p>The two-group sample size formulas are from sample_size_calculators.js, copyright © 2012 Sealed Envelope Ltd, used under the MIT licence. The full notice is kept at the top of <a href="${rel('assets/vendor/sample_size_calculators.js', depth)}">the copied file</a> and in <a href="${rel('assets/vendor/sample_size_calculators.LICENSE.txt', depth)}">its licence file</a>.</p><p>Where a project is marked "idea only", no code or text was copied. The tools on this site were written from scratch and follow the published guidance cited on each tool page.</p></div></details></section>
</div>`;
  write('credits', layout({ title: 'Credits', description: 'Open-source projects used or credited by researchsteps.', depth, body, active: 'library' }));
}

// ---------- home ----------
function homePage() {
  const depth = 0;
  const body = `<div class="wrap route-page" data-route-path="auto">
  <div class="page-head route-head">
    <h1>Do your research one step at a time.</h1>
  </div>
  <section class="card black route-next" data-start-card aria-labelledby="start-h" hidden>
    <div><h2 id="start-h">Start here</h2><strong>Turn your idea into a plan</strong><p>Your idea, your question, your study design. About 3 minutes, and you can change all of it later.</p></div>
    <a class="pill" data-start href="${rel('start/', depth)}"><span>Start my project</span> ${icon.right}</a>
  </section>
  <p class="route-resume" data-start-only hidden><a class="pill" data-start-skip href="${rel(`journey/${journey.steps[0].slug}/`, depth)}#sub-${kit[`journey/${journey.steps[0].slug}`].subtasks[0].id}">Skip this and open the first task</a><a class="pill" href="${rel('where-am-i/', depth)}">I already started my research</a></p>
  ${nextTaskCard(journey, depth)}
  <section class="route-map" aria-labelledby="route-map-h">
    <div class="route-map-head"><h2 id="route-map-h">Your route</h2><span class="small soft" data-route-name>Original study</span></div>
    ${routeStages.map((stage) => `<a class="tile route-stage" data-route-stage="${stage.id}" data-stage-link href="${rel('journey/', depth)}#stage-${stage.id}">${routeStageLabel(stage)}</a>`).join('\n')}
  </section>
  <div class="route-links"><a class="pill" href="${rel('systematic-review/', depth)}" data-route-switch>Systematic review route</a><a class="pill" href="${rel('library/', depth)}">Browse the Library</a><a class="pill" data-start-again href="${rel('start/', depth)}">Set up my project</a></div>
  <p class="small soft" data-backup-nudge hidden>Your work is kept in this browser only. <a href="${rel('progress/', depth)}#project-file">Save a copy of it</a>.</p>
  <details class="block card flat fold"><summary><h2>See a worked example</h2></summary><div class="fold-body"><ul>${examples.map((ex) => `<li><a class="ex-card" href="${rel('examples/' + ex.slug + '/', depth)}">${esc(ex.title)}</a></li>`).join('')}</ul></div></details>
  ${routeData(pathways, depth, true)}
</div>`;
  write('', layout({ title: '', description: site.description, depth, body }));
}

// ---------- worked examples ----------
function exampleStep(ex, pw, i, depth) {
  const s = pw.steps[i];
  const st = ex.steps[s.slug];
  const where = `examples/${ex.slug}#${s.slug}`;
  if (!st) { errors.push(`Missing worked example step ${s.slug} in ${ex.slug}`); return null; }
  const n = no(pw, i);
  const stepHref = rel(`${pw.base}/${s.slug}/`, depth);
  const filled = `<dl class="ex-filled">${st.filled.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${inline(v, depth, where)}</dd></div>`).join('')}</dl>`;
  let tool = '';
  if (st.tool) {
    const t = tools.find((x) => x.slug === st.tool.slug);
    const onPage = toolsForPage[st.tool.page] || [];
    const k = onPage.findIndex((x) => x.slug === st.tool.slug);
    if (!t || k < 0) errors.push(`Example tool ${st.tool.slug} is not on ${st.tool.page}`);
    const id = k > 0 ? `tool-${k + 1}` : 'tool';
    tool = `<div class="ex-tool" data-ex-tool="${st.tool.slug}"><div class="ex-tool-head"><span class="tool-badge">Tool</span><strong>${esc(t?.name || st.tool.slug)}</strong><a class="more" href="${rel(`${st.tool.page}/`, depth)}#${id}">Try it on the step page ${icon.right}</a></div><div class="grid two"><div><span class="k">What they typed</span><dl class="ex-in">${st.tool.inputs.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div><div><span class="k">What the tool gave</span><ul class="ex-out">${st.tool.output.map((o) => `<li>${esc(o)}</li>`).join('')}</ul></div></div></div>`;
  }
  const notes = (st.notes || []).length ? `<h3>Notes from the team</h3><ul class="checks-done prose">${st.notes.map((c) => `<li><span class="tick" aria-hidden="true">${tickSvg}</span><span>${inline(c, depth, where)}</span></li>`).join('')}</ul>` : '';
  const dk = detailSteps[`${pw.base}/${s.slug}`];
  const items = dk ? `<ul class="items" role="list" aria-label="Reporting items">${dk.items.map(itemChip).join('')}</ul>` : '';
  const why = `<div class="prose">${st.why.map((p) => `<p>${inline(p, depth, where)}</p>`).join('')}</div>`;
  if (!st.detail) errors.push(`Worked example ${ex.slug}/${s.slug} has no detail note`);
  const reasoning = `<details class="qhelp ex-why"><summary>Why did they do it this way?</summary><div class="qhelp-body">${why}</div></details><details class="qhelp ex-fold"><summary>More detail: the expert note</summary><div class="qhelp-body"><p>${inline(st.detail || '', depth, where)}</p>${items}</div></details>`;
  let aiStatement = '';
  if (s.slug === 'journal-submission' && ex.aiLog) {
    const names = stepNames();
    const d = aiText.disclosure(ex.aiLog.map((e) => ({ ...e, step: names[e.step] || e.step })));
    const part = (h, t) => (t ? `<div class="ai-disc-part"><span class="k">${h}</span><p>${esc(t)}</p></div>` : '');
    aiStatement = `<div class="ai-disclose ex-ai"><h3>Their AI-use statement, drafted by the site from their AI use log</h3><ul class="small">${ex.aiLog.map((e) => `<li>${esc(names[e.step] || e.step)}: ${esc(e.tool)} ${esc(e.version)}, ${esc(e.date)}. ${esc(e.what)}.</li>`).join('')}</ul>${part('Cover letter', d.cover)}${part('Methods', d.methods)}${part('Acknowledgements', d.ack)}<p class="small">${esc(d.note)}</p></div>`;
  }
  return { id: s.slug, title: `${n} ${s.short}`, html: `<section class="block card ex-step" id="${s.slug}"><div class="ex-head"><span class="n" aria-hidden="true">${n}</span><div><span class="k">Step ${n} · ${esc(pw.name)}</span><h2><a href="${stepHref}">${esc(s.title)}</a></h2></div></div><p class="ex-decided">${inline(st.decided, depth, where)}</p><h3>What they wrote down</h3>${filled}${tool}${aiStatement}${notes}${reasoning}</section>` };
}

function examplePage(ex, idx) {
  const depth = 2;
  const pw = pathways.find((p) => p.base === ex.pathway);
  const sections = pw.steps.map((_, i) => exampleStep(ex, pw, i, depth)).filter(Boolean);
  const other = examples[(idx + 1) % examples.length];
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / <a href="${rel('examples/', depth)}">Worked examples</a> / ${esc(ex.label)}</div>
    <div class="eyebrow">${esc(ex.label)} · ${esc(pw.name)}</div>
    <h1>${esc(ex.title)}</h1>
    <p class="lede">${esc(ex.short)}</p>
    <p class="callout warn ex-notice" role="note">${esc(exampleNotice)}</p>
    <div class="facts"><div class="fact"><span class="k">Team</span><span class="v">${esc(ex.team)}</span></div><div class="fact"><span class="k">Question</span><span class="v">${esc(ex.question)}</span></div><div class="fact"><span class="k">Steps</span><span class="v">${pw.steps.length}, each linked to its page</span></div></div>
  </div>
  <div class="layout">
    <article>${sections.map((x) => x.html).join('\n')}
      <nav class="pager" aria-label="Other example"><a class="next" href="${rel(`examples/${other.slug}/`, depth)}"><span class="k">${esc(other.label)} →</span><strong>${esc(other.title)}</strong></a></nav>
    </article>
    ${tocHtml(sections)}
  </div>
</div>`;
  write(`examples/${ex.slug}`, layout({ title: `${ex.label}: ${ex.title}`, description: ex.short, depth, body, active: 'library' }));
}

function examplesHub() {
  const depth = 1;
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Worked examples</div>
    <div class="eyebrow">Worked examples</div>
    <h1>Two studies, every step.</h1>
    <p class="lede">Each walkthrough shows what the team decided at every step, what they wrote down, what they typed into the tools and what came out.</p>
    <p class="callout warn" role="note">${esc(exampleNotice)}</p>
  </div>
  <div class="grid two">${examples.map((ex) => { const pw = pathways.find((p) => p.base === ex.pathway); return `<a class="card feature ex-card" href="${rel(`examples/${ex.slug}/`, depth)}"><span class="k">${esc(ex.label)} · ${esc(pw.name)} · ${pw.steps.length} steps</span><h3>${esc(ex.title)}</h3><p>${esc(ex.short)}</p><p class="small soft">${esc(ex.question)}</p><span class="more">Open the walkthrough ${icon.right}</span></a>`; }).join('')}</div>
</div>`;
  write('examples', layout({ title: 'Worked examples', description: 'Two made-up studies taken through every step of the guide.', depth, body, active: 'library' }));
}

// ---------- study guides: one made-up project per design ----------
const guideFor = (slug) => guides.find((g) => g.design === slug);
function guidePage(g, idx) {
  const depth = 2;
  const where = `guides/${g.slug}`;
  const d = designBySlug[g.design];
  if (!d) { errors.push(`Guide ${g.slug} names unknown design ${g.design}`); return; }
  if (g.steps.length !== d.keySteps.length) errors.push(`Guide ${g.slug} has ${g.steps.length} steps; ${d.name} has ${d.keySteps.length} key steps`);
  const rep = (d.facts || []).find((f) => f.k === 'Reporting');
  const steps = g.steps.map((st, k) => {
    const key = d.keySteps[k] || { t: '' };
    let tool = '';
    if (st.tool) {
      const t = tools.find((x) => x.slug === st.tool.slug);
      const outLines = guideOut[`${g.slug}#${k}`];
      if (!t) errors.push(`Guide ${g.slug} step ${k + 1}: unknown tool ${st.tool.slug}`);
      if (!outLines) errors.push(`Guide ${g.slug} step ${k + 1}: no tool output; run scripts/gen-guides.mjs`);
      tool = `<div class="ex-tool gd-tool" data-gd-tool="${st.tool.slug}"><div class="ex-tool-head"><span class="tool-badge">Tool</span><strong>${esc(t?.name || st.tool.slug)}</strong><a class="more" href="${rel(`tools/${st.tool.slug}/`, depth)}">Try it yourself ${icon.right}</a></div><span class="k">What the tool gave</span><ul class="ex-out gd-out">${(outLines || []).map((o) => `<li>${esc(o)}</li>`).join('')}</ul>${qhelp('What did they type?', `<dl class="ex-in">${st.tool.in.map(([a, , v, shown]) => `<div><dt>${esc(a)}</dt><dd>${esc(shown || v)}</dd></div>`).join('')}</dl>`)}</div>`;
    }
    return `<li class="gd-step card" id="s-${k + 1}"><div class="gd-head"><span class="num" aria-hidden="true">${k + 1}</span><a class="k" href="${rel(`designs/${d.slug}/`, depth)}#key-${k + 1}">${inline(key.t.replace(/\.\s*$/, ''), depth, where).replace(/<a [^>]*>|<\/a>/g, '')}</a></div><p class="gd-did">${inline(st.did, depth, where)}</p>${tool}${qhelp('Why this way?', `<p>${inline(st.why, depth, where)}</p>`)}</li>`;
  }).join('');
  const strip = `<ol class="gd-strip" aria-label="Steps in this guide">${g.steps.map((_, k) => `<li><a href="#s-${k + 1}"><span class="num" aria-hidden="true">${k + 1}</span><span>${esc((d.keySteps[k]?.t || '').replace(/\.\s*$/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_]/g, ''))}</span></a></li>`).join('')}<li class="gd-done"><span class="tick" aria-hidden="true">${tickSvg}</span><span>${esc(g.result)}</span></li></ol>`;
  const gap = g.gap ? closed('gap', 'What could the site not do?', `<p>${inline(g.gap, depth, where)}</p>`).html : '';
  const next = guides[(idx + 1) % guides.length];
  const body = `
<div class="wrap gd-page">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / <a href="${rel('guides/', depth)}">Guides</a> / ${esc(d.name)}</div>
    <div class="eyebrow">Guide · ${esc(g.field)} · ${esc(d.name)}</div>
    <h1>${esc(g.title)}</h1>
    <div class="facts"><div class="fact"><span class="k">Design</span><span class="v"><a href="${rel(`designs/${d.slug}/`, depth)}">${esc(d.name)}</a></span></div><div class="fact"><span class="k">Team</span><span class="v">${esc(g.team)}</span></div>${rep ? `<div class="fact"><span class="k">Report with</span><span class="v">${inline(rep.v, depth, where)}</span></div>` : ''}</div>
    <p class="callout warn ex-notice gd-notice" role="note">${esc(guideNotice)}</p>
  </div>
  ${strip}
  <ol class="gd-steps" role="list">${steps}</ol>
  ${gap}
  <nav class="pager" aria-label="Next guide"><a class="prev" href="${rel(`designs/${d.slug}/`, depth)}"><span class="k">← The design</span><strong>${esc(d.name)}</strong></a><a class="next" href="${rel(`guides/${next.slug}/`, depth)}"><span class="k">Next guide · ${esc(next.field)} →</span><strong>${esc(next.title)}</strong></a></nav>
</div>`;
  write(`guides/${g.slug}`, layout({ title: `${d.name} guide: ${g.title}`, description: `A made-up ${d.name.toLowerCase()} in ${g.field.toLowerCase()}, taken through every key step with the site's tools.`, depth, body, active: 'guides' }));
}

function guidesHub() {
  const depth = 1;
  for (const d of designs) if (!guideFor(d.slug)) errors.push(`No guide for design ${d.slug}`);
  const groups = designFamilies.map((f) => {
    const items = guides.filter((g) => designBySlug[g.design]?.family === f.id);
    if (!items.length) return '';
    return `<section class="gd-group" data-filter-group><h2 class="h-sm">${esc(f.title)}</h2><div class="grid three">${items.map((g) => { const d = designBySlug[g.design]; return `<a class="card feature gd-card" data-filter-item href="${rel(`guides/${g.slug}/`, depth)}"><span class="k">${esc(d.name)} · ${esc(g.field)}</span><h3>${esc(g.title)}</h3><span class="more">${g.steps.length} steps ${icon.right}</span></a>`; }).join('')}</div></section>`;
  }).join('');
  const body = `
<div class="wrap">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Guides</div>
    <div class="eyebrow">Guides</div>
    <h1>See your study design done.</h1>
    <p class="lede">${guides.length} made-up projects, one for every design, each in a different field.</p>
    ${qhelp('What is in each guide?', `<p>Every key step of the design: what the team did, the tool they used and its real result, and why. The numbers come from this site's own tools. The projects, teams and results are invented for teaching.</p><p>Want a study taken through all 14 steps instead? See the <a href="${rel('examples/', depth)}">two full walkthroughs</a>.</p>`)}
  </div>
  <section class="card block">
    <label class="filter"><span class="k">Find a guide</span><input type="search" placeholder="Type a design or a field, such as trial or surgery" data-filter-cards autocomplete="off"></label>
    <p class="soft small" data-filter-empty hidden>No guides match. Try the <a href="${rel('search/', depth)}">site search</a>.</p>
    ${groups}
  </section>
</div>`;
  write('guides', layout({ title: 'Guides', description: `${guides.length} made-up projects, one for every study design, each in a different field of medicine.`, depth, body, active: 'guides' }));
}

function templatesPage() {
  const depth = 1;
  const where = 'templates';
  const where2 = (t) => t.steps.map((k) => { const [base, slug] = k.split('/'); const pw = pathways.find((p) => p.base === base); const st = pw?.steps.find((x) => x.slug === slug); if (!st) errors.push(`Template ${t.id} names unknown step ${k}`); return st ? `<a href="${rel(`${k}/`, depth)}">${esc(st.title)}</a>` : ''; }).join(' · ');
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Templates</div>
    <div class="eyebrow">Templates</div>
    <h1>Fill-in templates for the writing every study needs.</h1>
    <p class="lede">Copy one, paste it into your document and replace everything in [square brackets]. Each template also sits on the step where you need it.</p>
  </div>
  <nav class="card flat block" aria-label="Templates on this page"><ul class="ticks prose">${templates.map((t) => `<li><a href="#tpl-${t.id}-box">${esc(t.name)}</a></li>`).join('')}</ul></nav>
  ${templates.map((t) => `<section class="card flat block">${tplHtml(t, where, depth, 'h2')}<p class="small soft">Used at: ${where2(t)}</p></section>`).join('')}
  ${closed('references', 'Where does this come from?', refsHtml([Refs.icmje, Refs.credit], depth, where), '2 sources').html}
</div>`;
  write('templates', layout({ title: 'Templates', description: 'Copy-ready templates: email to a supervisor, authorship agreement, budget, cover letter, response to reviewers and a plain-language summary.', depth, body, active: 'library', scripts: ['assets/learn.js'] }));
}

function practicePage() {
  const depth = 1;
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Practice</div>
    <div class="eyebrow">Practice</div>
    <h1>Read an abstract like a reviewer.</h1>
    <p class="lede">For each abstract, find the question, the outcome, the hypothesis and the design. These four answers tell you most of what you need to judge a paper, and they are the four things your own abstract must make clear.</p>
    <p class="callout warn" role="note">Both abstracts are made up for practice. They are not real studies.</p>
  </div>
  ${practice.map((p) => `<section class="card flat block practice" id="${p.id}"><h2>${esc(p.title)}</h2><blockquote class="abstract">${p.abstract.split(/(?=(?:Background|Objective|Methods|Results|Conclusion):)/).map((part) => { const m = /^(\w+):\s*(.*)$/s.exec(part.trim()); return m ? `<p><strong>${esc(m[1])}:</strong> ${esc(m[2])}</p>` : `<p>${esc(part)}</p>`; }).join('')}</blockquote>${mcqHtml(`practice/${p.id}`, p.title, p.questions)}</section>`).join('')}
  <section class="card flat block"><h2>Next</h2><p>Try the same four questions on a real abstract from your field. The <a href="${rel('designs/', depth)}">design pages</a> link to PubMed searches for each design.</p></section>
</div>`;
  write('practice', layout({ title: 'Practice: read a paper', description: 'Two made-up abstracts with questions on the research question, primary outcome, hypothesis and study design.', depth, body, active: 'library', scripts: ['assets/learn.js'] }));
}


function whereAmIPage() {
  const depth = 1;
  const data = pathways.map((pw) => ({ base: pw.base, name: pw.name, timeline: rel('tools/timeline/', depth), steps: pw.steps.map((st, i) => { const key = `${pw.base}/${st.slug}`; const k = kit[key] || {}; return { key, n: no(pw, i), title: st.title, href: rel(`${pw.base}/${st.slug}/`, depth), weeks: k.weeks || [1, 2], must: (k.must || []).map(([m, why]) => [m, why]) }; }) }));
  const group = (pw) => `<fieldset class="where-pw" data-where-pw="${pw.base}"${pw.base === 'journey' ? '' : ' hidden'}><legend class="sr">${esc(pw.name)}</legend><ol class="where-list" role="list">${pw.steps.map((st, i) => {
    const key = `${pw.base}/${st.slug}`;
    return `<li class="where-item" data-key="${key}"><span class="n" aria-hidden="true">${no(pw, i)}</span><div class="where-body"><p class="where-t"><a href="${rel(`${pw.base}/${st.slug}/`, depth)}">${esc(st.title)}</a></p><p class="where-ask">${esc(kit[key]?.ask || '')}</p><p class="where-state small" data-where-state>Not started</p><div class="btns"><button type="button" class="btn btn-line btn-sm" data-where-done aria-label="Mark step ${no(pw, i)} done: ${esc(st.title)}">Yes, mark every subtask done</button></div></div></li>`;
  }).join('')}</ol></fieldset>`;
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Where am I?</div>
    <div class="eyebrow">Where am I?</div>
    <h1>Find your step, even if you worked out of order.</h1>
    <p class="lede">Each step shows how many of its subtasks are ticked. If your group finished a step before using this site, say so here and its subtasks are ticked for you. You will see the step you are on, what you skipped that matters, and how much time is left.</p>
  </div>
  <div data-where>
    <section class="card flat block">
      <div class="fit-box fit-box-sm" data-fit-box><div class="fit-row">${fitSelect()}<p class="fit-sum small soft" data-fit-sum>Pick your study design and steps you do not need are left out of the count.</p></div></div>
      <label class="f"><span>Your project is</span><select data-where-select>${pathways.map((pw) => `<option value="${pw.base}">${pw.base === 'journey' ? 'An original study (survey, cohort, trial…)' : 'A systematic review'}</option>`).join('')}</select></label>
      ${pathways.map(group).join('')}
      
    </section>
    <section class="card flat block where-result" aria-live="polite"><h2>Where you are</h2><div data-where-out><p class="soft">Turn on JavaScript to see where you are.</p></div></section>
  </div>
  <script type="application/json" data-where-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</div>`;
  write('where-am-i', layout({ title: 'Where am I?', description: 'See which research step you are on, what you skipped and how much time is left.', depth, body, active: 'progress', scripts: ['assets/work.js'] }));
}

function teamPage() {
  const depth = 1;
  const data = { pathways: pathways.map((pw) => ({ base: pw.base, name: pw.name, steps: pw.steps.map((st, i) => ({ key: `${pw.base}/${st.slug}`, n: no(pw, i), title: st.title, href: rel(`${pw.base}/${st.slug}/`, depth) })) })), roles: teamRoles };
  const roleCards = teamRoles.map((r) => `<div class="team-role-card"><p><span class="role-chip r-${r.id}">${esc(r.name)}</span></p><p class="small soft">${esc(r.who)}</p><ul class="ticks small">${r.can.map((t) => `<li>${esc(t)}</li>`).join('')}</ul><ul class="ticks crosses small">${r.cannot.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`).join('');
  const help = `${qhelp('How do teams work without accounts?', `<p>The team is kept in your browser. The leader makes it, adds people and sends each one an <strong>invite code</strong>. When someone pastes their code here, they get the team as that person. After working, people send the <strong>team file</strong> back and the leader opens it: both copies are merged, so nobody loses work.</p><p>The leader gives each step and task to people, each with a role on it: <strong>responsible</strong>, <strong>helper</strong>, <strong>checker</strong> or <strong>advisor</strong>. Tasks move between Not started, In progress, Stuck and Done. On tasks the leader marks, a move waits for the leader to approve it.</p><p>When sign-in is connected later, the same team moves online and these steps go away.</p>`)}
${qhelp('Who should be the supervisor?', `<p>A doctor, senior researcher or methods expert who checks the work. Only the supervisor can approve a step, so nobody marks their own work as reviewed. A team without a supervisor can still run: the leader closes steps without review.</p>`)}`;
  const body = `
<div class="read">
  <div class="page-head">
    <div class="crumbs"><a href="${rel('', depth)}">Home</a> / Team</div>
    <div class="eyebrow">Team</div>
    <h1>Run your research as a team.</h1>
    <p class="lede">Give each step to someone, send it for review and get a supervisor's sign-off.</p>
    ${help}
  </div>
  <div data-team>
    <p class="tool-status team-status" data-team-status role="status" aria-live="polite"></p>
    <div data-team-switch></div>
    <details class="block card flat fold" data-team-start open><summary><h2>Start or join a team</h2></summary><div class="fold-body">
      <div class="team-start">
        <form class="team-add" data-team-create>
          <h3>Start a team</h3>
          <label class="f"><span>Team name</span><input type="text" name="name" maxlength="80" required placeholder="For example: Vitamin D in ICU"></label>
          <label class="f"><span>The project in one line (optional)</span><input type="text" name="project" maxlength="200"></label>
          <label class="f"><span>The project is</span><select name="pathway"><option value="journey">An original study (survey, cohort, trial…)</option><option value="systematic-review">A systematic review</option></select></label>
          <div class="f-row"><label class="f"><span>Your name</span><input type="text" name="you" maxlength="80" required autocomplete="off"></label><label class="f"><span>You are the</span><select name="role"><option value="leader">Leader</option><option value="supervisor">Supervisor</option></select></label></div>
          <label class="f"><span>Your title (optional)</span><input type="text" name="title" maxlength="80" placeholder="For example: Intern, or Consultant cardiologist"></label>
          <div class="btns"><button type="submit" class="btn btn-dark btn-sm">Start the team</button></div>
        </form>
        <form class="team-add" data-team-join>
          <h3>Join a team</h3>
          <label class="f"><span>Paste your invite code or the team file</span><textarea rows="4" placeholder="RSTEAM1.…"></textarea></label>
          <div class="btns"><button type="submit" class="btn btn-dark btn-sm">Join</button><label class="btn btn-line btn-sm file-btn">Open a team file<input type="file" accept=".json,application/json" data-team-file hidden></label></div>
          <p class="small soft">Opening a newer copy of a team you already have merges the changes in.</p>
        </form>
      </div>
    </div></details>
    <div data-team-app></div>
  </div>
  <section class="block card flat team-intro"><h2>Who does what</h2><div class="team-roles">${roleCards}</div>
    <h3>Roles on a step or task</h3><p class="small soft">On top of their team role, each person gets a role on every step or task they are on.</p><ul class="pp-list part-defs">${teamParts.map((x) => `<li><span class="part-chip p-${x.id}">${esc(x.name)}</span> ${esc(x.d)}</li>`).join('')}</ul></section>
  <p class="small soft">There is no sign-in yet, so anyone with the team file can read it and pick any name in it. Keep patient details out of the team.</p>
  <script type="application/json" data-team-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</div>`;
  write('team', layout({ title: 'Team', description: 'Create a research team, give each step to a member, send work for review and get a supervisor to approve it and sign off the project.', depth, body, active: 'team', scripts: ['assets/team.js'] }));
}

function progressPage() {
  const depth = 1;
  const stepList = (pw) => `<h3>${esc(pw.name)}</h3><ol class="prog-list">${pw.steps.map((st, i) => `<li data-pkey="${pw.base}/${st.slug}"><a href="${rel(`${pw.base}/${st.slug}/`, depth)}"><span class="n">${no(pw, i)}</span>${esc(st.title)}</a><span class="st">Not started</span></li>`).join('')}</ol>`;
  const testList = `<ol class="prog-list">${designs.filter((d) => selfTests[d.slug]).map((d) => `<li data-tkey="designs/${d.slug}"><a href="${rel(`designs/${d.slug}/`, depth)}#self-test">${esc(d.name)}</a><span class="st">Not tried</span></li>`).join('')}${practice.map((p) => `<li data-tkey="practice/${p.id}"><a href="${rel('practice/', depth)}#${p.id}">${esc(p.title)}</a><span class="st">Not tried</span></li>`).join('')}</ol>`;
  const body = `
<div class="wrap progress-page">
  <div class="page-head">
    <h1>Progress</h1>
    <p class="lede">Steps, tasks and self-tests saved in this browser.</p>
    ${qhelp('When does a step count as done?', '<p>A step counts as done when every task is ticked. Self-tests count as passed at three in four.</p>')}
  </div>
  <div data-progress>
    <p class="sr" data-progress-sum role="status">Turn on JavaScript to see your progress.</p>
    <div class="progress-stats">
      ${[['steps', 'Steps done'], ['tasks', 'Tasks done'], ['tests', 'Self-tests passed']].map(([kind, label]) => `<section class="card stat"><h2>${label}</h2><strong data-progress-value="${kind}">0</strong><span class="track" aria-hidden="true"><i data-progress-bar="${kind}"></i></span></section>`).join('')}
    </div>
    <section class="card flat block"><h2>Steps</h2>${pathways.map(stepList).join('')}</section>
    <section class="card flat block" id="project-file"><h2>Your project file</h2>
      ${qhelp('Why save a project file?', '<p>Your subtask ticks, written work, owners and self-tests live in this browser. Save them to keep them safe, to carry on from another device, or to share with your supervisor.</p>')}
      <div class="drive" data-drive>
        <h3>Google Drive</h3>
        ${qhelp('What does it save, and what can it see?', '<p>Two files in a <strong>researchsteps</strong> folder in your Drive: a document anyone can read, and a data file to load back. The site can only see files it made, nothing else in your Drive.</p>')}
        <div class="btns"><button type="button" class="btn btn-dark btn-sm" data-drive-save>Save to Google Drive</button><button type="button" class="btn btn-line btn-sm" data-drive-load>Load from Google Drive</button></div>
        <p class="small tool-warn" data-drive-off hidden>Google Drive is not switched on for this copy of the site yet. The site owner adds a Google sign-in key once. Until then, use a backup file below.</p>
        <p class="tool-status" data-drive-status role="status"></p>
      </div>
      <h3>Without Google</h3>
      <div class="btns"><button type="button" class="btn btn-line btn-sm" data-download data-export>Download a backup file</button><label class="btn btn-line btn-sm file-btn">Restore from a backup file<input type="file" accept="application/json,.json" data-import></label><button type="button" class="btn btn-line btn-sm" data-copy-all>Copy everything as text</button></div>
      <p class="tool-status" data-file-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div>
    </section>
    <section class="card flat block" id="use-ai"><h2>Use your AI</h2>
      ${qhelp('How does this work without an API key?', `<ol class="prose">
        <li><strong>One step at a time.</strong> Every step has a <em>Use your AI</em> box with ready-made prompts. Pick one, press Copy, and paste it into a new chat in Claude, ChatGPT or Gemini.</li>
        <li><strong>The whole project.</strong> Press the button below and paste the result into a chat. Or save to Google Drive above and, if your AI can read Google Drive, ask it to review your <em>researchsteps – my project</em> document.</li>
        <li><strong>Say what it did.</strong> Add each use to the AI use log on the step. The writing and submission steps turn the log into your AI-use statement.</li>
      </ol>`)}
      ${aiToolSelect()}
      ${privacyHtml()}
      <div class="btns"><button type="button" class="btn btn-dark btn-sm" data-claude-all data-ai-guard>Copy a whole-project review request</button></div>
      <p class="tool-status" data-claude-status role="status"></p><div class="tool-code"><textarea readonly aria-label="Text to copy"></textarea></div>
      ${qhelp('Can an AI connect to the site directly?', '<p>Not yet. A researchsteps connector for Claude and ChatGPT is planned. It needs accounts and a small online server first.</p>')}
    </section>
    <section class="card flat block"><h2>Self-tests and practice</h2>${testList}<div class="btns"><button type="button" class="btn btn-line btn-sm" data-tests-clear>Clear self-test results</button></div><p class="small soft">To clear step ticks, use Reset progress on the <a href="${rel('journey/', depth)}">research journey</a> or <a href="${rel('systematic-review/', depth)}">systematic review</a> page.</p></section>
  </div>
</div>`;
  const pdata = pathways.map((pw) => ({ name: pw.name, steps: pw.steps.map((st, i) => { const key = `${pw.base}/${st.slug}`; return { key, n: no(pw, i), title: st.title, output: kit[key]?.output?.name || '', subs: (kit[key]?.subtasks || []).map((x) => ({ id: x.id, t: x.t.replace(/[*]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') })) }; }) }));
  const withData = body.replace(/<\/div>\s*$/, `  <script type="application/json" data-project-data>${JSON.stringify(pdata).replace(/</g, '\\u003c')}</script>\n</div>`);
  write('progress', layout({ title: 'My progress', description: 'Your steps, subtasks and saved work, with Google Drive save and load.', depth, body: withData, active: 'progress', scripts: ['assets/learn.js', 'assets/config.js', 'assets/drive.js', 'assets/ai-text.js', 'assets/ai.js'] }));
}

// ---------- library: one page that leads to everything you read rather than do ----------
function libraryPage() {
  const depth = 1;
  const tile = ([href, title, summary], category) => `<a class="tile card library-tile" data-library-tile href="${rel(href, depth)}"><small>${esc(category)}</small><strong>${esc(title)}</strong><span class="s">${esc(summary)}</span><span class="pill">Open ${icon.arrow}</span></a>`;
  const groups = [
    ['Pathways', [['journey/', 'Research journey', 'From the first team agreement to the published paper.'], ['systematic-review/', 'Systematic review pathway', 'From the question to reporting the review.'], ['where-am-i/', 'Where am I?', 'Find your next step and the time left.']]],
    ['Study designs', [['designs/', 'Study designs', 'Compare designs and find one that fits your question.'], ['guides/', 'Guides by study design', 'Follow an example for each design.'], ['examples/', 'Worked examples', 'See two studies through from start to finish.'], ['reporting-guidelines/', 'Reporting guidelines', 'Find the checklist and appraisal tool for your design.']]],
    ['Tools and templates', [['tools/', 'Tools', 'Sample size, PICO, PRISMA flow, literature search and more.'], ['templates/', 'Templates', 'Fill-in templates from the first email to the reply to reviewers.'], ['practice/', 'Practice: read a paper', 'Find the question, outcome and design in two abstracts.'], ['glossary/', 'Glossary', 'Research words in plain language.']]],
    ['About', [['about/', 'About this guide', 'Who it is for and what it covers.'], ['credits/', 'Credits', 'The open-source projects used here.'], ['search/', 'Search the guide', 'Search inside every page of the guide.']]],
  ];
  const body = `
<div class="wrap library-page" data-library>
  <div class="page-head"><h1>Library</h1></div>
  <div class="library-filters" data-library-filters hidden>
    <label class="f"><span class="sr">Search the library</span><input type="search" placeholder="Search the library" data-library-search></label>
    <div class="sw library-switch" role="group" aria-label="Library categories">
      ${['All', ...groups.map(([name]) => name)].map((name) => `<button type="button" data-library-filter="${esc(name)}" aria-pressed="${name === 'All'}">${esc(name)}</button>`).join('')}
    </div>
  </div>
  <section class="card black library-pick" data-library-picked hidden>
    <div><h2>For your study design</h2><p data-library-design></p></div>
    ${designs.map((d) => `<a class="pill" data-library-design-link="${d.slug}" href="${rel('designs/' + d.slug + '/', depth)}" hidden>Open design guide ${icon.right}</a>`).join('')}
  </section>
  ${groups.map(([category, items]) => `<section class="section tight" data-library-category="${esc(category)}"><h2 class="h-sm">${esc(category)}</h2><div class="grid library-grid">${items.map((item) => tile(item, category)).join('')}</div></section>`).join('')}
  <p class="card" role="status" data-library-empty hidden>No matches. <a href="${rel('search/', depth)}" data-library-full-search>Search every page</a>.</p>
</div>`;
  write('library', layout({ title: 'Library', description: 'Study designs, guides, worked examples, tools, templates, reporting guidelines and the glossary.', depth, body, active: 'library', scripts: ['assets/library.js'] }));
}

function notFound() {
  // GitHub Pages serves /404.html for missing paths; use absolute-free links via the repo base.
  const base = site.basePath;
  const html = layout({ title: 'Page not found', depth: 0, body: `<div class="read"><div class="page-head"><div class="eyebrow">404</div><h1>This page isn't here.</h1><p class="lede">The link may be old. Try the <a href="${base}">home page</a> or the <a href="${base}journey/">research journey</a>.</p></div></div>` })
    .replaceAll('href="./', `href="${base}`).replaceAll('src="./', `src="${base}`).replaceAll('"h":"./', `"h":"${base}`).replace('"search":"./', `"search":"${base}`).replace('"root":"./', `"root":"${base}`);
  writeFileSync(join(out, '404.html'), html);
}

// ---------- run ----------
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'assets'), { recursive: true });
cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
writeFileSync(join(out, '.nojekyll'), '');

// Hover definitions: short plain-text versions of the glossary.
const stripMd = (t) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*?/g, '');
const shortDef = (t) => { const x = stripMd(t); if (x.length <= 170) return x; const cut = x.slice(0, 170); return cut.slice(0, cut.lastIndexOf(' ')) + '…'; };
const SKIP_TERMS = new Set(['Case', 'Control', 'Protocol', 'Power', 'Exposure', 'Bias', 'Sensitivity']);
const termNames = (t) => {
  if (t === 'Institutional review board (IRB) or ethics committee') return ['ethics committee', 'institutional review board'];
  if (t === 'Type I and type II error') return ['type I error', 'type II error'];
  const m = /^(.*?) \((.*)\)$/.exec(t);
  return m ? [m[1], m[2]] : [t];
};
const termData = glossary.filter((g) => !SKIP_TERMS.has(g.t)).map((g) => ({ n: termNames(g.t), d: shortDef(g.d) }));
{
  const data = { names: {}, home: {}, fit: {}, subs: {}, steps: {} };
  for (const pw of pathways) for (const st of pw.steps) { const key = `${pw.base}/${st.slug}`; data.subs[key] = subIds(key); data.steps[key] = { t: st.title, n: no(pw, pw.steps.indexOf(st)), w: timelineWeights[pw.base][st.slug] }; }
  for (const d of designs) {
    data.names[d.slug] = d.name;
    data.home[d.slug] = homeOf(d.slug);
    data.fit[d.slug] = {};
    for (const pw of pathways) {
      const m = {};
      for (const st of pw.steps) { const e = fitOf(d.slug, pw.base, st.slug); if (e) m[st.slug] = e[0] === 'change' ? ['change', e[1]] : [e[0]]; }
      data.fit[d.slug][pw.base] = m;
    }
  }
  writeFileSync(join(out, 'assets', 'fit-data.js'), `window.RS_FIT = ${JSON.stringify(data).replace(/</g, '\\u003c')};\n`);
}
writeFileSync(join(out, 'assets', 'terms-data.js'), `window.RS_TERMS = ${JSON.stringify(termData).replace(/</g, '\\u003c')};\n`);

// What the search box can jump to besides the steps: loaded once, the first time search is opened.
{
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const md = (t) => stripMd(String(t || ''));
  const at = (h) => (EXPLICIT ? h.replace(/\/(#|$)/, '/index.html$1') : h);
  const groups = [
    ['Tools', tools.map((t) => ({ t: t.name, s: md(t.short), h: `tools/${t.slug}/` }))],
    ['Reference', [['templates/', 'Templates', 'Emails, agreements, plans, letters and statements to copy'], ['glossary/', 'Glossary', 'Research words in plain language'], ['reporting-guidelines/', 'Reporting guidelines', guidelines.map((g) => g.reporting).join(' ')], ['guides/', 'Guides by study design', 'An example project for each design'], ['examples/', 'Worked examples', 'Two studies from start to finish'], ['practice/', 'Practice: read a paper', 'Questions on two abstracts'], ['designs/', 'Study design finder', 'Find your study design in a few questions'], ['tools/', 'Tools', 'Every calculator and planner'], ['progress/#project-file', 'Backup file and Google Drive', 'Save or restore a copy of your work'], ['start/', 'Set up my project', 'Idea, question, study design and submit date']].map(([h, t, k]) => ({ t, s: k.length > 90 ? 'Which checklist fits your design' : k, k, h }))],
    ['Study designs', designs.map((d) => ({ t: d.name, s: md(d.summary), k: (guidelines.find((g) => g.design.includes(`@design:${d.slug})`))?.reporting || ''), h: `designs/${d.slug}/` }))],
    ['Templates', templates.map((t) => ({ t: t.name, s: md(t.when), h: `templates/#tpl-${t.id}-box` }))],
    ['Tasks', pathways.flatMap((pw) => pw.steps.flatMap((st, i) => (kit[`${pw.base}/${st.slug}`]?.subtasks || []).map((x) => ({ t: taskTitle(x), s: `${pw.base === 'journey' ? 'Step' : 'Review step'} ${no(pw, i)} · ${st.title}`, h: `${pw.base}/${st.slug}/#sub-${x.id}` }))))],
    ['Words', glossary.map((g) => ({ t: g.t, s: shortDef(g.d), h: `glossary/#${slug(g.t)}` }))],
  ];
  writeFileSync(join(out, 'assets', 'find-data.js'), `window.RS_FIND = ${JSON.stringify(groups.map(([n, list]) => [n, list.map((x) => ({ ...x, h: at(x.h) }))])).replace(/</g, '\\u003c')};\n`);
}

// ---------- start, calendar and paper: the v2 screens on the work saved in this browser ----------
function startPage() {
  const depth = 1;
  const tabs = ['Idea', 'Question', 'Design'];
  const part = (i, small, big, inner) => `<div data-start-step="${i}"${i ? ' hidden' : ''}><p class="small soft start-of">${small}</p><p class="big" tabindex="-1">${big}</p>${inner}</div>`;
  const box = (k, label, hint) => `<label class="f"><span>${label}</span><input type="text" data-start-${k} placeholder="${hint}" autocomplete="off"></label>`;
  const sum = [['idea', 'Idea'], ['question', 'Question'], ['design', 'Design'], ['due', 'Submit by']].map(([k, l]) => `<div class="sum" data-start-sum="${k}"><span class="cdot"></span><span><b>${l}</b><span>Not yet</span></span></div>`).join('');
  const body = `<div class="wrap" data-start-page ${pageRoot(depth)}>
  <div class="page-head title-row"><h1>Start a project</h1><span class="pill still" data-start-left role="status">About 3 min left</span></div>
  <p class="callout" data-start-has hidden>You already have work saved here. It stays as it is: this only sets your design and dates, and fills boxes you left empty.</p>
  <div class="split split-start">
    <section class="card flat block" aria-label="Your answers">
      <div class="sw" role="group" aria-label="Steps">${tabs.map((t, i) => `<button type="button" data-start-tab="${i}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>
      ${part(0, 'Step 1 of 3 · Your idea', 'Type it the way you would say it to a friend. Half an idea is fine.', `<label class="f"><span>Your idea or question</span><textarea rows="4" data-start-idea></textarea></label><div class="finer"><span class="small soft">Stuck? Try:</span>${['Burnout in interns', 'Vitamin D in ICU patients', 'Hand hygiene on our wards'].map((t) => `<button type="button" class="pill" data-start-try>${t}</button>`).join('')}</div>`)}
      ${part(1, 'Step 2 of 3 · Shape it into a question (PICO)', 'Who, what, compared with what, and what result?', `<div class="pico">${box('p', 'Who', 'e.g. medical students')}${box('x', 'What: an exposure or a treatment', 'e.g. poor sleep')}${box('c', 'Compared with what', 'e.g. good sleep')}${box('o', 'What result', 'e.g. exam score')}</div><p class="qbox" data-start-question hidden><small>Your question</small><span></span></p>`)}
      ${part(2, 'Step 3 of 3 · Likely study design', 'A few quick questions', `<div data-start-finder></div><details class="qhelp"><summary>I already know my design</summary><div class="qhelp-body"><label class="f"><span>My study design</span><select data-start-known><option value="">Not chosen yet</option>${designFamilies.map((f) => { const ds = designs.filter((d) => d.family === f.id); return ds.length ? `<optgroup label="${esc(f.name)}">${ds.map((d) => `<option value="${d.slug}">${esc(d.name)}</option>`).join('')}</optgroup>` : ''; }).join('')}</select></label></div></details><label class="f start-due"><span>When do you want to submit? (you can skip this)</span><input type="date" data-start-due></label>`)}
      <div data-start-step="3" hidden><p class="small soft start-of">Done</p><p class="big" tabindex="-1" data-start-ready>Your project is ready.</p><div class="btns"><a class="btn btn-dark" data-start-open href="${rel('journey/', depth)}">Open my first task ${icon.right}</a><a class="btn btn-line" data-start-route href="${rel('journey/', depth)}">See my route</a></div></div>
      <div class="start-nav" data-start-nav><button type="button" class="pill" data-start-back disabled>← Back</button><span class="small soft" data-start-why></span><button type="button" class="btn btn-dark" data-start-next>Next →</button></div>
    </section>
    <section class="card black block"><h2>Your project so far</h2>${sum}<h3>Where it is kept</h3><p class="small">In this browser only. Save a copy from Progress at any time.</p></section>
  </div>
  <script type="application/json" data-start-quiz>${JSON.stringify({ nodes: designQuiz }).replace(/</g, '\\u003c')}</script>
</div>`;
  write('start', layout({ title: 'Start a project', description: 'Turn an idea into a question, a study design and a dated plan in three short steps.', depth, body, active: 'home', scripts: ['assets/plan.js', 'assets/start.js'] }));
}
function calendarPage() {
  const depth = 1;
  const body = `<div class="wrap" data-calendar ${pageRoot(depth)}>
  <div class="page-head title-row"><h1>Calendar</h1><div class="btns"><button type="button" class="pill" data-cal-export hidden>Export timeline</button><button type="button" class="btn btn-dark" data-cal-add>+ Add event</button></div></div>
  <details class="block card flat fold" data-cal-setup open><summary><h2>Your dates</h2><span class="hint" data-cal-setup-line>When do you want to submit?</span></summary><div class="fold-body">
    <form class="cal-form" data-cal-form novalidate><label class="f"><span>Start</span><input type="date" name="start"></label><label class="f"><span>Submit the paper by</span><input type="date" name="end"></label><button type="submit" class="btn btn-dark">Make my plan</button></form>
    <p class="tool-status" data-cal-form-status role="status"></p>
    <p class="small soft">Every step gets a share of the time that fits your study design. Change the weeks of one step in the <a href="${rel('tools/timeline/', depth)}">timeline planner</a>.</p>
  </div></details>
  <p class="callout cal-warn" data-cal-warn hidden><span></span> <button type="button" class="pill" data-cal-refresh>Plan the rest from today</button></p>
  <div class="sw cal-tabs" role="group" aria-label="View"><button type="button" data-cal-tab="month" aria-pressed="true">Month</button><button type="button" data-cal-tab="timeline" aria-pressed="false">Timeline</button></div>
  <div class="split split-cal" data-cal-view="month">
    <section class="card flat block"><div class="cal-head"><h2 data-cal-label aria-live="polite">Month</h2><div class="btns"><button type="button" class="round" data-cal-move="-1" aria-label="Previous month">‹</button><button type="button" class="pill" data-cal-today>Today</button><button type="button" class="round" data-cal-move="1" aria-label="Next month">›</button></div></div><div class="days" data-cal-days></div></section>
    <div><section class="card flat block" aria-live="polite"><h2 data-cal-day-title>Today</h2><div data-cal-day-list></div></section>
    <section class="card black block"><h2>Deadlines ahead</h2><p class="small">Steps and submissions</p><div data-cal-next></div></section></div>
  </div>
  <section class="card flat block" data-cal-view="timeline" hidden><h2>Steps on the calendar</h2><p class="small soft">Drag a step to move it. Steps that follow move too. Arrow keys move one week.</p><div class="scroll" data-cal-lanes tabindex="0" role="group" aria-label="Timeline"></div></section>
  <dialog class="task-dialog" data-cal-dialog aria-labelledby="cal-add-h"><form class="task-dialog-main" novalidate><div class="task-dialog-head"><h2 id="cal-add-h">Add an event</h2><button type="button" class="round" data-cal-shut aria-label="Close">${icon.close}</button></div><label class="f"><span>What is it?</span><input type="text" name="t" maxlength="120" autocomplete="off" placeholder="e.g. Meeting with my supervisor"></label><label class="f"><span>Date</span><input type="date" name="d"></label><p class="tool-status" data-cal-event-status role="status"></p><div class="task-dialog-actions"><button type="submit" class="btn btn-dark">Add event</button></div></form></dialog>
</div>`;
  write('calendar', layout({ title: 'Calendar', description: 'Your steps, deadlines and events on a month view and a timeline you can drag.', depth, body, active: 'calendar', scripts: ['assets/plan.js', 'assets/calendar.js'] }));
}
function paperPage() {
  const depth = 1;
  for (const sec of paperSections) for (const [base, list] of [['journey', sec.journey], ['systematic-review', sec.review]]) for (const [st, id] of list) if (!subIds(`${base}/${st}`).includes(id)) errors.push(`Paper section ${sec.id} names unknown task ${base}/${st} ${id}`);
  const items = {};
  for (const g of new Set(Object.values(paperChecklist))) items[g] = pathways.flatMap((pw) => pw.steps.flatMap((st) => (detailSteps[`${pw.base}/${st.slug}`]?.items || []).filter((x) => x.g === g).map((x) => ({ n: String(x.n), t: x.t, k: `${pw.base}/${st.slug}` })))).filter((x) => (g === 'PRISMA 2020') === x.k.startsWith('systematic-review/'));
  const reporting = Object.fromEntries(designs.map((d) => [d.slug, (d.facts || []).find((f) => f.k === 'Reporting')?.v || '']));
  const data = { sections: paperSections.map((x) => ({ id: x.id, name: x.name, target: x.target, journey: x.journey, 'systematic-review': x.review })), checklist: paperChecklist, items, reporting };
  const body = `<div class="wrap" data-paper ${pageRoot(depth)}>
  <div class="page-head title-row"><h1>Paper</h1><div class="btns"><button type="button" class="pill" data-paper-out="copy" disabled>Copy ready work</button><button type="button" class="btn btn-dark" data-paper-out="word" disabled>Download for Word</button></div></div>
  <section class="card black block gdoc"><span class="gicon">${icon.paper}</span><div><h2 data-paper-title>My research · manuscript</h2><p class="small" data-paper-sum>Built from the tasks you finished in this browser.</p><p class="small" data-paper-empty hidden>Write in a task and mark it done, and its text appears here in the right section.</p></div></section>
  <div class="split split-paper">
    <section class="card flat block"><h2>Sections</h2><p class="small soft">Pick a section to see what goes in it.</p><div data-paper-sections></div></section>
    <div>
      <section class="card flat block" data-paper-section aria-live="polite"><h2 data-paper-name>Methods</h2><p class="small soft">What goes in, from your subtasks</p><div data-paper-items></div></section>
      <section class="card flat block"><h2>Reporting checklist</h2><div data-paper-check></div></section>
      <section class="card flat block"><h2>AI-use disclosure</h2><p class="small disc" data-paper-ai></p></section>
    </div>
  </div>
  <script type="application/json" data-paper-data>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
</div>`;
  write('paper', layout({ title: 'Paper', description: 'Your finished tasks, put under the section of the paper they belong to, ready to copy or download.', depth, body, active: 'paper', scripts: ['assets/ai-text.js', 'assets/paper.js'] }));
}

function buildAll() {
  searchDocs.length = 0;
  homePage();
  startPage();
  calendarPage();
  paperPage();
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
  templatesPage();
  libraryPage();
  practicePage();
  progressPage();
  whereAmIPage();
  teamPage();
  glossaryPage();
  examplesHub();
  examples.forEach(examplePage);
  guidesHub();
  guides.forEach(guidePage);
  notFound();
  searchPage();
}
buildAll();

if (errors.length) {
  console.error(`Build finished with ${errors.length} problem(s):\n- ` + errors.join('\n- '));
  process.exit(1);
}
const count = 1 + pathways.reduce((n, p) => n + 1 + p.steps.length, 0) + 1 + designs.length + 4 + 2 + tools.length + 1 + examples.length + 1 + guides.length + 9;
console.log(`Built ${count} pages into docs/`);
