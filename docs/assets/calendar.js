/* researchsteps: the calendar. Step dates come from the project's plan (assets/plan.js, rs.tool.timeline), team dates from the
   open team, and the student's own events from rs.events: [{ id, t, d: 'YYYY-MM-DD' }]. */
(function () {
  var root = document.querySelector('[data-calendar]');
  if (!root || !window.RS_PLAN) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var RS = window.RS, P = window.RS_PLAN, up = root.getAttribute('data-root'), index = root.getAttribute('data-index');
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var short = function (d) { return d.getUTCDate() + ' ' + MON[d.getUTCMonth()].slice(0, 3); };
  var long = function (d) { return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
  var today = P.today(), day = today, month = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)), tab = 'month', PX = 30;

  function pathway() {
    var d = RS.store.get('design', null), F = window.RS_FIT;
    return (d && F.home[d.slug]) || 'journey';
  }
  function team() { try { var all = JSON.parse(localStorage.getItem('rs.teams') || '{}'), id = JSON.parse(localStorage.getItem('rs.team.active') || '""'); return all[id] || null; } catch (e) { return null; } }
  // Everything with a date: { d, t, kind, href, id }
  function events() {
    var out = [], st = P.load(), F = window.RS_FIT, tm = team();
    if (st) {
      P.rows(st).forEach(function (r) { if (r.w && !r.done) out.push({ d: P.iso(r.to), t: 'Step ' + r.n + ' · ' + r.t, kind: 'Step due', href: up + r.key + '/' + index, step: true }); });
      out.push({ d: st.end, t: 'Submit the paper', kind: 'Deadline', step: true });
    }
    if (tm) {
      Object.keys(tm.steps || {}).forEach(function (k) { var s = tm.steps[k]; if (s.due && F.steps[k] && s.status !== 'approved' && s.status !== 'done') out.push({ d: s.due, t: F.steps[k].t, kind: 'Team date', href: up + 'team/' + index, step: true }); });
      (tm.tasks || []).forEach(function (x) { if (x.due && !x.removed && x.status !== 'done') out.push({ d: x.due, t: x.title, kind: 'Team task', href: up + 'team/' + index }); });
    }
    (RS.store.get('events', []) || []).forEach(function (e) { out.push({ d: e.d, t: e.t, kind: 'Event', id: e.id }); });
    return out.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
  }

  function paintMonth(list) {
    var y = month.getUTCFullYear(), m = month.getUTCMonth(), lead = (month.getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), html = '';
    $('[data-cal-label]').textContent = MON[m] + ' ' + y;
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (h) { html += '<small>' + h + '</small>'; });
    for (var i = 0; i < lead; i++) html += '<span class="blank" aria-hidden="true"></span>';
    for (var d = 1; d <= n; d++) {
      var id = P.iso(new Date(Date.UTC(y, m, d))), ev = list.filter(function (e) { return e.d === id; });
      html += '<button type="button" data-cal-day="' + id + '" class="' + (id === P.iso(day) ? 'selected ' : '') + (id === P.iso(today) ? 'today' : '') + '" aria-pressed="' + (id === P.iso(day)) + '" aria-label="' + d + ' ' + MON[m] + (ev.length ? ', ' + ev.length + (ev.length === 1 ? ' event' : ' events') : '') + '"><span>' + d + '</span>' +
        ev.slice(0, 2).map(function (e) { return '<small' + (e.step ? ' class="deadline"' : '') + '>' + esc(e.t) + '</small>'; }).join('') + '</button>';
    }
    $('[data-cal-days]').innerHTML = html;
    var mine = list.filter(function (e) { return e.d === P.iso(day); });
    $('[data-cal-day-title]').textContent = long(day);
    $('[data-cal-day-list]').innerHTML = mine.length ? mine.map(function (e) {
      return e.href ? '<a class="tile" href="' + esc(e.href) + '">' + esc(e.t) + '<small>' + e.kind + '</small></a>' : '<div class="tile">' + esc(e.t) + '<small>' + e.kind + '</small>' + (e.id ? '<button type="button" class="pill" data-cal-del="' + esc(e.id) + '">Remove</button>' : '') + '</div>';
    }).join('') : '<p class="emptyc">Nothing planned.</p>';
    var next = list.filter(function (e) { return e.step && e.d >= P.iso(today); }).slice(0, 6);
    $('[data-cal-next]').innerHTML = next.length ? next.map(function (e) { var dt = P.parse(e.d); return '<button type="button" class="upcoming" data-cal-go="' + e.d + '">' + short(dt) + ' · ' + esc(e.t) + '</button>'; }).join('') : '<p class="small">Set your submit date and every step gets its own date.</p>';
  }

  function paintTimeline(st) {
    var box = $('[data-cal-lanes]');
    $('[data-cal-export]').hidden = tab !== 'timeline' || !st;
    if (!st) { box.innerHTML = '<p class="emptyc">Set your dates above and your steps show here.</p>'; return; }
    var rows = P.rows(st).filter(function (r) { return r.w; }), s0 = P.parse(st.start), end = rows.length ? rows[rows.length - 1].to : s0, e0 = P.parse(st.end), weeks = Math.ceil(((end > e0 ? end : e0) - s0) / 604800000) + 1;
    var width = weeks * PX, ticks = '', at = new Date(Date.UTC(s0.getUTCFullYear(), s0.getUTCMonth(), 1));
    for (; at < P.add(s0, weeks * 7); at = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 1))) { var x = Math.max(0, (at - s0) / 604800000 * PX); if (x > 0 || at <= s0) ticks += '<small data-x="' + x + '">' + MON[at.getUTCMonth()].slice(0, 3) + '</small>'; }
    var now = (today - s0) / 604800000 * PX;
    box.innerHTML = '<div class="sch"><div class="tr"><span class="small">Step</span><div class="ticks" data-wide>' + ticks + '</div></div>' + rows.map(function (r) {
      var f = RS.fraction(r.key), cls = f > 0 ? 'doing' : 'plan';
      return '<div class="tr"><span class="who"><span>' + r.n + ' ' + esc(r.t) + '<small>' + short(r.from) + ' to ' + short(r.to) + '</small></span></span><div class="lane" data-wide>' + (now >= 0 && now <= width ? '<i class="now" data-x="' + now + '"></i>' : '') + '<button type="button" class="blk ' + cls + '" data-cal-blk="' + r.i + '" data-x="' + ((r.from - s0) / 604800000 * PX) + '" data-wd="' + (r.w * PX - 4) + '" aria-label="Step ' + r.n + ', ' + esc(r.t) + ', ' + long(r.from) + ' to ' + long(r.to) + '. Left and right arrow keys move it one week. Enter opens the step.">' + (r.w > 1 ? r.w + ' wk' : '') + '</button></div></div>';
    }).join('') + '</div>';
    box.querySelectorAll('[data-wide]').forEach(function (e) { e.style.width = width + 'px'; });
    box.querySelectorAll('[data-x]').forEach(function (e) { e.style.left = e.getAttribute('data-x') + 'px'; });
    box.querySelectorAll('[data-wd]').forEach(function (e) { e.style.width = e.getAttribute('data-wd') + 'px'; });
  }

  function paint() {
    var st = P.load(), list = events(), over = $('[data-cal-warn]');
    root.querySelectorAll('[data-cal-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cal-tab') === tab ? 'true' : 'false'); });
    root.querySelectorAll('[data-cal-view]').forEach(function (v) { v.hidden = v.getAttribute('data-cal-view') !== tab; });
    $('[data-cal-setup]').open = !st;
    $('[data-cal-setup-line]').textContent = st ? long(P.parse(st.start)) + ' to ' + long(P.parse(st.end)) : 'When do you want to submit?';
    var f = $('[data-cal-form]').elements;
    if (document.activeElement !== f.start) f.start.value = st ? st.start : P.iso(today);
    if (document.activeElement !== f.end && st) f.end.value = st.end;
    $('[data-cal-form] button').textContent = st ? 'Change my dates' : 'Make my plan';
    over.hidden = true;
    if (st) {
      var rows = P.rows(st).filter(function (r) { return r.w; }), end = rows.length && rows[rows.length - 1].to;
      if (end && end > P.parse(st.end)) { over.hidden = false; $('span', over).textContent = 'Your steps end on ' + long(end) + ', after your submit date of ' + long(P.parse(st.end)) + '.'; }
      else if (st.credit !== false && st.sig !== P.sig(st.pw)) { over.hidden = false; $('span', over).textContent = 'Your work moved on since these dates were set.'; }
    }
    paintMonth(list); paintTimeline(st);
  }
  function save(st, msg) {
    var before = RS.store.get('tool.timeline', null);
    if (P.save(st) === false) return;
    paint();
    RS.toast(msg, { undo: function () { RS.putBack('tool.timeline', before); } });
  }
  // Moves a step by whole weeks. The steps after it move too; it cannot start before the step in front of it ends.
  function shift(i, n) {
    var st = P.load(); if (!st || !n) return;
    var to = Math.max(0, (st.gap[i] || 0) + n);
    if (to === (st.gap[i] || 0)) { RS.toast('It cannot start before the step in front of it ends.'); return; }
    st.gap[i] = to;
    save(st, 'Moved. The steps after it moved too.');
    var b = $('[data-cal-blk="' + i + '"]'); if (b) b.focus({ preventScroll: true });
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    var g = function (n) { return t.getAttribute(n); };
    if (g('data-cal-tab')) { tab = g('data-cal-tab'); paint(); }
    else if (g('data-cal-move')) { month = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + (+g('data-cal-move')), 1)); paint(); }
    else if (t.hasAttribute('data-cal-today') || g('data-cal-day') || g('data-cal-go')) {
      day = P.parse(g('data-cal-day') || g('data-cal-go')) || today; month = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), 1)); paint();
      if (g('data-cal-day')) $('[data-cal-day="' + g('data-cal-day') + '"]').focus({ preventScroll: true });
    }
    else if (g('data-cal-del')) {
      var before = RS.store.get('events', []);
      RS.store.set('events', before.filter(function (x) { return x.id !== g('data-cal-del'); })); paint();
      RS.toast('Event removed.', { undo: function () { RS.putBack('events', before); } });
    }
    else if (t.hasAttribute('data-cal-refresh')) { var st = P.load(); if (st) save(P.make(st.pw, P.iso(today), st.end, true), 'Dates updated.'); }
    else if (t.hasAttribute('data-cal-add')) { var dl = $('[data-cal-dialog]'); $('form', dl).reset(); $('[name="d"]', dl).value = P.iso(day); dl.showModal(); $('[name="t"]', dl).focus(); }
    else if (t.hasAttribute('data-cal-shut')) $('[data-cal-dialog]').close();
    else if (t.hasAttribute('data-cal-export')) download();
  });
  $('[data-cal-form]').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements, s = P.parse(f.start.value), en = P.parse(f.end.value), msg = $('[data-cal-form-status]');
    if (!s || !en) { msg.textContent = 'Pick both dates.'; return; }
    if (en - s < 7 * 86400000) { msg.textContent = 'The submit date must be at least a week after the start.'; return; }
    msg.textContent = '';
    document.activeElement.blur();
    save(P.make(pathway(), f.start.value, f.end.value, true), 'Every step now has a date.');
  });
  $('[data-cal-dialog] form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements, t = f.t.value.trim(), d = f.d.value;
    if (!t || !P.parse(d)) { $('[data-cal-event-status]').textContent = 'Give it a name and a date.'; return; }
    var before = RS.store.get('events', []) || [];
    if (RS.store.set('events', before.concat([{ id: Date.now().toString(36), t: t.slice(0, 120), d: d }])) === false) return;
    $('[data-cal-dialog]').close();
    day = P.parse(d); month = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), 1)); tab = 'month'; paint();
    RS.toast('Event added.', { undo: function () { RS.putBack('events', before); } });
  });
  $('[data-cal-dialog]').addEventListener('click', function (e) { if (e.target === e.currentTarget) e.currentTarget.close(); });

  // ---------------------------------------------------------------- dragging a step on the timeline
  var drag = null, moved = false;
  var lanes = $('[data-cal-lanes]');
  lanes.addEventListener('pointerdown', function (e) {
    var b = e.target.closest('[data-cal-blk]'); if (!b || !e.isPrimary || e.button !== 0) return;
    drag = { b: b, x: e.clientX }; moved = false; b.setPointerCapture(e.pointerId);
  });
  lanes.addEventListener('pointermove', function (e) {
    if (!drag || !e.isPrimary) return;
    var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) moved = true;
    if (moved) { drag.b.classList.add('moving'); drag.b.style.translate = dx + 'px -4px'; }
  });
  var drop = function (e) {
    if (!drag || !e.isPrimary) return;
    var d = drag; drag = null; d.b.classList.remove('moving'); d.b.style.translate = '';
    if (e.type === 'pointerup' && moved) shift(+d.b.getAttribute('data-cal-blk'), Math.round((e.clientX - d.x) / PX));
  };
  lanes.addEventListener('pointerup', drop); lanes.addEventListener('pointercancel', drop);
  lanes.addEventListener('click', function (e) {
    var b = e.target.closest('[data-cal-blk]'); if (!b || moved) { moved = false; return; }
    location.href = up + P.rows(P.load())[+b.getAttribute('data-cal-blk')].key + '/' + index;
  });
  lanes.addEventListener('keydown', function (e) {
    var b = e.target.closest('[data-cal-blk]'), n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (b && n) { e.preventDefault(); shift(+b.getAttribute('data-cal-blk'), n); }
  });

  // ---------------------------------------------------------------- a file for Google Calendar, Apple Calendar or Outlook
  function ics() {
    var safe = function (t) { return t.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'); }, stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//researchsteps//EN'].concat([].concat.apply([], events().map(function (e, i) {
      return ['BEGIN:VEVENT', 'UID:rs-' + e.d + '-' + i + '@researchsteps', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + e.d.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + P.iso(P.add(P.parse(e.d), 1)).replace(/-/g, ''), 'SUMMARY:' + safe(e.t), 'END:VEVENT'];
    })), ['END:VCALENDAR', '']).join('\r\n');
  }
  function download() {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' })); a.download = 'researchsteps.ics';
    document.body.appendChild(a); a.click(); a.remove();
    RS.toast('Downloaded. Open it to add the dates to your calendar.');
  }
  document.addEventListener('rs-sync', paint);
  window.RS_CAL = { ics: ics, shift: shift };
  paint();
})();
