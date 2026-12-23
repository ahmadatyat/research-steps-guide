/* researchsteps: "Use your AI" on every step, the privacy check before any copy, and the AI use log.
   Works with any AI: the student picks Claude, ChatGPT, Gemini or another one, and the choice is remembered.
   The site never sends work to an AI by itself: the student copies the prompt and pastes it.
   Saved in this browser: rs.ai-tool (the chosen AI) and rs.ailog ({ "journey/writing": [entries] }).
   Needs assets/ai-text.js (scan, assemble, disclosure). */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var T = window.RS_AI_TEXT;
  var RS = window.RS || { store: { get: function (k, d) { return d; }, set: function () {} }, armed: function () { return true; } };
  var get = RS.store.get, set = RS.store.set;
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  if (!T) return;
  var NAMES = { claude: 'Claude', chatgpt: 'ChatGPT', gemini: 'Gemini', other: 'your AI' };
  function tool() { var t = get('ai-tool', 'claude'); return NAMES[t] ? t : 'claude'; }
  function toolName() { return NAMES[tool()]; }
  function paintTool() {
    $$('[data-ai-tool]').forEach(function (s) { s.value = tool(); });
    $$('[data-ai-copy-label]').forEach(function (b) { if (!b.classList.contains('is-armed')) b.textContent = 'Copy for ' + toolName(); });
  }
  $$('[data-ai-tool]').forEach(function (s) { s.addEventListener('change', function () { set('ai-tool', s.value); paintTool(); }); });

  // ---------------------------------------------------------------- the privacy check, used by every copy button
  // 1. The box "No names, record numbers, dates of birth or raw participant data" must be ticked.
  // 2. Anything that looks like an email, phone number, record number or exact date is shown; a second press copies anyway.
  function write(text, area, status, ok) {
    var box = $('.tool-code', area), ta = box && $('textarea', box);
    if (ta) ta.value = text;
    var fail = function () { if (status) status.textContent = 'Select the text below and copy it.'; if (box) { box.classList.add('open'); ta.focus(); ta.select(); } };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { if (status) status.textContent = ok; }, fail); return; } } catch (e) {}
    fail();
  }
  function guardedCopy(text, btn, area, status) {
    var tick = $('[data-ai-ok]', area), warn = $('[data-ai-warn]', area);
    if (tick && !tick.checked) {
      if (status) status.textContent = 'Tick the privacy box first: no names, record numbers, dates of birth or raw participant data.';
      tick.focus();
      return false;
    }
    var hits = T.scan(text);
    if (hits.length && !btn.classList.contains('is-armed')) {
      if (warn) {
        warn.innerHTML = '<strong>This may identify a person.</strong> Found ' + hits.slice(0, 6).map(function (h) { return esc(h.kind) + ' (<code>' + esc(h.text) + '</code>)'; }).join(', ') + (hits.length > 6 ? ' and ' + (hits.length - 6) + ' more' : '') + '. Remove it from your boxes, or press the button again if it is not about a real person.';
        warn.hidden = false;
      }
      btn.setAttribute('data-label', btn.textContent);
      btn.classList.add('is-armed');
      btn.textContent = 'Copy anyway';
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.classList.remove('is-armed'); btn.textContent = btn.getAttribute('data-label'); }, 8000);
      return false;
    }
    if (btn.classList.contains('is-armed')) { btn.classList.remove('is-armed'); btn.textContent = btn.getAttribute('data-label'); clearTimeout(btn._t); }
    if (warn) warn.hidden = true;
    write(text, area, status, 'Copied. Paste it into a new chat in ' + toolName() + '. Then add what it did to the AI use log.');
    return true;
  }
  window.RS_AI = { copy: guardedCopy, toolName: toolName, log: function () { return get('ailog', {}) || {}; } };

  // ---------------------------------------------------------------- the AI use log
  function allEntries(data) {
    var log = get('ailog', {}) || {}, out = [];
    Object.keys(log).forEach(function (k) { (log[k] || []).forEach(function (e) { var x = {}; for (var p in e) x[p] = e[p]; x.step = (data && data.names && data.names[k]) || k; out.push(x); }); });
    return out;
  }
  function logText(data) {
    var a = allEntries(data);
    if (!a.length) return '(My AI use log is empty.)';
    return a.map(function (e, i) { return (i + 1) + '. ' + e.step + ': ' + (e.tool || 'AI tool') + (e.version ? ' ' + e.version : '') + (e.date ? ', ' + e.date : '') + '. ' + (T.KINDS[e.kind] || '') + '. ' + (e.what || '') + (e.checked ? ' (output checked)' : ' (output not yet checked)'); }).join('\n');
  }
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  // ---------------------------------------------------------------- the panel on each step
  $$('[data-ai]').forEach(function (box) {
    var data = JSON.parse($('[data-ai-data]', box).textContent), key = data.key;
    var sel = $('[data-ai-prompt]', box), out = $('[data-ai-text]', box), status = $('[data-ai-status]', box), copyBtn = $('[data-ai-copy]', box);
    var byId = {}; data.prompts.forEach(function (p) { byId[p.id] = p; });
    function workFor(p) {
      if (p.id === 'ai-disclosure') return { label: 'My AI use log', text: logText(data) };
      var subs = (get('sub', {}) || {})[key] || {};
      if (p.sub) { var s = data.subs.filter(function (x) { return x.id === p.sub; })[0], m = subs[p.sub] || {}; return { label: 'My work for subtask ' + (s ? s.n + ', ' + s.box : p.sub), text: (m.t || '').trim() }; }
      return { label: 'My work on this step', text: data.subs.map(function (s) { var m = subs[s.id] || {}; return (m.t || '').trim() ? s.n + ' ' + s.box + ': ' + m.t.trim() : ''; }).filter(Boolean).join('\n') };
    }
    function current() { var p = byId[sel.value] || data.prompts[0], w = workFor(p); return { p: p, w: w, text: T.assemble(p.p, w.text, w.label) }; }
    function paint() {
      var c = current();
      out.textContent = c.text;
      $('[data-ai-len]', box).textContent = c.text.length.toLocaleString('en-US') + ' characters' + (c.w.text ? '' : '. Your box for this subtask is empty, so only the prompt is copied.');
      if (copyBtn.classList.contains('is-armed')) { copyBtn.classList.remove('is-armed'); copyBtn.textContent = 'Copy for ' + toolName(); }
      var warn = $('[data-ai-warn]', box); if (warn) warn.hidden = true;
    }
    sel.addEventListener('change', paint);
    $$('[data-ai-pick]', box).forEach(function (b) { b.addEventListener('click', function () { sel.value = b.getAttribute('data-ai-pick'); paint(); sel.focus(); }); });
    document.addEventListener('rs-subs-changed', paint);
    document.addEventListener('rs-task-ai', function (event) {
      var prompt = data.prompts.find(function (p) { return p.sub === event.detail; });
      sel.value = (prompt || data.prompts[0]).id;
      paint();
      var fold = box.closest('details');
      if (fold) fold.open = true;
      sel.focus();
    });
    copyBtn.addEventListener('click', function () {
      var c = current();
      if (!guardedCopy(c.text, copyBtn, box, status)) return;
      // Fill the log form so recording the use takes one press.
      var f = $('[data-ai-log-form]', box);
      if (f) { f.querySelector('[name="tool"]').value = toolName() === 'your AI' ? '' : toolName(); f.querySelector('[name="date"]').value = today(); f.querySelector('[name="prompt"]').value = c.p.p; if (!f.querySelector('[name="what"]').value) f.querySelector('[name="what"]').value = c.p.t; }
    });

    // The same prompt, inside the open task (assets/tasks.js): the privacy box, the warning and the copy work as below.
    window.RS_AI.forTask = function (id) { return data.prompts.filter(function (p) { return p.sub === id; })[0] || data.prompts[0]; };
    window.RS_AI.openTask = function (panel, id) {
      var p = window.RS_AI.forTask(id), logBtn = $('[data-task-ai-log]', panel), st2 = $('[data-task-ai-status]', panel);
      var text = function () { var w = workFor(p); return T.assemble(p.p, w.text, w.label); };
      $('[data-task-ai-title]', panel).textContent = p.t;
      $('[data-task-ai-text]', panel).textContent = text();
      st2.textContent = ''; logBtn.hidden = true;
      var warn2 = $('[data-ai-warn]', panel); if (warn2) warn2.hidden = true;
      var btn = $('[data-task-ai-copy]', panel);
      btn.textContent = 'Copy for ' + toolName(); btn.classList.remove('is-armed');
      btn.onclick = function () { if (guardedCopy(text(), btn, panel, st2)) logBtn.hidden = false; };
      logBtn.onclick = function () {
        var before = get('ailog', {});
        save(entries().concat([{ tool: toolName() === 'your AI' ? 'AI tool' : toolName(), version: '', date: today(), kind: data.kind, what: p.t, prompt: p.p, checked: false }]));
        paintLog(); logBtn.hidden = true;
        st2.textContent = 'Added to the AI use log. Add the version there, and tick it once you have checked the output.';
        if (RS.toast) RS.toast('Added to the AI use log.', { undo: function () { RS.putBack('ailog', before); logBtn.hidden = false; st2.textContent = ''; } });
      };
    };

    // log
    var form = $('[data-ai-log-form]', box), listEl = $('[data-ai-log-list]', box);
    function entries() { return ((get('ailog', {}) || {})[key] || []); }
    function save(list) { var all = get('ailog', {}) || {}; if (list.length) all[key] = list; else delete all[key]; set('ailog', all); }
    function paintLog() {
      var list = entries();
      listEl.innerHTML = list.length ? list.map(function (e, i) {
        return '<li class="ai-log-item"><div><b>' + esc(e.tool || 'AI tool') + (e.version ? ' ' + esc(e.version) : '') + '</b> · ' + esc(e.date || '') + ' · ' + esc(T.KINDS[e.kind] || '') + '<p class="small">' + esc(e.what || '') + '</p>' + (e.checked ? '<span class="tag t-ok">Output checked</span>' : '<span class="tag t-wait">Not checked yet</span>') + '</div><button type="button" class="btn btn-ghost btn-sm" data-ai-log-del="' + i + '">Remove</button></li>';
      }).join('') : '<li class="soft small">Nothing logged for this step yet.</li>';
      $$('[data-ai-disclose]').forEach(paintDisclosure);
    }
    form.querySelector('[name="date"]').value = form.querySelector('[name="date"]').value || today();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return String(form.querySelector('[name="' + n + '"]').value || '').trim().slice(0, 4000); };
      if (!v('tool') || !v('what')) { $('[data-ai-log-status]', box).textContent = 'Say which AI tool you used and what it did.'; return; }
      var list = entries().concat([{ tool: v('tool'), version: v('version'), date: v('date'), kind: v('kind') || data.kind, what: v('what'), prompt: v('prompt'), checked: form.querySelector('[name="checked"]').checked }]);
      save(list);
      ['version', 'what', 'prompt'].forEach(function (n) { form.querySelector('[name="' + n + '"]').value = ''; });
      form.querySelector('[name="checked"]').checked = false;
      $('[data-ai-log-status]', box).textContent = 'Added to the AI use log.';
      paintLog();
    });
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-ai-log-del]');
      if (!b) return;
      if (!RS.armed(b)) return;
      var before = JSON.parse(JSON.stringify(get('ailog', {}))), list = entries(); list.splice(+b.getAttribute('data-ai-log-del'), 1); save(list); paintLog();
      if (RS.toast) RS.toast('Entry removed.', { undo: function () { RS.putBack('ailog', before); } });
    });
    document.addEventListener('rs-sync', paintLog);
    paintTool(); paint(); paintLog();
  });

  // ---------------------------------------------------------------- the disclosure draft (writing and submission steps)
  function paintDisclosure(el) {
    var data = null; try { data = JSON.parse($('[data-ai-names]', el).textContent); } catch (e) {}
    var d = T.disclosure(allEntries(data));
    var part = function (h, t) { return t ? '<div class="ai-disc-part"><span class="k">' + h + '</span><p>' + esc(t).replace(/\n/g, '<br>') + '</p></div>' : ''; };
    $('[data-ai-disclose-out]', el).innerHTML = part('Cover letter', d.cover) + part('Methods', d.methods) + part('Acknowledgements', d.ack) + part('Supplementary material: the prompts', d.prompts) + '<p class="small soft">' + esc(d.note) + '</p>';
    el._text = T.disclosureText(d);
  }
  $$('[data-ai-disclose]').forEach(function (el) {
    paintDisclosure(el);
    var b = $('[data-ai-disclose-copy]', el);
    if (b) b.addEventListener('click', function () { guardedCopy(el._text, b, el, $('[data-ai-disclose-status]', el)); });
  });

  // ---------------------------------------------------------------- other copy buttons that send work to an AI
  $$('[data-ai-guard]').forEach(function (b) { b.setAttribute('data-ai-copy-label', ''); });
  paintTool();
})();
