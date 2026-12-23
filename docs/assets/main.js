// researchsteps. — small helpers, no dependencies. Progress is kept in this browser only (localStorage).
(function () {
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('rs.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    // Says so when the browser is full or blocks saving: a student must never think work is safe when it is not.
    set: function (k, v) { try { localStorage.setItem('rs.' + k, JSON.stringify(v)); return true; } catch (e) { document.dispatchEvent(new CustomEvent('rs-save-failed')); return false; } }
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Inside a preview frame, downloads, printing and dialogs are blocked: mark the page so those buttons hide.
  try { if (window.self !== window.top) document.documentElement.classList.add('framed'); } catch (e) { document.documentElement.classList.add('framed'); }

  // ---------- messages, with Undo ----------
  // toast('Step cleared.', { undo: fn, link: { t: 'Open task', h: '...' }, stay: true })
  // It is drawn inside an open task sheet when there is one, because the page behind a sheet cannot be pressed.
  var toastEl = null, toastTimer = 0;
  function toastHide() { clearTimeout(toastTimer); if (toastEl) toastEl.remove(); toastEl = null; }
  function toastPlace() {
    if (!toastEl) return;
    ($('dialog[open]') || document.body).appendChild(toastEl);
    if (toastEl.showPopover) try { toastEl.showPopover(); } catch (e) {}
  }
  function toast(msg, o) {
    o = o || {};
    toastHide();
    var el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', o.stay ? 'alert' : 'status');
    if ('popover' in el) el.setAttribute('popover', 'manual');
    var text = document.createElement('span'); text.textContent = msg; el.appendChild(text);
    if (o.link) { var a = document.createElement('a'); a.href = o.link.h; a.textContent = o.link.t; el.appendChild(a); }
    if (o.undo) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.setAttribute('data-toast-undo', '');
      b.addEventListener('click', function (e) { e.stopPropagation(); toastHide(); o.undo(); });
      el.appendChild(b);
    }
    toastEl = el; toastPlace();
    if (o.stay) return;
    var wait = function () { clearTimeout(toastTimer); toastTimer = setTimeout(toastHide, o.undo || o.link ? 7000 : 3000); };
    ['pointerenter', 'focusin'].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(toastTimer); }); });
    ['pointerleave', 'focusout'].forEach(function (n) { el.addEventListener(n, wait); });
    wait();
  }
  document.addEventListener('rs-save-failed', function () { toast('Not saved: this browser is full or blocks saving. Copy your text before you leave.', { stay: true }); });
  // Puts one saved item back as it was and refreshes the page. Every Undo uses it.
  function putBack(key, value) { store.set(key, value); document.dispatchEvent(new CustomEvent('rs-sync')); }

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
  // Study designs, tools, templates, glossary words and every task are in one shared file, loaded the first time search is opened.
  var plainWords = function (t) { return String(t || '').toLowerCase().replace(/[-‐–]/g, ' ').replace(/is(e|ed|es|ing|ation)\b/g, 'iz$1').replace(/\s+/g, ' ').trim(); };
  var findAsked = false;
  function loadFind() {
    if (findAsked || window.RS_FIND || !palData || palData.root == null) return;
    findAsked = true;
    var s = document.createElement('script'); s.src = palData.root + 'assets/find-data.js';
    s.onload = function () { if (!pal.hidden) palPaint(); };
    s.onerror = function () { findAsked = false; };
    document.head.appendChild(s);
  }
  // Every word typed must match. A match at the start of the title beats one inside it, which beats one in the description.
  function palScore(x, q) {
    var t = plainWords(x.t), all = t + ' ' + plainWords((x.s || '') + ' ' + (x.k || '')), n = 0;
    if (t.replace(/^\d\d /, '').indexOf(q) === 0) n += 40; else if ((' ' + t).indexOf(' ' + q) !== -1) n += 25;
    var hit = q.split(' ').every(function (w) {
      if ((' ' + t).indexOf(' ' + w) !== -1) { n += 10; return true; }
      if (t.indexOf(w) !== -1) { n += 5; return true; }
      if ((' ' + all).indexOf(' ' + w) !== -1) { n += 3; return true; }
      return w.length > 3 && all.indexOf(w) !== -1;
    });
    return hit ? n + 1 : 0;
  }
  function palItems() { return $$('.pal-item', palOut); }
  function palPaint() {
    var q = plainWords(palQ.value), html = '', n = 0, safe = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var groups = palData ? palData.groups.slice() : [];
    if (q) {
      (window.RS_FIND || []).forEach(function (g) { groups.push([g[0], g[1].map(function (x) { return { t: x.t, s: x.s, k: x.k, h: palData.root + x.h }; })]); });
      groups = groups.map(function (g) {
        var hits = g[1].map(function (x) { return { x: x, n: palScore(x, q) }; }).filter(function (y) { return y.n; }).sort(function (a, b) { return b.n - a.n; });
        return { name: g[0], best: hits.length ? hits[0].n : 0, list: hits.slice(0, 5).map(function (y) { return y.x; }) };
      }).filter(function (g) { return g.best; }).sort(function (a, b) { return b.best - a.best; });
    } else groups = groups.filter(function (g) { return g[0] === 'Go to'; }).map(function (g) { return { name: g[0], list: g[1] }; });
    groups.forEach(function (g) {
      html += '<section><small>' + safe(g.name) + '</small>' + g.list.map(function (x) { n++; return '<a class="pal-item" role="option" href="' + safe(x.h) + '">' + safe(x.t) + (x.s ? '<small>' + safe(x.s) + '</small>' : '') + '</a>'; }).join('') + '</section>';
    });
    if (q) html += '<section><small>Pages</small><a class="pal-item" role="option" href="' + palData.search + '?q=' + encodeURIComponent(palQ.value.trim()) + '">Search every page for “' + safe(palQ.value.trim()) + '”</a></section>';
    palOut.innerHTML = html || '<p class="pal-empty">No matches found.</p>';
    palSel = q && n ? 0 : -1;
    palOut.scrollTop = 0;
    palMark();
  }
  function palMark() { palItems().forEach(function (a, i) { a.classList.toggle('pointed', i === palSel); a.setAttribute('aria-selected', i === palSel ? 'true' : 'false'); if (i === palSel) try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }); }
  function openPalette() { if (!pal) return; loadFind(); palQ.value = ''; palPaint(); openLayer(pal, palQ); }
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

  var routeScript = $('[data-route-data]'), routes = routeScript ? JSON.parse(routeScript.textContent) : [];
  var routePage = $('[data-route-path]'), routeCard = $('[data-next-task]');
  var stepPage = $('[data-step-key]'), stepNav = $('[data-route-next]');
  function routeSteps(route) {
    return route.stages.reduce(function (steps, stage) { return steps.concat(stage.steps); }, []);
  }
  function requiredStep(step) { return !notNeeded(step.key); }
  function unfinishedStep(step) { return requiredStep(step) && !isDone(step.key); }
  // A first visit starts with the idea. Anyone with saved work, a chosen design or a visited step gets the next task instead.
  function paintStart() {
    var card = $('[data-start-card]');
    if (!card) return;
    var isNew = !store.get('design', null) && !store.get('last', null) && !Object.keys(store.get('sub', {}) || {}).length;
    card.hidden = !isNew; routeCard.hidden = isNew;
    $$('[data-start-only]').forEach(function (el) { el.hidden = !isNew; });
    var again = $('[data-start-again]'); if (again) again.hidden = isNew;
    var nudge = $('[data-backup-nudge]');
    if (nudge) nudge.hidden = !needsBackup();
  }
  // Work lives in this browser only, so after five tasks with work a copy is worth asking for, then every two weeks.
  function needsBackup() {
    var subs = store.get('sub', {}) || {}, n = 0, at = Date.parse(store.get('copy-saved', '') || store.get('drive-saved', '') || '');
    Object.keys(subs).forEach(function (k) { Object.keys(subs[k] || {}).forEach(function (id) { if (subs[k][id].d || subs[k][id].t) n++; }); });
    return n >= 5 && !(Date.now() - at < 14 * 86400000);
  }
  // The task left half way, when it is not the one the black card already offers.
  function paintResume(active, nextHref, last, savedWork) {
    var row = $('[data-resume-row]'), link = $('[data-resume]');
    if (!row) return;
    var step = null;
    routes.forEach(function (route) { routeSteps(route).forEach(function (s) { if (last && s.key === last.key) step = s; }); });
    var ids = step ? subIds(step.key) : [], mine = (step && savedWork[step.key]) || {}, open = function (id) { return !mine[id] || !mine[id].d; };
    var id = last && last.sub && ids.indexOf(last.sub) >= 0 && open(last.sub) ? last.sub : ids.find(open);
    link.href = step && id ? step.href + '#sub-' + id : '';
    row.hidden = !step || !id || !step.subtasks || link.href === nextHref || !(last.sub || Object.keys(mine).length);
    if (!row.hidden) $('span', link).textContent = 'Carry on: ' + step.subtasks[ids.indexOf(id)];
  }
  function paintRoute() {
    if (!routes.length) return;
    if (stepPage) {
      var key = stepPage.getAttribute('data-step-key');
      var route = routes.find(function (item) { return key.indexOf(item.base + '/') === 0; });
      var steps = routeSteps(route), i = steps.findIndex(function (step) { return step.key === key; });
      var next = steps.slice(i + 1).find(unfinishedStep);
      var earlier = !next && !unfinishedStep(steps[i]) && steps.slice(0, i).find(unfinishedStep);
      var prev = $('[data-route-prev]');
      if (prev) {
        var previous = steps.slice(0, i).reverse().find(requiredStep);
        prev.hidden = !previous;
        if (previous) prev.href = previous.href;
      }
      stepNav.href = next ? next.href : earlier ? earlier.href : route.href;
      $('span', stepNav).textContent = next ? 'Next step' : earlier ? 'Finish earlier work' : 'Back to your route';
      // One dark button on the page: the next task while there is one, then the way on.
      var finished = isDone(key), goNext = $('[data-step-go-next]');
      stepNav.className = finished || notNeeded(key) ? 'btn btn-dark' : 'pill';
      if (goNext) { goNext.href = stepNav.href; $('span', goNext).textContent = $('span', stepNav).textContent; }
      var status = $('[data-route-skip]');
      status.hidden = !notNeeded(key);
      if (!status.hidden) {
        $('[data-route-skip-note]', status).textContent = fitFor(key)[0] === 'skip'
          ? 'Your study design can skip this step.' : 'This step is optional for your study design.';
        $('[data-route-skip-link]', status).href = stepNav.href;
      }
      return;
    }

    var requested = routePage.getAttribute('data-route-path');
    paintStart();
    var design = store.get('design', null), last = store.get('last', null);
    var savedWork = store.get('sub', {}) || {};
    var fitPath = design && window.RS_FIT.home[design.slug];
    var lastPath = last && last.key && last.key.split('/')[0];
    if (!lastPath && last && typeof last.href === 'string') {
      var match = last.href.match(/\/(journey|systematic-review)\/[^/]+\/?(?:index\.html)?(?:[?#].*)?$/);
      if (match) lastPath = match[1];
    }
    var selected = requested;
    if (requested === 'auto') {
      selected = fitPath || lastPath;
      if (!selected) {
        var savedRoute = routes.find(function (item) {
          return Object.keys(savedWork).some(function (key) { return key.indexOf(item.base + '/') === 0; });
        });
        if (savedRoute) selected = savedRoute.base;
      }
    }
    var active = routes.find(function (item) { return item.base === selected; }) || routes[0];
    var stage = active.stages.find(function (group) { return group.steps.some(unfinishedStep); });
    var current = stage && stage.steps.find(unfinishedStep), open = $('[data-route-open]', routeCard);
    $('[data-route-heading]', routeCard).textContent = current ? 'Your next task' : 'Route complete';
    if (current) {
      var saved = savedWork[current.key] || {};
      var ids = subIds(current.key);
      var index = ids.findIndex(function (id) { return !saved[id] || !saved[id].d; });
      $('[data-route-task]', routeCard).textContent = current.subtasks[index];
      $('[data-route-context]', routeCard).textContent = stage.title + ' · ' + current.title;
      open.href = current.href + '#sub-' + ids[index];
      $('span', open).textContent = 'Open task';
    } else {
      $('[data-route-task]', routeCard).textContent = 'You’ve finished the tasks on your route.';
      $('[data-route-context]', routeCard).textContent = active.name;
      open.href = active.href + '#stage-report';
      $('span', open).textContent = 'Review route';
    }
    paintResume(active, current ? open.href : '', last, savedWork);
    var name = $('[data-route-name]', routePage), switchRoute = $('[data-route-switch]', routePage);
    if (name) name.textContent = active.name;
    if (switchRoute) {
      var other = routes.find(function (item) { return item !== active; });
      switchRoute.href = other.href;
      switchRoute.textContent = other.name + ' route';
    }
    active.stages.forEach(function (group) {
      var tile = $('[data-route-stage="' + group.id + '"]', routePage), badge = $('[data-stage-status]', tile);
      var required = group.steps.filter(requiredStep);
      var amount = required.reduce(function (sum, step) { return sum + fraction(step.key); }, 0);
      var done = required.length && amount === required.length;
      var doing = !done && (amount > 0 || group === stage);
      tile.classList.toggle('route-current', group === stage);
      badge.className = 'tag ' + (done ? 't-ok' : doing ? 't-doing' : 't-todo');
      badge.textContent = !required.length ? 'Not needed' : done ? 'Done' : group === stage ? 'Up next' : doing ? 'In progress' : 'To do';
      $('[data-stage-track]', tile).style.width = (required.length ? amount / required.length * 100 : 0) + '%';
      if (tile.hasAttribute('data-stage-link')) tile.href = active.href + '#stage-' + group.id;
    });
  }

  function paintProgress() {
    paintFitMarks();
    $$('.tile[data-key]').forEach(function (t) {
      var k = t.getAttribute('data-key'), f = fraction(k), c = subCount(k);
      t.classList.toggle('is-done', f >= 1); t.classList.toggle('is-partly', f > 0 && f < 1);
      var ring = $('[data-ring]', t), line = $('[data-sub-line]', t), st = $('[data-step-status]', t), pct = Math.round(f * 100);
      if (ring) { ring.textContent = pct; ring.setAttribute('data-pct', String(Math.round(pct / 5) * 5)); }
      if (line) line.textContent = c[0] + ' of ' + c[1] + ' subtasks';
      if (st) st.textContent = notNeeded(k) ? 'Not needed for you' : f >= 1 ? 'Done' : f > 0 ? 'In progress' : 'Not started';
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
  window.RS = { store: store, fraction: fraction, subIds: subIds, subCount: subCount, paint: paintProgress, fit: fitFor, notNeeded: notNeeded, armed: function (b) { return armed(b); }, toast: toast, toastPlace: toastPlace, putBack: putBack };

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
      var before = store.get('sub', {});
      store.set('sub', subs);
      paintProgress();
      toast('Ticks cleared.', { undo: function () { putBack('sub', before); } });
      var t = $('.progress[data-pw="' + pw + '"] .progress-text');
      if (t) t.textContent = 'Ticks cleared. Your written work and owners are kept on each step.';
    });
  });
  paintProgress();

  if (stepPage) {
    var was = store.get('last', null) || {}, here = { key: stepPage.getAttribute('data-step-key'), href: location.href.replace(/#.*$/, ''), title: stepPage.getAttribute('data-step-title') };
    if (was.key === here.key && was.sub) here.sub = was.sub;
    store.set('last', here);
  }
  // Tools, designs and reference pages offer the way back to the step you were working on.
  (function () {
    var last = store.get('last', null), crumbs = $('main .crumbs');
    if (!crumbs || stepPage || !last || !last.key || !palData || palData.root == null || !subIds(last.key).length) return;
    var a = document.createElement('a'), m = /step (\d\d): (.*)$/.exec(last.title || '');
    a.className = 'pill back-step'; a.setAttribute('data-back-step', '');
    a.href = palData.root + last.key + '/' + (palData.index || '');
    a.textContent = '← Back to ' + (m ? 'step ' + m[1] + ', ' + m[2] : 'my step');
    crumbs.insertAdjacentElement('afterend', a);
  })();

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
  function changeDesign(next) {
    var before = store.get('design', null);
    mine = next; store.set('design', mine); designChanged();
    var here = !!$('[data-route-path]') || !!stepPage;
    toast(mine ? 'Your route now fits: ' + mine.name + '.' : 'Study design cleared.', {
      undo: function () { putBack('design', before); },
      link: mine && !here && palData && palData.root != null ? { t: 'Open my route', h: palData.root + ((window.RS_FIT && window.RS_FIT.home[mine.slug]) || 'journey') + '/' + (palData.index || '') } : null
    });
  }
  function setDesign(slug, name) { changeDesign({ slug: slug, name: name }); }
  $$('[data-fit-select]').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var v = sel.value, F = window.RS_FIT;
      if (!v) changeDesign(null);
      else setDesign(v, F && F.names[v] ? F.names[v] : sel.options[sel.selectedIndex].text);
    });
  });
  $$('[data-my-design]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (mine && mine.slug === b.getAttribute('data-my-design')) changeDesign(null);
      else setDesign(b.getAttribute('data-my-design'), b.getAttribute('data-my-design-name'));
    });
  });
  paintDesign();
  paintFitBoxes();

  // ---------- keep up with other tabs, the Back button and Undo ----------
  document.addEventListener('rs-sync', function () { mine = store.get('design', null); designChanged(); });
  window.addEventListener('storage', function (e) { if (!e.key || /^rs\.(sub|design|last|ailog|topic|tests|events|tool\.timeline)$/.test(e.key)) document.dispatchEvent(new CustomEvent('rs-sync')); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) document.dispatchEvent(new CustomEvent('rs-sync')); });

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
          var on = el('a', 'btn btn-dark', 'Open my route'); on.href = r.route; on.setAttribute('data-quiz-route', '');
          var chosen = function () {
            var yes = !!mine && mine.slug === id;
            set.textContent = yes ? 'This is my study design ✓' : 'Set as my study design';
            set.setAttribute('aria-pressed', yes ? 'true' : 'false');
            on.hidden = !yes; go.className = yes ? 'btn btn-line' : 'btn btn-dark';
          };
          set.addEventListener('click', function () { setDesign(id, r.name); chosen(); });
          document.addEventListener('rs-design', chosen);
          row.appendChild(set); row.appendChild(on); chosen();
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
