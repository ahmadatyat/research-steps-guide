/* researchsteps: the subtask list on every step, and "Where am I?".
   Everything is saved in this browser (localStorage, keys rs.sub and rs.topic). */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var RS = window.RS || { store: { get: function (k, d) { return d; }, set: function () {} }, fraction: function () { return 0; }, subCount: function () { return [0, 0]; }, subIds: function () { return []; }, paint: function () {}, armed: function () { return true; } };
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
      if (status) status.textContent = ok ? 'Copied. Paste it into a new chat in your AI.' : 'Select the text below and copy it.';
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

  // ---------------------------------------------------------------- the subtask list
  // One list per step. Each subtask has a tick, a box for the work and an owner.
  // Saved under rs.sub: { "journey/ethics": { "subtask-id": { d: 1, t: "text", o: "owner" } } }.
  $$('[data-subs]').forEach(function (box) {
    var key = box.getAttribute('data-subs'), info = JSON.parse($('[data-subs-data]', box).textContent);
    var rows = $$('.sub[data-sub]', box), topicIn = $('[data-topic]', box);
    var all = get('sub', {}) || {}, mine = all[key] || {};
    var fill = function (skip) {
      rows.forEach(function (li) {
        var m = mine[li.getAttribute('data-sub')] || {};
        $('[data-sub-done]', li).checked = !!m.d;
        [['[data-sub-text]', m.t], ['[data-sub-owner]', m.o]].forEach(function (x) { var f = $(x[0], li); if (f !== skip && f.value !== (x[1] || '')) f.value = x[1] || ''; });
      });
    };
    fill();
    // People in the team (if there is one) and names already used are offered as owners.
    var dl = $('datalist', box);
    if (dl) {
      var names = [];
      var add = function (n) { n = String(n || '').trim(); if (n && names.indexOf(n) === -1) names.push(n); };
      try {
        var teams = JSON.parse(localStorage.getItem('rs.teams') || 'null') || {};
        (Array.isArray(teams) ? teams : Object.keys(teams).map(function (k) { return teams[k]; })).forEach(function (team) { ((team && team.members) || []).forEach(function (p) { if (!p.removed) add(p.name); }); });
      } catch (e) {}
      Object.keys(all).forEach(function (k) { Object.keys(all[k] || {}).forEach(function (id) { add((all[k][id] || {}).o); }); });
      names.slice(0, 30).forEach(function (n) { var o = document.createElement('option'); o.value = n; dl.appendChild(o); });
    }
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
    function readRow(li) {
      var d = $('[data-sub-done]', li).checked, t = $('[data-sub-text]', li).value, o = $('[data-sub-owner]', li).value.trim(), m = {};
      if (d) m.d = 1;
      if (t.trim()) m.t = t;
      if (o) m.o = o;
      return m;
    }
    function read() {
      var out = {};
      rows.forEach(function (li) { var m = readRow(li); if (Object.keys(m).length) out[li.getAttribute('data-sub')] = m; });
      return out;
    }
    // Only the task that changed is written, on top of what is saved now, so the same step open in two tabs keeps both.
    function save(changed) {
      all = get('sub', {}) || {};
      mine = all[key] || {};
      changed.forEach(function (li) { var id = li.getAttribute('data-sub'), m = readRow(li); if (Object.keys(m).length) mine[id] = m; else delete mine[id]; });
      if (Object.keys(mine).length) all[key] = mine; else delete all[key];
      return set('sub', all) !== false;
    }
    function paint() {
      var done = 0, total = rows.length;
      rows.forEach(function (li) { var on = $('[data-sub-done]', li).checked; li.classList.toggle('is-done', on); if (on) done++; });
      $('[data-subs-count]', box).textContent = done === total ? 'All ' + total + ' done' : done + ' of ' + total + ' done';
      var f = total ? done / total : 0, t = $('[data-time-left]', box), w = t.getAttribute('data-weeks').split(',').map(Number);
      t.textContent = f >= 1 ? 'This step is done' : f > 0
        ? 'Time left for this step: about ' + weeksText(w[0] * (1 - f), w[1] * (1 - f)) + ' (typical ' + weeksText(w[0], w[1]) + ')'
        : 'Typical time: ' + weeksText(w[0], w[1]);
      $('[data-subs-done]', box).hidden = f < 1;
      box.classList.toggle('complete', f >= 1);
      RS.paint();
    }
    var onChange = function (e) {
      if (e && e.target === topicIn) { set('topic', topicIn.value.trim()); searches(); return; }
      if (e && e.target && e.target.hasAttribute && e.target.hasAttribute('data-ai-ok')) return;
      var row = e && e.target && e.target.closest ? e.target.closest('.sub[data-sub]') : null;
      if (e && !row) return;
      if (e && e.type === 'input' && e.target.type === 'checkbox') return; // a tick also fires change
      var before = get('sub', {}), kept = save(row ? [row] : rows);
      paint();
      document.dispatchEvent(new CustomEvent('rs-subs-changed', { detail: { saved: kept } }));
      if (e && kept && RS.toast && e.target.hasAttribute('data-sub-done') && e.target.checked) {
        var n = rows.filter(function (li) { return $('[data-sub-done]', li).checked; }).length;
        RS.toast(n === rows.length ? 'Every task on this step is done.' : 'Done. ' + n + ' of ' + rows.length + ' on this step.', { undo: function () { RS.putBack('sub', before); } });
      }
    };
    // Another tab, the Back button or Undo changed what is saved: show it, but never overwrite the box being typed in.
    document.addEventListener('rs-sync', function () {
      all = get('sub', {}) || {}; mine = all[key] || {};
      fill(document.activeElement); paint();
      document.dispatchEvent(new CustomEvent('rs-subs-changed', { detail: { saved: true } }));
    });
    box.addEventListener('input', onChange);
    box.addEventListener('change', onChange);
    $('[data-subs-ai]', box).addEventListener('click', function (e) {
      var cur = read();
      var msg = 'I am a medical student working on a research project. Please review my work on this step: ' + info.step + '.\n' +
        'The step should end with this output: ' + info.output + '.\n\n' +
        'For each subtask, say whether my work is Ready, Nearly there or Not yet, and give one specific fix for each one that is not Ready. Be direct; do not rewrite the whole thing. Do not add references I did not give you; mark any claim you cannot check as "unverified".\n\nSubtasks and my work:\n' +
        info.subs.map(function (x, j) { var m = cur[x.id] || {}; return (j + 1) + '. ' + x.t + (m.d ? ' (I ticked this as done)' : '') + '\n   ' + x.box + ': ' + ((m.t || '').trim() || '(nothing written yet)'); }).join('\n');
      if (window.RS_AI) window.RS_AI.copy(msg, e.currentTarget, box, $('[data-status]', box)); else copyText(msg, e.currentTarget, box);
    });
    var clr = $('[data-subs-clear]', box);
    clr.addEventListener('click', function () {
      if (!RS.armed(clr)) return;
      var before = get('sub', {});
      rows.forEach(function (li) { $('[data-sub-done]', li).checked = false; $('[data-sub-text]', li).value = ''; $('[data-sub-owner]', li).value = ''; });
      onChange();
      if (RS.toast) RS.toast('This step was cleared.', { undo: function () { RS.putBack('sub', before); } });
    });
    // Notes written in the old "Your work and score" box are shown so nothing is lost.
    var old = (get('work', {}) || {})[key], legacy = $('[data-subs-legacy]', box);
    if (legacy && old && ((old.text && old.text.trim()) || old.link)) {
      $('[data-subs-legacy-text]', legacy).textContent = (old.text || '').trim() + (old.link ? '\nFile: ' + old.link : '');
      legacy.hidden = false;
    }
    searches(); paint();
  });

  // ---------------------------------------------------------------- where am I?
  // Reads the subtask ticks. "Yes, mark every subtask done" ticks a whole step for work finished before using the site.
  var where = $('[data-where]');
  if (where) {
    var data = JSON.parse($('[data-where-data]').textContent), sel = $('[data-where-select]', where), out = $('[data-where-out]', where);
    var byKey = {};
    data.forEach(function (pw) { pw.steps.forEach(function (s) { s.pw = pw; byKey[s.key] = s; }); });
    var last = get('where-pw', '');
    var homeFor = function () { var m = get('design', null), F = window.RS_FIT; return m && F && F.home[m.slug] ? F.home[m.slug] : ''; };
    if (last && data.some(function (p) { return p.base === last; })) sel.value = last;
    else if (homeFor()) sel.value = homeFor();
    var fitOf = function (k) { return RS.fit ? RS.fit(k) : null; };
    function markRows() {
      $$('.where-item', where).forEach(function (li) {
        var k = li.getAttribute('data-key'), e = fitOf(k), note = $('.where-fit', li), off = !!e && e[0] !== 'change';
        var c = RS.subCount(k), st = $('[data-where-state]', li), btn = $('[data-where-done]', li);
        li.classList.toggle('where-off', off);
        li.classList.toggle('is-done', c[1] > 0 && c[0] === c[1]);
        st.textContent = c[0] === c[1] && c[1] ? 'Done: all ' + c[1] + ' subtasks ticked' : c[0] ? c[0] + ' of ' + c[1] + ' subtasks ticked' : 'Not started';
        btn.hidden = off || (c[1] > 0 && c[0] === c[1]);
        if (!e) { if (note) note.remove(); return; }
        if (!note) { note = document.createElement('p'); note.className = 'where-fit small'; $('.where-t', li).insertAdjacentElement('afterend', note); }
        note.textContent = e[0] === 'change' ? 'For your design: ' + e[1] : e[0] === 'skip' ? 'Not needed for your design, so it is left out.' : 'Optional for your design, so it is left out of the count.';
      });
    }
    function show() {
      $$('[data-where-pw]', where).forEach(function (fs) { fs.hidden = fs.getAttribute('data-where-pw') !== sel.value; });
      var pw0 = data.filter(function (p) { return p.base === sel.value; })[0];
      var pw = { base: pw0.base, timeline: pw0.timeline, steps: pw0.steps.filter(function (s) { var e = fitOf(s.key); return !(e && e[0] !== 'change'); }) };
      var left = pw0.steps.length - pw.steps.length;
      var f = {};
      pw.steps.forEach(function (s) { f[s.key] = RS.fraction(s.key); });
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
        (partly.length ? '<p class="small"><strong>Partly done:</strong> ' + partly.map(function (s) { return '<a href="' + esc(s.href) + '">' + s.n + ' ' + esc(s.title) + '</a>'; }).join(', ') + '. Finish these on the way; their subtask lists show what is left.</p>' : '') +
        '<p class="where-time"><strong>Time left: about ' + weeksText(lo, hi) + '.</strong> From scratch it would be ' + weeksText(lo0, hi0) + (saved > 0 ? ', so your work so far saves about ' + saved + ' week' + (saved === 1 ? '' : 's') + '.' : '.') + '</p>' +
        '<p class="small soft">Typical times for a student project; yours depend on your setting. Put real dates on it with the <a href="' + esc(pw.timeline) + '">timeline planner</a>, which counts this work too.</p>';
    }
    where.addEventListener('change', function (e) { if (e.target === sel) { set('where-pw', sel.value); show(); } });
    where.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-where-done]') : null;
      if (!btn) return;
      if (!RS.armed(btn)) { btn.textContent = 'Press again to tick every subtask'; return; }
      var k = btn.closest('.where-item').getAttribute('data-key'), all = get('sub', {}) || {}, mine = all[k] || {};
      var before = JSON.parse(JSON.stringify(all));
      RS.subIds(k).forEach(function (id) { mine[id] = mine[id] || {}; mine[id].d = 1; });
      all[k] = mine; set('sub', all);
      RS.paint(); markRows(); show();
      if (RS.toast) RS.toast('Step marked done.', { undo: function () { RS.putBack('sub', before); } });
    });
    document.addEventListener('rs-sync', function () { markRows(); show(); });
    document.addEventListener('rs-design', function () {
      if (homeFor() && !get('where-pw', '')) sel.value = homeFor();
      markRows(); show();
    });
    markRows();
    show();
  }
})();
