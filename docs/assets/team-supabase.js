/* researchsteps. teams on Supabase: the database store for assets/team.js.
   Not used by any page yet. To switch it on (see backend/README.md):
     1. run backend/supabase/schema.sql in Supabase and add "rs" to the exposed schemas;
     2. add sign-in (Supabase Auth) to the site;
     3. on the team and step pages, load supabase-js, then this file, then team.js, with
        window.RS_CONFIG = { supabaseUrl: '…', supabaseAnonKey: '…' } (the public anon key, never the service key).
   Every change runs as one database function that checks the person's role again, so the rules cannot be skipped
   by editing the page. */
(function () {
  'use strict';
  var cfg = window.RS_CONFIG || {};
  var make = window.supabase && window.supabase.createClient;
  var client = window.RS_SUPABASE || (make && cfg.supabaseUrl && cfg.supabaseAnonKey ? make(cfg.supabaseUrl, cfg.supabaseAnonKey, { db: { schema: 'rs' } }) : null);
  if (!client) return;

  var call = function (fn, args) {
    return client.rpc(fn, args).then(function (res) {
      if (res.error) throw new Error(res.error.message || 'The database said no.');
      return res.data;
    });
  };
  var dateOrNull = function (v) { return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null; };
  // The page's change names, mapped to the database functions in schema.sql.
  var map = {
    addMember: function (t, a) { return call('add_member', { p_team: t, p_name: a.name, p_role: a.role, p_title: a.title || '' }); },
    setRole: function (t, a) { return call('set_role', { p_team: t, p_member: a.member, p_role: a.role }); },
    removeMember: function (t, a) { return call('remove_member', { p_team: t, p_member: a.member }); },
    setDesign: function (t, a) { return call('update_team', { p_team: t, p_name: null, p_project: null, p_design: a.design || '' }); },
    rename: function (t, a) { return call('update_team', { p_team: t, p_name: a.name, p_project: a.project || '', p_design: null }); },
    assign: function (t, a) { return call('assign_step', { p_team: t, p_key: a.step, p_people: a.people || {} }); },
    setDue: function (t, a) { return call('set_due', { p_team: t, p_key: a.step, p_due: dateOrNull(a.due) }); },
    start: function (t, a) { return call('start_step', { p_team: t, p_key: a.step }); },
    submit: function (t, a) { var w = a.work || {}; return call('submit_step', { p_team: t, p_key: a.step, p_text: w.text || '', p_link: w.link || '', p_note: a.note || '' }); },
    markDone: function (t, a) { return call('mark_done', { p_team: t, p_key: a.step }); },
    review: function (t, a) { var sc = a.score === '' || a.score == null ? null : Math.round(+a.score); return call('review_step', { p_team: t, p_key: a.step, p_decision: a.decision, p_note: a.note || '', p_score: isFinite(sc) ? sc : null }); },
    reopen: function (t, a) { return call('reopen_step', { p_team: t, p_key: a.step }); },
    signOff: function (t, a) { return call('sign_off', { p_team: t, p_needed: a.needed || [], p_note: a.note || '' }); },
    comment: function (t, a) { return call('add_comment', { p_team: t, p_key: a.step || '', p_body: a.text, p_expert: !!a.expert }); },
    addTask: function (t, a) { return call('add_task', { p_team: t, p_title: a.title, p_people: a.people || {}, p_due: dateOrNull(a.due), p_needs_approval: !!a.approve }); },
    taskPeople: function (t, a) { return call('set_task_people', { p_task: a.task, p_people: a.people || {} }); },
    taskApproval: function (t, a) { return call('set_task_approval', { p_task: a.task, p_needs: !!a.approve }); },
    moveTask: function (t, a) { return call('move_task', { p_task: a.task, p_to: a.to }); },
    decideTask: function (t, a) { return call('decide_task', { p_task: a.task, p_ok: !!a.ok }); },
    removeTask: function (t, a) { return call('remove_task', { p_task: a.task }); }
  };

  window.RS_TEAM_STORE = {
    online: true,
    list: function () { return call('my_teams', {}).then(function (rows) { return rows || []; }); },
    load: function (id) { return call('get_team', { p_team: id }); },
    act: function (teamId, what, args) { return map[what] ? map[what](teamId, args) : Promise.reject(new Error('Unknown change.')); },
    create: function (o) { return call('create_team', { p_name: o.name, p_project: o.project || '', p_pathway: o.pathway || 'journey', p_my_name: o.you, p_my_role: o.role || 'leader', p_my_title: o.title || '' }); },
    invite: function (teamId, memberId) { return call('create_invite', { p_team: teamId, p_member: memberId }); },
    join: function (code) { return call('join_team', { p_code: String(code || '').trim() }); },
    save: function () { return Promise.reject(new Error('Team files are not used once the team is online.')); },
    remove: function () { return Promise.resolve(); }
  };
})();
