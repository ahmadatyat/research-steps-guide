/* researchsteps: the dates of a project. One plan (rs.tool.timeline), used by the timeline planner, the calendar and the start page.
   A plan is { pw, start, end, weeks: [per step], gap: [weeks of waiting before a step], credit, sig }.
   Step titles, numbers and typical shares come from window.RS_FIT.steps (fit-data.js). */
(function () {
  var RS = window.RS, F = window.RS_FIT;
  if (!RS || !F || !F.steps) return;
  var DAY = 86400000;
  var parse = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
  var iso = function (d) { return d.toISOString().slice(0, 10); };
  var add = function (d, n) { return new Date(d.getTime() + n * DAY); };
  var today = function () { var t = new Date(); return new Date(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate())); };
  var keys = function (pw) { return Object.keys(F.steps).filter(function (k) { return k.indexOf(pw + '/') === 0; }); };
  var sig = function (pw) { return keys(pw).map(function (k) { return RS.notNeeded(k) ? 'x' : Math.round(RS.fraction(k) * 100); }).join(','); };
  var weeksOf = function (v) { var n = Math.round(parseFloat(v)); return n > 0 ? n : 0; };

  // Shares the time between start and end. Steps already done, and steps the study design leaves out, get none.
  function make(pw, start, end, credit) {
    pw = keys(pw).length ? pw : 'journey';
    credit = credit !== false;
    var s0 = parse(start) || today(), e0 = parse(end) || add(s0, 364);
    var total = Math.max(1, Math.round((e0 - s0) / (7 * DAY)));
    var shares = keys(pw).map(function (k) { var f = credit ? RS.fraction(k) : 0; return f >= 1 || RS.notNeeded(k) ? 0 : F.steps[k].w * (1 - f); });
    var sum = shares.reduce(function (n, w) { return n + w; }, 0) || 1, acc = 0, prev = 0;
    var weeks = shares.map(function (w) { if (!w) return 0; acc += w; var cut = Math.round(total * acc / sum), r = Math.max(1, cut - prev); prev = cut; return r; });
    return { pw: pw, start: iso(s0), end: iso(e0), weeks: weeks, gap: weeks.map(function () { return 0; }), credit: credit, sig: sig(pw) };
  }
  // The saved plan, or null when there is none. The planner's example is never taken for the student's own plan.
  function load() {
    var st = RS.store.get('tool.timeline', null);
    if (!st || !Array.isArray(st.weeks) || !parse(st.start) || st.weeks.length !== keys(st.pw || '').length || !st.weeks.length) return null;
    if (st.ex || (st.ex === undefined && st.start === '2027-01-10' && st.end === '2027-12-19')) return null;
    if (!Array.isArray(st.gap) || st.gap.length !== st.weeks.length) st.gap = st.weeks.map(function () { return 0; });
    return st;
  }
  function rows(st) {
    var cur = parse(st.start);
    return keys(st.pw).map(function (k, i) {
      var w = weeksOf(st.weeks[i]), wait = w ? weeksOf((st.gap || [])[i]) : 0, from = add(cur, wait * 7), to = add(from, w * 7 - 1);
      if (w) cur = add(to, 1);
      return { key: k, i: i, n: F.steps[k].n, t: F.steps[k].t, w: w, from: w ? from : null, to: w ? to : null, done: st.credit !== false && RS.fraction(k) >= 1, off: RS.notNeeded(k) };
    });
  }
  window.RS_PLAN = { make: make, load: load, rows: rows, keys: keys, sig: sig, parse: parse, iso: iso, add: add, today: today, save: function (st) { return RS.store.set('tool.timeline', st); } };
})();
