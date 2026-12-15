// researchsteps. — small helpers, no dependencies. Progress is kept in this browser only (localStorage).
(function () {
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('rs.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('rs.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Inside a preview frame, downloads, printing and dialogs are blocked: mark the page so those buttons hide.
  try { if (window.self !== window.top) document.documentElement.classList.add('framed'); } catch (e) { document.documentElement.classList.add('framed'); }

  // Mobile menu
  var btn = $('.menu-btn'), nav = $('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // ---------- version: Beginner or Pro ----------
  // The choice is kept in this browser. The Beginner home page sends someone who chose Pro to the Pro home page.
  $$('[data-mode-set]').forEach(function (a) { a.addEventListener('click', function () { store.set('mode', a.getAttribute('data-mode-set')); }); });
  var proChoice = $('.mode-choice [data-mode-set="pro"]');
  if (proChoice && document.documentElement.getAttribute('data-mode') === 'beginner' && store.get('mode', '') === 'pro') {
    try { location.replace(proChoice.getAttribute('href')); } catch (e) {}
  }

  // ---------- progress ----------
  // A step's progress (0 to 1) is the best of: its checklist ticks, its plan ticks, its "Where am I?" answer and its work score.
  var checks = store.get('checks', {}) || {};
  function fraction(key) {
    var f = 0, c = checks[key];
    if (c && c.total && c.done) f = Math.max(f, c.done.length / c.total);
    var p = (store.get('plan', {}) || {})[key];
    if (p && p.total && p.done) f = Math.max(f, p.done.length / p.total);
    var w = (store.get('where', {}) || {})[key];
    if (typeof w === 'number') f = Math.max(f, w);
    var wk = (store.get('work', {}) || {})[key];
    if (wk && wk.scores && wk.scores.length) {
      var sum = 0; wk.scores.forEach(function (x) { sum += (+x || 0); });
      f = Math.max(f, sum / (2 * wk.scores.length));
    }
    return Math.max(0, Math.min(1, f));
  }
  function isDone(key) { return fraction(key) >= 1; }
  // How a step fits the study design saved in this browser (window.RS_FIT comes from fit-data.js).
  function fitFor(key) {
    var m = store.get('design', null), F = window.RS_FIT;
    if (!m || !F || !F.fit[m.slug]) return null;
    var i = key.indexOf('/'), pw = key.slice(0, i), st = key.slice(i + 1);
    return (F.fit[m.slug][pw] || {})[st] || null;
  }
  function notNeeded(key) { var e = fitFor(key); return !!e && (e[0] === 'skip' || e[0] === 'optional'); }
  function designName() { var m = store.get('design', null); return m ? m.name : ''; }
  function stepKeys(pw) { return $$('.meter li[data-key], [data-pkey]').map(function (el) { return el.getAttribute('data-key') || el.getAttribute('data-pkey'); }).filter(function (k, i, a) { return k.indexOf(pw + '/') === 0 && a.indexOf(k) === i; }); }
  function doneCount(pw) {
    var keys = stepKeys(pw);
    if (!keys.length) keys = Object.keys(checks).filter(function (k) { return k.indexOf(pw + '/') === 0; });
    return keys.filter(function (k) { return !notNeeded(k) && isDone(k); }).length;
  }
  function paintFitMarks() {
    var name = designName();
    $$('.meter li[data-key]').forEach(function (li) {
      var e = fitFor(li.getAttribute('data-key')), a = $('a', li);
      ['fit-change', 'fit-skip', 'fit-optional'].forEach(function (c) { li.classList.remove(c); });
      if (!a.hasAttribute('data-title')) a.setAttribute('data-title', a.getAttribute('title'));
      var t = a.getAttribute('data-title');
      if (e) {
        li.classList.add('fit-' + e[0]);
        t += e[0] === 'change' ? ' (for your ' + name + ': ' + e[1] + ')' : e[0] === 'skip' ? ' (not needed for your ' + name + ')' : ' (optional for your ' + name + ')';
      }
      a.setAttribute('title', t);
    });
    $$('.tile[data-key]').forEach(function (tile) {
      var e = fitFor(tile.getAttribute('data-key')), tag = $('.fit-tag', tile);
      ['fit-change', 'fit-skip', 'fit-optional'].forEach(function (c) { tile.classList.remove(c); });
      if (!e) { if (tag) tag.remove(); return; }
      tile.classList.add('fit-' + e[0]);
      if (!tag) { tag = document.createElement('span'); tag.className = 'fit-tag'; $('strong', tile).parentNode.appendChild(tag); }
      tag.textContent = e[0] === 'change' ? 'For you: ' + e[1] : e[0] === 'skip' ? 'Skip for your ' + name : 'Optional for your ' + name;
    });
  }

  function paintProgress() {
    checks = store.get('checks', {}) || {};
    $$('.meter li[data-key]').forEach(function (li) {
      var f = fraction(li.getAttribute('data-key'));
      li.classList.toggle('done', f >= 1);
      li.classList.toggle('partly', f > 0 && f < 1);
    });
    paintFitMarks();
    $$('.meter-pos').forEach(function (el) {
      if (!el.hasAttribute('data-base')) el.setAttribute('data-base', el.textContent);
      var pw = el.getAttribute('data-pw'), n = doneCount(pw);
      var skip = stepKeys(pw).filter(notNeeded).length;
      el.textContent = el.getAttribute('data-base') + (skip ? ' · ' + skip + ' not needed for you' : '') + (n ? ' · ' + n + ' done' : '');
    });
    $$('.tile[data-key]').forEach(function (t) { var f = fraction(t.getAttribute('data-key')); t.classList.toggle('is-done', f >= 1); t.classList.toggle('is-partly', f > 0 && f < 1); });
    $$('.progress[data-pw]').forEach(function (p) {
      var pw = p.getAttribute('data-pw');
      var keys = $$('.tile[data-key]').map(function (t) { return t.getAttribute('data-key'); }).filter(function (k) { return k.indexOf(pw + '/') === 0 && !notNeeded(k); }).filter(function (k, i, a) { return a.indexOf(k) === i; });
      var total = keys.length || +p.getAttribute('data-total');
      var n = keys.filter(isDone).length, any = keys.some(function (k) { return fraction(k) > 0; });
      $('.bar span', p).style.width = Math.round(100 * n / total) + '%';
      if (any) $('.progress-text', p).textContent = n + ' of ' + total + ' steps done' + (keys.some(function (k) { var f = fraction(k); return f > 0 && f < 1; }) ? ', some partly done' : '') + '. Saved in this browser only.';
      var r = $('[data-reset]', p); if (r) r.hidden = !any;
    });
  }
  window.RS = { store: store, fraction: fraction, paint: paintProgress, fit: fitFor, notNeeded: notNeeded, armed: function (b) { return armed(b); } };

  $$('.checklist[data-key]').forEach(function (box) {
    var key = box.getAttribute('data-key'), total = +box.getAttribute('data-total');
    var inputs = $$('input[type=checkbox]', box);
    var saved = (checks[key] && checks[key].done) || [];
    inputs.forEach(function (inp) { inp.checked = saved.indexOf(+inp.getAttribute('data-i')) !== -1; });
    function update(save) {
      var done = inputs.filter(function (i) { return i.checked; }).map(function (i) { return +i.getAttribute('data-i'); });
      if (save) { if (done.length) checks[key] = { done: done, total: total }; else delete checks[key]; store.set('checks', checks); }
      var c = $('.check-count', box);
      c.textContent = done.length === total ? 'All ' + total + ' done. This step now shows as done in the step meter.' : done.length + ' of ' + total + ' done';
      box.classList.toggle('complete', done.length === total);
      paintProgress();
    }
    inputs.forEach(function (i) { i.addEventListener('change', function () { update(true); }); });
    var clear = $('[data-check-clear]', box);
    if (clear) clear.addEventListener('click', function () { if (!armed(clear)) return; inputs.forEach(function (i) { i.checked = false; }); update(true); });
    update(false);
  });

  // Two presses to clear: the first arms the button, the second clears. (Confirm dialogs are blocked in preview frames.)
  function armed(b) {
    if (b.classList.contains('is-armed')) { b.classList.remove('is-armed'); b.textContent = b.getAttribute('data-label'); clearTimeout(b._t); return true; }
    b.setAttribute('data-label', b.textContent);
    b.classList.add('is-armed');
    b.textContent = 'Press again to clear';
    b._t = setTimeout(function () { b.classList.remove('is-armed'); b.textContent = b.getAttribute('data-label'); }, 4000);
    return false;
  }
  $$('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var pw = b.getAttribute('data-reset');
      if (!armed(b)) return;
      Object.keys(checks).forEach(function (k) { if (k.indexOf(pw + '/') === 0) delete checks[k]; });
      store.set('checks', checks);
      ['plan', 'where'].forEach(function (name) { var o = store.get(name, {}) || {}; Object.keys(o).forEach(function (k) { if (k.indexOf(pw + '/') === 0) delete o[k]; }); store.set(name, o); });
      paintProgress();
      var t = $('.progress[data-pw="' + pw + '"] .progress-text');
      if (t) t.textContent = 'Progress cleared. Your written work and scores are kept on each step.';
    });
  });
  paintProgress();

  // Keep the current step visible in the step meter
  var current = $('.meter li.current'), meter = $('.meter');
  if (current && meter) meter.scrollLeft = Math.max(0, current.offsetLeft - meter.clientWidth / 2 + current.clientWidth / 2);

  // ---------- continue where you left off ----------
  var art = $('article[data-step-key]');
  if (art) store.set('last', { href: location.href, title: art.getAttribute('data-step-title') });
  var resume = $('[data-resume]'), last = store.get('last', null);
  if (resume && last && last.href && /^(https?|file):/.test(last.href)) {
    $('a', resume).setAttribute('href', last.href);
    $('strong', resume).textContent = last.title;
    resume.hidden = false;
  }

  // ---------- collapsible sections: open one when a link points to it ----------
  // Opens the folded section that holds the target too, so "How ↓" on the guideline lands on an open item.
  function openFor(el) {
    for (var n = el; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true;
  }
  function openTarget() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) openFor(el);
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var id = a.getAttribute('href').slice(1);
      var el = id && document.getElementById(id);
      if (el) openFor(el);
    });
  });

  // ---------- my study design ----------
  var mine = store.get('design', null);
  function paintDesign() {
    $$('.design-note[data-design]').forEach(function (n) { n.classList.toggle('mine', !!mine && n.getAttribute('data-design') === mine.slug); });
    $$('[data-my-design-hint]').forEach(function (h) {
      var has = mine && h.parentNode.querySelector('.design-note[data-design="' + mine.slug + '"]');
      h.textContent = mine
        ? (has ? 'Your design, ' + mine.name + ', is shown first.' : 'This step has no separate note for your design, ' + mine.name + '. The advice above applies.')
        : 'Pick your study design at the top of this page and its note will show first here.';
    });
    $$('[data-my-design]').forEach(function (b) {
      var on = !!mine && mine.slug === b.getAttribute('data-my-design');
      b.textContent = on ? 'This is my study design ✓' : 'Set as my study design';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    $$('[data-my-design-status]').forEach(function (s) {
      var on = mine && s.parentNode.querySelector('[data-my-design="' + mine.slug + '"]');
      s.textContent = on ? 'Saved in this browser. Step pages now show the note for this design first. Press again to clear it.' : '';
    });
  }
  function paintFitBoxes() {
    $$('[data-fit-box]').forEach(function (box) {
      var sel = $('[data-fit-select]', box), sum = $('[data-fit-sum]', box);
      if (sel) sel.value = mine ? mine.slug : '';
      var shown = false;
      $$('.fit-note', box).forEach(function (n) { var on = !!mine && n.getAttribute('data-fit-for') === mine.slug; n.hidden = !on; if (on) shown = true; });
      box.classList.toggle('is-set', !!mine);
      if (sum) {
        if (!sum.hasAttribute('data-ask')) sum.setAttribute('data-ask', sum.textContent);
        sum.textContent = mine ? (shown ? '' : 'Saved for every page. Steps that change or drop out for it are marked.') : sum.getAttribute('data-ask');
        sum.hidden = !sum.textContent;
      }
    });
  }
  function designChanged() {
    paintDesign(); paintFitBoxes(); paintProgress();
    try { document.dispatchEvent(new CustomEvent('rs-design')); } catch (e) {}
  }
  function setDesign(slug, name) { mine = { slug: slug, name: name }; store.set('design', mine); designChanged(); }
  $$('[data-fit-select]').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var v = sel.value, F = window.RS_FIT;
      if (!v) { mine = null; store.set('design', null); designChanged(); }
      else setDesign(v, F && F.names[v] ? F.names[v] : sel.options[sel.selectedIndex].text);
    });
  });
  $$('[data-my-design]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (mine && mine.slug === b.getAttribute('data-my-design')) { mine = null; store.set('design', null); designChanged(); }
      else setDesign(b.getAttribute('data-my-design'), b.getAttribute('data-my-design-name'));
    });
  });
  paintDesign();
  paintFitBoxes();

  // ---------- design finder ----------
  var qbox = $('[data-quiz]'), qdata = $('#quiz-data');
  if (qbox && qdata) {
    var data = null;
    try { data = JSON.parse(qdata.textContent); } catch (e) {}
    if (data) {
      var trail = [];
      var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
      var render = function (id, isResult) {
        qbox.innerHTML = '';
        qbox.appendChild(el('div', 'quiz-step', isResult ? 'Suggested design' : 'Question ' + (trail.length + 1)));
        if (isResult) {
          var r = data.results[id];
          qbox.appendChild(el('h3', 'quiz-q', r.name));
          qbox.appendChild(el('p', 'soft', r.summary));
          var row = el('div', 'btns');
          var go = el('a', 'btn btn-dark', 'Open the guide'); go.href = r.href; row.appendChild(go);
          var set = el('button', 'btn btn-line', mine && mine.slug === id ? 'This is my study design ✓' : 'Set as my study design'); set.type = 'button';
          set.addEventListener('click', function () { setDesign(id, r.name); set.textContent = 'This is my study design ✓'; });
          row.appendChild(set);
          qbox.appendChild(row);
        } else {
          var node = data.nodes[id];
          qbox.appendChild(el('h3', 'quiz-q', node.q));
          var opts = el('div', 'quiz-opts');
          node.opts.forEach(function (o) {
            var b = el('button', 'quiz-opt', o.l); b.type = 'button';
            b.addEventListener('click', function () { trail.push(id); if (o.result) render(o.result, true); else render(o.next, false); });
            opts.appendChild(b);
          });
          qbox.appendChild(opts);
        }
        if (trail.length) {
          var bar = el('div', 'quiz-nav');
          var back = el('button', 'btn btn-ghost btn-sm', '← Back'); back.type = 'button';
          back.addEventListener('click', function () { render(trail.pop(), false); });
          var again = el('button', 'btn btn-ghost btn-sm', 'Start over'); again.type = 'button';
          again.addEventListener('click', function () { trail = []; render('start', false); });
          bar.appendChild(back); bar.appendChild(again);
          qbox.appendChild(bar);
          var h = $('.quiz-q', qbox);
          if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
        }
      };
      render('start', false);
    }
  }

  // ---------- printing: open folded sections first ----------
  var opened = [];
  window.addEventListener('beforeprint', function () {
    opened = $$('details:not([open])');
    opened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
  $$('[data-print]').forEach(function (b) { b.addEventListener('click', function () { try { window.print(); } catch (e) { /* blocked */ } }); });

  // ---------- glossary filter ----------
  var gf = $('[data-gloss-filter]');
  if (gf) {
    var filterGloss = function () {
      var q = gf.value.trim().toLowerCase(), shown = 0;
      $$('.gloss').forEach(function (g) {
        var hit = !q || g.getAttribute('data-term').indexOf(q) !== -1 || g.textContent.toLowerCase().indexOf(q) !== -1;
        g.hidden = !hit; if (hit) shown++;
      });
      $$('[data-letter]').forEach(function (sec) { sec.hidden = !$('.gloss:not([hidden])', sec); });
      $('[data-gloss-empty]').hidden = shown > 0;
    };
    gf.addEventListener('input', filterGloss);
  }

  // ---------- card filter (guides hub) ----------
  var cf = $('[data-filter-cards]');
  if (cf) {
    var filterCards = function () {
      var q = cf.value.trim().toLowerCase(), shown = 0;
      $$('[data-filter-item]').forEach(function (c) {
        var hit = !q || q.split(/\s+/).every(function (w) { return c.textContent.toLowerCase().indexOf(w) !== -1; });
        c.hidden = !hit; if (hit) shown++;
      });
      $$('[data-filter-group]').forEach(function (g) { g.hidden = !$('[data-filter-item]:not([hidden])', g); });
      var empty = $('[data-filter-empty]'); if (empty) empty.hidden = shown > 0;
    };
    cf.addEventListener('input', filterCards);
  }

  // ---------- site search ----------
  var sInput = $('[data-search-input]'), sData = $('#search-data');
  if (sInput && sData) {
    var docs = []; try { docs = JSON.parse(sData.textContent); } catch (e) {}
    var status = $('[data-search-status]'), list = $('[data-search-results]');
    var norm = function (t) { return (t || '').toLowerCase(); };
    var snippet = function (text, words) {
      var low = norm(text), at = -1;
      words.some(function (w) { at = low.indexOf(w); return at !== -1; });
      if (at === -1) return text.slice(0, 180) + (text.length > 180 ? '…' : '');
      var start = Math.max(0, at - 70);
      return (start ? '…' : '') + text.slice(start, start + 200) + (start + 200 < text.length ? '…' : '');
    };
    var run = function () {
      var q = sInput.value.trim();
      list.innerHTML = '';
      if (q.length < 2) { status.textContent = 'Type at least two letters.'; return; }
      var words = norm(q).split(/\s+/).filter(function (w) { return w.length > 1; });
      var phrase = norm(q);
      var scored = docs.map(function (d) {
        var t = norm(d.t), x = norm(d.x), dd = norm(d.d), score = 0;
        for (var i = 0; i < words.length; i++) {
          var w = words[i], hit = false;
          if (t.indexOf(w) !== -1) { score += 8; hit = true; }
          if (dd.indexOf(w) !== -1) { score += 3; hit = true; }
          var n = x.split(w).length - 1;
          if (n) { score += Math.min(n, 10); hit = true; }
          if (!hit) return null;
        }
        if (words.length > 1 && x.indexOf(phrase) !== -1) score += 10;
        return { d: d, s: score };
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 25);
      status.textContent = scored.length ? scored.length + (scored.length === 25 ? '+' : '') + ' pages match.' : 'No pages match. Try fewer or simpler words.';
      scored.forEach(function (r) {
        var li = document.createElement('li');
        var a = document.createElement('a'); a.href = r.d.p; a.textContent = r.d.t;
        var p = document.createElement('p'); p.textContent = snippet(r.d.x, words);
        li.appendChild(a); li.appendChild(p); list.appendChild(li);
      });
    };
    var timer;
    sInput.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
    var form = $('[data-search-form]');
    if (form) form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    var m = /[?&]q=([^&]*)/.exec(location.search);
    if (m) { sInput.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); run(); } else status.textContent = 'Type a word or phrase.';
  }
})();
