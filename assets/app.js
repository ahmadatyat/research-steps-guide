/* researchsteps. The v2 screens (work order 09): the header menus, project home, Steps, the step drawer,
   Calendar with the drag timeline, Paper and Progress. Everything is read from this browser (rs.sub, rs.design,
   rs.tool.timeline, rs.events, rs.ailog, rs.teams) until accounts arrive (order 08). Done = every subtask ticked,
   always through RS.fraction(). */
(function () {
  'use strict';
  var RS = window.RS, F = window.RS_FIT;
  if (!RS || !F || !F.order) return;
  var store = RS.store, d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var fld = function (form, name) { return form.querySelector('[name="' + name + '"]'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduced = (function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return true; } })();
  var brand = $('.v-brand'), base = brand ? brand.getAttribute('href') : './';
  if (!/\/$/.test(base)) base = base.replace(/index\.html$/, '');
  var EXPLICIT = /index\.html$/.test((brand && brand.getAttribute('href')) || '');
  var href = function (path) { return base + path + (EXPLICIT && /\/$/.test(path) ? 'index.html' : ''); };
  var stepHref = function (key, hash) { return href(key + '/') + (hash ? '#' + hash : ''); };

  // ---------------------------------------------------------------- dates (whole days, UTC)
  var DAY = 86400000;
  var dayOf = function (v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; };
  var iso = function (x) { return x.toISOString().slice(0, 10); };
  var add = function (x, n) { return new Date(x.getTime() + n * DAY); };
  var now = new Date(), today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var short = function (x) { return x.getUTCDate() + ' ' + MON[x.getUTCMonth()]; };
  var weekday = function (x) { return WD[x.getUTCDay()] + ' ' + short(x); };
  var daysTo = function (x) { return Math.round((x - today) / DAY); };
  var monday = add(today, -((today.getUTCDay() + 6) % 7));

  // ---------------------------------------------------------------- the person and the pathway
  function team() { var all = store.get('teams', {}) || {}; return all[store.get('team.active', '')] || null; }
  function meName() {
    // rs.team.me holds { teamId: memberId } (team.js); an older copy may hold one id.
    var t = team(), saved = store.get('team.me', ''), id = t && saved && typeof saved === 'object' ? saved[t.id] : saved;
    var m = t && (t.members || []).filter(function (p) { return p.id === id && !p.removed; })[0];
    return m ? m.name : '';
  }
  function pathNow() {
    var design = store.get('design', null), last = store.get('last', null), saved = store.get('sub', {}) || {}, st = store.get('tool.timeline', null);
    var pw = design && F.home[design.slug];
    if (!pw && last && last.key) pw = last.key.split('/')[0];
    if (!pw) pw = Object.keys(F.order).filter(function (p) { return Object.keys(saved).some(function (k) { return k.indexOf(p + '/') === 0; }); })[0];
    if (!pw && st && F.order[st.pw]) pw = st.pw;
    return F.order[pw] ? pw : 'journey';
  }
  var needed = function (pw) { return F.order[pw].filter(function (k) { return !RS.notNeeded(k); }); };
  var sub = function () { return store.get('sub', {}) || {}; };
  var info = function (k) { return F.steps[k]; };
  // Next subtasks, in step order: everything not ticked in steps you still need.
  function queue(pw) {
    var all = sub(), out = [];
    needed(pw).forEach(function (k) {
      if (RS.isDone(k)) return;
      RS.subIds(k).forEach(function (id, i) { var m = (all[k] || {})[id] || {}; if (!m.d) out.push({ key: k, id: id, i: i, t: info(k).st[i], m: m }); });
    });
    return out;
  }

  // ---------------------------------------------------------------- the plan (same store as the Timeline planner tool)
  function planRaw() {
    var st = store.get('tool.timeline', null);
    return st && F.order[st.pw] && st.weeks && st.weeks.length === F.order[st.pw].length && dayOf(st.start) ? st : null;
  }
  function plan() {
    var st = planRaw();
    if (!st) return null;
    var cur = dayOf(st.start), rows = {};
    F.order[st.pw].forEach(function (k, i) {
      var w = Math.max(0, Math.round(+st.weeks[i] || 0));
      rows[k] = w ? { start: cur, end: add(cur, w * 7 - 1), w: w, i: i } : { start: null, end: null, w: 0, i: i };
      cur = add(cur, w * 7);
    });
    return { pw: st.pw, start: dayOf(st.start), end: dayOf(st.end), finish: add(cur, -1), rows: rows, st: st };
  }
  function makePlan(pw, start, end) {
    var s0 = dayOf(start) || today, e0 = dayOf(end) || add(s0, 364);
    var total = Math.max(1, Math.round((e0 - s0) / (7 * DAY)));
    var ws = F.order[pw].map(function (k) { var f = RS.fraction(k); return f >= 1 ? 0 : info(k).w * (1 - f); });
    var sum = ws.reduce(function (n, w) { return n + w; }, 0) || 1, acc = 0, prev = 0;
    var weeks = ws.map(function (w) { if (!w) return 0; acc += w; var cut = Math.round(total * acc / sum); var r = Math.max(1, cut - prev); prev = cut; return r; });
    var st = { pw: pw, start: iso(s0), end: iso(e0), weeks: weeks, credit: true, sig: F.order[pw].map(function (k) { return Math.round(RS.fraction(k) * 100); }).join(',') };
    store.set('tool.timeline', st);
    return st;
  }
  // Move a step on the timeline by whole weeks. The steps after it move too (v2: "Steps that follow move too").
  function shiftStep(key, weeks) {
    var st = planRaw(); if (!st) return false;
    var i = F.order[st.pw].indexOf(key); if (i < 0) return false;
    var j = i - 1; while (j >= 0 && !(+st.weeks[j])) j--;
    if (j < 0) st.start = iso(add(dayOf(st.start), 7 * weeks));
    else { var nw = (+st.weeks[j] || 0) + weeks; if (nw < 1) return false; st.weeks[j] = nw; }
    store.set('tool.timeline', st);
    return true;
  }
  function stepDue(k) { var p = plan(); return p && p.rows[k] && p.rows[k].end ? p.rows[k].end : null; }
  function subDue(k, m) { return (m && dayOf(m.du)) || stepDue(k); }
  // Share of the step's planned time already gone.
  function used(k) {
    var p = plan(), r = p && p.rows[k];
    if (!r || !r.start) return null;
    if (today < r.start) return 0;
    if (today > r.end) return 100;
    return Math.round(100 * ((today - r.start) / DAY + 1) / ((r.end - r.start) / DAY + 1));
  }

  // ---------------------------------------------------------------- toasts with Undo (v2)
  var toastBox = null, toastTimer = null;
  window.RS_TOAST = function (msg, undo) {
    if (!toastBox) { var w = d.createElement('div'); w.className = 'v'; toastBox = d.createElement('div'); toastBox.className = 'v-toast'; toastBox.setAttribute('role', 'status'); w.append(toastBox); d.body.append(w); }
    toastBox.hidden = false; toastBox.textContent = msg;
    if (undo) { var b = d.createElement('button'); b.type = 'button'; b.textContent = 'Undo'; b.addEventListener('click', function () { undo(); toastBox.hidden = true; }); toastBox.append(b); }
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastBox.hidden = true; }, 5200);
  };
  var toast = window.RS_TOAST;

  // ---------------------------------------------------------------- numbers that count up (v2), switches with a glider
  function setNum(el, value, fmt) {
    if (!el) return;
    fmt = fmt || function (v) { return String(v); };
    var final = fmt(value);
    el.setAttribute('aria-label', final);
    if (reduced || typeof value !== 'number' || el.getAttribute('data-shown') === final) { el.textContent = final; el.setAttribute('data-shown', final); return; }
    var from = +el.getAttribute('data-n') || 0, t0 = null;
    el.setAttribute('data-n', value); el.setAttribute('data-shown', final);
    function step(t) { if (t0 === null) t0 = t; var p = Math.min(1, (t - t0) / 620), e = 1 - Math.pow(1 - p, 4); el.textContent = fmt(Math.round(from + (value - from) * e)); if (p < 1) requestAnimationFrame(step); else el.textContent = final; }
    requestAnimationFrame(step);
  }
  function swInit(sw, onPick) {
    var buttons = $$('button', sw);
    function show(b) {
      buttons.forEach(function (x) { var on = x === b; x.classList.toggle('v-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var gl = $('.v-gl', sw); if (!gl) return;
      if (sw.classList.contains('v-ink')) { gl.style.width = b.offsetWidth + 'px'; gl.style.transform = 'translateX(' + (b.offsetLeft - 3) + 'px)'; }
      else gl.style.transform = 'translateX(' + (buttons.indexOf(b) * 100) + '%)';
    }
    buttons.forEach(function (b) { b.addEventListener('click', function () { show(b); if (onPick) onPick(b.getAttribute('data-sw-v')); }); });
    var on = buttons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; })[0] || buttons[0];
    if (on) requestAnimationFrame(function () { show(on); });
    return { value: function () { var b = buttons.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0]; return b ? b.getAttribute('data-sw-v') : ''; }, pick: function (v) { var b = buttons.filter(function (x) { return x.getAttribute('data-sw-v') === v; })[0]; if (b) show(b); } };
  }
  function download(name, text, type) {
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; d.body.append(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }
  var csv = function (rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(','); }).join('\n'); };
  var ini = function (n) { return RS.initials ? RS.initials(n) : String(n).slice(0, 2).toUpperCase(); };
  function avatar(name, i, size) { var a = d.createElement('span'); a.className = 'v-avatar ' + (size || 'v-s28') + (i ? ' v-av' + Math.min(i, 2) : ''); a.textContent = ini(name); a.title = name; return a; }

  // ---------------------------------------------------------------- the frame: next subtask, + New, bell, account
  function paintFrame() {
    var pw = pathNow(), q = queue(pw), next = q[0];
    var nextLink = next ? stepHref(next.key, 'sub-' + next.id) : href(pw + '/');
    var here = $('[data-subs]'), hereKey = here && here.getAttribute('data-subs');
    $$('[data-next-href], [data-new-next]').forEach(function (a) {
      if (hereKey && a.hasAttribute('data-next-href')) {
        var mine = sub()[hereKey] || {}, id = RS.subIds(hereKey).filter(function (x) { return !(mine[x] || {}).d; })[0];
        a.href = id ? '#sub-' + id : nextLink;
        return;
      }
      a.href = nextLink;
    });
    var last = store.get('last', null);
    $$('[data-new-ai]').forEach(function (a) { a.href = stepHref(last && last.key && F.steps[last.key] ? last.key : (next ? next.key : F.order[pw][0]), 'ai'); });
    var me = meName(), t = team();
    $$('[data-me-ini]').forEach(function (s) { s.textContent = me ? ini(me) : 'Me'; });
    $$('[data-brand-sub]').forEach(function (s) { s.textContent = (t && (t.project || t.name)) || 'Research guide'; });
    // bell: steps due in the next 14 days or overdue
    var p = plan(), items = [];
    if (p) needed(p.pw).forEach(function (k) {
      var r = p.rows[k]; if (!r || !r.end || RS.isDone(k)) return;
      var n = daysTo(r.end);
      if (n <= 14) items.push({ k: k, n: n, t: 'Step ' + info(k).n + ' · ' + info(k).s, d: n < 0 ? 'Overdue since ' + weekday(r.end) : n === 0 ? 'Due today' : 'Due ' + weekday(r.end) + ' · in ' + n + (n === 1 ? ' day' : ' days') });
    });
    items.sort(function (a, b) { return a.n - b.n; });
    var listEl = $('[data-notif-list]');
    if (listEl && items.length) listEl.innerHTML = items.slice(0, 6).map(function (x) { return '<a class="v-tile" href="' + stepHref(x.k) + '"><span class="v-grow">' + esc(x.t) + '<small>' + esc(x.d) + '</small></span></a>'; }).join('');
    var urgent = items.filter(function (x) { return x.n <= 7; }).length;
    $$('[data-bell-count]').forEach(function (s) { s.textContent = urgent; s.hidden = !urgent; });
  }

  // ---------------------------------------------------------------- project home
  function paintHome() {
    var home = $('[data-home]'); if (!home) return;
    var pw = pathNow(), keys = needed(pw), all = sub(), p = plan();
    var done = keys.filter(RS.isDone).length;
    var pct = keys.length ? Math.round(100 * keys.reduce(function (t, k) { return t + RS.fraction(k); }, 0) / keys.length) : 0;
    var started = keys.filter(function (k) { var f = RS.fraction(k); return f > 0 && f < 1; });
    var open = started.reduce(function (t, k) { var c = RS.subCount(k); return t + c[1] - c[0]; }, 0);
    var log = store.get('ailog', {}) || {}, ai = Object.keys(log).reduce(function (t, k) { return t + ((log[k] || []).length || 0); }, 0);
    var t = team(), name = t && (t.project || t.name);
    var h1 = $('h1', home);
    if (name && h1.getAttribute('data-name') !== name) { h1.textContent = name; h1.setAttribute('aria-label', name); h1.setAttribute('data-name', name); }
    var nextStep = keys.filter(function (k) { return !RS.isDone(k); })[0];
    var q = queue(pw), weekEnd = add(monday, 6);
    var dueWeek = q.filter(function (x) { var due = subDue(x.key, x.m); return due && due >= monday && due <= weekEnd; }).length;
    $('[data-home-date]').textContent = today.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) + ' · ' + (p ? dueWeek + (dueWeek === 1 ? ' subtask' : ' subtasks') + ' due this week' : F.pwName[pw]) + (RS.designName() ? ' · ' + RS.designName() : '');
    var dueBtn = $('[data-home-due] span');
    if (dueBtn) {
      var r = p && nextStep && p.rows[nextStep];
      var left = r && r.end ? daysTo(r.end) : null;
      dueBtn.textContent = left == null ? (nextStep ? 'Set your dates' : 'Every step done') : 'Step ' + info(nextStep).n + (left < 0 ? ' overdue by ' + -left + (left === -1 ? ' day' : ' days') : left === 0 ? ' due today' : ' due in ' + left + (left === 1 ? ' day' : ' days'));
    }
    setNum($('[data-stat="pct"]', home), pct, function (v) { return v + '%'; });
    setNum($('[data-stat="done"]', home), done, function (v) { return v + ' / ' + keys.length; });
    setNum($('[data-stat="open"]', home), open);
    setNum($('[data-stat="ai"]', home), ai);
    $('[data-stat-note="done"]', home).textContent = nextStep ? 'Next phase: ' + info(nextStep).ph : 'Every step is done';
    $('[data-stat-note="open"]', home).textContent = 'Across ' + started.length + (started.length === 1 ? ' step' : ' steps');
    // the next subtask and later this week
    var nx = q[0];
    $('[data-next-title]', home).textContent = nx ? nx.t : 'Every subtask is done.';
    $('[data-next-meta]', home).textContent = nx ? (subDue(nx.key, nx.m) ? 'Due ' + weekday(subDue(nx.key, nx.m)) + ' · ' : '') + 'Step ' + info(nx.key).n + ' · subtask ' + (nx.i + 1) + ' of ' + RS.subIds(nx.key).length : F.pwName[pw];
    var owner = nx && nx.m.o;
    $('[data-next-ini]', home).textContent = owner ? ini(owner) : (meName() ? ini(meName()) : 'Me');
    var later = $('[data-later]', home);
    var soon = q.slice(1).filter(function (x) { return subDue(x.key, x.m); }).slice(0, 3);
    if (!soon.length) soon = q.slice(1, 4);
    later.innerHTML = soon.length ? soon.map(function (x) { var due = subDue(x.key, x.m); return '<a class="v-upcoming" href="' + stepHref(x.key, 'sub-' + x.id) + '">' + (due ? esc(weekday(due)) + ' · ' : '') + esc(x.t) + '<span class="v-sm">' + esc(x.m.o || 'Step ' + info(x.key).n + ' · ' + info(x.key).s) + '</span></a>'; }).join('') : '<p class="v-small">Nothing else waiting.</p>';
    // progress by phase
    var overall = $('[data-stat="overall"]', home); setNum(overall, pct, function (v) { return v + '%'; });
    $$('[data-phase-row]', home).forEach(function (row) {
      var ks = F.order.journey.filter(function (k) { return info(k).ph === row.getAttribute('data-phase-row') && !RS.notNeeded(k); });
      var f = ks.length ? Math.round(100 * ks.reduce(function (s, k) { return s + RS.fraction(k); }, 0) / ks.length) : 0;
      $('[data-phase-pct]', row).textContent = f + '%'; $('[data-phase-bar]', row).style.width = f + '%';
    });
    // steps in progress
    var list = started.length ? started : nextStep ? [nextStep] : [];
    $('[data-active]', home).innerHTML = list.slice(0, 4).map(function (k) { return '<a class="v-upcoming" href="' + stepHref(k) + '">Step ' + info(k).n + ' · ' + esc(info(k).s) + '<span class="v-sm">' + esc(RS.statusOf(k)) + ' · ' + Math.round(RS.fraction(k) * 100) + '% done</span></a>'; }).join('') || '<p class="v-small">No step started yet.</p>';
    // your paper
    var words = 0; Object.keys(all).forEach(function (k) { Object.keys(all[k] || {}).forEach(function (id) { words += String((all[k][id] || {}).t || '').trim().split(/\s+/).filter(Boolean).length; }); });
    $('[data-paper-note]', home).textContent = words ? 'Manuscript · ' + words.toLocaleString('en-GB') + ' words written in your subtasks' : 'Grows from the work you write in each subtask';
    paintWeek(home, pw, p);
  }
  // This week: one lane per person, one block per step they work on this week.
  var weekWho = 'all';
  function paintWeek(home, pw, p) {
    var box = $('[data-week]', home), subEl = $('[data-week-sub]', home);
    if (!p) { box.innerHTML = '<p class="v-emptyc">Set your start and submit dates and each step gets its weeks. <a class="v-lnk" href="' + href('calendar/') + '#dates">Set your dates</a></p>'; subEl.textContent = 'Plan your weeks in the calendar'; return; }
    var weekEnd = add(monday, 6), all = sub(), lanes = {}, me = meName();
    needed(p.pw).forEach(function (k) {
      var r = p.rows[k]; if (!r || !r.start || r.end < monday || r.start > weekEnd) return;
      RS.subIds(k).forEach(function (id, i) {
        var m = (all[k] || {})[id] || {}, who = m.o || 'No owner';
        if (weekWho === 'mine' && who !== me) return;
        var lane = lanes[who] = lanes[who] || {};
        var b = lane[k] = lane[k] || { k: k, n: 0, d: 0, doing: 0, first: '', firstId: id };
        b.n++; if (m.d) b.d++; else if (m.s || m.t) b.doing++;
        if (!m.d && !b.first) { b.first = info(k).st[i]; b.firstId = id; }
      });
    });
    // every teammate gets a lane, as in v2, even with nothing this week
    var t = team();
    if (weekWho === 'all' && t) (t.members || []).filter(function (m) { return !m.removed; }).forEach(function (m) { lanes[m.name] = lanes[m.name] || {}; });
    if (weekWho === 'mine' && me) lanes[me] = lanes[me] || {};
    var names = Object.keys(lanes).sort(function (x, y) { return (x === 'No owner') - (y === 'No owner'); }).slice(0, 6);
    var nowPct = Math.min(100, Math.max(0, 100 * ((today - monday) / DAY + 0.5) / 7));
    subEl.textContent = 'Open a block to open the subtask · ' + weekday(today);
    var days = []; for (var i = 0; i < 7; i++) days.push(weekday(add(monday, i)).replace(/ \w+$/, ''));
    var html = '<div class="v-tr"><span></span><div class="v-ticks">' + days.map(function (x) { return '<small>' + esc(x) + '</small>'; }).join('') + '</div></div>';
    if (!names.length) html += '<p class="v-emptyc">Nothing planned for ' + (weekWho === 'mine' ? 'you' : 'anyone') + ' this week.</p>';
    names.forEach(function (who, li) {
      var blocks = Object.keys(lanes[who]).map(function (k) { return lanes[who][k]; });
      var count = blocks.reduce(function (s, b) { return s + b.n - b.d; }, 0);
      html += '<div class="v-tr"><span class="v-who"><span class="v-avatar v-s28' + (li ? ' v-av' + Math.min(li, 2) : '') + '">' + esc(who === 'No owner' ? '–' : ini(who)) + '</span><span>' + esc(who === 'No owner' ? who : who.split(' ')[0]) + '<small>' + count + (count === 1 ? ' subtask' : ' subtasks') + '</small></span></span><div class="v-lane" data-now="Today" data-now-pct="' + nowPct.toFixed(1) + '">';
      blocks.forEach(function (b) {
        var r = p.rows[b.k], s = Math.max(0, (Math.max(r.start, monday) - monday) / DAY), e = Math.min(7, (Math.min(r.end, weekEnd) - monday) / DAY + 1);
        var cls = b.d === b.n ? 'v-done' : b.doing || b.d ? 'v-doing' : 'v-plan', mark = b.d === b.n ? '✓' : b.doing || b.d ? '↗' : '○';
        html += '<a class="v-blk ' + cls + '" data-l="' + (100 * s / 7).toFixed(2) + '" data-w="' + (100 * (e - s) / 7).toFixed(2) + '" href="' + stepHref(b.k, b.d === b.n ? '' : 'sub-' + b.firstId) + '" title="Step ' + info(b.k).n + ' · ' + esc(info(b.k).s) + '"><i>' + mark + '</i>' + esc(b.first || info(b.k).s) + '</a>';
      });
      html += '</div></div>';
    });
    box.innerHTML = html;
    $$('.v-blk', box).forEach(function (a) { a.style.left = a.getAttribute('data-l') + '%'; a.style.width = 'calc(' + a.getAttribute('data-w') + '% - 4px)'; });
    $$('.v-lane', box).forEach(function (l) { l.style.setProperty('--cols', 7); l.style.setProperty('--now', l.getAttribute('data-now-pct') + '%'); });
  }
  var homeSw = $('[data-home] [data-sw="Whose work"]');
  if (homeSw) {
    if (!meName()) homeSw.hidden = true;
    swInit(homeSw, function (v) { weekWho = v; paintHome(); });
  }

  // ---------------------------------------------------------------- Steps
  var stepsPage = $('[data-steps-page]');
  var phaseSw = stepsPage && $('[data-sw="Phase"]', stepsPage);
  var phasePick = phaseSw ? swInit(phaseSw, function () { paintSteps(); }) : null;
  function paintSteps() {
    if (!stepsPage) return;
    var pwKey = stepsPage.getAttribute('data-steps-page'), p = plan(), all = sub();
    var q = ($('[data-steps-q]', stepsPage).value || '').trim().toLowerCase(), phase = phasePick ? phasePick.value() : 'All', sort = $('[data-steps-sort]', stepsPage).value;
    var cards = $$('[data-key]', stepsPage), shown = 0, current = null;
    cards.forEach(function (c) {
      var k = c.getAttribute('data-key'), f = RS.fraction(k), cnt = RS.subCount(k), pct = Math.round(f * 100);
      var ring = $('[data-ring]', c); ring.textContent = pct; ring.style.setProperty('--pct', pct);
      $('[data-sub-line]', c).textContent = f >= 1 ? 'All ' + cnt[1] + ' subtasks' : 'Subtask ' + Math.min(cnt[0] + 1, cnt[1]) + ' of ' + cnt[1];
      $('[data-step-status]', c).textContent = RS.statusOf(k);
      $('[data-dots]', c).textContent = new Array(cnt[0] + 1).join('●') + new Array(cnt[1] - cnt[0] + 1).join('○');
      var owners = RS.ownersOf(k), due = stepDue(k), u = used(k);
      $('[data-owner-line]', c).textContent = [owners.length ? 'Owner · ' + owners.join(', ') : '', due ? 'due ' + short(due) : '', !owners.length && !due ? cnt[1] + ' subtasks · makes ' + info(k).out : ''].filter(Boolean).join(' · ');
      var stack = $('[data-owners]', c); stack.textContent = ''; owners.slice(0, 3).forEach(function (n, i) { stack.append(avatar(n, i)); });
      $('[data-used]', c).textContent = u == null ? '–' : u + '%';
      $('[data-used-bar]', c).style.width = (u || 0) + '%';
      $('[data-used-note]', c).textContent = u == null ? 'Set your dates in the calendar' : f >= 1 ? 'Done' : u === 0 ? 'Not started yet' : u > pct ? (u - pct) + '% of time used ahead of the work' : 'On track';
      var hit = (!q || c.getAttribute('data-find').indexOf(q) >= 0) && (phase === 'All' || !phase || c.getAttribute('data-phase') === phase);
      c.hidden = !hit; if (hit) shown++;
      if (!current && !RS.isDone(k) && !RS.notNeeded(k)) current = c;
    });
    cards.forEach(function (c) { c.classList.toggle('v-black', c === current); });
    var grid = $('.v-cards', stepsPage);
    cards.slice().sort(function (a, b) {
      var ka = a.getAttribute('data-key'), kb = b.getAttribute('data-key');
      if (sort === 'pct') return RS.fraction(kb) - RS.fraction(ka) || +a.getAttribute('data-order') - +b.getAttribute('data-order');
      if (sort === 'due') { var da = stepDue(ka), db = stepDue(kb); return (da ? +da : Infinity) - (db ? +db : Infinity) || +a.getAttribute('data-order') - +b.getAttribute('data-order'); }
      return +a.getAttribute('data-order') - +b.getAttribute('data-order');
    }).forEach(function (c) { grid.append(c); });
    $('[data-steps-empty]', stepsPage).hidden = shown > 0;
    var keys = needed(pwKey);
    $('[data-steps-done]', stepsPage).textContent = keys.filter(RS.isDone).length + ' done';
    $('[data-steps-design]', stepsPage).textContent = RS.designName() ? ' · trimmed for ' + RS.designName().toLowerCase() : '';
  }
  if (stepsPage) {
    $('[data-steps-q]', stepsPage).addEventListener('input', paintSteps);
    $('[data-steps-sort]', stepsPage).addEventListener('change', paintSteps);
    $('[data-steps-clear]', stepsPage).addEventListener('click', function () { $('[data-steps-q]', stepsPage).value = ''; if (phasePick) phasePick.pick('All'); paintSteps(); });
    $('[data-export-steps]', stepsPage).addEventListener('click', function () {
      var pwKey = stepsPage.getAttribute('data-steps-page');
      download('researchsteps-steps.csv', csv([['Step', 'Title', 'Phase', 'Status', 'Subtasks done', 'Subtasks', 'Due', 'Owners']].concat(F.order[pwKey].map(function (k) { var c = RS.subCount(k), due = stepDue(k); return [info(k).n, info(k).t, info(k).ph, RS.statusOf(k), c[0], c[1], due ? iso(due) : '', RS.ownersOf(k).join('; ')]; }))), 'text/csv');
      toast('Steps exported as a CSV file');
    });
  }

  // ---------------------------------------------------------------- the step drawer (v2): PC drawer, phone sheet
  var drawer = null, drawerLast = null;
  function closeDrawer() { if (!drawer || drawer.hidden) return; drawer.hidden = true; d.documentElement.classList.remove('has-layer'); if (drawerLast) drawerLast.focus(); }
  function openDrawer(k, from) {
    if (!drawer) {
      var w = d.createElement('div'); w.className = 'v';
      w.innerHTML = '<div class="v-ov" data-drawer-ov hidden><div class="v-bd" data-drawer-close></div><div class="v-drw" role="dialog" aria-modal="true" aria-labelledby="drw-h"><div class="v-grip" data-drawer-grip aria-hidden="true"></div><div data-drawer-body></div></div></div>';
      d.body.append(w); drawer = $("[data-drawer-ov]", w);
      drawer.addEventListener('click', function (e) { if (e.target.closest('[data-drawer-close]')) closeDrawer(); });
      var grip = $('[data-drawer-grip]', drawer), panel = $('.v-drw', drawer), y0 = null;
      grip.addEventListener('pointerdown', function (e) { y0 = e.clientY; if (grip.setPointerCapture) grip.setPointerCapture(e.pointerId); });
      grip.addEventListener('pointermove', function (e) { if (y0 !== null) panel.style.translate = '0 ' + Math.max(0, e.clientY - y0) + 'px'; });
      var end = function (e) { if (y0 === null) return; var dy = e.clientY - y0; y0 = null; panel.style.translate = ''; if (e.type === 'pointerup' && dy > 84) closeDrawer(); };
      grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
    }
    drawerLast = from || d.activeElement;
    var s = info(k), c = RS.subCount(k), f = RS.fraction(k), due = stepDue(k), u = used(k), all = sub()[k] || {};
    var stage = f >= 1 ? 2 : f > 0 ? 1 : 0;
    var stages = ['Not started', 'In progress', 'For review', 'Approved'].map(function (t, i) { return '<small class="' + (i === stage ? 'v-current' : '') + '"><b>' + (i < stage ? '✓' : i === stage ? '●' : '○') + '</b>' + t + '</small>'; }).join('');
    var owners = RS.ownersOf(k);
    $('[data-drawer-body]', drawer).innerHTML =
      '<div class="v-row v-dh"><h2 id="drw-h">Step ' + s.n + ' · ' + esc(s.s) + '</h2><button type="button" class="v-round" data-drawer-close aria-label="Close">✕</button></div>' +
      '<p>' + esc(s.ph) + (owners.length ? ' · owner ' + esc(owners[0]) : '') + ' · makes ' + esc(s.out) + '</p>' +
      '<div class="v-pstats"><div><small>Progress</small><h2>' + Math.round(f * 100) + '%</h2></div><div><small>Subtasks</small><h2>' + c[0] + ' of ' + c[1] + '</h2></div><div><small>Due</small><h2>' + (due ? short(due) : '–') + '</h2></div></div>' +
      '<small>WHERE IT STANDS</small><div class="v-stages">' + stages + '</div>' +
      '<div class="v-row v-mt"><span>Time used</span><span>' + (u == null ? 'Set your dates' : u + '%') + '</span></div><div class="v-track"><i data-w="' + (u || 0) + '"></i></div>' +
      (owners.length ? '<h2 class="v-mt">Team</h2>' + owners.map(function (n, i) { return '<div class="v-tile v-row v-start"><span class="v-avatar v-s28' + (i ? ' v-av' + Math.min(i, 2) : '') + '">' + esc(ini(n)) + '</span><span class="v-grow">' + esc(n) + '</span></div>'; }).join('') : '') +
      '<h2 class="v-mt">Subtasks</h2>' + RS.subIds(k).map(function (id, i) { var m = all[id] || {}; return '<a class="v-tile" href="' + stepHref(k, 'sub-' + id) + '"><small>' + s.n + '.' + (i + 1) + ' · ' + (m.d ? 'For review' : m.s || m.t ? 'Doing' : 'To do') + '</small>' + esc(s.st[i]) + '</a>'; }).join('') +
      '<p class="v-mt"><a class="v-primary" href="' + stepHref(k) + '">Open step page →</a></p>';
    $$('.v-track i', drawer).forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
    drawer.hidden = false; d.documentElement.classList.add('has-layer');
    $('[data-drawer-close].v-round', drawer).focus();
  }
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-drawer]'); if (b && b.tagName === 'BUTTON') openDrawer(b.getAttribute('data-drawer'), b); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });

  // ---------------------------------------------------------------- step page: due date in the title line
  function paintStep() {
    var art = $('[data-step-key]'); if (!art) return;
    var k = art.getAttribute('data-step-key'), due = stepDue(k), el = $('[data-step-due]');
    if (el) el.textContent = due ? ' · due ' + weekday(due) : '';
  }

  // ---------------------------------------------------------------- Calendar
  var cal = $('[data-calendar]');
  var calMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)), calDay = today, calKind = 'All', tlMode = 'timeline';
  var events = function () { return store.get('events', []) || []; };
  function allEvents() {
    var p = plan(), out = events().map(function (e, i) { return { date: dayOf(e.date), t: e.t, kind: e.kind, time: e.from ? e.from + (e.to ? ' to ' + e.to : '') : '', i: i }; }).filter(function (e) { return e.date; });
    if (p) needed(p.pw).forEach(function (k) { var r = p.rows[k]; if (r && r.end) out.push({ date: r.end, t: 'Step ' + info(k).n + ' due · ' + info(k).s, kind: 'Deadline', k: k }); });
    if (p && p.end) out.push({ date: p.end, t: 'Submit date', kind: 'Deadline' });
    var all = sub();
    Object.keys(all).forEach(function (k) { if (!F.steps[k]) return; Object.keys(all[k]).forEach(function (id) { var m = all[k][id]; if (m && m.du && !m.d) { var i = RS.subIds(k).indexOf(id); out.push({ date: dayOf(m.du), t: info(k).st[i] || 'Subtask', kind: 'Deadline', k: k, id: id }); } }); });
    return out;
  }
  function paintCal() {
    if (!cal) return;
    var p = plan(), evs = allEvents().filter(function (e) { return calKind === 'All' || e.kind === calKind; });
    var full = function (x) { return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }); };
    $('[data-plan-state]', cal).textContent = p ? F.pwName[p.pw] + ' · start ' + full(p.start) + ' · submit by ' + full(p.end || p.finish) : 'No dates yet. Pick them and every step gets its weeks.';
    var fm = $('[data-dates-form]', cal);
    if (p && !fm.contains(d.activeElement)) { fld(fm, 'pw').value = p.pw; fld(fm, 'start').value = iso(p.start); fld(fm, 'end').value = p.end ? iso(p.end) : ''; }
    // month
    var y = calMonth.getUTCFullYear(), mo = calMonth.getUTCMonth();
    $('[data-month-label]', cal).textContent = calMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    var lead = (calMonth.getUTCDay() + 6) % 7, daysIn = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), cells = '';
    for (var i = 0; i < lead; i++) cells += '<button type="button" disabled aria-hidden="true" tabindex="-1"></button>';
    for (var n = 1; n <= daysIn; n++) {
      var dt = new Date(Date.UTC(y, mo, n)), list = evs.filter(function (e) { return +e.date === +dt; });
      cells += '<button type="button" class="' + (+dt === +today ? 'v-today ' : '') + (+dt === +calDay ? 'v-selected' : '') + '" data-day="' + iso(dt) + '" aria-label="' + esc(weekday(dt) + (list.length ? ', ' + list.length + (list.length === 1 ? ' item' : ' items') : '')) + '"><span>' + n + '</span>' + list.slice(0, 2).map(function (e) { return '<small class="' + (e.kind === 'Deadline' ? 'v-deadline' : '') + '">' + esc(e.t) + '</small>'; }).join('') + '</button>';
    }
    $('[data-days]', cal).innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<small>' + x + '</small>'; }).join('') + cells;
    // the chosen day
    var dayList = allEvents().filter(function (e) { return +e.date === +calDay; });
    $('[data-day-title]', cal).textContent = +calDay === +today ? 'Today' : weekday(calDay);
    $('[data-day-sub]', cal).textContent = calDay.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    $('[data-day-list]', cal).innerHTML = dayList.length ? dayList.map(function (e) {
      return e.k ? '<a class="v-tile" href="' + stepHref(e.k, e.id ? 'sub-' + e.id : '') + '">' + esc(e.t) + '<small>' + esc(e.kind) + '</small></a>'
        : '<div class="v-tile v-row"><span class="v-grow">' + esc(e.t) + '<small>' + esc(e.kind + (e.time ? ' · ' + e.time : '')) + '</small></span>' + (e.i != null ? '<button type="button" class="v-pill v-tiny" data-event-del="' + e.i + '">Remove</button>' : '') + '</div>';
    }).join('') : '<p class="v-emptyc">Nothing planned. <button type="button" class="v-lnk" data-add-event>Add an event</button></p>';
    // deadlines ahead
    var ahead = allEvents().filter(function (e) { return e.kind === 'Deadline' && e.date >= today; }).sort(function (a, b) { return a.date - b.date; }).slice(0, 6);
    $('[data-deadlines]', cal).innerHTML = ahead.length ? ahead.map(function (e) { return (e.k ? '<a class="v-upcoming" href="' + stepHref(e.k) + '">' : '<span class="v-upcoming">') + esc(short(e.date)) + ' · ' + esc(e.t.replace(/ due · /, ' · ')) + (e.k ? '</a>' : '</span>'); }).join('') : '<p class="v-small">Set your dates and every step gets a deadline here.</p>';
    paintTimeline(p);
  }
  // the timeline: one row per step, drag a step to move it; the steps after it move too
  function paintTimeline(p) {
    var box = $('[data-tl]', cal); if (!box) return;
    var tlMine = $('[data-sw="Timeline steps"]', cal), mineOnly = tlMine && $('[aria-pressed="true"]', tlMine) && $('[aria-pressed="true"]', tlMine).getAttribute('data-sw-v') === 'mine';
    if (!p) { box.innerHTML = '<p class="v-emptyc">Set your start and submit dates above to place every step on the timeline.</p>'; $('[data-tl-agenda]', cal).innerHTML = ''; return; }
    var me = meName();
    var keys = needed(p.pw).filter(function (k) { return p.rows[k] && p.rows[k].start && (!mineOnly || RS.ownersOf(k).indexOf(me) >= 0); });
    var t0 = add(p.start, -7), t1 = add(p.finish > (p.end || p.finish) ? p.finish : (p.end || p.finish), 7), span = (t1 - t0) / DAY;
    // one tick every two weeks, about 46px a week, so a one-week step stays readable; the card scrolls sideways
    var weeks = []; for (var w = t0; w <= t1; w = add(w, 14)) weeks.push(short(w));
    box.style.setProperty('--tl-w', Math.round(132 + span / 7 * 46) + 'px');
    var pos = function (x) { return 100 * ((x - t0) / DAY) / span; };
    var html = '<div class="v-tr"><span class="v-sm">Step</span><div class="v-ticks">' + weeks.map(function (x) { return '<small>' + esc(x) + '</small>'; }).join('') + '</div></div><div class="v-lanes">';
    keys.forEach(function (k, i) {
      var r = p.rows[k], f = RS.fraction(k), owners = RS.ownersOf(k);
      var cls = f >= 1 ? 'v-done' : f > 0 ? 'v-doing' : 'v-plan', mark = f >= 1 ? '✓' : f > 0 ? '↗' : '○';
      html += '<div class="v-tr"><span class="v-who"><span class="v-avatar v-s28' + (owners.length ? '' : ' v-av2') + '">' + esc(owners[0] ? ini(owners[0]) : '–') + '</span><span>' + info(k).n + ' ' + esc(info(k).s) + '<small>' + esc(short(r.start) + ' to ' + short(r.end)) + '</small></span></span>' +
        '<div class="v-lane" data-now="Today"><button type="button" class="v-blk ' + cls + '" data-tl-key="' + k + '" data-l="' + pos(r.start).toFixed(2) + '" data-w="' + (pos(add(r.end, 1)) - pos(r.start)).toFixed(2) + '" aria-label="Step ' + info(k).n + ', ' + esc(info(k).s) + ', ' + esc(short(r.start) + ' to ' + short(r.end)) + '. Drag, or use the arrow keys to move one week."><i>' + mark + '</i>' + esc(info(k).s) + '<small>' + esc(short(r.start) + ' to ' + short(r.end)) + '</small></button></div></div>';
    });
    html += '</div>';
    box.innerHTML = keys.length ? html : '<p class="v-emptyc">None of your steps are on the timeline.</p>';
    var nowPct = pos(today);
    $$('.v-lane', box).forEach(function (l) { l.style.setProperty('--cols', weeks.length); l.style.setProperty('--now', Math.max(0, Math.min(100, nowPct)) + '%'); });
    $$('.v-blk', box).forEach(function (b) { b.style.left = b.getAttribute('data-l') + '%'; b.style.width = 'calc(' + b.getAttribute('data-w') + '% - 4px)'; });
    // agenda
    $('[data-tl-agenda]', cal).innerHTML = keys.map(function (k) { var r = p.rows[k], f = RS.fraction(k); return '<a class="v-tile v-row" href="' + stepHref(k) + '"><span class="v-grow"><b>Step ' + info(k).n + ' · ' + esc(info(k).s) + '</b><small>' + esc(short(r.start) + ' to ' + short(r.end)) + '</small></span><span class="v-tag ' + (f >= 1 ? 'v-t-ok' : f > 0 ? 'v-t-doing' : 'v-t-todo') + '">' + esc(RS.statusOf(k)) + '</span></a>'; }).join('');
    box.hidden = tlMode !== 'timeline'; $('[data-tl-agenda]', cal).hidden = tlMode !== 'agenda';
    // this week in numbers
    var weekEnd = add(monday, 6), all = sub(), dueN = 0, evN = events().filter(function (e) { var x = dayOf(e.date); return x && x >= monday && x <= weekEnd; }).length;
    Object.keys(all).forEach(function (k) { if (!F.steps[k]) return; Object.keys(all[k]).forEach(function (id) { var m = all[k][id], due = subDue(k, m); if (!m.d && due && due >= monday && due <= weekEnd) dueN++; }); });
    var activeN = needed(p.pw).filter(function (k) { var r = p.rows[k]; return r && r.start && r.start <= weekEnd && r.end >= monday; }).length;
    var logN = 0, log = store.get('ailog', {}) || {}; Object.keys(log).forEach(function (k) { (log[k] || []).forEach(function (e) { var x = dayOf(e.date); if (x && x >= monday && x <= weekEnd) logN++; }); });
    $('[data-week-range]', cal).textContent = weekday(monday) + ' to ' + weekday(weekEnd);
    setNum($('[data-tl-num="steps"]', cal), activeN); setNum($('[data-tl-num="subs"]', cal), dueN); setNum($('[data-tl-num="events"]', cal), evN); setNum($('[data-tl-num="ai"]', cal), logN);
  }
  if (cal) {
    $('[data-cal-prev]', cal).addEventListener('click', function () { calMonth = new Date(Date.UTC(calMonth.getUTCFullYear(), calMonth.getUTCMonth() - 1, 1)); paintCal(); });
    $('[data-cal-next]', cal).addEventListener('click', function () { calMonth = new Date(Date.UTC(calMonth.getUTCFullYear(), calMonth.getUTCMonth() + 1, 1)); paintCal(); });
    $('[data-cal-today]', cal).addEventListener('click', function () { calMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1)); calDay = today; paintCal(); });
    var kindSw = $('[data-sw="Kind"]', cal); if (kindSw) swInit(kindSw, function (v) { calKind = v; paintCal(); });
    var modeSw = $('[data-sw="Timeline view"]', cal); if (modeSw) swInit(modeSw, function (v) { tlMode = v; paintCal(); });
    var mineSw = $('[data-sw="Timeline steps"]', cal); if (mineSw) { if (!meName()) mineSw.hidden = true; swInit(mineSw, function () { paintCal(); }); }
    cal.addEventListener('click', function (e) {
      var day = e.target.closest('[data-day]'); if (day) { calDay = dayOf(day.getAttribute('data-day')); paintCal(); return; }
      var del = e.target.closest('[data-event-del]');
      if (del) { var list = events(), i = +del.getAttribute('data-event-del'), gone = list.splice(i, 1)[0]; store.set('events', list); paintCal(); paintFrame(); toast('Event removed', function () { var l = events(); l.splice(i, 0, gone); store.set('events', l); paintCal(); }); return; }
      if (e.target.closest('[data-add-event]')) openEvent();
    });
    // tabs: Calendar / Timeline
    $$('[data-cal-tab]', cal).forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); showTab(t.getAttribute('data-cal-tab')); }); });
    var showTab = function (name) {
      $$('[data-cal-tab]', cal).forEach(function (t) { var on = t.getAttribute('data-cal-tab') === name; t.classList.toggle('v-on', on); if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current'); });
      $$('[data-cal-view]', cal).forEach(function (v) { v.hidden = v.getAttribute('data-cal-view') !== name; });
      $('[data-export-ics]', cal).hidden = name !== 'timeline';
    };
    showTab(location.hash === '#timeline' ? 'timeline' : 'month');
    // your dates
    $('[data-dates-form]', cal).addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target, before = store.get('tool.timeline', null);
      if (!dayOf(fld(f, 'start').value) || !dayOf(fld(f, 'end').value)) { $('[data-dates-err]', cal).textContent = 'Pick a start date and a submit date.'; return; }
      if (dayOf(fld(f, 'end').value) <= dayOf(fld(f, 'start').value)) { $('[data-dates-err]', cal).textContent = 'The submit date must come after the start date.'; return; }
      $('[data-dates-err]', cal).textContent = '';
      makePlan(fld(f, 'pw').value, fld(f, 'start').value, fld(f, 'end').value); paintAll();
      toast('Every step now has a due date', function () { store.set('tool.timeline', before); paintAll(); });
    });
    // drag on the timeline
    var drag = null;
    cal.addEventListener('pointerdown', function (e) {
      var b = e.target.closest('[data-tl-key]'); if (!b || e.button !== 0) return;
      var lane = b.parentNode, p = plan(), r = p.rows[b.getAttribute('data-tl-key')];
      drag = { b: b, k: b.getAttribute('data-tl-key'), x: e.clientX, w: lane.getBoundingClientRect().width, span: 0, moved: false, l: +b.getAttribute('data-l'), weekPx: 0 };
      var t0 = add(p.start, -7), t1 = add(p.finish > (p.end || p.finish) ? p.finish : (p.end || p.finish), 7);
      drag.weekPx = drag.w * 7 / ((t1 - t0) / DAY);
      if (b.setPointerCapture) b.setPointerCapture(e.pointerId);
      b.classList.add('v-moving');
    });
    cal.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - drag.x; if (Math.abs(dx) > 4) drag.moved = true;
      drag.b.style.transform = 'translateX(' + dx + 'px)';
    });
    var endDrag = function (e) {
      if (!drag) return;
      var g = drag; drag = null; g.b.classList.remove('v-moving'); g.b.style.transform = '';
      if (!g.moved || e.type === 'pointercancel') return;
      var weeks = Math.round((e.clientX - g.x) / g.weekPx);
      moveStep(g.k, weeks);
    };
    cal.addEventListener('pointerup', endDrag); cal.addEventListener('pointercancel', endDrag);
    cal.addEventListener('keydown', function (e) {
      var b = e.target.closest && e.target.closest('[data-tl-key]');
      if (b && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); moveStep(b.getAttribute('data-tl-key'), e.key === 'ArrowRight' ? 1 : -1, true); }
    });
    var moveStep = function (k, weeks, keepFocus) {
      if (!weeks) return;
      var before = store.get('tool.timeline', null);
      if (!shiftStep(k, weeks)) { toast('Step ' + info(k).n + ' cannot move further'); return; }
      paintAll();
      if (keepFocus) { var nb = $('[data-tl-key="' + k + '"]', cal); if (nb) nb.focus(); }
      var r = plan().rows[k];
      toast('Step ' + info(k).n + ' now starts ' + weekday(r.start), function () { store.set('tool.timeline', before); paintAll(); });
    };
    // add event
    var dlg = $('[data-event-dialog]');
    var openEvent = function () { var f = $('form', dlg); f.reset(); fld(f, 'date').value = iso(calDay); $('[data-event-err]', dlg).textContent = ''; dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); fld(f, 't').focus(); };
    $$('[data-add-event]').forEach(function (b) { b.addEventListener('click', openEvent); });
    $('[data-event-close]', dlg).addEventListener('click', function () { dlg.close(); });
    $('form', dlg).addEventListener('submit', function (e) {
      e.preventDefault();
      var f = e.target;
      if (!fld(f, 't').value.trim() || !dayOf(fld(f, 'date').value)) { $('[data-event-err]', dlg).textContent = 'Give the event a title and a date.'; return; }
      var list = events(); list.push({ t: fld(f, 't').value.trim().slice(0, 120), date: fld(f, 'date').value, kind: fld(f, 'kind').value, from: fld(f, 'from').value, to: fld(f, 'to').value }); store.set('events', list);
      calDay = dayOf(fld(f, 'date').value); calMonth = new Date(Date.UTC(calDay.getUTCFullYear(), calDay.getUTCMonth(), 1));
      dlg.close(); paintCal(); paintFrame();
      toast('Event saved', function () { var l = events(); l.pop(); store.set('events', l); paintCal(); });
    });
    if (location.hash === '#add-event') setTimeout(openEvent, 0);
    // export: a calendar file (.ics) of every due date and event
    $('[data-export-ics]', cal).addEventListener('click', function () {
      var stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//researchsteps//calendar//EN'];
      allEvents().forEach(function (e, i) { var dd = iso(e.date).replace(/-/g, ''), nx = iso(add(e.date, 1)).replace(/-/g, ''); lines.push('BEGIN:VEVENT', 'UID:rs-' + dd + '-' + i + '@researchsteps', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + dd, 'DTEND;VALUE=DATE:' + nx, 'SUMMARY:' + e.t.replace(/[,;\\]/g, ' '), 'END:VEVENT'); });
      lines.push('END:VCALENDAR');
      download('researchsteps-calendar.ics', lines.join('\r\n'), 'text/calendar');
      toast('Calendar file ready: open it with Google Calendar');
    });
  }

  // ---------------------------------------------------------------- Paper
  var paper = $('[data-paper]'), paperSec = null;
  function paperData() {
    var pw = pathNow(), secs = F.paper[pw] || [], all = sub();
    return secs.map(function (s) {
      var items = [];
      s.steps.forEach(function (slug) {
        var k = pw + '/' + slug; if (!F.steps[k] || RS.notNeeded(k)) return;
        RS.subIds(k).forEach(function (id, i) { var m = (all[k] || {})[id] || {}; items.push({ k: k, id: id, h: info(k).st[i], src: 'Step ' + info(k).n + '.' + (i + 1), text: String(m.t || '').trim(), done: !!m.d }); });
      });
      var words = items.reduce(function (n, it) { return n + it.text.split(/\s+/).filter(Boolean).length; }, 0);
      var ready = items.filter(function (it) { return it.done && it.text; }).length, written = items.filter(function (it) { return it.text; }).length;
      return { s: s, items: items, words: words, status: !written ? 'Not started' : ready === items.length ? 'Done' : ready ? 'Drafting' : 'Drafting', tag: !written ? 'v-t-todo' : ready === items.length ? 'v-t-ok' : 'v-t-doing' };
    });
  }
  function paperText(only) {
    var data = paperData(), t = team(), title = (t && (t.project || t.name)) || 'My project';
    return title + '\n\n' + data.filter(function (x) { return !only || x.s.id === only; }).map(function (x) {
      return x.s.name.toUpperCase() + '\n' + x.items.filter(function (it) { return it.text; }).map(function (it) { return it.h + '\n' + it.text; }).join('\n\n');
    }).join('\n\n\n');
  }
  function paintPaper() {
    if (!paper) return;
    var data = paperData(), t = team();
    $('[data-paper-title]', paper).textContent = ((t && (t.project || t.name)) || 'Your project') + ' · manuscript';
    if (!paperSec || !data.some(function (x) { return x.s.id === paperSec; })) paperSec = (data.filter(function (x) { return x.words; })[0] || data[0]).s.id;
    $('[data-secs]', paper).innerHTML = data.map(function (x) {
      var pct = Math.min(100, Math.round(100 * x.words / x.s.target));
      return '<button type="button" class="v-sec' + (x.s.id === paperSec ? ' v-on' : '') + '" data-sec="' + x.s.id + '" aria-pressed="' + (x.s.id === paperSec) + '"><span class="v-grow"><b>' + esc(x.s.name) + '</b><small>' + esc(x.s.src) + '</small></span><span class="v-tag ' + x.tag + '">' + x.status + '</span><span class="v-wbar"><span class="v-track"><i data-w="' + pct + '"></i></span><small>' + x.words + ' / ' + x.s.target + ' words</small></span></button>';
    }).join('');
    var cur = data.filter(function (x) { return x.s.id === paperSec; })[0];
    $('[data-sec-name]', paper).textContent = cur.s.name;
    $('[data-sec-items]', paper).innerHTML = cur.items.map(function (it) {
      var tag = it.done && it.text ? ['v-t-ok', 'Ready'] : it.text ? ['v-t-doing', 'Drafting'] : ['v-t-todo', 'Waiting'];
      return '<div class="v-tile v-item"><div class="v-row"><b>' + esc(it.h) + '</b><span class="v-tag ' + tag[0] + '">' + tag[1] + '</span></div><small>From ' + esc(it.src) + '</small><p class="v-ex">' + (it.text ? esc(it.text.length > 420 ? it.text.slice(0, 420) + '…' : it.text) : 'Written in the subtask, then it appears here.') + '</p><a class="v-pill v-tiny" href="' + stepHref(it.k, 'sub-' + it.id) + '">Open subtask →</a></div>';
    }).join('');
    $$('.v-track i', paper).forEach(function (i) { if (i.getAttribute('data-w') != null) i.style.width = i.getAttribute('data-w') + '%'; });
    var total = data.reduce(function (n, x) { return n + x.words; }, 0);
    $('[data-paper-sync]', paper).textContent = total ? total.toLocaleString('en-GB') + ' words in your subtasks' : 'Nothing written yet';
    // reporting checklist: the items the steps feed; placed when the step is done
    var pw = pathNow(), items = [];
    needed(pw).forEach(function (k) { (info(k).items || []).forEach(function (t) { items.push({ t: t, k: k, on: RS.isDone(k) }); }); });
    var placed = items.filter(function (x) { return x.on; }).length;
    $('[data-check-sum]', paper).textContent = (RS.designName() ? RS.designName() + ' · ' : '') + placed + ' of ' + items.length + ' items placed';
    $('[data-check-bar]', paper).style.width = (items.length ? Math.round(100 * placed / items.length) : 0) + '%';
    $('[data-checks]', paper).innerHTML = items.slice(0, 40).map(function (x) { return '<div class="v-row v-start v-ck"><span class="v-cdot' + (x.on ? ' v-on' : '') + '"></span><span class="v-grow">' + esc(x.t) + '</span><small>Step ' + esc(info(x.k).n) + '</small></div>'; }).join('');
    // AI-use disclosure, drafted from the log
    var log = store.get('ailog', {}) || {}, entries = []; Object.keys(log).forEach(function (k) { (log[k] || []).forEach(function (e) { entries.push(e); }); });
    $('[data-log-count]', paper).textContent = entries.length;
    var T = window.RS_AI_TEXT, text = '';
    if (T && entries.length) { var dd = T.disclosure(entries); text = T.disclosureText(dd); }
    $('[data-disclosure]', paper).textContent = text || 'Log each AI use on the step where it helped. The statement is drafted here from your log.';
    paper._disc = text;
  }
  if (paper) {
    paper.addEventListener('click', function (e) { var b = e.target.closest('[data-sec]'); if (b) { paperSec = b.getAttribute('data-sec'); paintPaper(); } });
    var copyTxt = function (txt, okMsg) {
      var done = function () { toast(okMsg); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, function () { download('researchsteps-paper.txt', txt); });
      else download('researchsteps-paper.txt', txt);
    };
    $('[data-copy-section]', paper).addEventListener('click', function () { copyTxt(paperText(paperSec), 'Section copied: paste it into your Google Doc'); });
    $('[data-copy-disc]', paper).addEventListener('click', function () { if (paper._disc) copyTxt(paper._disc, 'Statement copied'); else toast('Log an AI use first'); });
    $('[data-paper-download]', paper).addEventListener('click', function () {
      var t = paperText(), html = '<!doctype html><html><head><meta charset="utf-8"><title>Manuscript</title></head><body>' + t.split('\n\n').map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join('') + '</body></html>';
      download('researchsteps-manuscript.doc', html, 'application/msword');
      toast('Manuscript file ready: open it with Google Docs or Word');
    });
  }

  // ---------------------------------------------------------------- Progress
  var prog = $('[data-progress-v2]');
  var metric = 'subs', weeksBack = 12;
  function paintProgressV2() {
    if (!prog) return;
    var pw = pathNow(), keys = needed(pw), all = sub();
    var ticks = []; Object.keys(all).forEach(function (k) { if (!F.steps[k]) return; Object.keys(all[k]).forEach(function (id) { var m = all[k][id]; if (m && m.d) ticks.push({ at: dayOf(m.at), k: k, words: String(m.t || '').split(/\s+/).filter(Boolean).length }); }); });
    var start = add(monday, -7 * (weeksBack - 1)), bins = []; for (var i = 0; i < weeksBack; i++) bins.push({ from: add(start, 7 * i), n: 0 });
    var counted = 0;
    ticks.forEach(function (t) { if (!t.at) return; var i = Math.floor((t.at - start) / (7 * DAY)); if (i >= 0 && i < weeksBack) { bins[i].n += metric === 'words' ? t.words : 1; counted++; } });
    var total = ticks.length, best = bins.reduce(function (b, x) { return x.n > b.n ? x : b; }, { n: -1 }), latest = bins[bins.length - 1];
    var people = {}; Object.keys(all).forEach(function (k) { Object.keys(all[k] || {}).forEach(function (id) { var o = (all[k][id] || {}).o; if (o) people[o] = 1; }); });
    var nPeople = Object.keys(people).length || 1;
    setNum($('[data-stat="ticks"]', prog), total);
    setNum($('[data-stat="best"]', prog), Math.max(0, best.n)); $('[data-stat-note="best"]', prog).textContent = best.n > 0 ? 'Week of ' + short(best.from) : 'No ticks with a date yet';
    setNum($('[data-stat="latest"]', prog), latest.n);
    $('[data-stat="per"]', prog).textContent = (counted / weeksBack / nPeople).toFixed(1);
    $('[data-stat-note="per"]', prog).textContent = 'A week, per person (' + nPeople + ')';
    // line chart
    var max = Math.max(4, Math.ceil(Math.max.apply(null, bins.map(function (b) { return b.n; })) / 4) * 4);
    var pts = bins.map(function (b, i) { return [i * 800 / (weeksBack - 1), 240 - 240 * b.n / max]; });
    var line = 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L');
    $('[data-line]', prog).setAttribute('d', line);
    $('[data-area]', prog).setAttribute('d', line + ' L800 240 L0 240 Z');
    var p = plan(), planPts = '';
    if (p && metric === 'subs') {
      var totalSubs = keys.reduce(function (n, k) { return n + RS.subIds(k).length; }, 0), weeksAll = Math.max(1, Math.round((p.finish - p.start) / (7 * DAY)) + 1), per = totalSubs / weeksAll;
      planPts = 'M0 ' + (240 - 240 * per / max).toFixed(1) + ' L800 ' + (240 - 240 * per / max).toFixed(1);
    }
    $('[data-plan-line]', prog).setAttribute('d', planPts || 'M0 240');
    $('[data-scale]', prog).innerHTML = [max, max * 3 / 4, max / 2, max / 4, 0].map(function (v) { return '<small>' + Math.round(v) + '</small>'; }).join('');
    $('[data-dates]', prog).innerHTML = bins.filter(function (b, i) { return i % Math.ceil(weeksBack / 6) === 0; }).map(function (b) { return '<small>' + short(b.from) + '</small>'; }).join('');
    $('[data-chart-name]', prog).textContent = metric === 'words' ? 'Words written' : 'Subtasks done';
    // bars
    var bmax = Math.max(1, Math.max.apply(null, bins.map(function (b) { return b.n; })));
    $('[data-bars]', prog).innerHTML = bins.map(function (b, i) { return '<div class="v-bar' + (i === bins.length - 1 ? ' v-hot' : '') + '" tabindex="0" data-h="' + Math.max(2, Math.round(100 * b.n / bmax)) + '" aria-label="Week of ' + short(b.from) + ': ' + b.n + '"><small>' + b.from.getUTCDate() + '</small></div>'; }).join('');
    $$('[data-bars] .v-bar', prog).forEach(function (b) { b.style.height = b.getAttribute('data-h') + '%'; });
    $('[data-scale2]', prog).innerHTML = [bmax, Math.round(bmax / 2), 0].map(function (v) { return '<small>' + v + '</small>'; }).join('');
    // table: time used vs work done
    $('[data-prog-rows]', prog).innerHTML = keys.map(function (k) {
      var f = Math.round(RS.fraction(k) * 100), u = used(k), due = stepDue(k), left = due ? daysTo(due) : null;
      return '<div class="v-tr"><a class="v-fname" href="' + stepHref(k) + '">' + info(k).n + ' · ' + esc(info(k).s) + '</a><span class="v-sm">' + esc(info(k).ph) + '</span><span class="v-row"><span class="v-track"><i data-w="' + f + '"></i></span><span class="v-sm">' + f + '%</span></span><span class="v-row"><span class="v-track"><i data-w="' + (u || 0) + '"></i></span><span class="v-sm">' + (u == null ? '–' : u + '%') + '</span></span><span class="v-sm">' + (due ? short(due) : '–') + '</span><span class="v-r v-sm">' + (f >= 100 ? 'Done' : left == null ? '–' : left < 0 ? 'Late' : left + ' days') + '</span></div>';
    }).join('');
    $$('[data-prog-rows] .v-track i', prog).forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
    $('[data-no-dates]', prog).hidden = ticks.some(function (t) { return t.at; });
  }
  if (prog) {
    var mSw = $('[data-sw="Measure"]', prog); if (mSw) swInit(mSw, function (v) { metric = v; paintProgressV2(); });
    var wSw = $('[data-sw="Weeks"]', prog); if (wSw) swInit(wSw, function (v) { weeksBack = +v; paintProgressV2(); });
    $('[data-export-csv]', prog).addEventListener('click', function () {
      var pw = pathNow();
      download('researchsteps-progress.csv', csv([['Step', 'Title', 'Phase', 'Work done %', 'Time used %', 'Due']].concat(needed(pw).map(function (k) { var u = used(k), due = stepDue(k); return [info(k).n, info(k).t, info(k).ph, Math.round(RS.fraction(k) * 100), u == null ? '' : u, due ? iso(due) : '']; }))), 'text/csv');
      toast('Progress exported as a CSV file');
    });
  }

  function paintAll() { paintFrame(); paintHome(); paintSteps(); paintStep(); paintCal(); paintPaper(); paintProgressV2(); }
  d.addEventListener('rs-paint', paintAll);
  d.addEventListener('rs-design', paintAll);
  d.addEventListener('rs-subs-changed', paintAll);
  paintAll();
})();
