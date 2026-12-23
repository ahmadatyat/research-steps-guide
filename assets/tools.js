/* researchsteps. tools: literature search, sample size, PRISMA 2020 flow diagram, PICO builder, risk-of-bias chart, 2×2 table, timeline planner.
   Runs in the browser only. Inputs are saved in this browser (localStorage). Only the literature search sends anything: your search words, to PubMed, Europe PMC and OpenAlex, when you press Search. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var load = function (k, dflt) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? dflt : v; } catch (e) { return dflt; } };
  var save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { document.dispatchEvent(new CustomEvent('rs-save-failed')); } };
  var num = function (v) { var n = parseFloat(v); return isFinite(n) ? n : NaN; };
  var fmt = function (n) { return isFinite(n) ? Math.round(n).toLocaleString('en-US') : '–'; };
  // Inside a preview frame the browser blocks downloads and printing. The page marks itself so the CSS can swap
  // those buttons for Copy SVG code.
  var framed = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  if (framed) d.documentElement.classList.add('framed');

  // Bring the result into view and flash it, so a press of Calculate always shows something happen.
  function reveal(root) {
    var res = $('.tool-result', root);
    if (!res) return;
    res.classList.remove('flash');
    void res.offsetWidth;
    res.classList.add('flash');
    var r = res.getBoundingClientRect ? res.getBoundingClientRect() : null;
    var vh = window.innerHeight || 0;
    if (r && vh && (r.top < 120 || r.top > vh * 0.6) && res.scrollIntoView) {
      try { res.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { res.scrollIntoView(); }
    }
  }
  function status(root, msg) {
    var el = $('[data-status]', root);
    if (!el) return;
    el.textContent = msg;
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.textContent = ''; }, 2500);
  }

  function fill(form, state) {
    $$('[name]', form).forEach(function (el) {
      if (state[el.name] != null) { if (el.type === 'checkbox') el.checked = !!state[el.name]; else el.value = state[el.name]; }
    });
  }
  function clear(form) {
    $$('[name]', form).forEach(function (el) {
      if (el.type === 'checkbox') el.checked = false;
      else if (el.tagName === 'SELECT') el.selectedIndex = Math.max(0, $$('option', el).findIndex(function (o) { return o.defaultSelected; }));
      else el.value = '';
    });
  }
  // example: values that show the tool working the first time it opens (nothing saved yet).
  // emptyOnReset: Clear empties every box (PRISMA, PICO); otherwise Reset goes back to the defaults.
  function bindForm(form, key, onChange, example, emptyOnReset) {
    var root = form.closest('[data-tool]') || form;
    var saved = load(key, null);
    var read = function () {
      var o = {};
      $$('[name]', form).forEach(function (el) { o[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
      return o;
    };
    if (example) fill(form, example);
    var opening = JSON.stringify(read());
    root._isOwn = function () { return JSON.stringify(read()) !== opening; };
    if (saved) fill(form, saved);
    var run = function () { var o = read(); save(key, o); onChange(o); };
    form.addEventListener('input', run);
    form.addEventListener('change', run);
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); reveal(root); });
    var reset = $('[data-tool-reset]', form);
    if (reset) reset.addEventListener('click', function () { form.reset(); if (emptyOnReset) clear(form); run(); });
    var ex = $('[data-tool-example]', form);
    if (ex) ex.addEventListener('click', function () { form.reset(); if (example) { clear(form); fill(form, example); } run(); reveal(root); });
    run();
  }

  // Puts a tool's result into the box of the task it is for, under whatever is written there. Undo takes it out again.
  // The example numbers a tool opens with are never saved as the student's own work.
  function keepButton(root, target, getText) {
    var btn = $('[data-tool-keep]', root), RS = window.RS, F = window.RS_FIT;
    if (!btn || !RS || !RS.toast) return;
    btn.addEventListener('click', function () {
      var to = target(), text = getText();
      if (!root._isOwn()) { status(root, 'These are the example values. Type your own first.'); return; }
      if (!text) { status(root, 'Fill in the boxes first.'); return; }
      var before = RS.store.get('sub', {}), all = RS.store.get('sub', {}) || {}, step = all[to[0]] = all[to[0]] || {}, m = step[to[1]] = step[to[1]] || {};
      if ((m.t || '').indexOf(text) >= 0) { status(root, 'It is already in your task.'); return; }
      m.t = (m.t ? m.t.trim() + '\n\n' : '') + text;
      if (RS.store.set('sub', all) === false) return;
      d.dispatchEvent(new CustomEvent('rs-sync'));
      var up = root.getAttribute('data-root');
      RS.toast('Saved in step ' + F.steps[to[0]].n + '.', { link: { t: 'Open the task', h: up + to[0] + '/' + root.getAttribute('data-index') + '#sub-' + to[1] }, undo: function () { RS.putBack('sub', before); } });
    });
  }

  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'image/svg+xml' });
    var a = d.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    d.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  // Copy from a click. If the browser refuses, show the text selected in a box so it can be copied by hand.
  function copy(text, btn, root) {
    var box = root && $('.tool-code', root);
    var ta = box && $('textarea', box);
    var done = function () {
      if (box) box.classList.remove('open');
      var t = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', t);
      btn.textContent = 'Copied';
      if (root) status(root, 'Copied. Paste it where you need it.');
      setTimeout(function () { btn.textContent = t; }, 1400);
    };
    var manual = function () {
      if (!ta) return;
      ta.value = text;
      box.classList.add('open');
      d.documentElement.classList.add('framed');
      try { ta.focus(); ta.select(); } catch (e) { /* */ }
      status(root, 'Copying is blocked here. The text is selected below: press Ctrl+C (or Cmd+C).');
    };
    var fallback = function () {
      var t = d.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      d.body.appendChild(t); t.select();
      var ok = false;
      try { ok = d.execCommand('copy'); } catch (e) { ok = false; }
      t.remove();
      if (ok) done(); else manual();
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    } catch (e) { fallback(); }
  }
  // Download and Copy SVG code for the drawn tools.
  function svgActions(root, getSvg) {
    var dl = $('[data-download]', root);
    if (dl) dl.addEventListener('click', function () {
      try { download(dl.getAttribute('data-download') || 'figure.svg', getSvg()); status(root, 'Downloading…'); } catch (e) { copy(getSvg(), dl, root); }
    });
    var cp = $('[data-copy-svg]', root);
    if (cp) cp.addEventListener('click', function () { copy(getSvg(), cp, root); });
  }

  // ------------------------------------------------------------------ sample size
  function sampleSize(root) {
    var form = $('form', root);
    var out = $('[data-out]', root);
    var showFields = function (o) {
      $$('[data-show]', form).forEach(function (el) {
        var ok = el.getAttribute('data-show').split(' ').indexOf(o.outcome + '-' + o.design) >= 0;
        el.hidden = !ok;
      });
      $$('.mode-trial', form).forEach(function (el) { el.hidden = o.mode === 'prop'; });
      $$('.mode-prop', form).forEach(function (el) { el.hidden = o.mode !== 'prop'; });
      $$('[data-alpha-for]', form).forEach(function (el) { el.hidden = el.getAttribute('data-alpha-for') !== (o.design === 'sup' ? 'sup' : 'eq'); });
    };
    bindForm(form, 'rs.tool.ss', function (o) {
      showFields(o);
      if (o.mode === 'prop') return proportion(o);
      var P = window.SE && window.SE.power;
      if (!P) { out.innerHTML = '<p>The calculator could not load.</p>'; return; }
      var alpha = num(o.design === 'sup' ? o.alphaSup : o.alphaEq);
      var beta = 1 - num(o.power);
      beta = Math.round(beta * 100) / 100;
      var key = o.outcome + '_' + o.design;
      var n, say, v = {};
      ['p1', 'p2', 'p', 'd', 'ps', 'pe', 'm1', 'm2', 'sd'].forEach(function (k) { v[k] = num(o[key + '_' + k]); });
      var bad = function (arr) { return arr.some(function (x) { return !isFinite(x); }); };
      if (key === 'bin_sup') { if (bad([v.p1, v.p2])) return need(); n = P.n_bin_sup(alpha, beta, v.p1, v.p2); say = P.say_bin_sup(alpha, beta, v.p1, v.p2); }
      if (key === 'bin_eqv') { if (bad([v.p, v.d])) return need(); n = P.n_bin_eqv(alpha, beta, v.p, v.d); say = P.say_bin_eqv(alpha, beta, v.p, v.d); }
      if (key === 'bin_noninf') { if (bad([v.ps, v.pe, v.d])) return need(); n = P.n_bin_noninf(alpha, beta, v.ps, v.pe, v.d); say = P.say_bin_noninf(alpha, beta, v.ps, v.pe, v.d); }
      if (key === 'cont_sup') { if (bad([v.m1, v.m2, v.sd])) return need(); n = P.n_cont_sup(alpha, beta, v.m1, v.m2, v.sd); say = P.say_cont_sup(alpha, beta, v.m1, v.m2, v.sd); }
      if (key === 'cont_eqv') { if (bad([v.sd, v.d])) return need(); n = P.n_cont_eqv(alpha, beta, v.sd, v.d); say = P.say_cont_eqv(alpha, beta, v.sd, v.d); }
      if (key === 'cont_noninf') { if (bad([v.sd, v.d])) return need(); n = P.n_cont_noninf(alpha, beta, v.sd, v.d); say = P.say_cont_noninf(alpha, beta, v.sd, v.d); }
      if (n === 'infinite' || !isFinite(n)) { out.innerHTML = '<p class="tool-warn">These numbers give no finite sample size. Check that the two groups differ, or that the margin is larger than the expected difference.</p>'; return; }
      var drop = Math.min(Math.max(num(o.dropout) || 0, 0), 90) / 100;
      var k = num(o.ratio), de = designEffect(o);
      if (isFinite(k) && k > 0 && Math.abs(k - 1) > 1e-9 || de > 1) {
        if (!(isFinite(k) && k > 0)) k = 1;
        var total = 2 * n * (1 + k) * (1 + k) / (4 * k);
        var nc = Math.ceil(total / (1 + k) * de), ne = Math.ceil(total * k / (1 + k) * de);
        var lc = drop ? Math.ceil(nc / (1 - drop)) : nc, le = drop ? Math.ceil(ne / (1 - drop)) : ne;
        out.innerHTML =
          '<div class="tool-figs"><div><span class="k">Control</span><strong>' + fmt(lc) + '</strong></div><div><span class="k">Experimental</span><strong>' + fmt(le) + '</strong></div><div><span class="k">Total</span><strong>' + fmt(lc + le) + '</strong></div></div>' +
          '<p>' + esc(say || '') + '</p><p>Adjusted: ' + fmt(n * 2) + ' in total with equal groups' +
          (Math.abs(k - 1) > 1e-9 ? ', allocated ' + esc(String(k)) + ' to 1 (experimental to control)' : '') +
          (de > 1 ? ', multiplied by a design effect of ' + de.toFixed(2) : '') +
          (drop ? ', then raised for ' + Math.round(drop * 100) + '% dropout' : '') + ': ' + fmt(nc) + ' control and ' + fmt(ne) + ' experimental before dropout.</p>';
        return;
      }
      var perArm = drop ? Math.ceil(n / (1 - drop)) : n;
      out.innerHTML =
        '<div class="tool-figs"><div><span class="k">Per group</span><strong>' + fmt(perArm) + '</strong></div><div><span class="k">Total, 2 groups</span><strong>' + fmt(perArm * 2) + '</strong></div>' +
        (drop ? '<div><span class="k">Before dropout</span><strong>' + fmt(n * 2) + '</strong></div>' : '') + '</div>' +
        '<p>' + esc(say || '') + (drop ? ' Allowing for ' + Math.round(drop * 100) + '% dropout raises this to ' + fmt(perArm * 2) + ' in total.' : '') + '</p>';
    });
    keepButton(root, function () { return ['journey/sampling', 'calculate']; }, function () {
      var figs = $$('.tool-figs > div', out).map(function (x) { return $('.k', x).textContent + ': ' + $('strong', x).textContent; });
      return figs.length ? figs.join('\n') + '\n' + $$('p', out).map(function (x) { return x.textContent; }).join(' ').trim() : '';
    });
    function need() { out.innerHTML = '<p class="soft">Fill in the numbers to see the sample size.</p>'; }
    // Design effect for cluster sampling or cluster randomisation: 1 + (m - 1) x ICC. Empty fields mean no clustering.
    function designEffect(o) {
      var m = num(o.m), icc = num(o.icc);
      if (!(isFinite(m) && m > 1 && isFinite(icc) && icc > 0 && icc <= 1)) return 1;
      return 1 + (m - 1) * icc;
    }
    function proportion(o) {
      var z = num(o.conf), p = num(o.prop_p) / 100, e = num(o.prop_d) / 100, N = num(o.prop_N);
      var drop = Math.min(Math.max(num(o.dropout) || 0, 0), 90) / 100;
      if (!(p > 0 && p < 1) || !(e > 0)) { out.innerHTML = '<p class="soft">Fill in the expected proportion and the margin of error.</p>'; return; }
      var n0 = z * z * p * (1 - p) / (e * e);
      var n = N > 0 ? n0 / (1 + (n0 - 1) / N) : n0;
      var de = designEffect(o);
      n = Math.ceil(n * de);
      var adj = drop ? Math.ceil(n / (1 - drop)) : n;
      out.innerHTML = '<div class="tool-figs"><div><span class="k">Sample size</span><strong>' + fmt(adj) + '</strong></div>' + (drop ? '<div><span class="k">Before non-response</span><strong>' + fmt(n) + '</strong></div>' : '') + '</div>' +
        '<p>To estimate a proportion of about ' + esc(o.prop_p) + '% within ±' + esc(o.prop_d) + ' percentage points' + (N > 0 ? ', in a population of ' + fmt(N) : '') + (de > 1 ? ', with a design effect of ' + de.toFixed(2) : '') + ', you need ' + fmt(n) + ' people' + (drop ? ', or ' + fmt(adj) + ' if ' + Math.round(drop * 100) + '% do not respond' : '') + '.</p>';
    }
  }

  // ------------------------------------------------------------------ PRISMA 2020 flow diagram
  function wrap(text, max) {
    var words = String(text).split(/[ \t\n]+/), lines = [], line = '';
    words.forEach(function (w) { if ((line + ' ' + w).trim().length > max) { if (line) lines.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) lines.push(line);
    return lines;
  }
  function prisma(root) {
    var form = $('form', root);
    var out = $('[data-out]', root);
    var warn = $('[data-warn]', root);
    var svgText = '';
    var reasons = function (t) {
      return String(t || '').split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
        var m = l.match(/^(.*?)[,:;\s]+(\d+)\s*$/);
        return m ? { r: m[1].trim(), n: +m[2] } : { r: l, n: NaN };
      });
    };
    var EXAMPLE = { db: '1250', reg: '40', dup: '310', auto: '0', rem: '0', exc: '820', notret: '6', reasons: 'Wrong population, 34\nWrong outcome, 28\nWrong study design, 21\nConference abstract only, 9', studies: '58', reports: '62' };
    bindForm(form, 'rs.tool.prisma', function (o) {
      var other = !!o.other;
      $$('[data-other]', form).forEach(function (el) { el.hidden = !other; });
      var v = {}; Object.keys(o).forEach(function (k) { v[k] = num(o[k]); });
      var z = function (x) { return isFinite(x) ? x : 0; };
      var identified = z(v.db) + z(v.reg);
      var removed = z(v.dup) + z(v.auto) + z(v.rem);
      var screened = identified - removed;
      var sought = screened - z(v.exc);
      var assessed = sought - z(v.notret);
      var rs = reasons(o.reasons);
      var rsum = rs.reduce(function (s, x) { return s + z(x.n); }, 0);
      var oIdent = z(v.web) + z(v.org) + z(v.cit);
      var oAssessed = z(v.osought) - z(v.onotret);
      var ors = reasons(o.oreasons);
      var orsum = ors.reduce(function (s, x) { return s + z(x.n); }, 0);
      var studies = z(v.studies), reps = z(v.reports);
      var problems = [];
      if (screened < 0) problems.push('More records were removed before screening than were identified.');
      if (sought < 0) problems.push('More records were excluded than were screened.');
      if (assessed < 0) problems.push('More reports were not retrieved than were sought.');
      if (rs.length && rsum > assessed) problems.push('More reports were excluded with reasons (' + rsum + ') than were assessed (' + assessed + ').');
      if (!other && rs.length && reps && rsum + reps !== assessed) problems.push('Reports excluded (' + rsum + ') plus reports of included studies (' + reps + ') should equal the reports assessed (' + assessed + ').');
      if (other && ors.length && orsum > oAssessed) problems.push('Other methods: more reports were excluded than were assessed.');
      if (other && oAssessed < 0) problems.push('Other methods: more reports were not retrieved than were sought.');
      warn.innerHTML = problems.length ? '<ul>' + problems.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>' : '';
      warn.hidden = !problems.length;

      // layout
      var W = other ? 1180 : 700, colA = 70, colB = 400, colC = 740, colD = 960, bw = 290, bwS = 200;
      var parts = [];
      var box = function (x, y, w, lines, opts) {
        opts = opts || {};
        var h = 18 + lines.length * 18;
        parts.push('<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (opts.fill || '#ffffff') + '" stroke="#1c1c20" stroke-width="1.2"/>');
        lines.forEach(function (l, i) { parts.push('<text x="' + (x + 12) + '" y="' + (y + 24 + i * 18) + '" font-size="13.5"' + (opts.boldFirst && i === 0 ? ' font-weight="700"' : '') + '>' + esc(l) + '</text>'); });
        return { x: x, y: y, w: w, h: h, cx: x + w / 2, cy: y + h / 2 };
      };
      var arrow = function (x1, y1, x2, y2) { parts.push('<path d="M' + x1 + ' ' + y1 + ' L' + x2 + ' ' + y2 + '" stroke="#1c1c20" stroke-width="1.4" fill="none" marker-end="url(#ah)"/>'); };
      var elbow = function (x1, y1, x2, y2) { parts.push('<path d="M' + x1 + ' ' + y1 + ' L' + x1 + ' ' + (y2 - 30) + ' L' + x2 + ' ' + (y2 - 30) + ' L' + x2 + ' ' + y2 + '" stroke="#1c1c20" stroke-width="1.4" fill="none" marker-end="url(#ah)"/>'); };
      var L = function (label, n) { return label + ' (n\u00a0=\u00a0' + fmt(n) + ')'; };
      var linesOf = function (arr, max) { var o2 = []; arr.forEach(function (s) { o2 = o2.concat(wrap(s, max)); }); return o2; };
      var MAX = 36, MAXS = 24;

      var y = 70;
      // headers
      parts.push('<rect x="' + colA + '" y="20" width="' + (colB + bw - colA) + '" height="34" rx="6" fill="#e5e5e2" stroke="#0a0a0a" stroke-width="1.2"/><text x="' + (colA + 12) + '" y="42" font-size="14" font-weight="700">Identification of studies via databases and registers</text>');
      if (other) parts.push('<rect x="' + colC + '" y="20" width="' + (colD + bwS - colC) + '" height="34" rx="6" fill="#ebebef" stroke="#1c1c20" stroke-width="1.2"/><text x="' + (colC + 12) + '" y="42" font-size="14" font-weight="700">Identification of studies via other methods</text>');

      var idLines = ['Records identified from:'].concat(linesOf(['Databases (n\u00a0=\u00a0' + fmt(z(v.db)) + ')', 'Registers (n\u00a0=\u00a0' + fmt(z(v.reg)) + ')'], MAX));
      var remLines = ['Records removed before screening:'].concat(linesOf([L('Duplicate records removed', z(v.dup)), L('Records marked as ineligible by automation tools', z(v.auto)), L('Records removed for other reasons', z(v.rem))], MAX));
      var bId = box(colA, y, bw, idLines);
      var bRem = box(colB, y, bw, remLines);
      arrow(bId.x + bw, bId.y + 30, bRem.x, bId.y + 30);
      var oId, oSought, oNot, oAss, oExc;
      if (other) {
        oId = box(colC, y, bw - 60, ['Records identified from:'].concat(linesOf([L('Websites', z(v.web)), L('Organisations', z(v.org)), L('Citation searching', z(v.cit))], 28)));
      }
      var idBottom = Math.max(bId.y + bId.h, bRem.y + bRem.h, oId ? oId.y + oId.h : 0);
      var screenTop = idBottom + 40;

      y = screenTop;
      var bScr = box(colA, y, bw, linesOf([L('Records screened', screened)], MAX));
      var bExc = box(colB, y, bw, linesOf([L('Records excluded', z(v.exc))], MAX));
      arrow(bId.cx, bId.y + bId.h, bScr.cx, bScr.y);
      arrow(bScr.x + bw, bScr.cy, bExc.x, bScr.cy);
      y = Math.max(bScr.y + bScr.h, bExc.y + bExc.h) + 34;
      var bSo = box(colA, y, bw, linesOf([L('Reports sought for retrieval', sought)], MAX));
      var bNot = box(colB, y, bw, linesOf([L('Reports not retrieved', z(v.notret))], MAX));
      arrow(bScr.cx, bScr.y + bScr.h, bSo.cx, bSo.y);
      arrow(bSo.x + bw, bSo.cy, bNot.x, bSo.cy);
      if (other) {
        oSought = box(colC, bSo.y, bw - 60, linesOf([L('Reports sought for retrieval', z(v.osought))], 28));
        oNot = box(colD, bSo.y, bwS, linesOf([L('Reports not retrieved', z(v.onotret))], MAXS));
        elbow(oId.cx, oId.y + oId.h, oSought.cx, oSought.y);
        arrow(oSought.x + oSought.w, oSought.y + 24, oNot.x, oSought.y + 24);
      }
      y = Math.max(bSo.y + bSo.h, bNot.y + bNot.h, oSought ? oSought.y + oSought.h : 0, oNot ? oNot.y + oNot.h : 0) + 34;
      var bAss = box(colA, y, bw, linesOf([L('Reports assessed for eligibility', assessed)], MAX));
      var exLines = ['Reports excluded:'].concat(rs.length ? linesOf(rs.map(function (x) { return x.r + (isFinite(x.n) ? ' (n\u00a0=\u00a0' + fmt(x.n) + ')' : ''); }), MAX) : ['(add reasons and numbers)']);
      var bRex = box(colB, y, bw, exLines);
      arrow(bSo.cx, bSo.y + bSo.h, bAss.cx, bAss.y);
      arrow(bAss.x + bw, bAss.y + 24, bRex.x, bAss.y + 24);
      if (other) {
        oAss = box(colC, y, bw - 60, linesOf([L('Reports assessed for eligibility', oAssessed)], 28));
        oExc = box(colD, y, bwS, ['Reports excluded:'].concat(ors.length ? linesOf(ors.map(function (x) { return x.r + (isFinite(x.n) ? ' (n\u00a0=\u00a0' + fmt(x.n) + ')' : ''); }), MAXS) : ['(add reasons)']));
        arrow(oSought.cx, oSought.y + oSought.h, oAss.cx, oAss.y);
        arrow(oAss.x + oAss.w, oAss.y + 24, oExc.x, oAss.y + 24);
      }
      var screenBottom = Math.max(bAss.y + bAss.h, bRex.y + bRex.h, oAss ? oAss.y + oAss.h : 0, oExc ? oExc.y + oExc.h : 0);
      var incTop = screenBottom + 50;
      var bInc = box(colA, incTop, bw, linesOf([L('Studies included in review', studies), L('Reports of included studies', reps)], MAX));
      arrow(bAss.cx, bAss.y + bAss.h, bInc.cx, bInc.y);
      if (other) parts.push('<path d="M' + oAss.cx + ' ' + (oAss.y + oAss.h) + ' L' + oAss.cx + ' ' + (bInc.cy) + ' L' + (bInc.x + bw) + ' ' + bInc.cy + '" stroke="#1c1c20" stroke-width="1.4" fill="none" marker-end="url(#ah)"/>');
      var H = bInc.y + bInc.h + 24;
      // phase bars
      var phase = function (y1, y2, label) {
        parts.push('<rect x="14" y="' + y1 + '" width="34" height="' + (y2 - y1) + '" rx="6" fill="#0a0a0a" stroke="#0a0a0a" stroke-width="1.2"/><text transform="translate(36 ' + ((y1 + y2) / 2) + ') rotate(-90)" text-anchor="middle" font-size="14" font-weight="700" fill="#ffffff">' + label + '</text>');
      };
      phase(70, idBottom, 'Identification');
      phase(screenTop, screenBottom, 'Screening');
      phase(incTop, bInc.y + bInc.h, 'Included');
      svgText = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="Arial, Helvetica, sans-serif" fill="#18181b" role="img" aria-labelledby="pf-t">' +
        '<title id="pf-t">PRISMA 2020 flow diagram: ' + fmt(identified + (other ? oIdent : 0)) + ' records identified, ' + fmt(studies) + ' studies included</title>' +
        '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#1c1c20"/></marker></defs>' +
        '<rect width="100%" height="100%" fill="#ffffff"/>' + parts.join('') + '</svg>';
      out.innerHTML = svgText;
    }, EXAMPLE, true);
    svgActions(root, function () { return svgText; });
  }

  // ------------------------------------------------------------------ PICO builder
  var FRAMES = {
    pico: { fields: ['p', 'i', 'c', 'o'], search: ['p', 'i'] },
    peco: { fields: ['p', 'e', 'c', 'o'], search: ['p', 'e'] },
    pcc: { fields: ['p', 'cn', 'ctx'], search: ['p', 'cn', 'ctx'] }
  };
  function pico(root) {
    var form = $('form', root);
    var out = $('[data-out]', root);
    var text = '';
    var EXAMPLE = { frame: 'pico', p: 'adults with type 2 diabetes, T2DM', i: 'SGLT2 inhibitors, empagliflozin, dapagliflozin', c: 'placebo, usual care', o: 'hospitalisation for heart failure', time: '' };
    bindForm(form, 'rs.tool.pico', function (o) {
      var f = FRAMES[o.frame] || FRAMES.pico;
      $$('[data-field]', form).forEach(function (el) { el.hidden = f.fields.indexOf(el.getAttribute('data-field')) < 0; });
      var first = function (k) { return String(o[k] || '').split(/[,;\n]/)[0].trim(); };
      var q;
      if (o.frame === 'pcc') q = 'What is known about ' + (first('cn') || '[concept]') + ' in ' + (first('p') || '[population]') + (first('ctx') ? ' in ' + first('ctx') : '') + '?';
      else if (o.frame === 'peco') q = 'In ' + (first('p') || '[population]') + ', is ' + (first('e') || '[exposure]') + ', compared with ' + (first('c') || '[comparison]') + ', associated with ' + (first('o') || '[outcome]') + (o.time ? ' over ' + o.time : '') + '?';
      else q = 'In ' + (first('p') || '[population]') + ', does ' + (first('i') || '[intervention]') + ', compared with ' + (first('c') || '[comparison]') + ', change ' + (first('o') || '[outcome]') + (o.time ? ' over ' + o.time : '') + '?';
      var labels = { p: 'Population', i: 'Intervention', e: 'Exposure', c: 'Comparison', o: 'Outcome', cn: 'Concept', ctx: 'Context' };
      var searchKeys = f.search.slice();
      if (o.searchO && f.fields.indexOf('o') >= 0) searchKeys.push('o');
      var block = function (k) {
        var terms = String(o[k] || '').split(/[,;\n]/).map(function (t) { return t.trim(); }).filter(Boolean);
        if (!terms.length) return '';
        return '(' + terms.map(function (t) { return /\s/.test(t) ? '"' + t + '"' : t; }).join(' OR ') + ')';
      };
      var blocks = searchKeys.map(block).filter(Boolean);
      var search = blocks.join('\nAND ');
      save('rs.pico.search', search);
      // Objective and hypotheses for questions that test an effect or a link (not for PCC, which maps a topic).
      var hyp = null;
      if (o.frame !== 'pcc') {
        var P = first('p') || '[population]', X = first(o.frame === 'peco' ? 'e' : 'i') || (o.frame === 'peco' ? '[exposure]' : '[intervention]'), C = first('c') || '[comparison]', O = first('o') || '[outcome]';
        hyp = o.frame === 'peco'
          ? { obj: 'To estimate the association between ' + X + ' and ' + O + ' in ' + P + ', compared with ' + C + '.', h0: 'In ' + P + ', ' + O + ' is not associated with ' + X + ' compared with ' + C + '.', h1: 'In ' + P + ', ' + O + ' is associated with ' + X + ' compared with ' + C + '.' }
          : { obj: 'To compare ' + O + ' between ' + P + ' who receive ' + X + ' and those who receive ' + C + '.', h0: 'In ' + P + ', ' + O + ' does not differ between ' + X + ' and ' + C + '.', h1: 'In ' + P + ', ' + O + ' differs between ' + X + ' and ' + C + '.' };
      }
      text = 'Question: ' + q + '\n\n' + f.fields.map(function (k) { return labels[k] + ': ' + (o[k] || '').trim(); }).join('\n') +
        (hyp ? '\n\nObjective: ' + hyp.obj + '\nNull hypothesis (H0): ' + hyp.h0 + '\nAlternative hypothesis (H1): ' + hyp.h1 : '') +
        (search ? '\n\nSearch skeleton:\n' + search : '');
      out.innerHTML = '<p class="tool-q">' + esc(q) + '</p>' +
        (hyp ? '<dl class="tool-hyp"><div><dt>Objective</dt><dd data-hyp="obj">' + esc(hyp.obj) + '</dd></div><div><dt>Null hypothesis (H0)</dt><dd data-hyp="h0">' + esc(hyp.h0) + '</dd></div><div><dt>Alternative hypothesis (H1)</dt><dd data-hyp="h1">' + esc(hyp.h1) + '</dd></div></dl><p class="small soft">The hypotheses are two-sided. If you expect one direction only, say so and why before you collect data.</p>' : '') +
        '<table class="tool-table"><tbody>' + f.fields.map(function (k) { return '<tr><th scope="row">' + labels[k] + '</th><td>' + (esc(o[k] || '') || '<span class="soft">not filled in</span>') + '</td></tr>'; }).join('') + '</tbody></table>' +
        (search ? '<p class="k">Search skeleton (free-text terms only)</p><pre class="tool-pre">' + esc(search) + '</pre>' : '<p class="soft">Add synonyms, separated by commas, to see a search skeleton.</p>');
    }, EXAMPLE, true);
    var c = $('[data-copy]', root);
    if (c) c.addEventListener('click', function () { copy(text, c, root); });
    keepButton(root, function () {
      var m = window.RS.store.get('design', null);
      return m && window.RS_FIT.home[m.slug] === 'systematic-review' ? ['systematic-review/question', 'picos'] : ['journey/research-question', 'frame'];
    }, function () { return text; });
  }

  // ------------------------------------------------------------------ risk-of-bias traffic-light chart
  var TOOLS = {
    rob2: {
      name: 'RoB 2',
      domains: ['Randomisation process', 'Deviations from intended interventions', 'Missing outcome data', 'Measurement of the outcome', 'Selection of the reported result'],
      levels: [['low', 'Low', '+'], ['some', 'Some concerns', '−'], ['high', 'High', '×'], ['ni', 'No information', '?']]
    },
    robinsi: {
      name: 'ROBINS-I',
      domains: ['Confounding', 'Selection of participants', 'Classification of interventions', 'Deviations from intended interventions', 'Missing data', 'Measurement of outcomes', 'Selection of the reported result'],
      levels: [['low', 'Low', '+'], ['mod', 'Moderate', '−'], ['ser', 'Serious', '×'], ['crit', 'Critical', '!'], ['ni', 'No information', '?']]
    }
  };
  var COL = { low: '#15803d', some: '#ca8a04', mod: '#ca8a04', high: '#b91c1c', ser: '#b91c1c', crit: '#7f1d1d', ni: '#6b6b74' };
  var RANK = { low: 1, some: 2, mod: 2, ser: 3, high: 3, crit: 4, ni: 0 };
  function rob(root) {
    var key = 'rs.tool.rob';
    var example = function () { return { tool: 'rob2', studies: [
      { name: 'Example trial A', j: ['low', 'low', 'low', 'low', 'low'] },
      { name: 'Example trial B', j: ['low', 'some', 'low', 'low', 'some'] },
      { name: 'Example trial C', j: ['some', 'low', 'high', 'low', 'low'] }] }; };
    var st = load(key, null) || example();
    var toolSel = $('[data-rob-tool]', root);
    var grid = $('[data-rob-grid]', root);
    var out = $('[data-out]', root);
    var svgText = '';
    toolSel.value = st.tool;
    var levelOpts = function (t, cur, overall) {
      return (overall ? '<option value="">Worst domain (auto)</option>' : '<option value="">Not judged</option>') + t.levels.map(function (l) { return '<option value="' + l[0] + '"' + (cur === l[0] ? ' selected' : '') + '>' + l[1] + '</option>'; }).join('');
    };
    function overallOf(t, s) {
      if (s.o) return s.o;
      var js = t.domains.map(function (_, i) { return s.j[i]; });
      if (js.some(function (x) { return !x; })) return '';
      var worst = js.reduce(function (a, b) { return RANK[b] > RANK[a] ? b : a; }, js[0]);
      if (js.every(function (x) { return x === 'ni'; })) return 'ni';
      return worst === 'ni' ? '' : worst;
    }
    function drawGrid() {
      var t = TOOLS[st.tool];
      grid.innerHTML = '<div class="rob-wrap"><table class="tool-table rob-edit"><thead><tr><th scope="col">Study</th>' + t.domains.map(function (dn, i) { return '<th scope="col" title="' + esc(dn) + '">D' + (i + 1) + '</th>'; }).join('') + '<th scope="col">Overall</th><th scope="col"><span class="sr">Remove</span></th></tr></thead><tbody>' +
        st.studies.map(function (s, r) {
          return '<tr><td><input type="text" data-r="' + r + '" data-k="name" value="' + esc(s.name) + '" aria-label="Study ' + (r + 1) + ' name"></td>' +
            t.domains.map(function (dn, i) { return '<td><select data-r="' + r + '" data-k="' + i + '" aria-label="' + esc(s.name || 'Study ' + (r + 1)) + ', domain ' + (i + 1) + ': ' + esc(dn) + '">' + levelOpts(t, s.j[i]) + '</select></td>'; }).join('') +
            '<td><select data-r="' + r + '" data-k="o" aria-label="' + esc(s.name || 'Study ' + (r + 1)) + ', overall judgement">' + levelOpts(t, s.o, true) + '</select></td>' +
            '<td><button type="button" class="btn btn-line btn-sm" data-remove="' + r + '" aria-label="Remove ' + esc(s.name || 'study ' + (r + 1)) + '">×</button></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<ol class="rob-domains small">' + t.domains.map(function (dn, i) { return '<li><strong>D' + (i + 1) + '</strong> ' + esc(dn) + '</li>'; }).join('') + '</ol>';
    }
    function render() {
      save(key, st);
      var t = TOOLS[st.tool];
      var cell = 34, left = 190, top = 70, cols = t.domains.length + 1;
      var W = left + cols * cell + 20, rows = st.studies.length;
      var H = top + rows * cell + 40 + t.levels.length * 22 + 20;
      var p = [];
      t.domains.forEach(function (_, i) { p.push('<text x="' + (left + i * cell + cell / 2) + '" y="' + (top - 12) + '" text-anchor="middle" font-size="13" font-weight="700">D' + (i + 1) + '</text>'); });
      p.push('<text x="' + (left + t.domains.length * cell + cell / 2) + '" y="' + (top - 12) + '" text-anchor="middle" font-size="12" font-weight="700">All</text>');
      p.push('<text x="' + left + '" y="24" font-size="14" font-weight="700">Risk of bias (' + esc(t.name) + ')</text>');
      st.studies.forEach(function (s, r) {
        var cy = top + r * cell + cell / 2;
        p.push('<text x="' + (left - 10) + '" y="' + (cy + 4) + '" text-anchor="end" font-size="13">' + esc((s.name || 'Study ' + (r + 1)).slice(0, 26)) + '</text>');
        var js = t.domains.map(function (_, i) { return s.j[i] || ''; }).concat([overallOf(t, s)]);
        js.forEach(function (j, i) {
          var cx = left + i * cell + cell / 2;
          if (!j) { p.push('<circle cx="' + cx + '" cy="' + cy + '" r="12" fill="#ffffff" stroke="#a1a1aa" stroke-dasharray="3 3"/>'); return; }
          var lv = t.levels.filter(function (l) { return l[0] === j; })[0];
          p.push('<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="' + COL[j] + '"/><text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="#ffffff">' + lv[2] + '</text>');
        });
      });
      var ly = top + rows * cell + 30;
      t.levels.forEach(function (l, i) { p.push('<circle cx="' + (left + 8) + '" cy="' + (ly + i * 22) + '" r="8" fill="' + COL[l[0]] + '"/><text x="' + (left + 8) + '" y="' + (ly + i * 22 + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + l[2] + '</text><text x="' + (left + 24) + '" y="' + (ly + i * 22 + 4) + '" font-size="12">' + l[1] + '</text>'); });
      svgText = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="Arial, Helvetica, sans-serif" fill="#18181b" role="img" aria-label="Risk of bias traffic-light chart for ' + rows + ' studies">' +
        '<rect width="100%" height="100%" fill="#ffffff"/>' + p.join('') + '</svg>';
      // summary per domain
      var sum = t.domains.map(function (dn, i) {
        var counts = {}; t.levels.forEach(function (l) { counts[l[0]] = 0; });
        var n = 0;
        st.studies.forEach(function (s) { if (s.j[i]) { counts[s.j[i]]++; n++; } });
        return '<div class="rob-bar"><span class="small">D' + (i + 1) + '</span><div class="bar" role="img" aria-label="' + esc(dn) + ': ' + t.levels.map(function (l) { return counts[l[0]] + ' ' + l[1].toLowerCase(); }).join(', ') + '">' + (n ? t.levels.map(function (l) { return counts[l[0]] ? '<span data-w="' + (100 * counts[l[0]] / n) + '" data-c="' + l[0] + '"></span>' : ''; }).join('') : '') + '</div></div>';
      }).join('');
      out.innerHTML = '<div class="rob-svg">' + svgText + '</div><p class="k">Share of judged studies per domain</p><div class="rob-bars">' + sum + '</div>';
      // set bar sizes through the style object, which a page's content policy cannot block
      $$('[data-w]', out).forEach(function (el) { el.style.width = el.getAttribute('data-w') + '%'; el.style.background = COL[el.getAttribute('data-c')]; });
    }
    grid.addEventListener('change', function (e) {
      var el = e.target, r = +el.getAttribute('data-r'), k = el.getAttribute('data-k');
      if (isNaN(r) || !st.studies[r]) return;
      if (k === 'name') st.studies[r].name = el.value;
      else if (k === 'o') st.studies[r].o = el.value;
      else st.studies[r].j[+k] = el.value;
      render();
    });
    grid.addEventListener('input', function (e) { if (e.target.getAttribute('data-k') === 'name') { st.studies[+e.target.getAttribute('data-r')].name = e.target.value; render(); } });
    grid.addEventListener('click', function (e) {
      var b = e.target.closest('[data-remove]');
      if (!b) return;
      st.studies.splice(+b.getAttribute('data-remove'), 1);
      drawGrid(); render();
    });
    toolSel.addEventListener('change', function () { st.tool = toolSel.value; st.studies.forEach(function (s) { s.j = []; s.o = ''; }); drawGrid(); render(); });
    $('[data-rob-add]', root).addEventListener('click', function () { st.studies.push({ name: 'Study ' + (st.studies.length + 1), j: [] }); drawGrid(); render(); });
    $('[data-tool-reset]', root).addEventListener('click', function () { st = { tool: toolSel.value, studies: [{ name: 'Study 1', j: [] }, { name: 'Study 2', j: [] }] }; drawGrid(); render(); });
    svgActions(root, function () { return svgText; });
    var ex = $('[data-tool-example]', root);
    if (ex) ex.addEventListener('click', function () { st = example(); toolSel.value = st.tool; drawGrid(); render(); reveal(root); });
    var go = $('[data-run]', root);
    if (go) go.addEventListener('click', function () { render(); reveal(root); });
    drawGrid(); render();
  }

  // ------------------------------------------------------------------ 2×2 table calculator
  var Z = 1.959964;
  function wilson(x, n) {
    if (!n) return [NaN, NaN];
    var p = x / n, z2 = Z * Z, den = 1 + z2 / n;
    var c = (p + z2 / (2 * n)) / den, h = Z * Math.sqrt(p * (1 - p) / n + z2 / (4 * n * n)) / den;
    return [Math.max(0, c - h), Math.min(1, c + h)];
  }
  var pc = function (v) { return isFinite(v) ? (v * 100).toFixed(1).replace(/\.0$/, '') + '%' : '–'; };
  var rt = function (v) { return !isFinite(v) ? '–' : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2); };
  var LAB = {
    diag: { col: ['Disease present', 'Disease absent'], row: ['Test positive', 'Test negative'] },
    cohort: { col: ['Outcome yes', 'Outcome no'], row: ['Exposed or treated', 'Unexposed or control'] },
    cc: { col: ['Cases', 'Controls'], row: ['Exposed', 'Unexposed'] },
    agree: { col: ['Reviewer 2: yes', 'Reviewer 2: no'], row: ['Reviewer 1: yes', 'Reviewer 1: no'] }
  };
  // Landis and Koch (1977) labels for kappa.
  var kappaWord = function (k) { return k < 0 ? 'poor (worse than chance)' : k <= 0.2 ? 'slight' : k <= 0.4 ? 'fair' : k <= 0.6 ? 'moderate' : k <= 0.8 ? 'substantial' : 'almost perfect'; };
  function twoByTwo(root) {
    var form = $('form', root), out = $('[data-out]', root), text = '';
    var EXAMPLE = { mode: 'diag', goal: 'bad', a: '90', b: '30', c: '10', d: '270', prev: '' };
    bindForm(form, 'rs.tool.twobytwo', function (o) {
      var L = LAB[o.mode] || LAB.diag;
      $$('[data-col]', form).forEach(function (el) { el.textContent = L.col[+el.getAttribute('data-col') - 1]; });
      $$('[data-row]', form).forEach(function (el) { el.textContent = L.row[+el.getAttribute('data-row') - 1]; });
      var cellName = { a: L.row[0] + ', ' + L.col[0], b: L.row[0] + ', ' + L.col[1], c: L.row[1] + ', ' + L.col[0], d: L.row[1] + ', ' + L.col[1] };
      ['a', 'b', 'c', 'd'].forEach(function (k) { var el = $('[name="' + k + '"]', form); if (el) el.setAttribute('aria-label', 'Cell ' + k + ': ' + cellName[k]); });
      $$('[data-show-mode]', form).forEach(function (el) { el.hidden = el.getAttribute('data-show-mode') !== o.mode; });
      var a = num(o.a), b = num(o.b), c = num(o.c), dd = num(o.d);
      if ([a, b, c, dd].some(function (v) { return !isFinite(v) || v < 0 || Math.floor(v) !== v; })) {
        out.innerHTML = '<p class="soft">Type a whole number of 0 or more in all four cells.</p>'; text = ''; return;
      }
      var rows = [], lines = [], zero = o.mode !== 'agree' && !(a && b && c && dd), note = '';
      var aa = a, bb = b, cc = c, d2 = dd;
      if (zero) { aa += 0.5; bb += 0.5; cc += 0.5; d2 += 0.5; note = 'One cell is zero, so 0.5 was added to every cell for the ratios.'; }
      var add = function (name, val, ci, fmtFn, plainTxt) { rows.push({ name: name, val: fmtFn(val), ci: ci ? fmtFn(ci[0]) + ' to ' + fmtFn(ci[1]) : '', plain: plainTxt }); };
      var logCi = function (est, se) { return [Math.exp(Math.log(est) - Z * se), Math.exp(Math.log(est) + Z * se)]; };
      if (o.mode === 'diag') {
        var sens = a / (a + c), spec = dd / (b + dd);
        var prevTable = (a + c) / (a + b + c + dd), pv = num(o.prev), usePrev = isFinite(pv) && pv > 0 && pv < 100 ? pv / 100 : null;
        add('Sensitivity', sens, wilson(a, a + c), pc, 'Of people with the disease, ' + pc(sens) + ' test positive.');
        add('Specificity', spec, wilson(dd, b + dd), pc, 'Of people without the disease, ' + pc(spec) + ' test negative.');
        var lrp = (aa / (aa + cc)) / (bb / (bb + d2)), lrn = (cc / (aa + cc)) / (d2 / (bb + d2));
        add('Positive likelihood ratio (LR+)', lrp, logCi(lrp, Math.sqrt(1 / aa - 1 / (aa + cc) + 1 / bb - 1 / (bb + d2))), rt, 'A positive result is ' + rt(lrp) + ' times as likely in someone with the disease as in someone without it.');
        add('Negative likelihood ratio (LR−)', lrn, logCi(lrn, Math.sqrt(1 / cc - 1 / (aa + cc) + 1 / d2 - 1 / (bb + d2))), rt, 'Below 0.1 helps rule the disease out; this one is ' + rt(lrn) + '.');
        if (usePrev) {
          var ppv2 = sens * usePrev / (sens * usePrev + (1 - spec) * (1 - usePrev)), npv2 = spec * (1 - usePrev) / (spec * (1 - usePrev) + (1 - sens) * usePrev);
          add('Positive predictive value (at ' + pc(usePrev) + ' prevalence)', ppv2, null, pc, 'At this prevalence, ' + pc(ppv2) + ' of people who test positive have the disease.');
          add('Negative predictive value (at ' + pc(usePrev) + ' prevalence)', npv2, null, pc, 'At this prevalence, ' + pc(npv2) + ' of people who test negative do not have it.');
        } else {
          var ppv = a / (a + b), npv = dd / (c + dd);
          add('Positive predictive value', ppv, wilson(a, a + b), pc, 'Of people who test positive, ' + pc(ppv) + ' have the disease. This depends on prevalence.');
          add('Negative predictive value', npv, wilson(dd, c + dd), pc, 'Of people who test negative, ' + pc(npv) + ' do not have it.');
        }
        add('Prevalence in your table', prevTable, wilson(a + c, a + b + c + dd), pc, 'Predictive values above use ' + (usePrev ? 'the prevalence you typed, not this one.' : 'this prevalence.'));
        add('Accuracy', (a + dd) / (a + b + c + dd), wilson(a + dd, a + b + c + dd), pc, 'Share of all results that were right. Report sensitivity and specificity, not accuracy alone.');
      } else if (o.mode === 'cohort') {
        var n1 = a + b, n0 = c + dd, r1 = a / n1, r0 = c / n0;
        add('Risk in ' + L.row[0].toLowerCase(), r1, wilson(a, n1), pc, a + ' of ' + n1 + ' had the outcome.');
        add('Risk in ' + L.row[1].toLowerCase(), r0, wilson(c, n0), pc, c + ' of ' + n0 + ' had the outcome.');
        var rr = (aa / (aa + bb)) / (cc / (cc + d2));
        add('Risk ratio (RR)', rr, logCi(rr, Math.sqrt(1 / aa - 1 / (aa + bb) + 1 / cc - 1 / (cc + d2))), rt, 'The outcome was ' + rt(rr) + ' times as common in the first row as in the second.');
        var rd = r1 - r0, se = Math.sqrt(r1 * (1 - r1) / n1 + r0 * (1 - r0) / n0), rdci = [rd - Z * se, rd + Z * se];
        add('Risk difference (RD)', rd, rdci, function (v) { return isFinite(v) ? (v * 100).toFixed(1) + ' points' : '–'; }, 'An absolute difference of ' + (rd * 100).toFixed(1) + ' percentage points.');
        var or1 = (aa * d2) / (bb * cc);
        add('Odds ratio (OR)', or1, logCi(or1, Math.sqrt(1 / aa + 1 / bb + 1 / cc + 1 / d2)), rt, 'When the outcome is common, the OR is further from 1 than the RR. Prefer the RR here.');
        if (rd !== 0 && isFinite(rd)) {
          var good = o.goal === 'good', nnt = 1 / Math.abs(rd), harm = good ? rd < 0 : rd > 0, crosses = rdci[0] <= 0 && rdci[1] >= 0;
          var ci2 = crosses ? null : [1 / Math.abs(rdci[1]), 1 / Math.abs(rdci[0])].sort(function (x, y) { return x - y; });
          rows.push({ name: harm ? 'Number needed to harm (NNH)' : 'Number needed to treat (NNT)', val: Math.ceil(nnt).toString(), ci: ci2 ? Math.ceil(ci2[0]) + ' to ' + Math.ceil(ci2[1]) : 'not shown: the risk difference CI includes 0', plain: 'If the first row is a treatment: about ' + Math.ceil(nnt) + ' people for one more person ' + ((harm !== good) ? 'with' : 'without') + ' the outcome. Name the outcome and the time frame when you report it.' });
        }
      } else if (o.mode === 'agree') {
        var n = a + b + c + dd, po = (a + dd) / n, pe = ((a + b) * (a + c) + (c + dd) * (b + dd)) / (n * n);
        var kap = pe < 1 ? (po - pe) / (1 - pe) : NaN, kse = pe < 1 ? Math.sqrt(po * (1 - po) / (n * (1 - pe) * (1 - pe))) : NaN;
        var k2 = function (v) { return isFinite(v) ? v.toFixed(2) : '–'; };
        rows.push({ name: 'Cohen\'s kappa', val: k2(kap), ci: isFinite(kse) ? k2(Math.max(-1, kap - Z * kse)) + ' to ' + k2(Math.min(1, kap + Z * kse)) : '', plain: isFinite(kap) ? 'Agreement beyond chance is ' + kappaWord(kap) + '. ' + (kap < 0.6 ? 'Meet, agree on the rules that caused the differences, and pilot again before screening the rest.' : 'Good enough to go on; keep resolving each disagreement by discussion.') : 'Kappa cannot be worked out when both reviewers always give the same answer.' });
        add('Observed agreement', po, wilson(a + dd, n), pc, 'The reviewers agreed on ' + (a + dd) + ' of ' + n + ' decisions.');
        add('Agreement expected by chance', pe, null, pc, 'What two reviewers would agree on by luck alone, given how often each said yes.');
        rows.push({ name: 'Disagreements to resolve', val: String(b + c), ci: '', plain: b + ' said yes by reviewer 1 only, ' + c + ' by reviewer 2 only.' });
      } else {
        var orc = (aa * d2) / (bb * cc);
        add('Odds ratio (OR)', orc, logCi(orc, Math.sqrt(1 / aa + 1 / bb + 1 / cc + 1 / d2)), rt, 'The odds of exposure were ' + rt(orc) + ' times as high in cases as in controls. Risks and RR cannot be worked out from a case-control study.');
        add('Exposed among cases', a / (a + c), wilson(a, a + c), pc, a + ' of ' + (a + c) + ' cases were exposed.');
        add('Exposed among controls', b / (b + dd), wilson(b, b + dd), pc, b + ' of ' + (b + dd) + ' controls were exposed.');
      }
      out.innerHTML = '<div class="table-scroll"><table class="tool-table tt-results"><thead><tr><th scope="col">Measure</th><th scope="col">Value</th><th scope="col">95% CI</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + esc(r.name) + '<span class="tt-plain">' + esc(r.plain) + '</span></th><td data-measure="' + esc(r.name) + '">' + esc(r.val) + '</td><td>' + esc(r.ci) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' + (note ? '<p class="small soft">' + esc(note) + '</p>' : '');
      lines = rows.map(function (r) { return r.name + ': ' + r.val + (r.ci ? ' (95% CI ' + r.ci + ')' : ''); });
      text = '2×2 table: a = ' + a + ', b = ' + b + ', c = ' + c + ', d = ' + dd + '\n' + lines.join('\n') + (note ? '\n' + note : '');
    }, EXAMPLE, true);
    var cb = $('[data-copy]', root);
    if (cb) cb.addEventListener('click', function () { if (text) copy(text, cb, root); else status(root, 'Fill in the four cells first.'); });
  }

  // ------------------------------------------------------------------ cost-effectiveness calculator
  function costEffect(root) {
    var form = $('form', root), out = $('[data-out]', root), text = '';
    var EXAMPLE = { newName: 'Nurse-led clinic', oldName: 'Usual care', newCost: '1450', oldCost: '1200', newEff: '0.82', oldEff: '0.78', unit: 'QALYs', cur: 'USD', wtp: '20000', swing: '25' };
    var money = function (v, cur) { if (!isFinite(v)) return '–'; var r = Math.round(Math.round(v * 1e6) / 1e6); return (r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US') + (cur ? ' ' + cur : ''); };
    var eff = function (v) { return !isFinite(v) ? '–' : (v < 0 ? '−' : '') + Math.abs(v).toFixed(Math.abs(v) < 1 ? 3 : 2).replace(/0+$/, '').replace(/\.$/, ''); };
    bindForm(form, 'rs.tool.costeffect', function (o) {
      var c1 = num(o.newCost), c0 = num(o.oldCost), e1 = num(o.newEff), e0 = num(o.oldEff), wtp = num(o.wtp), sw = num(o.swing);
      var nn = (o.newName || '').trim() || 'The new option', on = (o.oldName || '').trim() || 'the comparator', unit = (o.unit || '').trim() || 'units of effect', cur = (o.cur || '').trim();
      if (![c1, c0, e1, e0].every(isFinite)) { out.innerHTML = '<p class="soft">Type the mean cost and mean effect for both options.</p>'; text = ''; return; }
      var dC = c1 - c0, dE = e1 - e0, icer = dE !== 0 ? dC / dE : NaN, verdict, quad, rows = [];
      if (dC <= 0 && dE > 0) { quad = 'south-east'; verdict = nn + ' dominates: it costs less (or the same) and does more. No ratio is needed.'; }
      else if (dC >= 0 && dE < 0) { quad = 'north-west'; verdict = nn + ' is dominated: it costs more (or the same) and does less.'; }
      else if (dE === 0) { quad = 'on the axis'; verdict = 'The effects are the same, so compare costs only: ' + (dC > 0 ? nn + ' costs more.' : dC < 0 ? nn + ' costs less.' : 'the costs are the same too.'); }
      else if (dC > 0) { quad = 'north-east'; verdict = nn + ' costs more and does more. Each extra ' + unit.replace(/s$/, '') + ' costs ' + money(icer, cur) + '.'; }
      else { quad = 'south-west'; verdict = nn + ' costs less and does less. Each ' + unit.replace(/s$/, '') + ' given up saves ' + money(icer, cur) + '.'; }
      rows.push(['Incremental cost', money(dC, cur), nn + ' minus ' + on + '.']);
      rows.push(['Incremental effect', eff(dE) + ' ' + unit, 'Per patient.']);
      rows.push(['ICER', (quad === 'north-east' || quad === 'south-west') ? money(icer, cur) + ' per ' + unit.replace(/s$/, '') : 'not reported', (quad === 'north-east' || quad === 'south-west') ? 'Incremental cost divided by incremental effect.' : 'A ratio is misleading here; see the quadrant.']);
      rows.push(['Quadrant', quad, verdict]);
      var nmb = NaN, worth = '';
      if (isFinite(wtp) && wtp >= 0) {
        nmb = wtp * dE - dC;
        worth = nmb > 0 ? 'Worth it at this threshold' : nmb < 0 ? 'Not worth it at this threshold' : 'Exactly at the threshold';
        rows.push(['Net monetary benefit', money(nmb, cur), worth + ' (' + money(wtp, cur) + ' per ' + unit.replace(/s$/, '') + ').']);
        if (isFinite(sw) && sw > 0 && dE !== 0) {
          var lo = wtp * dE - dC * (1 - sw / 100), hi = wtp * dE - dC * (1 + sw / 100), flips = (lo > 0) !== (hi > 0);
          rows.push(['Cost difference ±' + sw + '%', money(Math.min(lo, hi), cur) + ' to ' + money(Math.max(lo, hi), cur), flips ? 'The decision changes inside this range, so the result is sensitive to costs.' : 'The decision stays the same across this range.']);
        }
      }
      out.innerHTML = '<div class="table-scroll"><table class="tool-table tt-results"><thead><tr><th scope="col">Result</th><th scope="col">Value</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '<span class="tt-plain">' + esc(r[2]) + '</span></th><td data-measure="' + esc(r[0]) + '">' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>';
      text = nn + ' vs ' + on + '\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n');
    }, EXAMPLE, true);
    var cb = $('[data-copy]', root);
    if (cb) cb.addEventListener('click', function () { if (text) copy(text, cb, root); else status(root, 'Fill in the costs and effects first.'); });
  }

  // ------------------------------------------------------------------ overlap between reviews (corrected covered area)
  // Pieper et al. 2014: CCA = (N - r) / (r * c - r). Bands: 0-5% slight, 6-10% moderate, 11-15% high, over 15% very high.
  function overlap(root) {
    var form = $('form', root), out = $('[data-out]', root), text = '';
    var EXAMPLE = { c: '8', r: '40', n: '88', counts: '' };
    var band = function (v) { return v <= 5 ? 'Slight' : v <= 10 ? 'Moderate' : v <= 15 ? 'High' : 'Very high'; };
    bindForm(form, 'rs.tool.overlap', function (o) {
      var lines = (o.counts || '').split(/\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      var nums = lines.map(function (l) { return parseFloat(l.replace(/^.*?[,:;\t]\s*(?=\d+\s*$)/, '')); });
      var c = num(o.c), r = num(o.r), n = num(o.n), from = '';
      if (lines.length) {
        if (nums.some(function (v) { return !isFinite(v) || v < 0; })) { out.innerHTML = '<p class="soft">Each pasted line needs a number of studies.</p>'; text = ''; return; }
        c = lines.length; n = nums.reduce(function (x, y) { return x + y; }, 0); from = ' (from the ' + c + ' numbers you pasted)';
      }
      if (![c, r, n].every(function (v) { return isFinite(v) && v > 0; })) { out.innerHTML = '<p class="soft">Type the number of reviews, different studies and total inclusions.</p>'; text = ''; return; }
      if (c < 2) { out.innerHTML = '<p class="soft">Overlap needs at least two reviews.</p>'; text = ''; return; }
      if (n < r || n > r * c) { out.innerHTML = '<p class="callout warn">These numbers cannot all be right: total inclusions must be between the number of different studies (' + r + ') and studies × reviews (' + (r * c) + ').</p>'; text = ''; return; }
      var cca = (n - r) / (r * c - r) * 100, b = band(cca), rows = [];
      rows.push(['Corrected covered area (CCA)', cca.toFixed(1) + '%', b + ' overlap. ' + (cca > 10 ? 'The reviews mostly repeat the same studies: do not count their results as separate evidence, and say which review you rely on for each outcome.' : 'The reviews mostly draw on different studies.')]);
      rows.push(['Repeat inclusions', String(n - r), 'Times a study appears again after its first review.']);
      rows.push(['Average reviews per study', (n / r).toFixed(1), 'How many of the ' + c + ' reviews include a typical study.']);
      rows.push(['Numbers used', 'c = ' + c + ', r = ' + r + ', N = ' + n + from, 'CCA = (N − r) / (r × c − r).']);
      out.innerHTML = '<div class="table-scroll"><table class="tool-table tt-results"><thead><tr><th scope="col">Result</th><th scope="col">Value</th></tr></thead><tbody>' +
        rows.map(function (x) { return '<tr><th scope="row">' + esc(x[0]) + '<span class="tt-plain">' + esc(x[2]) + '</span></th><td data-measure="' + esc(x[0]) + '">' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table></div><p class="small soft">Bands from Pieper and colleagues (2014): up to 5% slight, up to 10% moderate, up to 15% high, above 15% very high. They are a guide, not a rule.</p>';
      text = rows.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n');
    }, EXAMPLE, true);
    var cb = $('[data-copy]', root);
    if (cb) cb.addEventListener('click', function () { if (text) copy(text, cb, root); else status(root, 'Fill in the numbers first.'); });
  }

  // ------------------------------------------------------------------ research timeline planner
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var parseDate = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
  var showDate = function (dt) { return dt.getUTCDate() + ' ' + MONTHS[dt.getUTCMonth()] + ' ' + dt.getUTCFullYear(); };
  var iso = function (dt) { return dt.toISOString().slice(0, 10); };
  var addDays = function (dt, n) { return new Date(dt.getTime() + n * 86400000); };
  function timeline(root) {
    var form = $('form', root), out = $('[data-out]', root), warn = $('[data-warn]', root), box = $('[data-weeks]', root), text = '';
    var plan = JSON.parse($('[data-plan]', root).textContent);
    var key = 'rs.tool.timeline';
    var st = load(key, null);
    // The dates themselves are worked out in assets/plan.js, which the calendar uses too. Work already done takes time off.
    var fr = function (k) { return window.RS && k ? window.RS.fraction(k) : 0; };
    var off = function (k) { return !!(window.RS && window.RS.notNeeded(k)); };
    var sig = window.RS_PLAN.sig, fresh = window.RS_PLAN.make;
    var EXAMPLE = function () { var x = fresh('journey', '2027-01-10', '2027-12-19', true); x.ex = true; return x; };
    if (!st || !plan[st.pw] || !st.weeks || st.weeks.length !== plan[st.pw].steps.length) st = EXAMPLE();
    if (st.credit === undefined) { st.credit = true; st.sig = sig(st.pw); }
    if (st.ex === undefined && st.start === '2027-01-10' && st.end === '2027-12-19') st.ex = true;
    var note = $('[data-note]', root);
    var drawWeeks = function () {
      box.innerHTML = plan[st.pw].steps.map(function (x, i) { return '<label class="f tl-w"><span><span class="n">' + x.n + '</span> ' + esc(x.t) + '</span><input type="number" inputmode="numeric" min="0" step="1" data-w="' + i + '" value="' + st.weeks[i] + '"></label>'; }).join('');
    };
    var render = function () {
      save(key, st);
      var s0 = parseDate(st.start), e0 = parseDate(st.end);
      if (!s0) { out.innerHTML = '<p class="soft">Pick a start date.</p>'; text = ''; warn.hidden = true; return; }
      var cur = s0, rows = [];
      var nDone = 0, nPart = 0;
      plan[st.pw].steps.forEach(function (x, i) {
        var w = Math.max(0, Math.round(num(st.weeks[i]) || 0)), end, f = st.credit ? fr(x.k) : 0;
        if (w && st.gap) cur = addDays(cur, (Math.round(num(st.gap[i])) || 0) * 7);
        end = addDays(cur, w * 7 - 1);
        var isDone = f >= 1 && !w, notMine = !w && !isDone && off(x.k);
        if (st.credit && f >= 1) nDone++; else if (st.credit && f > 0) nPart++;
        rows.push({ n: x.n, t: x.t, w: w, done: isDone || notMine, from: w ? showDate(cur) : (isDone ? 'Done' : notMine ? 'Not needed' : '–'), to: w ? showDate(end) : (isDone ? 'Done' : notMine ? 'Not needed' : '–') });
        cur = addDays(cur, w * 7);
      });
      var finish = addDays(cur, -1), total = st.weeks.reduce(function (n, w) { return n + (Math.max(0, Math.round(num(w) || 0))); }, 0);
      var msgs = [];
      if (e0 && finish > e0) msgs.push('The plan ends on ' + showDate(finish) + ', after your deadline of ' + showDate(e0) + '. Shorten some steps or move the deadline.');
      if (e0 && e0 <= s0) msgs.push('The deadline is before the start date.');
      if (rows.some(function (r) { return !r.w && !r.done; })) msgs.push('A step has 0 weeks. Every step needs some time, even if it overlaps with another.');
      warn.hidden = !msgs.length; warn.textContent = msgs.join(' ');
      out.innerHTML = '<p class="tl-sum"><strong>' + total + ' weeks</strong>, from ' + showDate(s0) + ' to ' + showDate(finish) + (e0 && finish <= e0 ? ', with ' + Math.round((e0 - finish) / (7 * 86400000)) + ' weeks to spare before the deadline.' : '.') + '</p>' +
        (nDone || nPart ? '<p class="small soft">Counts your work so far: ' + (nDone ? nDone + ' step' + (nDone === 1 ? '' : 's') + ' done' : '') + (nDone && nPart ? ', ' : '') + (nPart ? nPart + ' partly done' : '') + '.</p>' : '') +
        '<div class="table-scroll"><table class="tool-table tl-table"><thead><tr><th scope="col">Step</th><th scope="col">Weeks</th><th scope="col">From</th><th scope="col">To</th></tr></thead><tbody>' +
        rows.map(function (r) { return '<tr' + (r.done ? ' class="is-done"' : '') + '><th scope="row"><span class="n">' + r.n + '</span> ' + esc(r.t) + '</th><td>' + r.w + '</td><td>' + r.from + '</td><td>' + r.to + '</td></tr>'; }).join('') + '</tbody></table></div>';
      if (note) note.hidden = !(st.credit && st.sig !== sig(st.pw));
      text = plan[st.pw].name + ' plan, ' + showDate(s0) + ' to ' + showDate(finish) + ' (' + total + ' weeks)\n' + rows.map(function (r) { return r.n + ' ' + r.t + ': ' + (r.done ? r.from.toLowerCase() : r.from + ' to ' + r.to + ' (' + r.w + ' weeks)'); }).join('\n');
    };
    var syncForm = function () { $('[name="pw"]', form).value = st.pw; $('[name="start"]', form).value = st.start; $('[name="end"]', form).value = st.end; $('[name="credit"]', form).checked = st.credit !== false; drawWeeks(); };
    var credit = function () { return $('[name="credit"]', form).checked; };
    form.addEventListener('change', function (e) {
      var n = e.target.name;
      st.ex = false;
      if (n === 'pw' || n === 'start' || n === 'end' || n === 'credit') {
        var f = fresh($('[name="pw"]', form).value, $('[name="start"]', form).value, $('[name="end"]', form).value, credit());
        if (n === 'start' && st.pw === f.pw && parseDate(f.start)) { st.start = f.start; } else { st = f; drawWeeks(); }
      }
      render();
    });
    form.addEventListener('input', function (e) { var i = e.target.getAttribute('data-w'); if (i != null) { st.weeks[+i] = e.target.value; st.ex = false; render(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); reveal(root); });
    $('[data-tool-reset]', form).addEventListener('click', function () { st = fresh(st.pw, st.start, st.end, credit()); syncForm(); render(); });
    var rf = $('[data-tl-refresh]', root);
    if (rf) rf.addEventListener('click', function () { st = fresh(st.pw, st.start, st.end, true); syncForm(); render(); });
    var ex = $('[data-tool-example]', form);
    if (ex) ex.addEventListener('click', function () { st = EXAMPLE(); syncForm(); render(); reveal(root); });
    var cb = $('[data-copy]', root);
    if (cb) cb.addEventListener('click', function () { if (text) copy(text, cb, root); });
    syncForm(); render();
  }

  // ------------------------------------------------------------------ literature search (PubMed, Europe PMC, OpenAlex)
  // Asks each database from the browser, only when Search is pressed. Text from the databases is always escaped,
  // and links are built here from checked IDs, never taken as HTML.
  var LIT_API = {
    pubmed: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',
    epmc: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search',
    openalex: 'https://api.openalex.org/works'
  };
  var LIT_NAME = { pubmed: 'PubMed', epmc: 'Europe PMC', openalex: 'OpenAlex' };
  var LIT_TYPE = {
    sr: '(systematic review[pt] OR meta-analysis[pt])',
    rct: 'randomized controlled trial[pt]',
    guide: '(guideline[pt] OR practice guideline[pt])'
  };
  var decode = function (s) { var t = d.createElement('textarea'); t.innerHTML = String(s == null ? '' : s).replace(/<[^>]*>/g, ''); return t.value.replace(/\s+/g, ' ').trim(); };
  var cleanDoi = function (v) { var m = /(10\.\d{4,9}\/\S+)$/.exec(String(v || '').trim()); return m ? m[1].replace(/[.,;]+$/, '') : ''; };
  var cleanPmid = function (v) { var m = /(\d{1,9})\/?$/.exec(String(v || '').trim()); return m ? m[1] : ''; };
  var cleanPmc = function (v) { var m = /^(PMC\d+)$/i.exec(String(v || '').trim()); return m ? m[1].toUpperCase() : ''; };
  var webUrl = function (v) { v = String(v || '').trim(); return /^https?:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; };
  var plainQuery = function (q) { return q.replace(/\[[a-z/ :-]+\]/gi, '').replace(/\s+/g, ' ').trim(); };
  var yearOf = function (v) { var m = /(1[89]\d\d|20\d\d|2100)/.exec(String(v || '')); return m ? m[1] : ''; };
  function fetchJson(url, ms) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (timer) clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  function litPubmed(o) {
    var term = o.q;
    if (LIT_TYPE[o.type]) term = '(' + term + ') AND ' + LIT_TYPE[o.type];
    if (o.oa) term = '(' + term + ') AND free full text[sb]';
    var url = LIT_API.pubmed + 'esearch.fcgi?db=pubmed&retmode=json&retmax=20&sort=relevance&tool=researchsteps&term=' + encodeURIComponent(term);
    if (o.from || o.to) url += '&datetype=pdat&mindate=' + (o.from || '1800') + '&maxdate=' + (o.to || '3000');
    return fetchJson(url).then(function (j) {
      var r = j && j.esearchresult;
      if (!r) throw new Error('unexpected answer');
      var ids = (r.idlist || []).map(cleanPmid).filter(Boolean);
      var count = parseInt(r.count, 10) || 0;
      if (!ids.length) return { count: count, items: [] };
      return fetchJson(LIT_API.pubmed + 'esummary.fcgi?db=pubmed&retmode=json&tool=researchsteps&id=' + ids.join(',')).then(function (s) {
        var res = (s && s.result) || {};
        var items = ids.map(function (id) {
          var x = res[id];
          if (!x) return null;
          var aid = function (t) { var a = (x.articleids || []).filter(function (y) { return y.idtype === t; })[0]; return a ? a.value : ''; };
          var types = (x.pubtype || []).join(' ').toLowerCase();
          return {
            title: decode(x.title), authors: (x.authors || []).map(function (a) { return decode(a.name); }).filter(Boolean),
            journal: decode(x.fulljournalname || x.source), year: yearOf(x.pubdate || x.epubdate), doi: cleanDoi(aid('doi')),
            pmid: id, pmcid: cleanPmc(aid('pmc')),
            type: /systematic review|meta-analysis/.test(types) ? 'Systematic review' : /randomized controlled trial/.test(types) ? 'Randomised trial' : /guideline/.test(types) ? 'Guideline' : /review/.test(types) ? 'Review' : ''
          };
        }).filter(Boolean);
        return { count: count, items: items };
      });
    });
  }
  function litEpmc(o) {
    var q = '(' + plainQuery(o.q) + ')';
    if (o.from || o.to) q += ' AND PUB_YEAR:[' + (o.from || '1800') + ' TO ' + (o.to || '3000') + ']';
    if (o.oa) q += ' AND OPEN_ACCESS:y';
    return fetchJson(LIT_API.epmc + '?format=json&pageSize=20&resultType=lite&query=' + encodeURIComponent(q)).then(function (j) {
      if (!j || !j.resultList) throw new Error('unexpected answer');
      var items = (j.resultList.result || []).map(function (x) {
        var pt = String(x.pubType || '').toLowerCase();
        return {
          title: decode(x.title), authors: String(x.authorString || '').replace(/\.$/, '').split(/,\s*/).map(decode).filter(Boolean),
          journal: decode(x.journalTitle || x.bookOrReportDetails && x.bookOrReportDetails.publisher), year: yearOf(x.pubYear), doi: cleanDoi(x.doi),
          pmid: cleanPmid(x.pmid || (x.source === 'MED' ? x.id : '')), pmcid: cleanPmc(x.pmcid),
          preprint: x.source === 'PPR',
          type: /systematic review|meta-analysis/.test(pt) ? 'Systematic review' : /randomized controlled trial/.test(pt) ? 'Randomised trial' : /guideline/.test(pt) ? 'Guideline' : /review/.test(pt) ? 'Review' : ''
        };
      });
      return { count: parseInt(j.hitCount, 10) || 0, items: items };
    });
  }
  function litOpenalex(o) {
    var f = [];
    if (o.from) f.push('from_publication_date:' + o.from + '-01-01');
    if (o.to) f.push('to_publication_date:' + o.to + '-12-31');
    if (o.oa) f.push('is_oa:true');
    var url = LIT_API.openalex + '?per-page=20&search=' + encodeURIComponent(plainQuery(o.q)) + (f.length ? '&filter=' + f.join(',') : '');
    return fetchJson(url).then(function (j) {
      if (!j || !j.results) throw new Error('unexpected answer');
      var items = j.results.map(function (x) {
        var loc = x.primary_location || {};
        return {
          title: decode(x.display_name || x.title), authors: (x.authorships || []).map(function (a) { return decode(a.author && a.author.display_name); }).filter(Boolean),
          journal: decode(loc.source && loc.source.display_name), year: yearOf(x.publication_year), doi: cleanDoi(x.doi),
          pmid: cleanPmid(x.ids && x.ids.pmid), pmcid: cleanPmc(x.ids && x.ids.pmcid && String(x.ids.pmcid).replace(/^.*\//, '').replace(/\/$/, '')),
          oa: webUrl(x.open_access && x.open_access.oa_url), type: x.type === 'review' ? 'Review' : ''
        };
      });
      return { count: (j.meta && parseInt(j.meta.count, 10)) || 0, items: items };
    });
  }
  var LIT_RUN = { pubmed: litPubmed, epmc: litEpmc, openalex: litOpenalex };
  var litKey = function (r) {
    if (r.doi) return 'doi:' + r.doi.toLowerCase();
    if (r.pmid) return 'pmid:' + r.pmid;
    return 't:' + r.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 120) + (r.year || '');
  };
  // Merge the sources: same DOI, PubMed ID or title is one record. A record found by more sources, or ranked higher, comes first.
  function litMerge(lists) {
    var byKey = {}, out = [];
    // PubMed first, then Europe PMC, then OpenAlex, whatever order the answers came in, so the best-kept details win.
    ['pubmed', 'epmc', 'openalex'].filter(function (src) { return lists[src]; }).forEach(function (src) {
      lists[src].forEach(function (r, i) {
        if (!r.title) return;
        var keys = [r.doi && 'doi:' + r.doi.toLowerCase(), r.pmid && 'pmid:' + r.pmid, 't:' + r.title.toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 120) + (r.year || '')].filter(Boolean);
        var hit = null;
        keys.forEach(function (k) { if (!hit && byKey[k]) hit = byKey[k]; });
        if (!hit) { hit = { src: [], score: 0 }; out.push(hit); }
        ['title', 'journal', 'year', 'doi', 'pmid', 'pmcid', 'oa', 'type'].forEach(function (f) { if (!hit[f] && r[f]) hit[f] = r[f]; });
        if ((!hit.authors || !hit.authors.length) && r.authors && r.authors.length) hit.authors = r.authors.slice(0, 50);
        if (r.preprint) hit.preprint = true;
        if (hit.src.indexOf(src) < 0) { hit.src.push(src); hit.score += 21 - i; }
        keys.concat(hit.doi ? ['doi:' + hit.doi.toLowerCase()] : [], hit.pmid ? ['pmid:' + hit.pmid] : []).forEach(function (k) { byKey[k] = hit; });
      });
    });
    out.forEach(function (r) { r.authors = r.authors || []; r.key = litKey(r); });
    return out.sort(function (a, b) { return b.score - a.score; });
  }
  var litLinks = function (r) {
    var L = [];
    if (r.pmid) L.push(['PubMed', 'https://pubmed.ncbi.nlm.nih.gov/' + r.pmid + '/']);
    if (r.doi) L.push(['DOI', 'https://doi.org/' + encodeURI(r.doi)]);
    if (r.pmcid) L.push(['Free full text', 'https://pmc.ncbi.nlm.nih.gov/articles/' + r.pmcid + '/']);
    else if (r.oa) L.push(['Free full text', r.oa]);
    return L;
  };
  var litAuthors = function (a) { return !a.length ? '' : a.length > 3 ? a.slice(0, 3).join(', ') + ' et al.' : a.join(', '); };
  function litCard(r, saved, inSaved) {
    var links = litLinks(r), main = links[0] ? links[0][1] : '';
    var meta = [litAuthors(r.authors), [r.journal, r.year].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
    return '<li class="lit-item" data-lit-key="' + esc(r.key) + '">' +
      '<p class="lit-title">' + (main ? '<a href="' + esc(main) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + '</a>' : esc(r.title)) + '</p>' +
      (meta ? '<p class="lit-meta small">' + esc(meta) + '</p>' : '') +
      '<p class="lit-tags">' + (r.src || []).map(function (s) { return '<span class="lit-src-tag">' + esc(LIT_NAME[s] || s) + '</span>'; }).join('') +
      (r.type ? '<span class="lit-type">' + esc(r.type) + '</span>' : '') + (r.preprint ? '<span class="lit-type lit-pre">Preprint</span>' : '') +
      ((r.pmcid || r.oa) ? '<span class="lit-type lit-free">Free full text</span>' : '') + '</p>' +
      '<p class="lit-links small">' + links.map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + '</a>'; }).join(' · ') +
      (inSaved ? ' <button type="button" class="btn btn-line btn-sm" data-lit-remove>Remove</button>'
        : ' <label class="f-check lit-keep"><input type="checkbox" data-lit-save' + (saved ? ' checked' : '') + '><span>Save</span></label>') + '</p></li>';
  }
  var risOf = function (list) {
    return list.map(function (r) {
      var L = ['TY  - JOUR', 'TI  - ' + r.title];
      r.authors.forEach(function (a) { L.push('AU  - ' + a); });
      if (r.journal) L.push('JO  - ' + r.journal);
      if (r.year) L.push('PY  - ' + r.year);
      if (r.doi) L.push('DO  - ' + r.doi);
      if (r.pmid) L.push('AN  - ' + r.pmid);
      var u = litLinks(r)[0];
      if (u) L.push('UR  - ' + u[1]);
      if (r.type) L.push('KW  - ' + r.type);
      L.push('ER  - ');
      return L.join('\r\n');
    }).join('\r\n\r\n') + '\r\n';
  };
  var csvCell = function (v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) || /^[=+\-@]/.test(v) ? '"' + (/^[=+\-@]/.test(v) ? "'" : '') + v.replace(/"/g, '""') + '"' : v; };
  var csvOf = function (list) {
    var rows = [['Title', 'Authors', 'Journal', 'Year', 'DOI', 'PMID', 'PMCID', 'Type', 'Found in', 'Link']];
    list.forEach(function (r) { var u = litLinks(r)[0]; rows.push([r.title, r.authors.join('; '), r.journal, r.year, r.doi, r.pmid, r.pmcid, r.type, (r.src || []).map(function (s) { return LIT_NAME[s] || s; }).join('; '), u ? u[1] : '']); });
    return rows.map(function (row) { return row.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  };
  function litsearch(root) {
    var form = $('form', root), out = $('[data-out]', root), stat = $('[data-lit-status]', root), empty = $('[data-lit-empty]', root);
    var openBox = $('[data-lit-open]', root), openHint = $('[data-lit-open-hint]', root);
    var savedBox = $('[data-lit-saved]', root), countEl = $('[data-lit-count]', root), none = $('[data-lit-none]', root);
    var KEY = 'rs.tool.lit', SKEY = 'rs.lit.saved';
    var EXAMPLE = { q: '"heart failure" AND (SGLT2 inhibitor OR empagliflozin OR dapagliflozin)', from: '2015', to: '', type: 'sr', oa: false, pubmed: true, epmc: true, openalex: true };
    var saved = load(SKEY, []);
    if (!Array.isArray(saved)) saved = [];
    var shown = [], busy = 0;
    var read = function () {
      var o = {};
      $$('[name]', form).forEach(function (el) { o[el.name] = el.type === 'checkbox' ? el.checked : el.value; });
      o.q = String(o.q || '').trim().slice(0, 1000);
      o.from = yearOf(o.from); o.to = yearOf(o.to);
      if (o.from && o.to && +o.from > +o.to) { var t = o.from; o.from = o.to; o.to = t; }
      return o;
    };
    var st = load(KEY, null);
    if (st) fill(form, st);
    var fromUrl = (function () { try { return new URLSearchParams(location.search).get('q') || ''; } catch (e) { return ''; } })();
    if (fromUrl) $('[name="q"]', form).value = fromUrl.slice(0, 1000);
    // Buttons that open the same search in a new tab. Cochrane and Epistemonikos have no stable search address,
    // so their buttons copy the words and open the site.
    function paintOpen() {
      var o = read(), q = o.q, p = plainQuery(q);
      var pm = q;
      if (LIT_TYPE[o.type]) pm = '(' + pm + ') AND ' + LIT_TYPE[o.type];
      if (o.oa) pm = '(' + pm + ') AND free full text[sb]';
      if (o.from || o.to) pm = '(' + pm + ') AND ' + (o.from || '1800') + ':' + (o.to || '3000') + '[dp]';
      var gs = 'https://scholar.google.com/scholar?q=' + encodeURIComponent(p) + (o.from ? '&as_ylo=' + o.from : '') + (o.to ? '&as_yhi=' + o.to : '');
      var targets = [
        ['Google Scholar', gs, ''], ['PubMed', 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(pm), ''],
        ['Europe PMC', 'https://europepmc.org/search?query=' + encodeURIComponent(p), ''],
        ['ClinicalTrials.gov', 'https://clinicaltrials.gov/search?term=' + encodeURIComponent(p), ''],
        ['Cochrane Library', 'https://www.cochranelibrary.com/', 'copy'], ['Epistemonikos', 'https://www.epistemonikos.org/', 'copy']
      ];
      openHint.textContent = q ? 'Opens in a new tab. Cochrane Library and Epistemonikos copy your words first: paste them into their search box.' : 'Type your search words to fill these in.';
      openBox.innerHTML = targets.map(function (t) {
        return q ? '<a class="btn btn-line btn-sm" href="' + esc(t[1]) + '" target="_blank" rel="noopener noreferrer"' + (t[2] ? ' data-lit-copyopen' : '') + ' data-lit-target="' + esc(t[0]) + '">' + esc(t[0]) + '</a>'
          : '<span class="btn btn-line btn-sm is-off" aria-disabled="true">' + esc(t[0]) + '</span>';
      }).join('');
    }
    openBox.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('[data-lit-copyopen]');
      if (!a) return;
      var q = plainQuery(read().q);
      try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(q).catch(function () {}); } catch (x) { /* */ }
      status(root, 'Your search words are copied. Paste them into the search box on ' + a.getAttribute('data-lit-target') + '.');
    });
    function paintSaved() {
      countEl.textContent = String(saved.length);
      none.hidden = saved.length > 0;
      savedBox.innerHTML = saved.map(function (r) { return litCard(r, true, true); }).join('');
      $$('[data-lit-save]', out).forEach(function (cb) { var k = cb.closest('[data-lit-key]').getAttribute('data-lit-key'); cb.checked = saved.some(function (r) { return r.key === k; }); });
    }
    var keep = function () { save(SKEY, saved); paintSaved(); };
    function paintResults() {
      out.innerHTML = shown.map(function (r) { return litCard(r, saved.some(function (s) { return s.key === r.key; }), false); }).join('');
    }
    out.addEventListener('change', function (e) {
      var cb = e.target;
      if (!cb.hasAttribute || !cb.hasAttribute('data-lit-save')) return;
      var k = cb.closest('[data-lit-key]').getAttribute('data-lit-key');
      var r = shown.filter(function (x) { return x.key === k; })[0];
      saved = saved.filter(function (x) { return x.key !== k; });
      if (cb.checked && r) { if (saved.length >= 500) { cb.checked = false; status(root, 'The saved list holds 500 records. Download it and clear it first.'); return; } saved.push(r); }
      keep();
      status(root, cb.checked ? 'Saved. ' + saved.length + ' in your list.' : 'Removed from your list.');
    });
    savedBox.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lit-remove]');
      if (!b) return;
      var k = b.closest('[data-lit-key]').getAttribute('data-lit-key');
      saved = saved.filter(function (x) { return x.key !== k; });
      keep();
    });
    function search() {
      var o = read();
      save(KEY, o);
      paintOpen();
      if (!o.q) { stat.innerHTML = ''; out.innerHTML = ''; shown = []; empty.hidden = false; empty.textContent = 'Type your search words first.'; return; }
      var srcs = ['pubmed', 'epmc', 'openalex'].filter(function (s) { return o[s]; });
      if (!srcs.length) { empty.hidden = false; empty.textContent = 'Tick at least one place to search in.'; return; }
      var run = ++busy, lists = {}, left = srcs.length;
      empty.hidden = false; empty.textContent = 'Searching…';
      out.innerHTML = ''; shown = [];
      stat.innerHTML = srcs.map(function (s) { return '<li data-lit-src="' + s + '" class="is-wait"><strong>' + esc(LIT_NAME[s]) + ':</strong> <span>searching…</span></li>'; }).join('');
      srcs.forEach(function (s) {
        var li = $('[data-lit-src="' + s + '"]', stat), msg = $('span', li);
        LIT_RUN[s](o).then(function (res) {
          if (run !== busy) return;
          lists[s] = res.items;
          li.className = 'is-ok';
          msg.textContent = res.count ? fmt(res.count) + ' found' + (res.count > res.items.length ? ', showing the first ' + res.items.length : '') : 'nothing found';
        }, function () {
          if (run !== busy) return;
          lists[s] = [];
          li.className = 'is-err';
          msg.textContent = 'could not be reached from here. Use the ' + LIT_NAME[s] + ' button above to run the search on its own site.';
        }).then(function () {
          if (run !== busy) return;
          shown = litMerge(lists);
          paintResults();
          left -= 1;
          empty.hidden = shown.length > 0;
          if (!shown.length) empty.textContent = left ? 'Searching…' : 'No results. Try fewer words, or OR between synonyms.';
          if (!left && shown.length) status(root, shown.length + ' records after merging duplicates.');
        });
      });
      reveal(root);
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); search(); });
    form.addEventListener('input', function () { save(KEY, read()); paintOpen(); });
    form.addEventListener('change', function () { save(KEY, read()); paintOpen(); });
    var reset = $('[data-tool-reset]', form);
    if (reset) reset.addEventListener('click', function () { form.reset(); clear(form); $$('[name="pubmed"],[name="epmc"],[name="openalex"]', form).forEach(function (c) { c.checked = true; }); save(KEY, read()); paintOpen(); busy++; shown = []; out.innerHTML = ''; stat.innerHTML = ''; empty.hidden = false; empty.textContent = 'Press Search to see results here.'; });
    var ex = $('[data-tool-example]', form);
    if (ex) ex.addEventListener('click', function () { clear(form); fill(form, EXAMPLE); search(); });
    var picoBtn = $('[data-lit-pico]', form), picoQ = load('rs.pico.search', '');
    if (picoBtn && picoQ) {
      picoBtn.hidden = false;
      picoBtn.addEventListener('click', function () { $('[name="q"]', form).value = String(load('rs.pico.search', '') || '').replace(/\s+/g, ' ').trim(); save(KEY, read()); paintOpen(); status(root, 'Your PICO search is in the box. Press Search.'); });
    }
    var ris = $('[data-lit-ris]', root), csv = $('[data-lit-csv]', root), cp = $('[data-copy]', root), clr = $('[data-lit-clear]', root);
    var need = function () { if (!saved.length) { status(root, 'Save some records first.'); return false; } return true; };
    var hand = function (text, name, type, btn) { if (framed) copy(text, btn, root); else { download(name, text, type); status(root, 'Downloaded ' + name + '.'); } };
    if (framed) { ris.textContent = 'Copy RIS'; csv.textContent = 'Copy CSV'; }
    ris.addEventListener('click', function () { if (need()) hand(risOf(saved), 'researchsteps-search.ris', 'application/x-research-info-systems', ris); });
    csv.addEventListener('click', function () { if (need()) hand(csvOf(saved), 'researchsteps-search.csv', 'text/csv', csv); });
    cp.addEventListener('click', function () { if (need()) copy(risOf(saved), cp, root); });
    // Two presses clear the list, so one slip cannot lose it (preview frames block confirm boxes).
    clr.addEventListener('click', function () {
      if (!saved.length) return;
      if (!clr.hasAttribute('data-armed')) { clr.setAttribute('data-armed', ''); clr.textContent = 'Press again to clear ' + saved.length; setTimeout(function () { clr.removeAttribute('data-armed'); clr.textContent = 'Clear saved'; }, 4000); return; }
      clr.removeAttribute('data-armed'); clr.textContent = 'Clear saved';
      saved = []; keep(); status(root, 'Your saved list is empty.');
    });
    paintOpen(); paintSaved();
  }

  var map = { 'sample-size': sampleSize, prisma: prisma, pico: pico, rob: rob, 'two-by-two': twoByTwo, 'cost-effect': costEffect, overlap: overlap, timeline: timeline, litsearch: litsearch };
  $$('[data-tool]').forEach(function (el) { var fn = map[el.getAttribute('data-tool')]; if (fn) fn(el); });
})();
