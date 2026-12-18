/* researchsteps. teams: members, leader and supervisor roles, step assignments, reviews and sign-off.
   No accounts yet. A team lives in this browser (localStorage: rs.teams, rs.team.active, rs.team.me) and moves
   between people as a team file or an invite code, which merge without losing anyone's changes.
   All storage goes through RS_TEAM_STORE, which returns promises, so a database (for example Supabase) can
   replace it later without changing the rest. See backend/README.md. */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var lget = function (k, dflt) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? dflt : v; } catch (e) { return dflt; } };
  var lset = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off */ } };
  var now = function () { return new Date().toISOString(); };
  var uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); };
  var str = function (v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n || 200); };
  var framed = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();

  var ROLES = ['leader', 'member', 'supervisor'];
  var ROLE_NAME = { leader: 'Leader', member: 'Member', supervisor: 'Supervisor' };
  var STATUS = { todo: 'Not started', doing: 'In progress', review: 'Waiting for review', changes: 'Changes asked', approved: 'Approved', done: 'Done (no review)' };
  // The role a person has on one step or task. Responsible and Helper do the work; Checker reads it before it goes
  // for review; Advisor is asked for input.
  var PART = { responsible: 'Responsible', helper: 'Helper', checker: 'Checker', advisor: 'Advisor' };
  var DOES = { responsible: true, helper: true };
  var TASK = { todo: 'Not started', doing: 'In progress', stuck: 'Stuck', done: 'Done' };
  var TASK_ORDER = ['todo', 'doing', 'stuck', 'done'];

  // ---------------------------------------------------------------- storage (swap for a database later)
  var LocalStore = {
    list: function () { var all = lget('rs.teams', {}) || {}; return Promise.resolve(Object.keys(all).map(function (k) { return { id: k, name: all[k].name }; })); },
    load: function (id) { var all = lget('rs.teams', {}) || {}; return Promise.resolve(all[id] ? JSON.parse(JSON.stringify(all[id])) : null); },
    save: function (team) { var all = lget('rs.teams', {}) || {}; all[team.id] = team; lset('rs.teams', all); return Promise.resolve(team); },
    remove: function (id) { var all = lget('rs.teams', {}) || {}; delete all[id]; lset('rs.teams', all); return Promise.resolve(); }
  };
  var store = function () { return window.RS_TEAM_STORE || LocalStore; };
  // Saves one change. A database store that has act() runs the same change on the server (which checks the role
  // again) and sends back the team as stored; the local store keeps the whole team in this browser.
  function persist(team, what, args) {
    var s = store();
    if (what && s.act) return s.act(team.id, what, args || {}).then(function () { return s.load(team.id); });
    team.updated = now();
    return s.save(team);
  }
  var active = function () { return lget('rs.team.active', ''); };
  var setActive = function (id) {
    lset('rs.team.active', id || '');
    // Online, the team is the project: the step work on every page follows it (assets/cloud.js).
    var C = window.RS_CLOUD_API;
    if (id && C && C.on && store().online && (!C.active() || C.active().id !== id)) {
      C.call('my_projects', {}).then(function (list) { var p = (list || []).filter(function (x) { return x.id === id; })[0]; if (p) C.use(p); });
    }
  };
  // Online, the database says who you are (team.me); in this browser, you pick your name.
  var meOf = function (team) { if (team.me) return member(team, team.me) ? team.me : ''; var m = (lget('rs.team.me', {}) || {})[team.id]; return member(team, m) ? m : ''; };
  var setMe = function (teamId, mid) { var all = lget('rs.team.me', {}) || {}; if (mid) all[teamId] = mid; else delete all[teamId]; lset('rs.team.me', all); };

  // ---------------------------------------------------------------- the team model
  function member(team, id) { return (team.members || []).filter(function (m) { return m.id === id && !m.removed; })[0] || null; }
  function people(team) { return (team.members || []).filter(function (m) { return !m.removed; }); }
  function roleOf(team, id) { var m = member(team, id); return m ? m.role : ''; }
  function hasSupervisor(team) { return people(team).some(function (m) { return m.role === 'supervisor'; }); }
  function leaders(team) { return people(team).filter(function (m) { return m.role === 'leader'; }); }
  function stepOf(team, key) { var s = team.steps[key] || { status: 'todo', people: {}, due: '' }; if (!s.people) s.people = {}; return s; }
  var onIt = function (thing, id) { var p = thing && thing.people && thing.people[id]; return p ? p.role : ''; };
  var who = function (thing) { return Object.keys((thing && thing.people) || {}); };
  // Checks a {memberId: {role, job}} map from the page and keeps only real members and roles.
  function cleanPeople(team, map, known) {
    var out = {};
    Object.keys(map || {}).slice(0, 30).forEach(function (id) {
      var p = map[id] || {};
      if ((known ? known(id) : member(team, id)) && PART[p.role]) out[id] = { role: p.role, job: str(p.job, 120).trim() };
    });
    return out;
  }
  function peopleText(team, thing) {
    return who(thing).map(function (id) { var p = thing.people[id]; return nameOf(team, id) + ' (' + PART[p.role] + (p.job ? ': ' + p.job : '') + ')'; }).join(', ');
  }
  function newTeam(o) {
    var t = now(), me = { id: uid(), name: str(o.you, 80), role: o.role === 'supervisor' ? 'supervisor' : 'leader', title: str(o.title, 80), at: t, updated: t };
    var team = { v: 1, id: uid(), name: str(o.name, 80), project: str(o.project, 200), pathway: o.pathway === 'systematic-review' ? 'systematic-review' : 'journey', design: '', created: t, updated: t, members: [me], steps: {}, reviews: [], comments: [], tasks: [], activity: [], signoff: null };
    log(team, me.id, 'started the team');
    return { team: team, me: me.id };
  }
  function log(team, by, text) {
    team.activity.push({ id: uid(), at: now(), by: by, text: str(text, 300) });
    if (team.activity.length > 300) team.activity = team.activity.slice(-300);
  }

  // Which steps the team's design needs: a step the design skips or makes optional is not needed for sign-off.
  function fitKind(team, key) {
    var F = window.RS_FIT, slug = team.design;
    if (!F || !slug || !F.fit[slug]) return '';
    var parts = key.split('/'), e = (F.fit[slug][parts[0]] || {})[parts[1]];
    return e ? e[0] : '';
  }
  var needed = function (team, key) { var k = fitKind(team, key); return k !== 'skip' && k !== 'optional'; };

  // Every change goes through act(). It checks the role first, so the page never offers what the role cannot do,
  // and the same rules can run in the database later.
  var can = {
    manage: function (r) { return r === 'leader'; },
    review: function (r) { return r === 'supervisor'; },
    workOn: function (team, me, key) { return roleOf(team, me) === 'leader' || !!DOES[onIt(stepOf(team, key), me)]; },
    moveTask: function (team, me, task) { return roleOf(team, me) === 'leader' || !!onIt(task, me); }
  };
  function act(team, me, what, a) {
    a = a || {};
    var r = roleOf(team, me), actor = member(team, me);
    if (!actor) return 'Pick who you are in this team first.';
    var st, key = a.step, keys = (DATA && DATA.keys) || null;
    if (key != null && keys && keys.indexOf(key) < 0) return 'Unknown step.';
    var touch = function (s) { s.updated = now(); s.by = me; team.steps[key] = s; };
    var copyStep = function () { var s = stepOf(team, key); return { status: s.status, people: JSON.parse(JSON.stringify(s.people || {})), due: s.due || '', work: s.work || null }; };
    var taskOf = function () { return team.tasks.filter(function (x) { return x.id === a.task && !x.removed; })[0]; };
    var title = function () { return (DATA && DATA.title[key]) || key; };
    switch (what) {
      case 'addMember': {
        if (!can.manage(r)) return 'Only a leader can add members.';
        var name = str(a.name, 80).trim();
        if (!name) return 'Type the person\'s name.';
        if (ROLES.indexOf(a.role) < 0) return 'Pick a role.';
        var m = { id: uid(), name: name, role: a.role, title: str(a.title, 80).trim(), at: now(), updated: now() };
        team.members.push(m);
        log(team, me, 'added ' + name + ' as ' + ROLE_NAME[a.role].toLowerCase());
        return { ok: true, id: m.id };
      }
      case 'setRole': {
        if (!can.manage(r)) return 'Only a leader can change roles.';
        var mm = member(team, a.member);
        if (!mm || ROLES.indexOf(a.role) < 0) return 'Unknown member or role.';
        if (mm.role === 'leader' && a.role !== 'leader' && leaders(team).length < 2) return 'A team needs at least one leader. Make someone else leader first.';
        mm.role = a.role; mm.updated = now();
        log(team, me, 'made ' + mm.name + ' ' + ROLE_NAME[a.role].toLowerCase());
        return { ok: true };
      }
      case 'removeMember': {
        if (!can.manage(r)) return 'Only a leader can remove members.';
        var rm = member(team, a.member);
        if (!rm) return 'Unknown member.';
        if (rm.role === 'leader' && leaders(team).length < 2) return 'A team needs at least one leader.';
        rm.removed = true; rm.updated = now();
        Object.keys(team.steps).forEach(function (k) { var s = team.steps[k]; if (s.people && s.people[rm.id]) { delete s.people[rm.id]; s.updated = now(); } });
        team.tasks.forEach(function (x) { if (x.people && x.people[rm.id]) { delete x.people[rm.id]; x.updated = now(); } });
        log(team, me, 'removed ' + rm.name);
        return { ok: true };
      }
      case 'setDesign': {
        if (!can.manage(r)) return 'Only a leader can set the study design.';
        var F = window.RS_FIT, slug = str(a.design, 60);
        if (slug && !(F && F.names && F.names[slug])) return 'Unknown study design.';
        team.design = slug; team.updated = now();
        log(team, me, slug ? 'set the study design to ' + F.names[slug] : 'cleared the study design');
        return { ok: true };
      }
      case 'rename': {
        if (!can.manage(r)) return 'Only a leader can rename the team.';
        if (!str(a.name, 80).trim()) return 'The team needs a name.';
        team.name = str(a.name, 80).trim(); team.project = str(a.project, 200).trim(); team.updated = now();
        log(team, me, 'renamed the team');
        return { ok: true };
      }
      case 'assign': {
        if (!can.manage(r)) return 'Only a leader can give out steps.';
        st = copyStep(); st.people = cleanPeople(team, a.people); touch(st);
        log(team, me, who(st).length ? 'set who works on ' + title() + ': ' + peopleText(team, st) : 'took everyone off ' + title());
        return { ok: true };
      }
      case 'setDue': {
        if (!can.manage(r)) return 'Only a leader can set due dates.';
        var due = /^\d{4}-\d{2}-\d{2}$/.test(a.due || '') ? a.due : '';
        st = copyStep(); st.due = due; touch(st);
        log(team, me, due ? 'set ' + title() + ' due on ' + due : 'cleared the due date of ' + title());
        return { ok: true };
      }
      case 'start': {
        if (!can.workOn(team, me, key)) return r === 'supervisor' ? 'Supervisors review steps; the leader or the people given the step start it.' : 'This step is given to someone else. Ask the leader.';
        st = copyStep();
        if (st.status === 'approved' || st.status === 'done') return 'This step is closed. A supervisor can reopen it.';
        if (st.status === 'review') return 'This step is waiting for review.';
        st.status = 'doing'; touch(st);
        log(team, me, 'started ' + title());
        return { ok: true };
      }
      case 'submit': {
        if (!can.workOn(team, me, key)) return r === 'supervisor' ? 'Supervisors review steps; they do not send them.' : 'This step is given to someone else. Ask the leader.';
        if (!hasSupervisor(team)) return 'Add a supervisor to the team first, or the leader can mark the step done without review.';
        st = copyStep();
        if (st.status === 'approved' || st.status === 'done' || st.status === 'review') return 'This step is already ' + STATUS[st.status].toLowerCase() + '.';
        var w = a.work || {};
        st.work = (w.text || w.link) ? { text: str(w.text, 6000), link: /^https?:\/\/\S+$/i.test(w.link || '') ? str(w.link, 500) : '', note: str(a.note, 600), by: me, at: now() } : (a.note ? { text: '', link: '', note: str(a.note, 600), by: me, at: now() } : null);
        st.status = 'review'; touch(st);
        log(team, me, 'sent ' + title() + ' for review');
        return { ok: true };
      }
      case 'markDone': {
        if (r !== 'leader') return 'Only a leader can close a step without review.';
        if (hasSupervisor(team)) return 'The team has a supervisor, so steps close by review.';
        st = copyStep(); st.status = 'done'; touch(st);
        log(team, me, 'marked ' + title() + ' done');
        return { ok: true };
      }
      case 'review': {
        if (!can.review(r)) return 'Only a supervisor can review a step.';
        st = copyStep();
        if (st.status !== 'review') return 'This step is not waiting for review.';
        if (a.decision !== 'approved' && a.decision !== 'changes') return 'Approve, or ask for changes.';
        var note = str(a.note, 2000).trim();
        if (a.decision === 'changes' && !note) return 'Say what needs to change.';
        var score = a.score === '' || a.score == null ? null : Math.max(0, Math.min(100, Math.round(+a.score)));
        team.reviews.push({ id: uid(), step: key, by: me, decision: a.decision, note: note, score: isFinite(score) ? score : null, at: now() });
        st.status = a.decision; touch(st);
        log(team, me, (a.decision === 'approved' ? 'approved ' : 'asked for changes on ') + title());
        return { ok: true };
      }
      case 'reopen': {
        if (!can.review(r)) return 'Only a supervisor can reopen a closed step.';
        st = copyStep();
        if (st.status !== 'approved' && st.status !== 'done') return 'This step is not closed.';
        st.status = 'doing'; touch(st);
        if (team.signoff) { team.signoff = null; }
        log(team, me, 'reopened ' + title());
        return { ok: true };
      }
      case 'comment': {
        var text = str(a.text, 2000).trim();
        if (!text) return 'Type a comment first.';
        if (a.expert && r !== 'supervisor') return 'Only a supervisor can add an expert note.';
        team.comments.push({ id: uid(), step: key || '', by: me, text: text, expert: !!a.expert, at: now() });
        log(team, me, (a.expert ? 'added an expert note' : 'commented') + (key ? ' on ' + title() : ''));
        return { ok: true };
      }
      case 'addTask': {
        if (!can.manage(r)) return 'Only a leader can add team tasks.';
        var tt = str(a.title, 200).trim();
        if (!tt) return 'Type the task.';
        var tp = cleanPeople(team, a.people);
        team.tasks.push({ id: uid(), title: tt, people: tp, due: /^\d{4}-\d{2}-\d{2}$/.test(a.due || '') ? a.due : '', status: 'todo', approve: !!a.approve, pending: null, at: now(), updated: now() });
        log(team, me, 'added the task "' + tt + '"' + (who({ people: tp }).length ? ' for ' + peopleText(team, { people: tp }) : ''));
        return { ok: true };
      }
      case 'taskPeople': {
        if (!can.manage(r)) return 'Only a leader can change who is on a task.';
        var tk = taskOf();
        if (!tk) return 'Unknown task.';
        tk.people = cleanPeople(team, a.people); tk.updated = now();
        log(team, me, 'set who works on the task "' + tk.title + '"' + (who(tk).length ? ': ' + peopleText(team, tk) : ''));
        return { ok: true };
      }
      case 'taskApproval': {
        if (!can.manage(r)) return 'Only a leader can decide which tasks need approval.';
        var ta = taskOf();
        if (!ta) return 'Unknown task.';
        ta.approve = !!a.approve; if (!ta.approve) ta.pending = null; ta.updated = now();
        log(team, me, (ta.approve ? 'set the task "' + ta.title + '" to need approval for moves' : 'let anyone on the task "' + ta.title + '" move it freely'));
        return { ok: true };
      }
      case 'moveTask': {
        var task = taskOf();
        if (!task) return 'Unknown task.';
        if (!TASK[a.to]) return 'Unknown column.';
        if (!can.moveTask(team, me, task)) return 'Only the people on this task, or a leader, can move it.';
        if (task.status === a.to) { if (task.pending) { task.pending = null; task.updated = now(); return { ok: true, cancelled: true }; } return 'It is already there.'; }
        if (task.approve && r !== 'leader') {
          task.pending = { to: a.to, by: me, at: now() }; task.updated = now();
          log(team, me, 'asked to move the task "' + task.title + '" to ' + TASK[a.to]);
          return { ok: true, waiting: true };
        }
        task.status = a.to; task.pending = null; task.updated = now();
        log(team, me, 'moved the task "' + task.title + '" to ' + TASK[a.to]);
        return { ok: true };
      }
      case 'decideTask': {
        if (!can.manage(r)) return 'Only a leader can approve a move.';
        var td = taskOf();
        if (!td || !td.pending) return 'Nothing is waiting on this task.';
        var to = td.pending.to;
        if (a.ok) td.status = to;
        td.pending = null; td.updated = now();
        log(team, me, (a.ok ? 'approved moving the task "' + td.title + '" to ' : 'declined moving the task "' + td.title + '" to ') + TASK[to]);
        return { ok: true };
      }
      case 'removeTask': {
        if (!can.manage(r)) return 'Only a leader can remove tasks.';
        var rt = taskOf();
        if (!rt) return 'Unknown task.';
        rt.removed = true; rt.updated = now();
        log(team, me, 'removed the task "' + rt.title + '"');
        return { ok: true };
      }
      case 'signOff': {
        if (!can.review(r)) return 'Only a supervisor can sign off the project.';
        var open = ((DATA && DATA.pw[team.pathway]) || []).filter(function (k) { return needed(team, k) && stepOf(team, k).status !== 'approved'; });
        if (open.length) return open.length + ' step' + (open.length > 1 ? 's are' : ' is') + ' not approved yet.';
        a.needed = ((DATA && DATA.pw[team.pathway]) || []).filter(function (k) { return needed(team, k); });
        team.signoff = { by: me, note: str(a.note, 1000).trim(), at: now() }; team.updated = now();
        log(team, me, 'signed off the project');
        return { ok: true };
      }
      default: return 'Unknown action.';
    }
  }

  // ---------------------------------------------------------------- sharing: team file, invite code, merge
  function clean(raw) {
    if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id || raw.id.length > 40) return null;
    var iso = function (v) { return /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v || '') ? v : ''; };
    var arr = function (v, n) { return Array.isArray(v) ? v.slice(-n) : []; };
    var t = { v: 1, id: str(raw.id, 40), name: str(raw.name, 80) || 'Team', project: str(raw.project, 200), pathway: raw.pathway === 'systematic-review' ? 'systematic-review' : 'journey', design: str(raw.design, 60), created: iso(raw.created), updated: iso(raw.updated), members: [], steps: {}, reviews: [], comments: [], tasks: [], activity: [], signoff: null };
    if (t.design && !(window.RS_FIT && window.RS_FIT.names && window.RS_FIT.names[t.design])) t.design = '';
    arr(raw.members, 100).forEach(function (m) { if (m && typeof m.id === 'string' && ROLES.indexOf(m.role) >= 0) t.members.push({ id: str(m.id, 40), name: str(m.name, 80) || 'Unnamed', role: m.role, title: str(m.title, 80), at: iso(m.at), updated: iso(m.updated), removed: !!m.removed }); });
    var ids = t.members.map(function (m) { return m.id; }), known = function (x) { return ids.indexOf(x) >= 0 ? x : ''; };
    var keys = (DATA && DATA.keys) || null;
    if (raw.steps && typeof raw.steps === 'object') Object.keys(raw.steps).slice(0, 60).forEach(function (k) {
      if (keys && keys.indexOf(k) < 0) return;
      var s = raw.steps[k] || {};
      var w = s.work && typeof s.work === 'object' ? { text: str(s.work.text, 6000), link: /^https?:\/\/\S+$/i.test(s.work.link || '') ? str(s.work.link, 500) : '', note: str(s.work.note, 600), by: known(s.work.by), at: iso(s.work.at) } : null;
      var sp = s.people && typeof s.people === 'object' ? s.people : {};
      if (Array.isArray(s.assignees)) s.assignees.forEach(function (x) { if (typeof x === 'string' && !sp[x]) sp[x] = { role: 'responsible' }; });
      t.steps[k] = { status: STATUS[s.status] ? s.status : 'todo', people: cleanPeople(t, sp, known), due: /^\d{4}-\d{2}-\d{2}$/.test(s.due || '') ? s.due : '', work: w, updated: iso(s.updated), by: known(s.by) };
    });
    arr(raw.reviews, 500).forEach(function (x) { if (x && typeof x.id === 'string' && (x.decision === 'approved' || x.decision === 'changes')) t.reviews.push({ id: str(x.id, 40), step: str(x.step, 80), by: known(x.by), decision: x.decision, note: str(x.note, 2000), score: typeof x.score === 'number' && isFinite(x.score) ? Math.max(0, Math.min(100, Math.round(x.score))) : null, at: iso(x.at) }); });
    arr(raw.comments, 1000).forEach(function (x) { if (x && typeof x.id === 'string') t.comments.push({ id: str(x.id, 40), step: str(x.step, 80), by: known(x.by), text: str(x.text, 2000), expert: !!x.expert, at: iso(x.at) }); });
    arr(raw.tasks, 300).forEach(function (x) {
      if (!x || typeof x.id !== 'string') return;
      var tp = x.people && typeof x.people === 'object' ? x.people : {};
      if (typeof x.assignee === 'string' && x.assignee && !tp[x.assignee]) tp[x.assignee] = { role: 'responsible' };
      var pend = x.pending && typeof x.pending === 'object' && TASK[x.pending.to] && known(x.pending.by) ? { to: x.pending.to, by: x.pending.by, at: iso(x.pending.at) } : null;
      t.tasks.push({ id: str(x.id, 40), title: str(x.title, 200), people: cleanPeople(t, tp, known), due: /^\d{4}-\d{2}-\d{2}$/.test(x.due || '') ? x.due : '', status: TASK[x.status] ? x.status : (x.done ? 'done' : 'todo'), approve: !!x.approve, pending: x.approve ? pend : null, at: iso(x.at), updated: iso(x.updated), removed: !!x.removed });
    });
    arr(raw.activity, 300).forEach(function (x) { if (x && typeof x.id === 'string') t.activity.push({ id: str(x.id, 40), at: iso(x.at), by: known(x.by), text: str(x.text, 300) }); });
    if (raw.signoff && typeof raw.signoff === 'object' && known(raw.signoff.by)) t.signoff = { by: raw.signoff.by, note: str(raw.signoff.note, 1000), at: iso(raw.signoff.at) };
    return t;
  }
  // Merge two copies of the same team. The newer edit of each member, step and task wins; reviews, comments and
  // activity are added together. Nothing anyone did is lost.
  function merge(a, b) {
    var newer = function (x, y) { return (y && (!x || (y.updated || '') > (x.updated || ''))) ? y : x; };
    var out = JSON.parse(JSON.stringify(newer(a, b) === b ? b : a));
    var byId = function (list, extra, pick) { var m = {}; list.concat(extra).forEach(function (x) { m[x.id] = pick && m[x.id] ? pick(m[x.id], x) : (m[x.id] || x); }); return Object.keys(m).map(function (k) { return m[k]; }); };
    out.members = byId(a.members, b.members, newer);
    out.tasks = byId(a.tasks, b.tasks, newer);
    var sortAt = function (x, y) { return (x.at || '') < (y.at || '') ? -1 : 1; };
    out.reviews = byId(a.reviews, b.reviews).sort(sortAt);
    out.comments = byId(a.comments, b.comments).sort(sortAt);
    out.activity = byId(a.activity, b.activity).sort(sortAt).slice(-300);
    out.steps = {};
    Object.keys(a.steps).concat(Object.keys(b.steps)).forEach(function (k) { out.steps[k] = JSON.parse(JSON.stringify(newer(a.steps[k], b.steps[k]))); });
    var sa = a.signoff, sb = b.signoff;
    out.signoff = sa && sb ? (sa.at > sb.at ? sa : sb) : (newer(a, b) === b ? sb : sa);
    out.updated = (a.updated || '') > (b.updated || '') ? a.updated : b.updated;
    return out;
  }
  var b64 = {
    // UTF-8 through percent-encoding, so names in any language survive the code
    enc: function (s) { var bin = encodeURIComponent(s).replace(/%([0-9A-F]{2})/g, function (m, h) { return String.fromCharCode(parseInt(h, 16)); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: function (s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var bin = atob(s), pct = ''; for (var i = 0; i < bin.length; i++) pct += '%' + ('0' + bin.charCodeAt(i).toString(16)).slice(-2); return decodeURIComponent(pct); }
  };
  function inviteCode(team, forMember) { return 'RSTEAM1.' + b64.enc(JSON.stringify({ team: team, as: forMember || '' })); }
  // Accepts an invite code or the text of a team file. Returns { team, as } or an error string.
  function readShared(text) {
    text = String(text || '').trim();
    if (text.length > 3000000) return 'That is too large to be a team file.';
    var obj = null;
    try {
      if (/^RSTEAM1\./.test(text)) obj = JSON.parse(b64.dec(text.replace(/^RSTEAM1\./, '').replace(/\s+/g, '')));
      else obj = JSON.parse(text);
    } catch (e) { return 'That is not a researchsteps team file or invite code.'; }
    if (obj && obj.researchstepsTeam) obj = { team: obj.researchstepsTeam, as: '' };
    var team = obj && clean(obj.team);
    if (!team || !people(team).length) return 'That is not a researchsteps team file or invite code.';
    return { team: team, as: typeof obj.as === 'string' && member(team, obj.as) ? obj.as : '' };
  }
  function bringIn(shared) {
    return store().load(shared.team.id).then(function (mine) {
      var team = mine ? merge(clean(mine) || shared.team, shared.team) : shared.team;
      return store().save(team).then(function () { setActive(team.id); if (shared.as && !meOf(team)) setMe(team.id, shared.as); return { team: team, merged: !!mine }; });
    });
  }

  // ---------------------------------------------------------------- shared page data
  var DATA = null;
  (function () {
    var el = $('script[data-team-data]');
    if (!el) return;
    try { DATA = JSON.parse(el.textContent); } catch (e) { DATA = null; }
    if (!DATA) return;
    DATA.keys = []; DATA.title = {}; DATA.pw = {};
    DATA.pathways.forEach(function (pw) { DATA.pw[pw.base] = pw.steps.map(function (s) { DATA.keys.push(s.key); DATA.title[s.key] = 'step ' + s.n + ' (' + s.title + ')'; return s.key; }); });
  })();

  var fmtDate = function (iso) { if (!iso) return ''; var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso); if (!m) return ''; return +m[3] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + ' ' + m[1]; };
  var today = function () { var t = new Date(); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0'); };
  var nameOf = function (team, id) { var m = (team.members || []).filter(function (x) { return x.id === id; })[0]; return m ? m.name + (m.removed ? ' (left)' : '') : 'Someone'; };
  var chip = function (s) { return '<span class="team-chip s-' + esc(s) + '">' + esc(STATUS[s] || s) + '</span>'; };
  var roleChip = function (r) { return '<span class="role-chip r-' + esc(r) + '">' + esc(ROLE_NAME[r] || r) + '</span>'; };
  function stepCounts(team) {
    var keys = (DATA.pw[team.pathway] || []).filter(function (k) { return needed(team, k); });
    var c = { total: keys.length, closed: 0, review: 0, late: 0 };
    keys.forEach(function (k) { var s = stepOf(team, k); if (s.status === 'approved' || s.status === 'done') c.closed++; if (s.status === 'review') c.review++; if (s.due && s.due < today() && s.status !== 'approved' && s.status !== 'done') c.late++; });
    return c;
  }
  function download(name, text) {
    var a = d.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name; d.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  function copyOut(text, root, msg) {
    var box = $('.tool-code', root), ta = box && $('textarea', box);
    if (ta) ta.value = text;
    var manual = function () { if (box) { box.classList.add('open'); try { ta.focus(); ta.select(); } catch (e) { /* */ } } say(root, 'Copying is blocked here. The text is selected below: press Ctrl+C (or Cmd+C).'); };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { say(root, msg); }, manual); return; }
    } catch (e) { /* */ }
    manual();
  }
  function say(root, msg, bad) { var el = $('[data-team-status]', root); if (!el) return; el.textContent = msg; el.classList.toggle('is-bad', !!bad); }

  // Who is on a step or task, each with their role there and an optional job.
  function peopleHtml(team, thing) {
    return '<ul class="pp-list">' + who(thing).map(function (id) { var p = thing.people[id]; return '<li><span class="pp-name">' + esc(nameOf(team, id)) + '</span> <span class="part-chip p-' + esc(p.role) + '">' + esc(PART[p.role]) + '</span>' + (p.job ? ' <span class="soft">' + esc(p.job) + '</span>' : '') + (id === meNow ? ' <span class="soft">(you)</span>' : '') + '</li>'; }).join('') + '</ul>';
  }
  var meNow = '';
  function picker(team, thing, kind, id) {
    return '<div class="pp" data-pp="' + kind + '" data-pp-id="' + esc(id) + '">' + people(team).map(function (m) {
      var p = (thing.people || {})[m.id] || {};
      return '<div class="pp-row"><span class="pp-name">' + esc(m.name) + '</span><label class="f inline"><span class="sr">Role of ' + esc(m.name) + '</span><select data-pp-role="' + esc(m.id) + '"><option value="">Not on it</option>' + Object.keys(PART).map(function (x) { return '<option value="' + x + '"' + (p.role === x ? ' selected' : '') + '>' + PART[x] + '</option>'; }).join('') + '</select></label><label class="f inline"><span class="sr">Job of ' + esc(m.name) + '</span><input type="text" data-pp-job="' + esc(m.id) + '" maxlength="120" value="' + esc(p.job || '') + '" placeholder="Their job here (optional)"></label></div>';
    }).join('') + '<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-pp-save>Save who does what</button></div></div>';
  }
  function readPicker(box) {
    var map = {};
    $$('[data-pp-role]', box).forEach(function (sel) { if (sel.value) { var id = sel.getAttribute('data-pp-role'), job = $('[data-pp-job="' + id.replace(/"/g, '') + '"]', box); map[id] = { role: sel.value, job: job ? job.value : '' }; } });
    return map;
  }

  // ---------------------------------------------------------------- the team page
  function teamPage(root) {
    var app = $('[data-team-app]', root), team = null, me = '';
    var tab = location.hash === '#reviews' ? 'review' : 'board';
    function save(msg, what, args) { return persist(team, what, args).then(function (t) { if (t) team = t; render(); if (msg) say(root, msg); }, function (err) { say(root, (err && err.message) || 'That could not be saved.', true); return load(); }); }
    function moveTask(id, to) {
      var res = act(team, me, 'moveTask', { task: id, to: to });
      if (typeof res === 'string') { say(root, res, true); render(); return; }
      save(res.waiting ? 'Asked the leader to approve the move.' : res.cancelled ? 'Your request was taken back.' : 'Moved.', 'moveTask', { task: id, to: to });
    }
    function doAct(what, a, msg) {
      var res = act(team, me, what, a);
      if (typeof res === 'string') { say(root, res, true); return null; }
      save(msg || 'Saved.', what, a);
      return res;
    }
    function load() {
      return store().list().then(function (list) {
        var id = active();
        if (!list.some(function (x) { return x.id === id; })) id = list[0] ? list[0].id : '';
        if (!id) { team = null; return list; }
        setActive(id);
        return store().load(id).then(function (t) { team = t; me = t ? meOf(t) : ''; return list; });
      }).then(function (list) { var st = $('[data-team-start]', root), fb = $('.file-btn', root); if (st) st.open = !team; if (fb) fb.hidden = !!store().online; render(list); });
    }
    var lastList = [];
    function render(list) {
      if (list) lastList = list;
      $('[data-team-switch]', root).innerHTML = lastList.length > 1 ? '<label class="f inline"><span>Team</span><select data-team-pick>' + lastList.map(function (x) { return '<option value="' + esc(x.id) + '"' + (team && x.id === team.id ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></label>' : '';
      if (!team) { app.innerHTML = ''; return; }
      var r = roleOf(team, me);
      meNow = me;
      var c = stepCounts(team);
      var head = '<section class="card flat block team-head"><div class="team-title"><div><p class="eyebrow">Your team</p><h2>' + esc(team.name) + '</h2>' + (team.project ? '<p class="soft">' + esc(team.project) + '</p>' : '') + '</div>' +
        '<div class="team-me">' + (store().online ? (me ? '<span class="small soft">You are <strong>' + esc(nameOf(team, me)) + '</strong></span>' : '') : '<label class="f inline"><span>You are</span><select data-team-me><option value="">Pick your name</option>' + people(team).map(function (m) { return '<option value="' + esc(m.id) + '"' + (m.id === me ? ' selected' : '') + '>' + esc(m.name) + ' (' + ROLE_NAME[m.role] + ')</option>'; }).join('') + '</select></label>') + (r ? roleChip(r) : '') + '</div></div>' +
        '<div class="team-stats"><div><strong>' + c.closed + ' of ' + c.total + '</strong><span>steps closed</span></div><div><strong>' + c.review + '</strong><span>waiting for review</span></div><div' + (c.late ? ' class="is-late"' : '') + '><strong>' + c.late + '</strong><span>past due</span></div><div><strong>' + people(team).length + '</strong><span>people</span></div></div>' +
        '<div class="bar"><span style="width:' + (c.total ? Math.round(c.closed / c.total * 100) : 0) + '%"></span></div>' +
        (team.signoff ? '<p class="callout ok team-signed"><strong>Signed off by ' + esc(nameOf(team, team.signoff.by)) + ' on ' + esc(fmtDate(team.signoff.at)) + '.</strong> ' + esc(team.signoff.note) + '</p>' : '') +
        (me ? '' : '<p class="callout warn">Pick your name above to see what you can do. Not on the list? Ask your leader to add you and send you an invite code.</p>') + '</section>';
      var tabs = [['board', 'Steps'], ['review', 'Reviews' + (c.review ? ' (' + c.review + ')' : '')], ['tasks', 'Tasks'], ['talk', 'Discussion'], ['people', 'People'], ['share', 'Share']];
      var nav = '<nav class="team-tabs" role="tablist" aria-label="Team sections">' + tabs.map(function (t) { return '<button type="button" role="tab" data-team-tab="' + t[0] + '" aria-selected="' + (tab === t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</nav>';
      var body = { board: board, review: reviews, tasks: tasks, talk: talk, people: peoplePanel, share: share }[tab](r);
      app.innerHTML = head + nav + '<div class="team-panel" role="tabpanel">' + body + '</div>';
    }
    function board(r) {
      var F = window.RS_FIT;
      var design = r === 'leader' && F ? '<div class="team-design"><label class="f inline"><span>Study design</span><select data-team-design><option value="">Not chosen</option>' + Object.keys(F.names).map(function (k) { return '<option value="' + esc(k) + '"' + (team.design === k ? ' selected' : '') + '>' + esc(F.names[k]) + '</option>'; }).join('') + '</select></label><span class="small soft">Steps this design does not need are marked and left out of the count.</span></div>'
        : (team.design && F ? '<p class="small soft">Study design: <strong>' + esc(F.names[team.design]) + '</strong>. Steps it does not need are marked.</p>' : '');
      var pw = DATA.pathways.filter(function (p) { return p.base === team.pathway; })[0];
      var rows = pw.steps.map(function (s) {
        var st = stepOf(team, s.key), kind = fitKind(team, s.key), off = !needed(team, s.key);
        var onStep = who(st).length ? peopleHtml(team, st) : '<span class="soft">Nobody yet</span>';
        var late = st.due && st.due < today() && st.status !== 'approved' && st.status !== 'done';
        var controls = '';
        if (r === 'leader') controls += '<details class="team-assign"><summary>Who does what</summary><div class="team-assign-body">' + picker(team, st, 'step', s.key) + '<label class="f inline"><span>Due</span><input type="date" data-team-due="' + esc(s.key) + '" value="' + esc(st.due) + '"></label></div></details>';
        controls += stepButtons(team, me, s.key, r);
        return '<li class="team-step' + (off ? ' is-off' : '') + '" data-step="' + esc(s.key) + '"><span class="n">' + esc(s.n) + '</span><div class="team-step-body"><p class="team-step-t"><a href="' + esc(s.href) + '">' + esc(s.title) + '</a> ' + chip(st.status) + (kind === 'skip' ? ' <span class="fit-chip">Skip</span>' : kind === 'optional' ? ' <span class="fit-chip">Optional</span>' : kind === 'change' ? ' <span class="fit-chip">Changes</span>' : '') + '</p>' +
          '<div class="small">' + onStep + (st.due ? ' · <span' + (late ? ' class="is-late"' : '') + '>due ' + esc(fmtDate(st.due)) + (late ? ' (past due)' : '') + '</span>' : '') + '</div><div class="team-ctl">' + controls + '</div></div></li>';
      }).join('');
      var sign = r === 'supervisor' && !team.signoff ? '<section class="team-signoff"><h3>Sign off the project</h3><p class="small soft">When every step the project needs is approved, sign off so the team knows it is ready to submit.</p><label class="f"><span>Note for the team (optional)</span><input type="text" data-team-signoff-note maxlength="1000"></label><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-team-act="signOff">Sign off</button></div></section>' : '';
      return design + '<ol class="team-steps">' + rows + '</ol>' + sign;
    }
    function reviews(r) {
      var waiting = DATA.pw[team.pathway].filter(function (k) { return stepOf(team, k).status === 'review'; });
      var q = waiting.length ? waiting.map(function (k) {
        var st = stepOf(team, k), w = st.work;
        var work = w ? '<div class="team-work">' + (w.note ? '<p><strong>Note:</strong> ' + esc(w.note) + '</p>' : '') + (w.text ? '<details' + (r === 'supervisor' ? ' open' : '') + '><summary>Written work from ' + esc(nameOf(team, w.by)) + '</summary><div class="team-work-text">' + esc(w.text).replace(/\n/g, '<br>') + '</div></details>' : '') + (w.link ? '<p class="small">Link: <a href="' + esc(w.link) + '" target="_blank" rel="noopener noreferrer">' + esc(w.link) + '</a></p>' : '') + '</div>' : '<p class="small soft">No written work was attached.</p>';
        var form = r === 'supervisor' ? '<div class="team-review-form" data-review-for="' + esc(k) + '"><label class="f"><span>Your note to the team</span><textarea rows="3" data-review-note maxlength="2000" placeholder="What is good, and what must change"></textarea></label><label class="f inline"><span>Score out of 100 (optional)</span><input type="number" min="0" max="100" step="1" inputmode="numeric" data-review-score></label><div class="btns"><button type="button" class="btn btn-dark btn-sm" data-team-review="approved">Approve</button><button type="button" class="btn btn-line btn-sm" data-team-review="changes">Ask for changes</button></div></div>' : '';
        return '<li class="team-rev"><p class="team-step-t"><a href="' + esc(stepHref(k)) + '">' + esc(cap(DATA.title[k])) + '</a> ' + chip('review') + '</p><p class="small soft">Sent by ' + esc(nameOf(team, st.by)) + ' on ' + esc(fmtDate(st.updated)) + '</p>' + work + form + '</li>';
      }).join('') : '';
      var past = team.reviews.slice().reverse().slice(0, 40).map(function (v) {
        return '<li><p><strong>' + esc(cap(DATA.title[v.step] || v.step)) + '</strong> ' + chip(v.decision) + (v.score != null ? ' <span class="team-score">' + v.score + '/100</span>' : '') + '</p><p class="small soft">' + esc(nameOf(team, v.by)) + ', ' + esc(fmtDate(v.at)) + '</p>' + (v.note ? '<p>' + esc(v.note) + '</p>' : '') + '</li>';
      }).join('');
      var lead = r === 'supervisor' ? 'Steps sent to you for review. Approve them, or ask for changes with a note.' : hasSupervisor(team) ? 'Steps waiting for the supervisor, and every review so far.' : 'This team has no supervisor yet, so nothing can be reviewed. The leader can add one under People.';
      return '<p class="soft">' + lead + '</p>' + (q ? '<ol class="team-revs">' + q + '</ol>' : '<p class="soft small">Nothing is waiting for review.</p>') + '<h3>Past reviews</h3>' + (past ? '<ol class="team-log">' + past + '</ol>' : '<p class="soft small">No reviews yet.</p>');
    }
    function tasks(r) {
      var list = team.tasks.filter(function (t) { return !t.removed; });
      var waiting = list.filter(function (t) { return t.pending; });
      var top = r === 'leader' && waiting.length ? '<p class="callout warn"><strong>' + waiting.length + ' move' + (waiting.length > 1 ? 's are' : ' is') + ' waiting for your approval.</strong> Approve or decline them on the cards.</p>' : '';
      var card = function (t) {
        var may = can.moveTask(team, me, t), asks = t.approve && r !== 'leader';
        var moves = may ? '<label class="f inline kan-move"><span class="sr">Move this task</span><select data-task-move="' + esc(t.id) + '"><option value="">' + (asks ? 'Ask to move to…' : 'Move to…') + '</option>' + TASK_ORDER.filter(function (x) { return x !== t.status; }).map(function (x) { return '<option value="' + x + '">' + TASK[x] + '</option>'; }).join('') + '</select></label>' : '';
        var pend = t.pending ? '<p class="kan-pending small"><strong>' + esc(nameOf(team, t.pending.by)) + '</strong> asked to move it to <strong>' + esc(TASK[t.pending.to]) + '</strong>.</p>' + (r === 'leader' ? '<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-task-decide="1" data-task-id="' + esc(t.id) + '">Approve</button><button type="button" class="btn btn-line btn-sm" data-task-decide="0" data-task-id="' + esc(t.id) + '">Decline</button></div>' : '') : '';
        var edit = r === 'leader' ? '<details class="team-assign"><summary>Edit</summary><div class="team-assign-body">' + picker(team, t, 'task', t.id) + '<label class="f-check"><input type="checkbox" data-task-approve="' + esc(t.id) + '"' + (t.approve ? ' checked' : '') + '><span>The leader approves every move</span></label><div class="btns"><button type="button" class="btn btn-ghost btn-sm" data-team-task-rm="' + esc(t.id) + '">Remove task</button></div></div></details>' : '';
        return '<li class="kan-card' + (t.pending ? ' is-pending' : '') + '" data-task-card="' + esc(t.id) + '"' + (may ? ' draggable="true"' : '') + '><p class="kan-t">' + esc(t.title) + '</p>' +
          (who(t).length ? '<div class="small">' + peopleHtml(team, t) + '</div>' : '<p class="small soft">Nobody yet</p>') +
          '<p class="small soft">' + (t.due ? 'Due ' + esc(fmtDate(t.due)) : '') + (t.approve ? (t.due ? ' · ' : '') + 'Leader approves moves' : '') + '</p>' + pend + moves + edit + '</li>';
      };
      var cols = TASK_ORDER.map(function (st) {
        var here = list.filter(function (t) { return t.status === st; });
        return '<section class="kan-col" data-kan="' + st + '"><h3>' + esc(TASK[st]) + ' <span class="soft">' + here.length + '</span></h3><ol class="kan-list">' + here.map(card).join('') + '</ol></section>';
      }).join('');
      var add = r === 'leader' ? '<form class="team-add" data-team-task-form><h3>Add a task</h3><label class="f"><span>Task</span><input type="text" name="title" maxlength="200" placeholder="For example: book the ethics committee meeting"></label><div class="f-row"><label class="f"><span>Responsible</span><select name="assignee"><option value="">Nobody yet</option>' + people(team).map(function (m) { return '<option value="' + esc(m.id) + '">' + esc(m.name) + '</option>'; }).join('') + '</select></label><label class="f"><span>Due</span><input type="date" name="due"></label></div><label class="f-check"><input type="checkbox" name="approve"><span>The leader approves every move of this task</span></label><div class="btns"><button type="submit" class="btn btn-dark btn-sm">Add task</button></div><p class="small soft">Add helpers, checkers and their jobs with Edit on the card.</p></form>'
        : '<p class="small soft">Move the tasks you are on with Move to, or drag them. On a task that needs approval, the move waits for the leader.</p>';
      return top + '<div class="kanban">' + cols + '</div>' + add;
    }
    function talk(r) {
      var keys = DATA.pw[team.pathway];
      var list = team.comments.slice().reverse().slice(0, 100).map(function (c) {
        return '<li class="team-c' + (c.expert ? ' is-expert' : '') + '"><p class="small"><strong>' + esc(nameOf(team, c.by)) + '</strong>' + (c.expert ? ' <span class="role-chip r-supervisor">Expert note</span>' : '') + (c.step ? ' on <a href="' + esc(stepHref(c.step)) + '">' + esc(DATA.title[c.step] || c.step) + '</a>' : '') + ' <span class="soft">' + esc(fmtDate(c.at)) + '</span></p><p>' + esc(c.text).replace(/\n/g, '<br>') + '</p></li>';
      }).join('');
      var form = me ? '<form class="team-add" data-team-comment-form><label class="f"><span>Write to the team</span><textarea name="text" rows="3" maxlength="2000"></textarea></label><div class="f-row"><label class="f"><span>About</span><select name="step"><option value="">The whole project</option>' + keys.map(function (k) { return '<option value="' + esc(k) + '">' + esc(cap(DATA.title[k])) + '</option>'; }).join('') + '</select></label>' + (r === 'supervisor' ? '<label class="f-check"><input type="checkbox" name="expert"><span>Pin as an expert note</span></label>' : '') + '</div><div class="btns"><button type="submit" class="btn btn-dark btn-sm">Post</button></div></form>' : '';
      var acts = team.activity.slice().reverse().slice(0, 40).map(function (x) { return '<li><span class="soft small">' + esc(fmtDate(x.at)) + '</span> ' + esc(nameOf(team, x.by)) + ' ' + esc(x.text) + '</li>'; }).join('');
      return form + (list ? '<ol class="team-comments">' + list + '</ol>' : '<p class="soft">No messages yet.</p>') + '<details class="team-activity"><summary>Everything that happened</summary><ol class="team-log">' + acts + '</ol></details>';
    }
    function peoplePanel(r) {
      var rows = people(team).map(function (m) {
        var ctl = r === 'leader' ? '<label class="f inline"><span class="sr">Role of ' + esc(m.name) + '</span><select data-team-role="' + esc(m.id) + '">' + ROLES.map(function (x) { return '<option value="' + x + '"' + (m.role === x ? ' selected' : '') + '>' + ROLE_NAME[x] + '</option>'; }).join('') + '</select></label><button type="button" class="btn btn-line btn-sm" data-team-invite="' + esc(m.id) + '">Invite code</button>' + (m.id !== me ? '<button type="button" class="btn btn-ghost btn-sm" data-team-rm="' + esc(m.id) + '">Remove</button>' : '') : roleChip(m.role);
        return '<li class="team-person"><div><strong>' + esc(m.name) + '</strong>' + (m.id === me ? ' <span class="soft small">(you)</span>' : '') + (m.title ? '<span class="small soft"> · ' + esc(m.title) + '</span>' : '') + '</div><div class="team-person-ctl">' + ctl + '</div></li>';
      }).join('');
      var add = r === 'leader' ? '<form class="team-add" data-team-member-form><h3>Add someone</h3><div class="f-row"><label class="f"><span>Name</span><input type="text" name="name" maxlength="80" autocomplete="off"></label><label class="f"><span>Role</span><select name="role"><option value="member">Member</option><option value="supervisor">Supervisor</option><option value="leader">Leader</option></select></label></div><label class="f"><span>Title (optional)</span><input type="text" name="title" maxlength="80" placeholder="For example: Consultant cardiologist, or 5th-year student"></label><div class="btns"><button type="submit" class="btn btn-dark btn-sm">Add</button></div><p class="small soft">Then press Invite code next to their name and send it to them. Opening it on their device puts them in the team as that person.</p></form>' : '';
      var whatCan = DATA.roles.map(function (x) { return '<div class="team-role-card' + (x.id === r ? ' is-you' : '') + '"><p>' + roleChip(x.id) + (x.id === r ? ' <span class="small soft">You</span>' : '') + '</p><p class="small soft">' + esc(x.who) + '</p><ul class="ticks small">' + x.can.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><ul class="ticks crosses small">' + x.cannot.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>'; }).join('');
      return '<ul class="team-people">' + rows + '</ul>' + add + '<div class="tool-code"><textarea readonly aria-label="Invite code"></textarea></div><h3>What each role can do</h3><div class="team-roles">' + whatCan + '</div>';
    }
    function share(r) {
      if (store().online) return '<p>Your team is online. Everyone in it sees the same work as soon as it is saved.</p><p class="small soft">To bring someone in, the leader makes a join link on the <a href="' + (window.RS_ACCOUNT_URL || '../account/') + '">Account page</a> and sends it. A member link works for 30 people, a supervisor link once, both for 14 days.</p>';
      return '<p>Until sign-in is connected, the team lives in each person\'s browser. Share it like this:</p><ol class="prose small"><li><strong>Send the team file</strong> to your team (WhatsApp, email, a shared Drive folder).</li><li><strong>Each person opens it</strong> on this page with Open a team file. Their copy and yours are merged, so nobody loses work.</li><li><strong>After working</strong>, they send their file back and the leader opens it to merge.</li></ol>' +
        '<div class="btns"><button type="button" class="btn btn-dark btn-sm" data-team-export>' + (framed ? 'Copy the team file' : 'Download the team file') + '</button><button type="button" class="btn btn-line btn-sm" data-team-code>Copy a team code</button></div>' +
        '<p class="small soft">Anyone with the file or code can read the team\'s work and pick any name in it. Do not put patient details in the team.</p>' +
        '<div class="tool-code"><textarea readonly aria-label="Team file"></textarea></div>' +
        '<h3>Leave this team on this device</h3><p class="small soft">Removes the team from this browser only. Download the team file first if you want to keep it.</p><div class="btns"><button type="button" class="btn btn-line btn-sm" data-team-forget>Remove from this browser</button></div>';
    }
    var cap = function (s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
    var stepHref = function (k) { var p = DATA.pathways.filter(function (x) { return x.base === k.split('/')[0]; })[0]; var s = p && p.steps.filter(function (x) { return x.key === k; })[0]; return s ? s.href : '#'; };

    // ---- events
    root.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.matches('[data-team-create]')) {
        e.preventDefault();
        var o = {}; $$('[name]', f).forEach(function (el) { o[el.name] = el.value; });
        if (!String(o.name || '').trim() || !String(o.you || '').trim()) { say(root, 'Type a team name and your name.', true); return; }
        var made = store().create ? null : newTeam(o);
        (made ? store().save(made.team).then(function () { return made; }) : store().create(o)).then(function (m) { setActive(m.team.id); setMe(m.team.id, m.me); f.reset(); tab = 'people'; return load(); }, function (err) { say(root, (err && err.message) || 'The team could not be made.', true); return Promise.reject(err); }).then(function () { say(root, 'Team made. Add your members, then send each one their invite code.'); });
        return;
      }
      if (f.matches('[data-team-join]') && store().join) {
        e.preventDefault();
        store().join($('textarea', f).value).then(function (m) { f.reset(); setActive(m.team); tab = 'board'; return load(); }).then(function () { say(root, 'You joined ' + (team ? team.name : 'the team') + '.'); }, function (err) { say(root, err.message, true); });
        return;
      }
      if (f.matches('[data-team-join]')) {
        e.preventDefault();
        var got = readShared($('textarea', f).value);
        if (typeof got === 'string') { say(root, got, true); return; }
        bringIn(got).then(function (res) { f.reset(); tab = 'board'; return load().then(function () { say(root, res.merged ? 'Merged the new changes into your copy of ' + res.team.name + '.' : 'You joined ' + res.team.name + '.'); }); });
        return;
      }
      if (!team) return;
      e.preventDefault();
      var v = function (n) { var el = $('[name="' + n + '"]', f); return el ? (el.type === 'checkbox' ? el.checked : el.value) : ''; };
      if (f.matches('[data-team-member-form]')) { if (doAct('addMember', { name: v('name'), role: v('role'), title: v('title') }, 'Added. Press Invite code next to their name to send it.')) f.reset(); }
      else if (f.matches('[data-team-task-form]')) { var pp = {}; if (v('assignee')) pp[v('assignee')] = { role: 'responsible', job: '' }; doAct('addTask', { title: v('title'), people: pp, due: v('due'), approve: !!v('approve') }, 'Task added.'); }
      else if (f.matches('[data-team-comment-form]')) doAct('comment', { text: v('text'), step: v('step') || null, expert: !!v('expert') }, 'Posted.');
    });
    root.addEventListener('change', function (e) {
      var el = e.target;
      if (el.matches('[data-team-file]')) {
        var file = el.files && el.files[0];
        if (!file) return;
        var fr = new FileReader();
        fr.onload = function () { var got = readShared(fr.result); el.value = ''; if (typeof got === 'string') { say(root, got, true); return; } bringIn(got).then(function (res) { tab = 'board'; return load().then(function () { say(root, res.merged ? 'Merged the file into your copy of ' + res.team.name + '.' : 'Opened ' + res.team.name + '. Pick your name at the top.'); }); }); };
        fr.readAsText(file);
        return;
      }
      if (el.matches('[data-team-pick]')) { setActive(el.value); load(); return; }
      if (!team) return;
      if (el.matches('[data-team-me]')) { setMe(team.id, el.value); me = el.value; render(); say(root, el.value ? 'You are ' + nameOf(team, me) + ' on this device.' : ''); return; }
      if (el.matches('[data-team-design]')) doAct('setDesign', { design: el.value }, 'Study design saved.');
      else if (el.matches('[data-team-due]')) doAct('setDue', { step: el.getAttribute('data-team-due'), due: el.value }, 'Due date saved.');
      else if (el.matches('[data-task-move]')) { if (el.value) moveTask(el.getAttribute('data-task-move'), el.value); }
      else if (el.matches('[data-task-approve]')) doAct('taskApproval', { task: el.getAttribute('data-task-approve'), approve: el.checked }, el.checked ? 'Moves of this task now wait for your approval.' : 'Anyone on this task can move it now.');
      else if (el.matches('[data-team-role]')) { if (!doAct('setRole', { member: el.getAttribute('data-team-role'), role: el.value }, 'Role changed.')) render(); }
    });
    root.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('button');
      if (!b || !team) return;
      if (b.hasAttribute('data-team-tab')) { tab = b.getAttribute('data-team-tab'); render(); return; }
      if (b.hasAttribute('data-pp-save')) { var box = b.closest('[data-pp]'), id = box.getAttribute('data-pp-id'); if (box.getAttribute('data-pp') === 'step') doAct('assign', { step: id, people: readPicker(box) }, 'Saved who does what.'); else doAct('taskPeople', { task: id, people: readPicker(box) }, 'Saved who does what.'); return; }
      if (b.hasAttribute('data-task-decide')) { var ok = b.getAttribute('data-task-decide') === '1'; doAct('decideTask', { task: b.getAttribute('data-task-id'), ok: ok }, ok ? 'Approved the move.' : 'Declined the move.'); return; }
      var step = b.closest('[data-step]');
      if (b.hasAttribute('data-team-step')) { stepAction(team, me, b.getAttribute('data-team-step'), step ? step.getAttribute('data-step') : '', function (res, msg, what, args) { if (typeof res === 'string') say(root, res, true); else save(msg, what, args); }); return; }
      if (b.hasAttribute('data-team-review')) { var fm = b.closest('[data-review-for]'); doAct('review', { step: fm.getAttribute('data-review-for'), decision: b.getAttribute('data-team-review'), note: $('[data-review-note]', fm).value, score: $('[data-review-score]', fm).value }, b.getAttribute('data-team-review') === 'approved' ? 'Approved.' : 'Sent back with your note.'); return; }
      if (b.getAttribute('data-team-act') === 'signOff') { doAct('signOff', { note: ($('[data-team-signoff-note]', app) || {}).value || '' }, 'Signed off.'); return; }
      if (b.hasAttribute('data-team-task-rm')) { doAct('removeTask', { task: b.getAttribute('data-team-task-rm') }, 'Task removed.'); return; }
      if (b.hasAttribute('data-team-rm')) { twice(b, 'Press again to remove', function () { doAct('removeMember', { member: b.getAttribute('data-team-rm') }, 'Removed.'); }); return; }
      if (b.hasAttribute('data-team-invite') && store().invite) { var who2 = b.getAttribute('data-team-invite'); store().invite(team.id, who2).then(function (code) { copyOut(code, root, 'Invite code for ' + nameOf(team, who2) + ' copied. It works once, for 14 days.'); }, function (err) { say(root, err.message, true); }); return; }
      if (b.hasAttribute('data-team-invite')) { var mid = b.getAttribute('data-team-invite'); copyOut(inviteCode(team, mid), root, 'Invite code for ' + nameOf(team, mid) + ' copied. Send it to them; they paste it under Join a team.'); return; }
      if (b.hasAttribute('data-team-export')) {
        var text = JSON.stringify({ researchstepsTeam: team }, null, 1);
        if (framed) copyOut(text, root, 'Team file copied. Paste it into a .json file or a message.');
        else { download('researchsteps-team-' + team.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase().replace(/^-|-$/g, '') + '.json', text); say(root, 'Team file downloaded.'); }
        return;
      }
      if (b.hasAttribute('data-team-code')) { copyOut(inviteCode(team, ''), root, 'Team code copied. Whoever pastes it under Join a team gets this team and picks their name.'); return; }
      if (b.hasAttribute('data-team-forget')) { twice(b, 'Press again to remove it from this browser', function () { var id = team.id; store().remove(id).then(function () { setMe(id, ''); setActive(''); team = null; return load(); }).then(function () { say(root, 'Removed from this browser.'); }); }); }
    });
    root.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-task-card]'); if (!c || !e.dataTransfer) return; e.dataTransfer.setData('text/plain', 'rstask:' + c.getAttribute('data-task-card')); e.dataTransfer.effectAllowed = 'move'; });
    root.addEventListener('dragover', function (e) { var col = e.target.closest && e.target.closest('[data-kan]'); if (col) { e.preventDefault(); col.classList.add('is-over'); } });
    root.addEventListener('dragleave', function (e) { var col = e.target.closest && e.target.closest('[data-kan]'); if (col && !col.contains(e.relatedTarget)) col.classList.remove('is-over'); });
    root.addEventListener('drop', function (e) {
      var col = e.target.closest && e.target.closest('[data-kan]');
      if (!col || !team || !e.dataTransfer) return;
      e.preventDefault(); col.classList.remove('is-over');
      var got = e.dataTransfer.getData('text/plain') || '';
      if (got.indexOf('rstask:') === 0) moveTask(got.slice(7), col.getAttribute('data-kan'));
    });
    function twice(b, label, fn) {
      if (!b.hasAttribute('data-armed')) { var t = b.textContent; b.setAttribute('data-armed', t); b.textContent = label; setTimeout(function () { if (b.hasAttribute('data-armed')) { b.textContent = b.getAttribute('data-armed'); b.removeAttribute('data-armed'); } }, 4000); return; }
      b.removeAttribute('data-armed'); fn();
    }
    return load();
  }

  // Buttons for one step, shown on the team page and on the step's own page.
  function stepButtons(team, me, key, r) {
    var st = stepOf(team, key), out = [];
    if (!me) return '';
    var mine = can.workOn(team, me, key);
    if (mine && (st.status === 'todo' || st.status === 'changes')) out.push(['start', st.status === 'changes' ? 'Work on the changes' : 'Start', 'btn-line']);
    if (mine && (st.status === 'doing' || st.status === 'changes' || st.status === 'todo') && hasSupervisor(team)) out.push(['submit', 'Send for review', 'btn-dark']);
    if (r === 'leader' && !hasSupervisor(team) && st.status !== 'done') out.push(['markDone', 'Mark done', 'btn-dark']);
    if (r === 'supervisor' && (st.status === 'approved' || st.status === 'done')) out.push(['reopen', 'Reopen', 'btn-ghost']);
    if (r === 'supervisor' && st.status === 'review') out.push(['goReview', 'Review it', 'btn-dark']);
    return out.map(function (x) { return '<button type="button" class="btn ' + x[2] + ' btn-sm" data-team-step="' + x[0] + '">' + esc(x[1]) + '</button>'; }).join('');
  }
  // Send for review attaches this person's written work for the step from the step's subtask boxes.
  function stepAction(team, me, what, key, done) {
    if (what === 'goReview') { var a = $('[data-team-link]'); if (a) location.href = a.getAttribute('href') + '#reviews'; else done('Open the Reviews tab.'); return; }
    var args = { step: key };
    if (what === 'submit') {
      // The written work is what this person typed in the step's subtask boxes (rs.sub), one line per subtask.
      var sub = (lget('rs.sub', {}) || {})[key] || {}, ids = ((window.RS_FIT || {}).subs || {})[key] || Object.keys(sub), lines = [];
      ids.forEach(function (id, j) { var m = sub[id]; if (m && m.t && String(m.t).trim()) lines.push((j + 1) + '. ' + String(m.t).trim()); });
      args.work = { text: lines.join('\n'), link: '' };
    }
    var res = act(team, me, what, args);
    done(res, { start: 'Started.', submit: 'Sent for review' + (args.work && (args.work.text || args.work.link) ? ' with your written work attached.' : '. Write your work in the subtask boxes on the step page to attach it next time.'), markDone: 'Marked done.', reopen: 'Reopened.' }[what] || 'Saved.', what, args);
  }

  // ---------------------------------------------------------------- the box on each step page
  function stepBox(box) {
    var key = box.getAttribute('data-team-step-box');
    if (!DATA) DATA = { title: {}, pw: {} };
    DATA.title[key] = box.getAttribute('data-team-title') || key;
    var id = active();
    if (!id) return;
    store().load(id).then(function (team) {
      if (!team) return;
      var me = meOf(team), r = roleOf(team, me);
      meNow = me;
      var paint = function () {
        var st = stepOf(team, key), kind = fitKind(team, key);
        var revs = team.reviews.filter(function (v) { return v.step === key; });
        var last = revs[revs.length - 1];
        var notes = team.comments.filter(function (c) { return c.step === key && c.expert; });
        box.hidden = false;
        $('[data-team-box-body]', box).innerHTML =
          '<p class="team-box-line"><strong>' + esc(team.name) + '</strong> ' + chip(st.status) + (kind === 'skip' ? ' <span class="fit-chip">Your team\'s design skips this step</span>' : '') + '</p>' +
          (who(st).length ? '<div class="small">' + peopleHtml(team, st) + '</div>' : '<p class="small soft">Not given to anyone yet</p>') +
          '<p class="small soft">' + (st.due ? 'Due ' + esc(fmtDate(st.due)) + ' · ' : '') + (me ? 'You are ' + esc(nameOf(team, me)) + ', ' + ROLE_NAME[r] + (onIt(st, me) ? ', ' + PART[onIt(st, me)] + ' on this step' : '') : 'Pick your name on the team page') + '</p>' +
          (last ? '<p class="team-box-rev">' + chip(last.decision) + ' ' + esc(nameOf(team, last.by)) + (last.score != null ? ', ' + last.score + '/100' : '') + (last.note ? ': ' + esc(last.note) : '') + '</p>' : '') +
          notes.map(function (n) { return '<p class="team-box-note"><span class="role-chip r-supervisor">Expert note</span> ' + esc(n.text) + ' <span class="soft small">' + esc(nameOf(team, n.by)) + '</span></p>'; }).join('') +
          '<div class="btns">' + stepButtons(team, me, key, r) + '</div>';
      };
      paint();
      box.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('[data-team-step]');
        if (!b) return;
        stepAction(team, me, b.getAttribute('data-team-step'), key, function (res, msg, what, args) {
          if (typeof res === 'string') { say(box, res, true); return; }
          persist(team, what, args).then(function (t) { if (t) team = t; paint(); say(box, msg); }, function (err) { say(box, (err && err.message) || 'That could not be saved.', true); });
        });
      });
    });
  }

  window.RS_TEAM = { parts: PART, taskStatuses: TASK, act: act, newTeam: newTeam, merge: merge, clean: clean, readShared: readShared, inviteCode: inviteCode, LocalStore: LocalStore, statuses: STATUS };
  var page = $('[data-team]');
  window.RS_TEAM.ready = page ? teamPage(page) : Promise.resolve();
  $$('[data-team-step-box]').forEach(stepBox);
})();
