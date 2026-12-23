/* researchsteps: the start page. An idea becomes a question, a study design and dates in three short steps.
   Nothing here is a second copy of the project: the answers go where the site already keeps them
   (rs.design, rs.topic, rs.tool.pico, rs.tool.timeline and the boxes of the question step). A half-finished start is kept in rs.start. */
(function () {
  var root = document.querySelector('[data-start-page]');
  if (!root || !window.RS) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); };
  var RS = window.RS, F = window.RS_FIT, quiz = JSON.parse($('[data-start-quiz]').textContent);
  var st = RS.store.get('start', null) || {};
  st = { at: 0, idea: st.idea || '', p: st.p || '', x: st.x || '', c: st.c || '', o: st.o || '', design: st.design || '', due: st.due || '', trail: st.trail || [] };
  var LAST = 3;
  var keep = function () { RS.store.set('start', st); };

  function question() {
    if (!st.p && !st.x && !st.o) return '';
    return 'Among ' + (st.p.trim() || '[who]') + ', is ' + (st.x.trim() || '[what]') + ' linked to a different ' + (st.o.trim() || '[result]') + ' than ' + (st.c.trim() || '[compared with]') + '?';
  }
  function countSteps(slug) {
    var pw = F.home[slug] || 'journey', off = (F.fit[slug] || {})[pw] || {};
    return Object.keys(F.steps).filter(function (k) { var e = off[k.slice(pw.length + 1)]; return k.indexOf(pw + '/') === 0 && !(e && e[0] !== 'change'); }).length;
  }

  // ---------------------------------------------------------------- the design questions, one at a time
  function drawQuiz(focus) {
    var box = $('[data-start-finder]'), id = 'start', i;
    for (i = 0; i < st.trail.length; i++) { var o = quiz.nodes[id].opts[st.trail[i]]; if (!o || o.result) break; id = o.next; }
    box.textContent = '';
    if (st.design) {
      var done = document.createElement('p'); done.className = 'qbox';
      var small = document.createElement('small'); small.textContent = 'Best fit';
      var note = document.createElement('small'); note.textContent = countSteps(st.design) + ' steps fit this design. You can change it at any time.';
      done.append(small, F.names[st.design], note);
      var again = document.createElement('button'); again.type = 'button'; again.className = 'pill'; again.textContent = 'Answer again';
      again.addEventListener('click', function () { st.design = ''; st.trail = []; keep(); paint(); drawQuiz(true); });
      box.append(done, again);
      if (focus) again.focus({ preventScroll: true });
      return;
    }
    var h = document.createElement('p'); h.className = 'big'; h.tabIndex = -1; h.textContent = quiz.nodes[id].q; box.append(h);
    var list = document.createElement('div'); list.className = 'quiz-opts';
    quiz.nodes[id].opts.forEach(function (o, n) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'quiz-opt'; b.textContent = o.l;
      b.addEventListener('click', function () { st.trail.push(n); if (o.result) st.design = o.result; keep(); paint(); drawQuiz(true); });
      list.append(b);
    });
    box.append(list);
    if (st.trail.length) {
      var back = document.createElement('button'); back.type = 'button'; back.className = 'pill'; back.textContent = 'Previous question';
      back.addEventListener('click', function () { st.trail.pop(); keep(); drawQuiz(true); });
      box.append(back);
    }
    if (focus) h.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- drawing
  function paint() {
    $$('[data-start-step]').forEach(function (s) { s.hidden = +s.getAttribute('data-start-step') !== st.at; });
    $$('[data-start-tab]').forEach(function (b) { var i = +b.getAttribute('data-start-tab'); b.setAttribute('aria-pressed', i === st.at ? 'true' : 'false'); b.disabled = st.at === LAST; });
    $('[data-start-left]').textContent = st.at === LAST ? 'Ready' : 'About ' + (3 - st.at) + ' min left';
    $('[data-start-back]').disabled = st.at === 0;
    $('[data-start-nav]').hidden = st.at === LAST;
    var next = $('[data-start-next]');
    next.textContent = st.at === 2 ? 'Create my project' : 'Next →';
    next.disabled = st.at === 2 && !st.design;
    $('[data-start-why]').textContent = st.at === 2 && !st.design ? 'Answer the questions or pick a design to go on.' : st.at === 1 ? 'Not sure yet? Leave boxes empty and finish this later.' : '';
    var q = question(), qb = $('[data-start-question]');
    qb.hidden = !q; $('span', qb).textContent = q;
    var sum = { idea: st.idea, question: q, design: st.design ? F.names[st.design] : '', due: st.due ? new Date(st.due + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '' };
    Object.keys(sum).forEach(function (k) {
      var row = $('[data-start-sum="' + k + '"]');
      $('span:last-child span', row).textContent = sum[k] || 'Not yet';
      $('.cdot', row).classList.toggle('on', !!sum[k]);
    });
    $('[data-start-known]').value = st.design;
  }
  function goTo(i) {
    st.at = i; keep(); paint();
    if (i === 2) drawQuiz();
    var h = $('[data-start-step="' + i + '"] [tabindex="-1"]');
    if (h) h.focus({ preventScroll: true });
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: 'start' });
  }

  // ---------------------------------------------------------------- the project
  function create() {
    var pw = F.home[st.design] || 'journey', subs = RS.store.get('sub', {}) || {}, q = question();
    // Boxes the student already wrote in are never changed, and nothing is ticked for them.
    var write = function (key, id, text) {
      if (!text || !F.steps[key] || RS.subIds(key).indexOf(id) < 0) return;
      subs[key] = subs[key] || {}; subs[key][id] = subs[key][id] || {};
      if (!subs[key][id].t) subs[key][id].t = text;
    };
    var parts = [['Population', st.p], ['Exposure or treatment', st.x], ['Comparison', st.c], ['Outcome', st.o]].filter(function (x) { return x[1].trim(); }).map(function (x) { return x[0] + ': ' + x[1].trim(); }).join('\n');
    if (pw === 'journey') { write('journey/research-question', 'problem', st.idea.trim()); write('journey/research-question', 'frame', parts); write('journey/research-question', 'primary', q); }
    else { write('systematic-review/question', 'need', st.idea.trim()); write('systematic-review/question', 'picos', [q, parts].filter(Boolean).join('\n\n')); }
    if (Object.keys(subs).length) RS.store.set('sub', subs);
    RS.store.set('design', { slug: st.design, name: F.names[st.design] });
    if (!RS.store.get('topic', '') && (st.x || st.idea).trim()) RS.store.set('topic', (st.x || st.idea).trim().slice(0, 80));
    if (parts && !RS.store.get('tool.pico', null)) {
      var trial = st.design === 'rct' || st.design === 'quasi-experimental';
      RS.store.set('tool.pico', { frame: trial ? 'pico' : 'peco', p: st.p, i: trial ? st.x : '', e: trial ? '' : st.x, c: st.c, o: st.o, time: '' });
    }
    if (st.due && window.RS_PLAN) window.RS_PLAN.save(window.RS_PLAN.make(pw, window.RS_PLAN.iso(window.RS_PLAN.today()), st.due, true));
    var first = Object.keys(F.steps).filter(function (k) { return k.indexOf(pw + '/') === 0 && !RS.notNeeded(k) && RS.fraction(k) < 1; })[0];
    var id = first && RS.subIds(first).filter(function (x) { return !((subs[first] || {})[x] || {}).d; })[0];
    $('[data-start-open]').href = root.getAttribute('data-root') + (first || pw) + '/' + root.getAttribute('data-index') + (id ? '#sub-' + id : '');
    $('[data-start-route]').href = root.getAttribute('data-root') + pw + '/' + root.getAttribute('data-index');
    $('[data-start-ready]').textContent = 'Your project is ready. ' + countSteps(st.design) + ' steps fit your design: ' + F.names[st.design] + '.' + (q || st.idea ? ' What you typed is waiting for you in the question step.' : '');
    goTo(LAST);
    localStorage.removeItem('rs.start');
  }

  // ---------------------------------------------------------------- input
  [['idea', '[data-start-idea]'], ['p', '[data-start-p]'], ['x', '[data-start-x]'], ['c', '[data-start-c]'], ['o', '[data-start-o]'], ['due', '[data-start-due]']].forEach(function (x) {
    var el = $(x[1]); el.value = st[x[0]];
    el.addEventListener('input', function () { st[x[0]] = el.value; keep(); paint(); });
  });
  $$('[data-start-try]').forEach(function (b) { b.addEventListener('click', function () { var el = $('[data-start-idea]'); el.value = st.idea = b.textContent; keep(); paint(); el.focus(); }); });
  $('[data-start-known]').addEventListener('change', function (e) { st.design = e.target.value; st.trail = []; keep(); paint(); drawQuiz(); });
  $$('[data-start-tab]').forEach(function (b) { b.addEventListener('click', function () { goTo(+b.getAttribute('data-start-tab')); }); });
  $('[data-start-back]').addEventListener('click', function () { goTo(Math.max(0, st.at - 1)); });
  $('[data-start-next]').addEventListener('click', function () { if (st.at === 2) create(); else goTo(st.at + 1); });
  if (Object.keys(RS.store.get('sub', {}) || {}).length) $('[data-start-has]').hidden = false;
  paint();
})();
