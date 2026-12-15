/* researchsteps. "Your plan", "Your work and score" and "Where am I?".
   Everything is saved in this browser (localStorage, keys rs.plan, rs.work, rs.where, rs.topic). */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var RS = window.RS || { store: { get: function (k, d) { return d; }, set: function () {} }, fraction: function () { return 0; }, paint: function () {}, armed: function () { return true; } };
  var get = RS.store.get, set = RS.store.set;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  function weeksText(lo, hi) {
    var r = function (x) { return Math.round(x * 2) / 2; };
    lo = r(lo); hi = r(hi);
    var one = function (w) { return w <= 0 ? 'none' : w < 1 ? 'half a week' : w === 1 ? '1 week' : (w % 1 ? w.toFixed(1) : w) + ' weeks'; };
    if (hi <= 0) return 'none';
    if (lo === hi) return one(lo);
    if (lo <= 0) return 'up to ' + one(hi);
    return lo < 1 ? 'half a week to ' + one(hi) : (lo % 1 ? lo.toFixed(1) : lo) + ' to ' + one(hi);
  }
  window.RS_weeksText = weeksText;

  function copyText(text, btn, root) {
    var status = $('[data-status]', root), box = $('.tool-code', root), ta = box && $('textarea', box);
    var done = function (ok) {
      if (status) status.textContent = ok ? 'Copied. Paste it into a new chat at claude.ai.' : 'Select the text below and copy it.';
      if (!ok && box) { box.classList.add('open'); ta.value = text; ta.focus(); ta.select(); }
    };
    if (ta) ta.value = text;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); return; }
    } catch (e) {}
    done(false);
  }
  window.RS_copy = copyText;

  // ---------------------------------------------------------------- the search terms
  var BASE = { pubmed: 'https://pubmed.ncbi.nlm.nih.gov/', scholar: 'https://scholar.google.com/' };
  var URL = { pubmed: 'https://pubmed.ncbi.nlm.nih.gov/?term=', scholar: 'https://scholar.google.com/scholar?q=' };
  function fillQuery(q, topic) {
    topic = (topic || '').replace(/["()[\]]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!topic) return '';
    var multi = topic.indexOf(' ') !== -1;
    return q.replace(/\{topic\}\[/g, (multi ? '"' + topic + '"' : topic) + '[').replace(/\{topic\}/g, multi ? '(' + topic + ')' : topic);
  }
  window.RS_fillQuery = fillQuery;

  // ---------------------------------------------------------------- your plan
  $$('[data-plan-box]').forEach(function (box) {
    var key = box.getAttribute('data-plan-box'), total = +box.getAttribute('data-total');
    var inputs = $$('input[data-plan-i]', box), topicIn = $('[data-topic]', box);
    var plans = get('plan', {}) || {}, saved = (plans[key] && plans[key].done) || [];
    inputs.forEach(function (i) { i.checked = saved.indexOf(+i.getAttribute('data-plan-i')) !== -1; });
    if (topicIn) topicIn.value = get('topic', '') || '';
    function searches() {
      var topic = topicIn ? topicIn.value : '';
      $$('code[data-q]', box).forEach(function (code) {
        var q = code.getAttribute('data-q'), filled = fillQuery(q, topic), a = code.parentNode.querySelector('[data-q-link]'), where = a.getAttribute('data-q-link');
        code.textContent = filled || q.replace(/\{topic\}/g, 'your topic');
        a.href = filled ? URL[where] + encodeURIComponent(filled) : BASE[where];
        a.classList.toggle('is-waiting', !filled);
        a.title = filled ? '' : 'Type your topic above to fill in the search';
      });
    }
    function paint(save) {
      var done = inputs.filter(function (i) { return i.checked; }).map(function (i) { return +i.getAttribute('data-plan-i'); });
      if (save) { plans = get('plan', {}) || {}; if (done.length) plans[key] = { done: done, total: total }; else delete plans[key]; set('plan', plans); }
      inputs.forEach(function (i) { i.closest('.plan-item').classList.toggle('is-done', i.checked); });
      var c = $('[data-plan-count]', box);
      c.textContent = done.length === total ? 'All ' + total + ' done' : done.length + ' of ' + total + ' done';
      var t = $('[data-time-left]', box), w = t.getAttribute('data-weeks').split(',').map(Number), f = RS.fraction(key);
      t.textContent = f >= 1 ? 'This step is done' : f > 0
        ? 'Time left for this step: about ' + weeksText(w[0] * (1 - f), w[1] * (1 - f)) + ' (typical ' + weeksText(w[0], w[1]) + ')'
        : 'Typical time: ' + weeksText(w[0], w[1]);
      RS.paint();
    }
    box._paint = function () { paint(false); };
    inputs.forEach(function (i) { i.addEventListener('change', function () { paint(true); repaintAll(); }); });
    if (topicIn) topicIn.addEventListener('input', function () { set('topic', topicIn.value.trim()); searches(); });
    searches(); paint(false);
  });
  function repaintAll() { $$('[data-plan-box]').forEach(function (b) { if (b._paint) b._paint(); }); $$('[data-work]').forEach(function (b) { if (b._paint) b._paint(); }); }

  // ---------------------------------------------------------------- your work and score
  var BANDS = [
    [0.8, 'Ready to move on', 'good'],
    [0.5, 'Nearly there', 'mid'],
    [0, 'Needs work', 'low'],
  ];
  $$('[data-work]').forEach(function (box) {
    var key = box.getAttribute('data-work'), step = box.getAttribute('data-step');
    var rubric = JSON.parse($('[data-rubric]', box).textContent);
    var text = $('textarea[name="text"]', box), link = $('input[name="link"]', box), out = $('[data-work-out]', box);
    var all = get('work', {}) || {}, mine = all[key] || {};
    text.value = mine.text || ''; link.value = mine.link || '';
    rubric.forEach(function (r, j) {
      var v = mine.scores ? mine.scores[j] : null;
      if (v !== null && v !== undefined) { var inp = $('input[name="wr' + j + '"][value="' + v + '"]', box); if (inp) inp.checked = true; }
    });
    function scores() { return rubric.map(function (r, j) { var c = $('input[name="wr' + j + '"]:checked', box); return c ? +c.value : null; }); }
    function save() {
      all = get('work', {}) || {};
      var sc = scores(), t = text.value, l = link.value.trim();
      if (!t.trim() && !l && sc.every(function (x) { return x === null; })) delete all[key];
      else all[key] = { text: t, link: l, scores: sc, at: new Date().toISOString() };
      set('work', all);
    }
    function paint() {
      var sc = scores(), rated = sc.filter(function (x) { return x !== null; }).length;
      if (!rated) {
        out.innerHTML = '<p class="soft small">Score each criterion to see your result and what to fix.</p>';
        return;
      }
      var sum = sc.reduce(function (a, x) { return a + (x || 0); }, 0), f = sum / (2 * rubric.length), pct = Math.round(f * 100);
      var band = BANDS.filter(function (b) { return f >= b[0]; })[0];
      var fixes = [], notes = [];
      rubric.forEach(function (r, j) {
        if (sc[j] === null) fixes.push('<li class="fix-q"><span class="k">Not scored</span>' + esc(r.c) + '</li>');
        else if (sc[j] < 2) fixes.push('<li class="fix-' + (sc[j] === 0 ? 'no' : 'part') + '"><span class="k">' + (sc[j] === 0 ? 'Missing' : 'Partly') + '</span>' + esc(r.fix) + '</li>');
      });
      var words = text.value.trim() ? text.value.trim().split(/\s+/).length : 0;
      if (sum > 0 && !words && !link.value.trim()) notes.push('You scored some criteria as met but have not added your work. Add it above, so you, your supervisor or Claude can check the score.');
      else if (sum > 0 && words && words < 15 && !link.value.trim()) notes.push('Your note is very short. Add the actual draft or a link to it so the score can be checked.');
      if (link.value.trim() && !/^https:\/\//i.test(link.value.trim())) notes.push('The link should start with https://.');
      var w = $('[data-time-left]') ? $('[data-time-left]').getAttribute('data-weeks').split(',').map(Number) : null, ff = RS.fraction(key);
      out.innerHTML = '<div class="score score-' + band[2] + '"><span class="pct">' + pct + '%</span><span><strong>' + band[1] + '</strong><span class="small">' + sum + ' of ' + (2 * rubric.length) + ' points' + (rated < rubric.length ? ', ' + (rubric.length - rated) + ' not scored yet' : '') + '</span></span></div>' +
        (fixes.length ? '<p class="small"><strong>What to do next</strong></p><ul class="fixes" role="list">' + fixes.join('') + '</ul>' : '<p class="small">All criteria met. Tick the checklist or move on to the next step.</p>') +
        (notes.length ? '<p class="tool-warn">' + notes.map(esc).join(' ') + '</p>' : '') +
        (w && ff > 0 && ff < 1 ? '<p class="small soft">This takes about ' + weeksText(w[0] * ff, w[1] * ff) + ' off the typical time for this step.</p>' : '');
    }
    box._paint = paint;
    var onChange = function () { save(); paint(); RS.paint(); $$('[data-plan-box]').forEach(function (b) { if (b._paint) b._paint(); }); };
    box.addEventListener('input', onChange);
    box.addEventListener('change', onChange);
    $('[data-work-ai]', box).addEventListener('click', function (e) {
      var sc = scores(), L = ['0 not yet', '1 partly', '2 yes'];
      var msg = 'I am working on a medical research project. Please review my work on this step: ' + step + '.\n\n' +
        'Score it against each criterion as Yes, Partly or Not yet, and for each one that is not Yes give one specific fix. Be direct; do not rewrite the whole thing.\n\nCriteria:\n' +
        rubric.map(function (r, j) { return (j + 1) + '. ' + r.c + (sc[j] !== null ? ' (my own score: ' + L[sc[j]] + ')' : ''); }).join('\n') +
        '\n\nMy work:\n' + (text.value.trim() || '(not pasted)') +
        (link.value.trim() ? '\n\nLink to my file: ' + link.value.trim() + '\n(If it is a Google Drive file, open it with the Google Drive connector.)' : '');
      copyText(msg, e.currentTarget, box);
    });
    var clr = $('[data-work-clear]', box);
    clr.addEventListener('click', function () {
      if (!RS.armed(clr)) return;
      text.value = ''; link.value = '';
      $$('input[type=radio]', box).forEach(function (i) { i.checked = false; });
      onChange();
    });
    paint();
  });

  // ---------------------------------------------------------------- where am I?
  var where = $('[data-where]');
  if (where) {
    var data = JSON.parse($('[data-where-data]').textContent), sel = $('[data-where-select]', where), out = $('[data-where-out]', where);
    var byKey = {};
    data.forEach(function (pw) { pw.steps.forEach(function (s) { s.pw = pw; byKey[s.key] = s; }); });
    // Pick the pathway the user has worked on, or the one they chose last time.
    var last = get('where-pw', '');
    var homeFor = function () { var m = get('design', null), F = window.RS_FIT; return m && F && F.home[m.slug] ? F.home[m.slug] : ''; };
    if (last && data.some(function (p) { return p.base === last; })) sel.value = last;
    else if (homeFor()) sel.value = homeFor();
    var fitOf = function (k) { return RS.fit ? RS.fit(k) : null; };
    function markFit() {
      $$('.where-item', where).forEach(function (li) {
        var e = fitOf(li.getAttribute('data-key')), note = $('.where-fit', li), off = !!e && e[0] !== 'change';
        li.classList.toggle('where-off', off);
        $$('input', li).forEach(function (i) { i.disabled = off; });
        if (!e) { if (note) note.remove(); return; }
        if (!note) { note = document.createElement('p'); note.className = 'where-fit small'; $('.where-t', li).insertAdjacentElement('afterend', note); }
        note.textContent = e[0] === 'change' ? 'For your design: ' + e[1] : e[0] === 'skip' ? 'Not needed for your design, so it is left out.' : 'Optional for your design, so it is left out of the count.';
      });
    }
    var answers = get('where', {}) || {};
    $$('.where-item', where).forEach(function (li) {
      var k = li.getAttribute('data-key'), a = answers[k], f = RS.fraction(k);
      var v = typeof a === 'number' ? a : f >= 1 ? 1 : f > 0 ? 0.5 : null;
      if (v !== null) { var inp = $('input[value="' + v + '"]', li); if (inp) inp.checked = true; }
      if (typeof a !== 'number' && f > 0) li.classList.add('from-work');
    });
    function show() {
      $$('[data-where-pw]', where).forEach(function (fs) { fs.hidden = fs.getAttribute('data-where-pw') !== sel.value; });
      var pw0 = data.filter(function (p) { return p.base === sel.value; })[0];
      var pw = { base: pw0.base, timeline: pw0.timeline, steps: pw0.steps.filter(function (s) { var e = fitOf(s.key); return !(e && e[0] !== 'change'); }) };
      var left = pw0.steps.length - pw.steps.length;
      var f = {}, answered = 0;
      pw.steps.forEach(function (s) {
        var c = $('input[name="w-' + s.key.replace('/', '-') + '"]:checked', where);
        var fr = RS.fraction(s.key);
        if (c) answered++;
        f[s.key] = c ? Math.max(+c.value, fr) : fr;
      });
      if (!answered) { out.innerHTML = '<p class="soft">Answer the questions above. Steps you already ticked or scored elsewhere are filled in for you.</p>'; return; }
      var cur = pw.steps.filter(function (s) { return f[s.key] < 1; })[0];
      var partly = pw.steps.filter(function (s) { return f[s.key] > 0 && f[s.key] < 1; });
      var done = pw.steps.filter(function (s) { return f[s.key] >= 1; });
      var warns = [];
      pw.steps.forEach(function (s) {
        if (!(f[s.key] > 0)) return;
        s.must.forEach(function (m) {
          var req = byKey[m[0]];
          if (req && f[m[0]] !== undefined && f[m[0]] < 1) warns.push('<li><strong>' + esc(s.title) + '</strong> is started, but <a href="' + esc(req.href) + '">step ' + req.n + ', ' + esc(req.title) + '</a> is not done: ' + esc(m[1]) + '.</li>');
        });
      });
      var lo = 0, hi = 0, lo0 = 0, hi0 = 0;
      pw.steps.forEach(function (s) { lo += s.weeks[0] * (1 - f[s.key]); hi += s.weeks[1] * (1 - f[s.key]); lo0 += s.weeks[0]; hi0 += s.weeks[1]; });
      var saved = Math.round(((lo0 - lo) + (hi0 - hi)) / 2);
      out.innerHTML = (cur
        ? '<div class="where-now"><span class="n">' + cur.n + '</span><div><span class="k">You are at</span><strong>Step ' + cur.n + ': ' + esc(cur.title) + '</strong><a class="btn btn-dark btn-sm" href="' + esc(cur.href) + '">Open step ' + cur.n + ' →</a></div></div>'
        : '<div class="where-now"><span class="n">✓</span><div><strong>Every step is done.</strong></div></div>') +
        '<p>' + done.length + ' of ' + pw.steps.length + ' steps done' + (partly.length ? ', ' + partly.length + ' partly done' : '') + '.' + (left ? ' ' + left + ' step' + (left === 1 ? ' is' : 's are') + ' left out because your design does not need ' + (left === 1 ? 'it' : 'them') + '.' : '') + '</p>' +
        (warns.length ? '<div class="tool-warn"><p><strong>Done out of order.</strong> Go back to these first:</p><ul>' + warns.join('') + '</ul></div>' : '') +
        (partly.length ? '<p class="small"><strong>Partly done:</strong> ' + partly.map(function (s) { return '<a href="' + esc(s.href) + '">' + s.n + ' ' + esc(s.title) + '</a>'; }).join(', ') + '. Finish these on the way; their plans show what is left.</p>' : '') +
        '<p class="where-time"><strong>Time left: about ' + weeksText(lo, hi) + '.</strong> From scratch it would be ' + weeksText(lo0, hi0) + (saved > 0 ? ', so your work so far saves about ' + saved + ' week' + (saved === 1 ? '' : 's') + '.' : '.') + '</p>' +
        '<p class="small soft">Typical times for a student project; yours depend on your setting. Put real dates on it with the <a href="' + esc(pw.timeline) + '">timeline planner</a>, which counts this work too.</p>';
    }
    where.addEventListener('change', function (e) {
      if (e.target === sel) { set('where-pw', sel.value); show(); return; }
      var li = e.target.closest('.where-item');
      if (li) {
        answers = get('where', {}) || {};
        answers[li.getAttribute('data-key')] = +e.target.value;
        set('where', answers);
        li.classList.remove('from-work');
        RS.paint();
      }
      show();
    });
    document.addEventListener('rs-design', function () {
      if (homeFor() && !get('where-pw', '')) sel.value = homeFor();
      markFit(); show();
    });
    markFit();
    var clr = $('[data-where-clear]', where);
    clr.addEventListener('click', function () {
      if (!RS.armed(clr)) return;
      set('where', {});
      $$('.where-item input', where).forEach(function (i) { i.checked = false; });
      RS.paint(); show();
    });
    show();
  }
})();
