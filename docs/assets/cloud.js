/* researchsteps: accounts and shared saving (work order 01).
   Off unless the build was given a Supabase project (window.RS_CLOUD from assets/cloud-config.js).

   How it works
   * Sign in with Google (Supabase Auth). A project belongs to a team in the database; the page works on one
     project at a time, the "active" project, or on nobody's project ("just this browser").
   * The work of a project lives in the same browser keys as before (rs.sub, rs.topic, rs.tool.*, ...), so the
     step pages and tools do not change. Switching project puts the old project's keys aside (rs.p.<id>) and
     brings the new one's back. Nothing is deleted: the work from before sign-in is kept as rs.p.local.
   * Each piece of work is one row in rs.work with a revision number. A save names the revision it started
     from. When a teammate saved in between, the database refuses and hands back their version; the page merges
     both (merge3 below) and saves again, so nobody's edit is lost.
   * Pulls happen on load, when the tab comes back, and every 20 seconds while it is open. */
(function () {
  'use strict';
  var cfg = window.RS_CLOUD || null;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var ls = window.localStorage;
  var raw = { get: function (k) { try { return ls.getItem(k); } catch (e) { return null; } }, set: null, del: null };
  var jget = function (k, d) { try { var v = JSON.parse(raw.get(k)); return v == null ? d : v; } catch (e) { return d; } };

  // ---------------------------------------------------------------- which browser keys belong to a project
  // Everything else (theme, self-test scores, where the nav was, old local teams) stays with the person.
  var PROJECT_KEY = /^rs\.(sub|topic|work|ailog|design|pico\.search|lit\.saved|tool\.[a-z0-9.-]+)$/;
  var isProjectKey = function (k) { return PROJECT_KEY.test(k || ''); };
  var STEP_KEY = /^(journey|systematic-review)\/[a-z0-9-]{1,60}$/;

  // The browser keys of a project as work rows: rs.sub is split into one row per step.
  function toRows(get) {
    var rows = {};
    for (var i = 0; i < ls.length; i++) {
      var k = ls.key(i);
      if (!isProjectKey(k)) continue;
      var v = get(k);
      if (v == null) continue;
      if (k === 'rs.sub') {
        Object.keys(v || {}).forEach(function (step) { if (STEP_KEY.test(step)) rows['sub/' + step] = v[step]; });
      } else rows[k.slice(3)] = v;
    }
    return rows;
  }
  function readRows() { return toRows(function (k) { return jget(k, null); }); }
  // Writes work rows back into the browser keys (only those named in `rows`; null removes).
  function writeRows(rows) {
    var sub = null;
    Object.keys(rows).forEach(function (key) {
      var v = rows[key];
      if (key.indexOf('sub/') === 0) {
        if (!sub) sub = jget('rs.sub', {}) || {};
        if (v == null || (typeof v === 'object' && !Object.keys(v).length)) delete sub[key.slice(4)]; else sub[key.slice(4)] = v;
      } else if (v == null) raw.del('rs.' + key);
      else raw.set('rs.' + key, JSON.stringify(v));
    });
    if (sub) { if (Object.keys(sub).length) raw.set('rs.sub', JSON.stringify(sub)); else raw.del('rs.sub'); }
  }

  // ---------------------------------------------------------------- merging two people's versions
  var same = function (a, b) { return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b); };
  var isObj = function (x) { return x && typeof x === 'object' && !Array.isArray(x); };
  // base: what both started from; mine: this browser; theirs: what a teammate saved. Keeps both changes.
  // Two different texts in the same box are both kept, one under the other, with the teammate's name.
  function merge3(base, mine, theirs, who) {
    if (same(mine, theirs)) return mine;
    if (same(mine, base)) return theirs;
    if (same(theirs, base)) return mine;
    if (isObj(mine) && isObj(theirs)) {
      var out = {}, b = isObj(base) ? base : {};
      Object.keys(theirs).concat(Object.keys(mine)).forEach(function (k) {
        if (k in out) return;
        var v = merge3(b[k], mine[k], theirs[k], who);
        if (v !== undefined && v !== null) out[k] = v;
      });
      return out;
    }
    if (Array.isArray(mine) && Array.isArray(theirs)) {
      var seen = {}, list = [];
      theirs.concat(mine).forEach(function (x) { var s = JSON.stringify(x); if (!seen[s]) { seen[s] = 1; list.push(x); } });
      return list;
    }
    if (typeof mine === 'string' && typeof theirs === 'string') {
      if (!mine.trim()) return theirs;
      if (!theirs.trim() || theirs.indexOf(mine) !== -1) return theirs.trim() ? theirs : mine;
      if (mine.indexOf(theirs) !== -1) return mine;
      return mine + '\n\n[' + (who || 'A teammate') + ' wrote at the same time:]\n' + theirs;
    }
    if (mine === undefined || mine === null) return theirs;
    return mine; // a tick or a number: the latest change wins
  }

  // ---------------------------------------------------------------- the active project
  // rs.cloud.active: { id, name, role } or null (just this browser).
  var active = function () { var a = jget('rs.cloud.active', null); return a && a.id ? a : null; };
  var slot = function (a) { return 'rs.p.' + (a ? a.id : 'local'); };
  // Puts the current project's keys aside and brings out `next`'s. keepLive: the work now in the browser
  // becomes the new project's work (used once, for the import), and a copy stays as rs.p.local.
  function switchTo(next, keepLive) {
    var cur = active(), keys = [];
    for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (isProjectKey(k)) keys.push(k); }
    var stash = {};
    keys.forEach(function (k) { stash[k] = raw.get(k); });
    if (keepLive) { if (!cur) raw.set('rs.p.local', JSON.stringify(stash)); }
    else {
      raw.set(slot(cur), JSON.stringify(stash));
      keys.forEach(function (k) { raw.del(k); });
      var back = jget(slot(next), {}) || {};
      Object.keys(back).forEach(function (k) { if (isProjectKey(k) && typeof back[k] === 'string') raw.set(k, back[k]); });
    }
    if (next) raw.set('rs.cloud.active', JSON.stringify({ id: next.id, name: next.name, role: next.role }));
    else raw.del('rs.cloud.active');
    // the team page follows the project
    if (next) raw.set('rs.team.active', JSON.stringify(next.id));
  }

  // ---------------------------------------------------------------- sync with the database
  // rs.cloud.base.<id>: { key: { rev, value } } as last seen in the database.
  var baseKey = function (id) { return 'rs.cloud.base.' + id; };
  var client = null, user = null, busy = false, again = false, timer = null, lastErr = '';

  function call(fn, args) {
    return client.rpc(fn, args).then(function (res) {
      if (res.error) { var e = new Error(res.error.message || 'The database said no.'); e.code = res.error.code; throw e; }
      return res.data;
    });
  }
  function emit(keys) {
    try { document.dispatchEvent(new CustomEvent('rs:remote', { detail: { keys: keys } })); } catch (e) {}
    if (window.RS && RS.paint) try { RS.paint(); } catch (e) {}
  }
  function say(text, bad) {
    lastErr = bad ? text : '';
    $$('[data-cloud-sync]').forEach(function (el) { el.textContent = text; el.classList.toggle('bad', !!bad); });
  }

  // Pulls every row of the active project and merges any change into this browser.
  function pull() {
    var a = active();
    if (!client || !user || !a) return Promise.resolve();
    return client.from('work').select('key,value,rev').eq('team_id', a.id).then(function (res) {
      if (res.error) throw new Error(res.error.message);
      if (!active() || active().id !== a.id) return;
      var base = jget(baseKey(a.id), {}) || {}, local = readRows(), changed = {}, dirty = false;
      (res.data || []).forEach(function (row) {
        var b = base[row.key];
        if (b && b.rev === row.rev) return;
        var mine = local[row.key], was = b ? b.value : null, next;
        if (same(mine, was) || mine === undefined) next = row.value;
        else { next = merge3(was, mine, row.value); dirty = true; }
        base[row.key] = { rev: row.rev, value: row.value };
        if (!same(next, mine)) changed[row.key] = next;
      });
      raw.set(baseKey(a.id), JSON.stringify(base));
      var keys = Object.keys(changed);
      if (keys.length) { writeRows(changed); emit(keys); }
      if (dirty) schedule(50);
    });
  }

  // Sends every piece that differs from the database. A refused save merges and tries again.
  function push() {
    var a = active();
    if (!client || !user || !a) return Promise.resolve();
    if (a.role === 'supervisor') return Promise.resolve();
    var base = jget(baseKey(a.id), {}) || {}, local = readRows(), todo = [];
    Object.keys(local).forEach(function (k) { if (!same(local[k], base[k] && base[k].value)) todo.push(k); });
    Object.keys(base).forEach(function (k) { if (!(k in local) && base[k].value != null) todo.push(k); });
    var saveOne = function (key, tries) {
      var b = base[key], mine = key in local ? local[key] : null;
      return call('save_work', { p_team: a.id, p_key: key, p_value: mine, p_rev: b ? b.rev : 0 }).then(function (r) {
        if (r && r.ok) { base[key] = { rev: r.rev, value: mine }; return; }
        // a teammate saved first: merge their version with mine and try again
        var theirs = r ? r.value : null, merged = merge3(b ? b.value : null, mine, theirs, r && r.by);
        base[key] = { rev: r ? r.rev : 0, value: theirs };
        local[key] = merged;
        var w = {}; w[key] = merged; writeRows(w); emit([key]);
        if (tries > 6) throw new Error('Could not save after several tries. It will try again.');
        return saveOne(key, tries + 1);
      }, function (err) {
        if (err.code === '42501') {
          // not allowed (a locked step, or the role changed): put the database's version back
          var w = {}; w[key] = b ? b.value : null; writeRows(w); emit([key]);
          throw err;
        }
        throw err;
      });
    };
    var chain = Promise.resolve(), errors = [];
    todo.forEach(function (k) { chain = chain.then(function () { return saveOne(k, 0); }).then(null, function (e) { errors.push(e.message); }); });
    return chain.then(function () {
      raw.set(baseKey(a.id), JSON.stringify(base));
      if (errors.length) throw new Error(errors[0]);
    });
  }

  function sync() {
    if (!client || !user || !active()) return Promise.resolve();
    if (busy) { again = true; return Promise.resolve(); }
    busy = true; say('Saving…');
    return pull().then(push).then(function () { say('All changes saved.'); }, function (e) { say('Not saved: ' + e.message, true); })
      .then(function () { busy = false; if (again) { again = false; schedule(300); } });
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(sync, ms == null ? 800 : ms); }

  // Every write to a project key schedules a save. Writes made by this file do not.
  raw.set = function (k, v) { try { Storage.prototype.setItem.__rsOrig.call(ls, k, v); } catch (e) {} };
  raw.del = function (k) { try { Storage.prototype.removeItem.__rsOrig.call(ls, k); } catch (e) {} };
  (function wrap() {
    var P = window.Storage && Storage.prototype;
    if (!P) return;
    ['setItem', 'removeItem'].forEach(function (name) {
      var orig = P[name].__rsOrig || P[name];
      var f = function (k) { var r = orig.apply(this, arguments); if (this === ls && isProjectKey(k) && active()) schedule(); return r; };
      f.__rsOrig = orig;
      P[name] = f;
    });
  })();

  // ---------------------------------------------------------------- the public face
  var API = window.RS_CLOUD_API = {
    on: !!cfg,
    merge3: merge3, readRows: readRows, writeRows: writeRows, isProjectKey: isProjectKey,
    active: active, switchTo: switchTo, sync: sync, pull: pull, push: push,
    user: function () { return user; },
    client: function () { return client; },
    call: function (fn, args) { return client ? call(fn, args) : Promise.reject(new Error('Sign in first.')); },
    // Starts work on a project (or on nobody's, with null). Pulls its work at once.
    use: function (p) { var cur = active(); if ((cur && cur.id) === (p && p.id)) return sync(); switchTo(p, false); emit(['*']); return sync(); },
    // The one-time import: the work now in this browser becomes the new project's. A copy stays.
    importInto: function (p) { switchTo(p, true); return sync(); },
    hasLocalWork: function () { var r = active() ? (jget('rs.p.local', null) ? 1 : 0) : Object.keys(readRows()).length; return !!r; },
    signIn: function () {
      if (!client) return;
      try { sessionStorage.setItem('rs.cloud.back', location.href); } catch (e) {}
      return client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split('#')[0].split('?')[0] } });
    },
    signOut: function () {
      if (!client) return Promise.resolve();
      return client.auth.signOut().then(function () { switchTo(null, false); user = null; paintAll(); emit(['*']); });
    },
    lastError: function () { return lastErr; }
  };

  // Account button, the active project chip and the sync line on every page.
  function paintAll() {
    $$('[data-cloud-only]').forEach(function (el) { el.hidden = !cfg; });
    var a = active();
    $$('[data-cloud-who]').forEach(function (el) {
      el.textContent = user ? (a ? a.name : 'Just this browser') : 'Sign in';
    });
    $$('[data-cloud-account]').forEach(function (el) {
      el.classList.toggle('in', !!user);
      el.setAttribute('aria-label', user ? 'Your account and project' + (a ? ': ' + a.name : '') : 'Sign in');
    });
    $$('[data-cloud-project]').forEach(function (el) {
      el.hidden = !(user && a);
      if (a) el.innerHTML = 'Saving to <strong>' + esc(a.name) + '</strong>' + (a.role === 'supervisor' ? ' (you review; you do not edit the work)' : '');
    });
    if (a && a.role === 'supervisor') $$('[data-subs] [data-sub-done], [data-subs] [data-sub-text], [data-subs] [data-sub-owner]').forEach(function (el) { el.disabled = true; });
    try { document.dispatchEvent(new CustomEvent('rs:cloud', { detail: { user: user, active: a } })); } catch (e) {}
  }
  API.paint = paintAll;

  if (!cfg) { if (document.readyState !== 'loading') paintAll(); else document.addEventListener('DOMContentLoaded', paintAll); return; }

  var make = window.supabase && window.supabase.createClient;
  client = window.RS_SUPABASE || (make ? make(cfg.url, cfg.key, { db: { schema: 'rs' }, auth: { flowType: 'pkce', persistSession: true, detectSessionInUrl: true, autoRefreshToken: true } }) : null);
  if (!client) { paintAll(); return; }
  window.RS_SUPABASE = client;

  client.auth.getSession().then(function (res) {
    user = res && res.data && res.data.session ? res.data.session.user : null;
    if (!user && active()) switchTo(null, false), emit(['*']);
    paintAll();
    // after Google sends the person back, return to the page they started from
    try { var back = sessionStorage.getItem('rs.cloud.back'); if (user && back) { sessionStorage.removeItem('rs.cloud.back'); if (back !== location.href && /^https?:/.test(back) && back.indexOf(location.origin) === 0 && /[?&]code=/.test(location.search)) { location.replace(back); return; } } } catch (e) {}
    if (user && active()) {
      // check the person is still in the project, and their role
      call('my_projects', {}).then(function (list) {
        var a = active(), mine = (list || []).filter(function (p) { return a && p.id === a.id; })[0];
        if (!mine) { switchTo(null, false); emit(['*']); paintAll(); return; }
        if (mine.role !== a.role || mine.name !== a.name) { raw.set('rs.cloud.active', JSON.stringify({ id: mine.id, name: mine.name, role: mine.role })); paintAll(); }
        sync();
      }, function () { sync(); });
    }
  });
  client.auth.onAuthStateChange(function (ev, session) {
    var was = user;
    user = session ? session.user : null;
    if (!!was !== !!user) paintAll();
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') sync(); });
  setInterval(function () { if (document.visibilityState !== 'hidden') sync(); }, 20000);
  window.addEventListener('pagehide', function () { if (timer) { clearTimeout(timer); sync(); } });
})();
