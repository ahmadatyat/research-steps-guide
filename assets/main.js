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

  // ---------- light, dark or match system ----------
  // The choice (light, dark or system) is kept in this browser. The page head sets the theme before anything is drawn.
  var root = document.documentElement;
  var sysDark = function () { try { return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); } catch (e) { return false; } };
  function choice() { var c = store.get('theme', 'system'); return c === 'dark' || c === 'light' ? c : 'system'; }
  function resolve(c) { return c === 'system' ? (sysDark() ? 'dark' : 'light') : c; }
  function paintTheme() {
    var c = choice(), dark = root.getAttribute('data-theme') === 'dark';
    $$('[data-theme-set]').forEach(function (b) { var on = b.getAttribute('data-theme-set') === c; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('on', on); });
    var meta = $('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', dark ? '#0d0d0d' : '#e5e5e2');
  }
  root.setAttribute('data-theme', resolve(choice()));
  // The new theme opens as a circle from the button that was pressed (where the browser can draw it).
  function setTheme(c, from) {
    var next = resolve(c), apply = function () { root.setAttribute('data-theme', next); paintTheme(); };
    store.set('theme', c);
    var reduce = false; try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (next !== root.getAttribute('data-theme') && document.startViewTransition && from && !reduce) {
      var r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      root.style.setProperty('--reveal-origin', x + 'px ' + y + 'px');
      root.style.setProperty('--reveal-end', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
      root.classList.add('rs-revealing');
      try { document.startViewTransition(apply).finished.then(function () { root.classList.remove('rs-revealing'); }, function () { root.classList.remove('rs-revealing'); }); }
      catch (e) { root.classList.remove('rs-revealing'); apply(); }
    } else apply();
  }
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (choice() === 'system') { root.setAttribute('data-theme', resolve('system')); paintTheme(); } }); } catch (e) {}
  $$('[data-theme-set]').forEach(function (b) {
    b.addEventListener('click', function () { setTheme(b.getAttribute('data-theme-set'), $('[data-theme-menu]') && $('[data-theme-menu]').offsetParent ? $('[data-theme-menu]') : b); closePops(); });
  });
  paintTheme();

  // ---------- small menus, the More sheet and the search palette ----------
  var openOv = null, lastFocus = null;
  function closePops() {
    $$('[data-theme-pop]').forEach(function (p) { p.hidden = true; });
    $$('[data-theme-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  $$('[data-theme-menu]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var pop = b.parentNode.querySelector('[data-theme-pop]'), show = pop.hidden;
      closePops();
      pop.hidden = !show; b.setAttribute('aria-expanded', show ? 'true' : 'false');
      if (show) { var on = $('[aria-pressed="true"]', pop) || $('button', pop); if (on) on.focus(); }
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.pop-wrap')) closePops(); });
  function openLayer(el, focusEl) {
    if (openOv === el) { focusEl.focus(); return; }
    if (openOv) closeLayer(true);
    lastFocus = document.activeElement;
    el.hidden = false; el.classList.remove('out'); openOv = el;
    root.classList.add('has-layer');
    focusEl.focus();
  }
  function closeLayer(immediately) {
    if (!openOv) return;
    var el = openOv, dialog = $('[role="dialog"]', el);
    function finish() {
      if (openOv !== el) return;
      openOv = null;
      root.classList.remove('has-layer');
      el.hidden = true;
      el.classList.remove('out');
      dialog.style.removeProperty('--sheet-drag');
      if (lastFocus) lastFocus.focus();
    }
    if (immediately === true || !dialog.getAnimations) { finish(); return; }
    if (el.classList.contains('out')) return;
    el.classList.add('out');
    var animations = dialog.getAnimations();
    if (animations.length) Promise.allSettled(animations.map(function (a) { return a.finished; })).then(finish);
    else finish();
  }
  var sheet = $('[data-sheet]');
  $$('[data-sheet-open]').forEach(function (b) { b.addEventListener('click', function () { openLayer(sheet, $('a', sheet)); }); });
  $$('[data-sheet-close]').forEach(function (b) { b.addEventListener('click', closeLayer); });
  var grip = $('[data-sheet-grip]'), sheetPanel = sheet && $('.sheet', sheet);
  if (grip && grip.setPointerCapture) {
    var dragStart = null;
    grip.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || !e.isPrimary) return;
      dragStart = e.clientY;
      grip.setPointerCapture(e.pointerId);
      sheetPanel.classList.add('dragging');
    });
    grip.addEventListener('pointermove', function (e) {
      if (dragStart === null || !e.isPrimary) return;
      sheetPanel.style.setProperty('--sheet-drag', Math.max(0, e.clientY - dragStart) + 'px');
    });
    function endDrag(e) {
      if (dragStart === null || !e.isPrimary) return;
      var dismiss = e.type === 'pointerup' && e.clientY - dragStart > 84;
      dragStart = null;
      sheetPanel.classList.remove('dragging');
      if (dismiss) closeLayer();
      else sheetPanel.style.removeProperty('--sheet-drag');
    }
    grip.addEventListener('pointerup', endDrag);
    grip.addEventListener('pointercancel', endDrag);
  }

  var pal = $('[data-palette]'), palQ = pal && $('[data-pal-q]', pal), palOut = pal && $('[data-pal-results]', pal), palData = null, palSel = -1;
  try { palData = JSON.parse($('[data-pal-data]').textContent); } catch (e) {}
  function palItems() { return $$('.pal-item', palOut); }
  function palPaint() {
    var q = palQ.value.toLowerCase().replace(/\s+/g, ' ').trim(), html = '', n = 0;
    (palData ? palData.groups : []).forEach(function (g) {
      var list = g[1].filter(function (x) { return !q || (x.t + ' ' + (x.s || '')).toLowerCase().indexOf(q) !== -1; }).slice(0, q ? 8 : (g[0] === 'Go to' ? 12 : 0));
      if (!list.length) return;
      html += '<section><small>' + g[0] + '</small>' + list.map(function (x) { n++; return '<a class="pal-item" role="option" href="' + x.h + '">' + x.t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + (x.s ? '<small>' + x.s + '</small>' : '') + '</a>'; }).join('') + '</section>';
    });
    if (q) html += '<section><small>Pages</small><a class="pal-item" role="option" href="' + palData.search + '?q=' + encodeURIComponent(palQ.value.trim()) + '">Search every page for “' + palQ.value.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;') + '”</a></section>';
    palOut.innerHTML = html || '<p class="pal-empty">No matches found.</p>';
    palSel = q && n ? 0 : -1;
    palMark();
  }
  function palMark() { palItems().forEach(function (a, i) { a.classList.toggle('pointed', i === palSel); a.setAttribute('aria-selected', i === palSel ? 'true' : 'false'); if (i === palSel) try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }); }
  function openPalette() { if (!pal) return; palQ.value = ''; palPaint(); openLayer(pal, palQ); }
  if (pal) {
    $$('[data-palette-open]').forEach(function (b) { b.addEventListener('click', openPalette); });
    $$('[data-palette-close]').forEach(function (b) { b.addEventListener('click', closeLayer); });
    palQ.addEventListener('input', palPaint);
    palQ.addEventListener('keydown', function (e) {
      var items = palItems();
      if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(items.length - 1, palSel + 1); palMark(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); palMark(); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        var go = items[palSel];
        location.href = go ? go.getAttribute('href') : palData.search + (palQ.value.trim() ? '?q=' + encodeURIComponent(palQ.value.trim()) : '');
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if ($('dialog[open]')) return;
    if (e.key === 'Escape') { if (openOv) { closeLayer(); return; } closePops(); return; }
    if (e.key === 'Tab' && openOv) {
      var stops = $$('button:not([disabled]), input:not([disabled]), a[href]', openOv);
      var first = stops[0], last = stops[stops.length - 1], active = document.activeElement;
      if (e.shiftKey && active === first || !e.shiftKey && active === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
      return;
    }
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if (pal && ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey) || (e.key === '/' && !typing))) { e.preventDefault(); openPalette(); }
  });

  // The highlight starts under the previous page's item and slides to this page's item.
  $$('[data-nav-bar]').forEach(function (nav, index) {
    var gl = $('.gl', nav), current = $('[aria-current="page"]', nav), key = 'rs.nav.' + index;
    function slideTo(item, animate) {
      gl.style.transition = animate ? '' : 'none';
      gl.style.width = item.offsetWidth + 'px';
      gl.style.transform = 'translateX(' + (item.offsetLeft - 5) + 'px)';
    }
    if (!current) { gl.hidden = true; return; }
    var from = null;
    try {
      var prior = sessionStorage.getItem(key);
      from = $$('[data-nav]', nav).find(function (item) { return item.dataset.nav === prior; });
      sessionStorage.setItem(key, current.dataset.nav);
    } catch (e) {}
    nav.classList.add('has-gl');
    slideTo(from || current, false);
    if (from && from !== current && current.offsetWidth) {
      requestAnimationFrame(function () { requestAnimationFrame(function () { slideTo(current, true); }); });
    }
    $$('a[data-nav]', nav).forEach(function (a) { a.addEventListener('click', function () { slideTo(a, true); }); });
    window.addEventListener('resize', function () { slideTo(current, false); });
  });

  // Keep the original heading text and let whole words wrap on narrow screens.
  var heading = $('main h1');
  if (heading && window.matchMedia && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var nodes = [], letterIndex = 0, walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    heading.setAttribute('aria-label', heading.innerText.trim().replace(/\s+/g, ' '));
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      var fragment = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (piece) {
        if (!piece || /^\s+$/.test(piece)) { fragment.append(piece); return; }
        var word = document.createElement('span');
        word.className = 'title-word';
        Array.from(piece).forEach(function (character) {
          var letter = document.createElement('span');
          letter.className = 'title-letter';
          letter.style.setProperty('--letter', letterIndex++);
          letter.textContent = character;
          word.append(letter);
        });
        fragment.append(word);
      });
      node.replaceWith(fragment);
    });
  }

  // ---------- progress ----------
  // A step is done when every one of its subtasks is ticked. That is the only meaning of "done".
  // Ticks, written work and owners are kept under rs.sub: { "journey/ethics": { "subtask-id": { d: 1, t: "text", o: "owner" } } }.
  // window.RS_FIT.subs (from fit-data.js) lists the subtask ids of every step.
  function subIds(key) { var F = window.RS_FIT; return (F && F.subs && F.subs[key]) || []; }
  function subCount(key) {
    var ids = subIds(key), mine = (store.get('sub', {}) || {})[key] || {}, n = 0;
    ids.forEach(function (id) { if (mine[id] && mine[id].d) n++; });
    return [n, ids.length];
  }
  function fraction(key) {
    var c = subCount(key);
    return c[1] ? c[0] / c[1] : 0;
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
  function paintFitMarks() {
    var name = designName();
    $$('.tile[data-key]').forEach(function (tile) {
      var e = fitFor(tile.getAttribute('data-key')), tag = $('.fit-tag', tile);
      ['fit-change', 'fit-skip', 'fit-optional'].forEach(function (c) { tile.classList.remove(c); });
      if (!e) { if (tag) tag.remove(); return; }
      tile.classList.add('fit-' + e[0]);
      if (!tag) { tag = document.createElement('span'); tag.className = 'fit-tag'; $('strong', tile).parentNode.appendChild(tag); }
      tag.textContent = e[0] === 'change' ? 'For you: ' + e[1] : e[0] === 'skip' ? 'Skip for your ' + name : 'Optional for your ' + name;
    });
  }

  var stepPage = $('[data-step-key]');
  var homeScript = $('[data-home-data]'), homeData = homeScript ? JSON.parse(homeScript.textContent) : [];
  function ownersOf(key) {
    var mine = (store.get('sub', {}) || {})[key] || {}, seen = [];
    Object.keys(mine).forEach(function (id) { var o = mine[id] && (mine[id].o || '').trim(); if (o && seen.indexOf(o) < 0) seen.push(o); });
    return seen;
  }
  function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function avatars(box, names) {
    box.textContent = '';
    names.slice(0, 3).forEach(function (n, i) { var a = document.createElement('span'); a.className = 'avatar s28 av' + i; a.textContent = initials(n); a.title = n; box.appendChild(a); });
  }
  function statusOf(key) { var f = fraction(key); return notNeeded(key) ? 'Not needed for you' : f >= 1 ? 'Done' : f > 0 ? 'In progress' : 'Not started'; }
  // The pathway a person is on: their design's pathway, else the one they last opened, else the one with saved work.
  function activePath() {
    if (!homeData.length) return null;
    var design = store.get('design', null), last = store.get('last', null), saved = store.get('sub', {}) || {};
    var base = design && window.RS_FIT && window.RS_FIT.home[design.slug];
    if (!base && last && last.key) base = last.key.split('/')[0];
    if (!base) base = (homeData.find(function (p) { return Object.keys(saved).some(function (k) { return k.indexOf(p.base + '/') === 0; }); }) || {}).base;
    return homeData.find(function (p) { return p.base === base; }) || homeData[0];
  }
  function link(href, text, small) {
    var a = document.createElement('a'); a.className = 'upcoming'; a.href = href; a.textContent = text;
    var sm = document.createElement('span'); sm.className = 'sm'; sm.textContent = small; a.appendChild(sm);
    return a;
  }
  function paintHome() {
    var home = $('[data-home]'); if (!home) return;
    var path = activePath(), steps = path.steps.filter(function (s) { return !notNeeded(s.key); });
    var saved = store.get('sub', {}) || {};
    var done = steps.filter(function (s) { return isDone(s.key); }).length;
    var sum = steps.reduce(function (t, s) { return t + fraction(s.key); }, 0), pct = steps.length ? Math.round(100 * sum / steps.length) : 0;
    var started = steps.filter(function (s) { var f = fraction(s.key); return f > 0 && f < 1; });
    var open = started.reduce(function (t, s) { var c = subCount(s.key); return t + c[1] - c[0]; }, 0);
    var log = store.get('ailog', {}) || {}, ai = Object.keys(log).reduce(function (t, k) { return t + ((log[k] || []).length || 0); }, 0);
    var team = (store.get('teams', {}) || {})[store.get('team.active', '')];
    var title = $('h1', home), name = team && (team.project || team.name);
    if (name && title.getAttribute('aria-label') !== name) { title.textContent = name; title.setAttribute('aria-label', name); }
    $('[data-home-date]').textContent = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + path.name + (designName() ? ', ' + designName() : '');
    function set(k, v, note) { $('[data-home-stat="' + k + '"]').textContent = v; if (note !== undefined) $('[data-home-note="' + k + '"]').textContent = note; }
    var nextStep = steps.find(function (s) { return !isDone(s.key); });
    set('pct', pct + '%');
    set('done', done + ' / ' + steps.length, nextStep ? 'Next phase: ' + (nextStep.phase || path.name) : 'Every step is done');
    set('open', open, 'Across ' + started.length + (started.length === 1 ? ' step' : ' steps'));
    set('ai', ai);
    // the next unticked subtask, then the three after it
    var queue = [];
    steps.forEach(function (s) { if (isDone(s.key)) return; s.subs.forEach(function (x, i) { var m = (saved[s.key] || {})[x.id]; if (!(m && m.d)) queue.push({ s: s, x: x, i: i }); }); });
    var nx = queue[0], btn = $('[data-home-next-open]'), top = $('[data-home-open-next]'), at = $('[data-home-at] span');
    if (nx) {
      $('[data-home-next]').textContent = nx.x.t;
      $('[data-home-next-meta]').textContent = 'Step ' + nx.s.n + ' · ' + nx.s.title + ' · subtask ' + (nx.i + 1) + ' of ' + nx.s.subs.length;
      btn.href = top.href = nx.s.href + '#sub-' + nx.x.id; btn.textContent = 'Open'; top.textContent = 'Open next subtask';
      at.textContent = 'Step ' + nx.s.n + ' · ' + statusOf(nx.s.key).toLowerCase();
    } else {
      $('[data-home-next]').textContent = 'Every subtask is done.';
      $('[data-home-next-meta]').textContent = path.name;
      btn.href = top.href = path.href; btn.textContent = 'Review steps'; top.textContent = 'Review steps';
      at.textContent = 'All steps done';
    }
    var later = $('[data-home-later]'); later.textContent = '';
    queue.slice(1, 4).forEach(function (q) { later.appendChild(link(q.s.href + '#sub-' + q.x.id, q.x.t, 'Step ' + q.s.n + ' · ' + q.s.title)); });
    if (!later.children.length) { var p = document.createElement('p'); p.className = 'small'; p.textContent = 'Nothing else waiting.'; later.appendChild(p); }
    var act = $('[data-home-active]'), list = started.length ? started : (nextStep ? [nextStep] : []);
    act.textContent = '';
    list.slice(0, 5).forEach(function (s) { act.appendChild(link(s.href, 'Step ' + s.n + ' · ' + s.title, statusOf(s.key) + ' · ' + Math.round(fraction(s.key) * 100) + '% done')); });
    $('[data-home-overall]').textContent = pct + '%';
    $$('[data-home-phase]').forEach(function (row) {
      var mine = homeData[0].steps.filter(function (s) { return s.phase === row.getAttribute('data-home-phase') && !notNeeded(s.key); });
      var f = mine.length ? Math.round(100 * mine.reduce(function (t, s) { return t + fraction(s.key); }, 0) / mine.length) : 0;
      $('[data-home-phase-pct]', row).textContent = f + '%';
      $('[data-home-phase-bar]', row).style.width = f + '%';
    });
  }
  // The Steps screen: search, phase filter, and the black card for the step you are on.
  var stepsPage = $('[data-steps-page]');
  function paintSteps() {
    if (!stepsPage) return;
    var q = (($('[data-steps-q]') || {}).value || '').trim().toLowerCase();
    var on = $('[data-steps-phase][aria-pressed="true"]'), phase = on ? on.getAttribute('data-steps-phase') : 'All';
    var cards = $$('.tile[data-key]', stepsPage), shown = 0, current = null;
    cards.forEach(function (c) {
      var k = c.getAttribute('data-key');
      var hit = (!q || c.getAttribute('data-find').indexOf(q) >= 0) && (phase === 'All' || c.getAttribute('data-phase') === phase);
      c.hidden = !hit; if (hit) shown++;
      if (!current && !isDone(k) && !notNeeded(k)) current = c;
    });
    cards.forEach(function (c) { c.classList.toggle('black', c === current); });
    $('[data-steps-empty]').hidden = shown > 0;
    var keys = cards.map(function (c) { return c.getAttribute('data-key'); }).filter(function (k) { return !notNeeded(k); });
    $('[data-steps-done]').textContent = keys.filter(isDone).length + ' done';
    $('[data-steps-design]').textContent = designName() ? ' · trimmed for ' + designName().toLowerCase() : '';
  }
  if (stepsPage) {
    var sq = $('[data-steps-q]');
    sq.addEventListener('input', paintSteps);
    $$('[data-steps-phase]').forEach(function (b) { b.addEventListener('click', function () { $$('[data-steps-phase]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); paintSteps(); }); });
    $('[data-steps-clear]').addEventListener('click', function () { sq.value = ''; $$('[data-steps-phase]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-steps-phase') === 'All')); }); paintSteps(); });
  }
  function paintStepHead() {
    if (!stepPage) return;
    var key = stepPage.getAttribute('data-step-key'), c = subCount(key), n = $('[data-step-sub-count]');
    if (n) n.textContent = c[0] + ' of ' + c[1] + ' done';
    var status = $('[data-route-skip]');
    if (!status) return;
    status.hidden = !notNeeded(key);
    if (!status.hidden) $('[data-route-skip-note]', status).textContent = fitFor(key)[0] === 'skip' ? 'Your study design can skip this step.' : 'This step is optional for your study design.';
  }
  // The Steps count in the top bar: steps started but not finished.
  function paintNavCount() {
    var keys = Object.keys(store.get('sub', {}) || {}).filter(function (k) { var f = fraction(k); return f > 0 && f < 1 && !notNeeded(k); });
    $$('[data-steps-cnt]').forEach(function (c) { c.textContent = keys.length; c.hidden = !keys.length; });
  }
  function paintRoute() { paintHome(); paintSteps(); paintStepHead(); paintNavCount(); }

  function paintProgress() {
    paintFitMarks();
    $$('.tile[data-key]').forEach(function (t) {
      var k = t.getAttribute('data-key'), f = fraction(k), c = subCount(k);
      t.classList.toggle('is-done', f >= 1); t.classList.toggle('is-partly', f > 0 && f < 1);
      var ring = $('[data-ring]', t), line = $('[data-sub-line]', t), st = $('[data-step-status]', t), pct = Math.round(f * 100);
      if (ring) { ring.textContent = pct; ring.setAttribute('data-pct', String(Math.round(pct / 5) * 5)); }
      if (line) line.textContent = c[0] + ' of ' + c[1] + ' subtasks';
      if (st) st.textContent = statusOf(k);
      var dots = $('[data-dots]', t); if (dots) dots.textContent = new Array(c[0] + 1).join('●') + new Array(c[1] - c[0] + 1).join('○');
      var own = $('[data-owners]', t), names = ownersOf(k); if (own) avatars(own, names);
      var ol = $('[data-owner-line]', t); if (ol && names.length) ol.textContent = 'Owner · ' + names.join(', ');
    });
    $$('.progress[data-pw]').forEach(function (p) {
      var pw = p.getAttribute('data-pw');
      var keys = $$('.tile[data-key]').map(function (t) { return t.getAttribute('data-key'); }).filter(function (k) { return k.indexOf(pw + '/') === 0 && !notNeeded(k); }).filter(function (k, i, a) { return a.indexOf(k) === i; });
      var total = keys.length || +p.getAttribute('data-total');
      var n = keys.filter(isDone).length, any = keys.some(function (k) { return fraction(k) > 0; });
      $('.bar span', p).style.width = Math.round(100 * n / total) + '%';
      p.setAttribute('data-any', any ? '1' : '');
      if (any) $('.progress-text', p).textContent = n + ' of ' + total + ' steps done' + (keys.some(function (k) { var f = fraction(k); return f > 0 && f < 1; }) ? ', some partly done' : '') + '. Saved in this browser only.';
      var r = $('[data-reset]', p); if (r) r.hidden = !any;
    });
    paintRoute();
  }
  window.RS = { store: store, fraction: fraction, subIds: subIds, subCount: subCount, paint: paintProgress, fit: fitFor, notNeeded: notNeeded, armed: function (b) { return armed(b); } };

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
      var subs = store.get('sub', {}) || {};
      Object.keys(subs).forEach(function (k) {
        if (k.indexOf(pw + '/') !== 0) return;
        Object.keys(subs[k]).forEach(function (id) { if (subs[k][id]) delete subs[k][id].d; });
      });
      store.set('sub', subs);
      paintProgress();
      var t = $('.progress[data-pw="' + pw + '"] .progress-text');
      if (t) t.textContent = 'Ticks cleared. Your written work and owners are kept on each step.';
    });
  });
  paintProgress();

  if (stepPage) store.set('last', {
    key: stepPage.getAttribute('data-step-key'),
    href: location.href,
    title: stepPage.getAttribute('data-step-title')
  });

  // ---------- collapsible sections: open one when a link points to it ----------
  // Opens the folded section that holds the target too, so "How ↓" on the guideline lands on an open item.
  function openFor(el) {
    for (var n = el; n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true;
  }
  function openTarget() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    openFor(el);
    if (el.matches('[data-sub]')) $('[data-sub-body]', el).open = true;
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
