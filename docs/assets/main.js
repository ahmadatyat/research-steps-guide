// researchsteps. — small helpers, no dependencies. Progress is kept in this browser only (localStorage).
(function () {
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('rs.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('rs.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Mobile menu
  var btn = $('.menu-btn'), nav = $('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // ---------- progress ----------
  var checks = store.get('checks', {}) || {};
  function isDone(key) { var c = checks[key]; return !!(c && c.total && c.done && c.done.length >= c.total); }
  function doneCount(pw) { return Object.keys(checks).filter(function (k) { return k.indexOf(pw + '/') === 0 && isDone(k); }).length; }

  function paintProgress() {
    $$('.meter li[data-key]').forEach(function (li) {
      var d = isDone(li.getAttribute('data-key'));
      li.classList.toggle('done', d);
    });
    $$('.meter-pos').forEach(function (el) {
      if (!el.hasAttribute('data-base')) el.setAttribute('data-base', el.textContent);
      var n = doneCount(el.getAttribute('data-pw'));
      el.textContent = el.getAttribute('data-base') + (n ? ' · ' + n + ' done' : '');
    });
    $$('.tile[data-key]').forEach(function (t) { t.classList.toggle('is-done', isDone(t.getAttribute('data-key'))); });
    $$('.progress[data-pw]').forEach(function (p) {
      var pw = p.getAttribute('data-pw'), total = +p.getAttribute('data-total'), n = doneCount(pw);
      $('.bar span', p).style.width = Math.round(100 * n / total) + '%';
      var any = Object.keys(checks).some(function (k) { return k.indexOf(pw + '/') === 0 && checks[k].done && checks[k].done.length; });
      if (any) $('.progress-text', p).textContent = n + ' of ' + total + ' steps done. Saved in this browser only.';
      var r = $('[data-reset]', p); if (r) r.hidden = !any;
    });
  }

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
    if (clear) clear.addEventListener('click', function () { inputs.forEach(function (i) { i.checked = false; }); update(true); });
    update(false);
  });

  $$('[data-reset]').forEach(function (b) {
    b.addEventListener('click', function () {
      var pw = b.getAttribute('data-reset');
      if (!window.confirm('Clear your ticks for every step in this pathway? This only affects this browser.')) return;
      Object.keys(checks).forEach(function (k) { if (k.indexOf(pw + '/') === 0) delete checks[k]; });
      store.set('checks', checks);
      paintProgress();
      var t = $('.progress[data-pw="' + pw + '"] .progress-text');
      if (t) t.textContent = 'Progress cleared.';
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
  function openTarget() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  window.addEventListener('hashchange', openTarget);
  openTarget();
  $$('.toc a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el && el.tagName === 'DETAILS') el.open = true;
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
        : 'Set your study design on its guide page, or with the design finder, and its note will show first here.';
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
  function setDesign(slug, name) { mine = { slug: slug, name: name }; store.set('design', mine); paintDesign(); }
  $$('[data-my-design]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (mine && mine.slug === b.getAttribute('data-my-design')) { mine = null; store.set('design', null); paintDesign(); }
      else setDesign(b.getAttribute('data-my-design'), b.getAttribute('data-my-design-name'));
    });
  });
  paintDesign();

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
})();
