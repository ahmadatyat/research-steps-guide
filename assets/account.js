/* researchsteps: the Account page (sign in, projects, the one-time import, join links, leave and delete)
   and the Join page (join a project from a link). Uses window.RS_CLOUD_API from assets/cloud.js. */
(function () {
  'use strict';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var C = window.RS_CLOUD_API;
  var ROLE = { leader: 'Leader', member: 'Member', supervisor: 'Supervisor' };
  var acct = $('[data-acct]'), join = $('[data-join]');
  if (!acct && !join) return;
  var root = acct || join;
  // Messages show next to what was pressed: the status line in the same card, or the page's main one.
  var near = null;
  root.addEventListener('click', function (e) { near = e.target; }, true);
  root.addEventListener('submit', function (e) { near = e.target; }, true);
  var say = function (text, bad) {
    var card = near && near.closest && near.closest('section, form'), s = (card && $('[data-acct-status]', card)) || $('[data-acct-status]', root);
    $$('[data-acct-status]', root).forEach(function (x) { if (x !== s) x.textContent = ''; });
    if (s) { s.textContent = text || ''; s.classList.toggle('bad', !!bad); }
  };
  var show = function (name) { $$('[data-acct-state]', root).forEach(function (el) { el.hidden = el.getAttribute('data-acct-state') !== name; }); };
  var nameOf = function (u) { var m = (u && u.user_metadata) || {}; return String(m.full_name || m.name || (u && u.email ? u.email.split('@')[0] : '') || '').slice(0, 80); };
  var copy = function (text, done) {
    var box = $('[data-acct-link-box]', root), ta = box && $('textarea', box);
    if (ta) { ta.value = text; box.classList.add('open'); }
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { say(done); }, function () { say('Select the link below and copy it.'); if (ta) { ta.focus(); ta.select(); } }); return; } } catch (e) {}
    say('Select the link below and copy it.'); if (ta) { ta.focus(); ta.select(); }
  };
  var joinUrl = function (code) { var a = document.createElement('a'); a.href = root.getAttribute('data-join-url'); return a.href + '#' + code; };

  if (!C || !C.on) { show('off'); return; }

  $$('[data-acct-signin]', root).forEach(function (b) { b.addEventListener('click', function () { say('Opening Google…'); C.signIn(); }); });
  $$('[data-acct-signout]', root).forEach(function (b) { b.addEventListener('click', function () { C.signOut().then(function () { say('Signed out. Your project work is kept online; this browser shows the work from before you signed in.'); }); }); });

  // ---------------------------------------------------------------- the Account page
  var projects = [];
  function paintAccount() {
    var u = C.user();
    if (!u) { show('out'); return Promise.resolve(); }
    show('in');
    $('[data-acct-name]', root).textContent = nameOf(u) || 'You';
    $('[data-acct-email]', root).textContent = u.email || '';
    var you = $('[data-acct-new] [name="you"]', root);
    if (you && !you.value) you.value = nameOf(u);
    var ik = $('[data-acct-import] [name="you"]', root);
    if (ik && !ik.value) ik.value = nameOf(u);
    return C.call('my_projects', {}).then(function (list) {
      projects = list || [];
      var a = C.active();
      var rows = projects.map(function (p) {
        var on = a && a.id === p.id;
        return '<li class="acct-proj' + (on ? ' on' : '') + '"><div><strong>' + esc(p.name) + '</strong> <span class="role-chip r-' + esc(p.role) + '">' + ROLE[p.role] + '</span>' + (p.project ? '<p class="small soft">' + esc(p.project) + '</p>' : '') + '</div>' +
          (on ? '<span class="small">Working on this</span>' : '<button type="button" class="btn btn-line btn-sm" data-acct-use="' + esc(p.id) + '">Work on this</button>') + '</li>';
      });
      rows.push('<li class="acct-proj' + (a ? '' : ' on') + '"><div><strong>Just this browser</strong><p class="small soft">Your own work, kept only on this device.</p></div>' + (a ? '<button type="button" class="btn btn-ghost btn-sm" data-acct-use="">Use this</button>' : '<span class="small">Working on this</span>') + '</li>');
      $('[data-acct-projects]', root).innerHTML = rows.join('');
      var imp = $('[data-acct-import]', root);
      if (imp) imp.hidden = !(!a && Object.keys(C.readRows()).length && !localStorage.getItem('rs.cloud.imported.' + u.id));
      var mine = a && projects.filter(function (p) { return p.id === a.id; })[0];
      $('[data-acct-links]', root).hidden = !(mine && mine.role === 'leader');
      $('[data-acct-leave]', root).hidden = !mine;
      $('[data-acct-delete]', root).hidden = !(mine && mine.role === 'leader');
      $$('[data-acct-project-name]', root).forEach(function (el) { el.textContent = mine ? mine.name : ''; });
    }, function (e) { say(e.message, true); });
  }

  if (acct) {
    document.addEventListener('rs:cloud', function () { paintAccount(); });
    acct.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-acct-use')) {
        var id = b.getAttribute('data-acct-use'), p = projects.filter(function (x) { return x.id === id; })[0] || null;
        C.use(p).then(function () { say(p ? 'Now working on ' + p.name + '. Every step page and tool shows its work.' : 'Now working on your own work in this browser.'); paintAccount(); });
        return;
      }
      if (b.hasAttribute('data-acct-mklink')) {
        var role = b.getAttribute('data-acct-mklink'), a = C.active();
        C.call('create_link', { p_team: a.id, p_role: role }).then(function (code) {
          copy(joinUrl(code), (role === 'supervisor' ? 'Supervisor link' : 'Member link') + ' copied. Send it to ' + (role === 'supervisor' ? 'your supervisor. It works once' : 'your team. It works for 30 people') + ', for 14 days.');
        }, function (err) { say(err.message, true); });
        return;
      }
      if (b.hasAttribute('data-acct-stoplinks')) {
        if (!RS.armed(b)) return;
        C.call('stop_links', { p_team: C.active().id }).then(function () { say('All join links for this project stopped working.'); }, function (err) { say(err.message, true); });
        return;
      }
      if (b.hasAttribute('data-acct-leave-go')) {
        if (!RS.armed(b)) return;
        var a2 = C.active();
        C.call('leave_team', { p_team: a2.id }).then(function () { return C.use(null); }).then(function () { say('You left ' + a2.name + '.'); paintAccount(); }, function (err) { say(err.message, true); });
        return;
      }
    });
    acct.addEventListener('submit', function (e) {
      var f = e.target; e.preventDefault();
      var val = function (n) { var el = f.elements[n]; return el ? String(el.value || '').trim() : ''; };
      if (f.hasAttribute('data-acct-new') || f.hasAttribute('data-acct-import')) {
        var importing = f.hasAttribute('data-acct-import');
        if (!val('name') || !val('you')) { say('Type the project name and your name.', true); return; }
        C.call('create_team', { p_name: val('name'), p_project: val('question'), p_pathway: val('pathway') || 'journey', p_my_name: val('you'), p_my_role: 'leader', p_my_title: '' }).then(function (m) {
          var p = { id: m.team, name: val('name'), role: 'leader' };
          if (importing) { try { localStorage.setItem('rs.cloud.imported.' + C.user().id, '1'); } catch (x) {} return C.importInto(p).then(function () { return p; }); }
          return C.use(p).then(function () { return p; });
        }).then(function (p) {
          f.reset();
          say(importing ? 'Your work is now in ' + p.name + ' and saved online. A copy also stays in this browser.' : p.name + ' is made, and you are its leader. Make a join link below to bring your team in.');
          paintAccount();
        }, function (err) { say(err.message, true); });
        return;
      }
      if (f.hasAttribute('data-acct-delete-form')) {
        var a = C.active();
        C.call('delete_team', { p_team: a.id, p_name: val('confirm') }).then(function () { return C.use(null); }).then(function () { f.reset(); say(a.name + ' was deleted, with all its work.'); paintAccount(); }, function (err) { say(err.message, true); });
        return;
      }
      if (f.hasAttribute('data-acct-me-form')) {
        C.call('delete_me', { p_confirm: val('confirm') }).then(function () { return C.signOut(); }).then(function () { f.reset(); say('Your account is deleted. The work in this browser is still here.'); }, function (err) { say(err.message, true); });
      }
    });
    if (document.readyState !== 'loading') paintAccount(); else document.addEventListener('DOMContentLoaded', paintAccount);
  }

  // ---------------------------------------------------------------- the Join page
  if (join) {
    var code = (location.hash || '').replace(/^#/, '').replace(/[^a-f0-9]/gi, '').slice(0, 64);
    try { if (code) sessionStorage.setItem('rs.join.code', code); else code = sessionStorage.getItem('rs.join.code') || ''; } catch (e) {}
    var info = null;
    var paintJoin = function () {
      if (!code) { show('nocode'); return; }
      if (!C.user()) { show('out'); return; }
      C.call('link_info', { p_code: code }).then(function (r) {
        info = r;
        if (!r || !r.ok) { show('bad'); return; }
        show('in');
        $('[data-join-team]', root).textContent = r.name;
        $('[data-join-role]', root).textContent = r.role === 'supervisor' ? 'the supervisor' : 'a member';
        var n = $('[name="you"]', root); if (n && !n.value) n.value = nameOf(C.user());
        if (r.member) { $('[data-join-already]', root).hidden = false; }
      }, function (e) { say(e.message, true); });
    };
    document.addEventListener('rs:cloud', paintJoin);
    join.addEventListener('submit', function (e) {
      e.preventDefault();
      var you = String($('[name="you"]', root).value || '').trim();
      C.call('join_link', { p_code: code, p_name: you }).then(function (r) {
        try { sessionStorage.removeItem('rs.join.code'); } catch (x) {}
        return C.call('my_projects', {}).then(function (list) {
          var p = (list || []).filter(function (x) { return x.id === r.team; })[0];
          return C.use(p).then(function () { return p; });
        });
      }).then(function (p) {
        show('done');
        $('[data-join-done-team]', root).textContent = p ? p.name : 'the project';
      }, function (err) { say(err.message, true); });
    });
    if (document.readyState !== 'loading') paintJoin(); else document.addEventListener('DOMContentLoaded', paintJoin);
  }
})();
