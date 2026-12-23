/* researchsteps. project file: save and load to Google Drive, backup file, copy as text, whole-project Claude request.
   Google Drive uses Google's sign-in in the browser (Google Identity Services) and the drive.file permission,
   so the site can only see the files it created. Nothing is sent anywhere until the user presses a button. */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var RS = window.RS;
  var dataEl = $('[data-project-data]');
  if (!RS || !dataEl) return;
  var project = JSON.parse(dataEl.textContent);
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var CID = ((window.RS_CONFIG || {}).googleClientId || '').trim();
  var SCOPE = 'https://www.googleapis.com/auth/drive.file';
  var FOLDER = 'researchsteps', DATA = 'researchsteps-data.json', DOC = 'researchsteps – my project';
  var API = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files';
  var KEY_OK = /^rs\.[a-z0-9._-]+$/i;

  // ---------------------------------------------------------------- the project as data, text and a document
  function bundle() {
    var data = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEY_OK.test(k) && k !== 'rs.theme') data[k] = localStorage.getItem(k); }
    return { app: 'researchsteps', version: 1, saved: new Date().toISOString(), data: data };
  }
  // The copy that a restore replaces is kept until this tab closes, so a wrong file can be undone after the page reloads.
  function keepForUndo() { try { sessionStorage.setItem('rs-before-restore', JSON.stringify(bundle())); } catch (e) {} }
  function restore(b) {
    if (!b || b.app !== 'researchsteps' || !b.data || typeof b.data !== 'object') throw new Error('This is not a researchsteps file.');
    var keep = {};
    Object.keys(b.data).forEach(function (k) {
      var v = b.data[k];
      if (!KEY_OK.test(k) || typeof v !== 'string' || v.length > 500000) return;
      try { JSON.parse(v); keep[k] = v; } catch (e) {}
    });
    var old = [];
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (KEY_OK.test(k) && k !== 'rs.theme') old.push(k); }
    keepForUndo();
    old.forEach(function (k) { localStorage.removeItem(k); });
    Object.keys(keep).forEach(function (k) { localStorage.setItem(k, keep[k]); });
    return Object.keys(keep).length;
  }
  // Each step with its subtasks: ticked or not, the written work and the owner (kept under rs.sub).
  function steps() {
    var subs = RS.store.get('sub', {}) || {};
    var out = [];
    project.forEach(function (pw) {
      var list = pw.steps.map(function (s) {
        var mine = subs[s.key] || {};
        var rows = s.subs.map(function (x, j) { var m = mine[x.id] || {}; return { n: s.n + '.' + (j + 1), t: x.t, done: !!m.d, text: (m.t || '').trim(), owner: (m.o || '').trim() }; });
        return { s: s, f: RS.fraction(s.key), rows: rows, any: rows.some(function (r) { return r.done || r.text || r.owner; }) };
      }).filter(function (x) { return x.any; });
      if (list.length) out.push({ name: pw.name, list: list, total: pw.steps.length });
    });
    return out;
  }
  function stateOf(x) { var n = x.rows.filter(function (r) { return r.done; }).length; return x.f >= 1 ? 'Done' : n + ' of ' + x.rows.length + ' subtasks done'; }
  function asText() {
    var g = steps(), topic = RS.store.get('topic', '');
    if (!g.length) return 'researchsteps project: nothing saved yet.';
    var L = ['researchsteps project, ' + new Date().toISOString().slice(0, 10) + (topic ? '\nTopic: ' + topic : '')];
    g.forEach(function (pw) {
      L.push('\n== ' + pw.name + ' ==');
      pw.list.forEach(function (x) {
        L.push('\nStep ' + x.s.n + ': ' + x.s.title + ' (' + stateOf(x) + '). Output: ' + x.s.output);
        x.rows.forEach(function (r) {
          L.push('  ' + (r.done ? '[x] ' : '[ ] ') + r.n + ' ' + r.t + (r.owner ? ' (owner: ' + r.owner + ')' : ''));
          if (r.text) L.push('      ' + r.text.replace(/\n/g, '\n      '));
        });
      });
    });
    return L.join('\n');
  }
  function asHtml() {
    var g = steps(), topic = RS.store.get('topic', '');
    var h = '<html><head><meta charset="utf-8"><title>' + esc(DOC) + '</title></head><body><h1>' + esc(DOC) + '</h1><p>Saved ' + esc(new Date().toISOString().slice(0, 16).replace('T', ' ')) + ' UTC from researchsteps.' + (topic ? ' Topic: ' + esc(topic) + '.' : '') + '</p>';
    if (!g.length) return h + '<p>Nothing saved yet.</p></body></html>';
    g.forEach(function (pw) {
      h += '<h2>' + esc(pw.name) + '</h2>';
      pw.list.forEach(function (x) {
        h += '<h3>Step ' + esc(x.s.n) + ': ' + esc(x.s.title) + '</h3><p><b>' + esc(stateOf(x)) + '</b>. Output: ' + esc(x.s.output) + '</p><ul>';
        x.rows.forEach(function (r) {
          h += '<li>' + (r.done ? '<b>Done.</b> ' : '') + esc(r.n + ' ' + r.t) + (r.owner ? ' <i>(' + esc(r.owner) + ')</i>' : '') + (r.text ? '<br>' + esc(r.text).replace(/\n/g, '<br>') : '') + '</li>';
        });
        h += '</ul>';
      });
    });
    return h + '</body></html>';
  }

  // ---------------------------------------------------------------- Google Drive
  var box = $('[data-drive]'), status = $('[data-drive-status]'), token = null, tokenAt = 0, client = null;
  var say = function (t, html) { if (html) status.innerHTML = t; else status.textContent = t; };
  function loadGis(cb) {
    if (window.google && google.accounts && google.accounts.oauth2) return cb();
    var s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { say('Could not reach Google. Check your connection, or use a backup file.'); };
    document.head.appendChild(s);
  }
  function withToken(cb) {
    if (token && Date.now() - tokenAt < 50 * 60 * 1000) return cb();
    loadGis(function () {
      if (!client) client = google.accounts.oauth2.initTokenClient({
        client_id: CID, scope: SCOPE,
        callback: function (r) {
          if (!r || r.error || !r.access_token) { say('Google sign-in did not finish' + (r && r.error ? ' (' + r.error + ')' : '') + '. Nothing was saved.'); return; }
          token = r.access_token; tokenAt = Date.now(); client._next && client._next();
        },
        error_callback: function () { say('Google sign-in was closed. Nothing was saved.'); }
      });
      client._next = cb;
      client.requestAccessToken();
    });
  }
  function api(method, url, body, type) {
    var h = { Authorization: 'Bearer ' + token };
    if (type) h['Content-Type'] = type;
    return fetch(url, { method: method, headers: h, body: body }).then(function (r) {
      if (!r.ok) { var e = new Error('Google Drive answered with error ' + r.status + '.'); e.status = r.status; throw e; }
      return r.status === 204 ? null : (/json/.test(r.headers.get('content-type') || '') ? r.json() : r.text());
    });
  }
  var q = function (s) { return s.replace(/\\/g, '\\\\').replace(/'/g, "\\'"); };
  function findOne(query) {
    return api('GET', API + '?q=' + encodeURIComponent(query) + '&spaces=drive&fields=files(id%2Cname%2CwebViewLink)&pageSize=1').then(function (r) { return r && r.files && r.files[0] || null; });
  }
  function folder() {
    return findOne("name='" + q(FOLDER) + "' and mimeType='application/vnd.google-apps.folder' and trashed=false").then(function (f) {
      return f || api('POST', API + '?fields=id', JSON.stringify({ name: FOLDER, mimeType: 'application/vnd.google-apps.folder' }), 'application/json; charset=UTF-8');
    });
  }
  function upload(id, meta, content, type) {
    var b = 'rs' + Math.random().toString(36).slice(2);
    var body = '--' + b + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + JSON.stringify(meta) + '\r\n--' + b + '\r\nContent-Type: ' + type + '\r\n\r\n' + content + '\r\n--' + b + '--';
    return api(id ? 'PATCH' : 'POST', UP + (id ? '/' + id : '') + '?uploadType=multipart&fields=id%2CwebViewLink', body, 'multipart/related; boundary=' + b);
  }
  function save() {
    say('Saving to Google Drive…');
    var fid;
    folder().then(function (f) {
      fid = f.id;
      return findOne("name='" + q(DATA) + "' and '" + q(fid) + "' in parents and trashed=false");
    }).then(function (j) {
      return upload(j && j.id, j ? {} : { name: DATA, parents: [fid], mimeType: 'application/json' }, JSON.stringify(bundle()), 'application/json; charset=UTF-8');
    }).then(function () {
      return findOne("name='" + q(DOC) + "' and '" + q(fid) + "' in parents and mimeType='application/vnd.google-apps.document' and trashed=false");
    }).then(function (d) {
      return upload(d && d.id, d ? {} : { name: DOC, parents: [fid], mimeType: 'application/vnd.google-apps.document' }, asHtml(), 'text/html; charset=UTF-8');
    }).then(function (doc) {
      RS.store.set('drive-saved', new Date().toISOString());
      var t = new Date(), hh = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
      var link = doc && /^https:\/\/docs\.google\.com\//.test(doc.webViewLink || '') ? ' <a href="' + esc(doc.webViewLink) + '" target="_blank" rel="noopener">Open your project document</a>.' : '';
      say('Saved to Google Drive at ' + hh + ', in the researchsteps folder.' + link, true);
    }).catch(function (e) { say((e && e.message) || 'Saving failed.'); });
  }
  var loadBtn = $('[data-drive-load]'), pending = null;
  function load() {
    if (pending) { var b = pending; pending = null; loadBtn.textContent = 'Load from Google Drive'; loadBtn.classList.remove('is-armed'); var n = restore(b); say('Loaded ' + n + ' saved items from Google Drive. Updating the page…'); setTimeout(function () { location.reload(); }, 600); return; }
    say('Looking for your file in Google Drive…');
    folder().then(function (f) { return findOne("name='" + q(DATA) + "' and '" + q(f.id) + "' in parents and trashed=false"); }).then(function (j) {
      if (!j) { say('No researchsteps file in your Google Drive yet. Press Save to Google Drive first.'); return null; }
      return api('GET', API + '/' + j.id + '?alt=media');
    }).then(function (r) {
      if (r === null || r === undefined) return;
      var b = typeof r === 'string' ? JSON.parse(r) : r;
      if (!b || b.app !== 'researchsteps') throw new Error('The file in Google Drive is not a researchsteps file.');
      pending = b;
      loadBtn.textContent = 'Press again to replace this browser’s progress';
      loadBtn.classList.add('is-armed');
      say('Found the copy saved ' + String(b.saved || '').slice(0, 16).replace('T', ' ') + ' UTC. Press the button again to load it. This replaces what is in this browser.');
    }).catch(function (e) { say((e && e.message) || 'Loading failed.'); });
  }
  if (box) {
    var off = !CID;
    $('[data-drive-off]', box).hidden = !off;
    $$('[data-drive-save], [data-drive-load]', box).forEach(function (b) { b.disabled = off; });
    if (!off) {
      $('[data-drive-save]', box).addEventListener('click', function () { withToken(save); });
      loadBtn.addEventListener('click', function () { if (pending) return load(); withToken(load); });
    }
  }

  // ---------------------------------------------------------------- backup file, text, Claude
  var fileStatus = $('[data-file-status]');
  var exp = $('[data-export]');
  if (exp) exp.addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(bundle(), null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'researchsteps-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    RS.store.set('copy-saved', new Date().toISOString());
    fileStatus.textContent = 'Backup file downloaded.';
  });
  var imp = $('[data-import]');
  if (imp) imp.addEventListener('change', function () {
    var f = imp.files && imp.files[0];
    if (!f) return;
    if (f.size > 5000000) { fileStatus.textContent = 'That file is too big to be a researchsteps backup.'; return; }
    var rd = new FileReader();
    rd.onload = function () {
      try { var n = restore(JSON.parse(rd.result)); fileStatus.textContent = 'Restored ' + n + ' saved items. Updating the page…'; setTimeout(function () { location.reload(); }, 600); }
      catch (e) { fileStatus.textContent = (e && e.message && /researchsteps/.test(e.message)) ? e.message : 'That file could not be read as a researchsteps backup.'; }
    };
    rd.readAsText(f);
  });
  var copyAll = $('[data-copy-all]');
  if (copyAll) copyAll.addEventListener('click', function () { window.RS_copyTo(asText(), copyAll.closest('section'), fileStatus, 'Copied.'); });
  var cl = $('[data-claude-all]');
  if (cl) cl.addEventListener('click', function () {
    var msg = 'I am doing a medical research project and track it with the researchsteps guide. Below is where I am.\n\n' +
      'Please tell me: 1) which step I am really at, 2) the biggest risk or gap, especially anything done out of order, and 3) my next three actions, each one specific. Use plain language and do not invent references.\n\n' + asText().replace(/^(researchsteps project), \d{4}-\d\d-\d\d/, '$1');
    if (window.RS_AI) window.RS_AI.copy(msg, cl, cl.closest('section'), $('[data-claude-status]'));
    else window.RS_copyTo(msg, cl.closest('section'), $('[data-claude-status]'), 'Copied. Paste it into a new chat in your AI.');
  });
  window.RS_copyTo = window.RS_copyTo || function (text, root, st, okMsg) {
    var bx = $('.tool-code', root), ta = bx && $('textarea', bx);
    if (ta) ta.value = text;
    var fail = function () { st.textContent = 'Select the text below and copy it.'; if (bx) { bx.classList.add('open'); ta.focus(); ta.select(); } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { st.textContent = okMsg; }, fail); return; } } catch (e) {}
    fail();
  };
  try {
    var kept = sessionStorage.getItem('rs-before-restore');
    if (kept && RS.toast) {
      sessionStorage.removeItem('rs-before-restore');
      RS.toast('Your saved copy is loaded.', { undo: function () { restore(JSON.parse(kept)); sessionStorage.removeItem('rs-before-restore'); location.reload(); } });
    }
  } catch (e) {}
  window.RS_project = { bundle: bundle, restore: restore, asText: asText, asHtml: asHtml };
})();
