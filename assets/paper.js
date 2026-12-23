/* researchsteps: the Paper page. Reads the finished tasks (rs.sub) and shows them under the part of the paper they belong to.
   Nothing is stored here: the text is edited in its task. */
(function () {
  var root = document.querySelector('[data-paper]');
  if (!root || !window.RS) return;
  var $ = function (s, r) { return (r || root).querySelector(s); };
  var RS = window.RS, F = window.RS_FIT, data = JSON.parse($('[data-paper-data]').textContent), T = window.RS_AI_TEXT;
  var up = root.getAttribute('data-root'), index = root.getAttribute('data-index');
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  var count = function (t) { t = t.trim(); return t ? t.split(/\s+/).length : 0; };
  var picked = '';

  function pathway() {
    var d = RS.store.get('design', null), last = RS.store.get('last', null);
    if (d && F.home[d.slug]) return F.home[d.slug];
    return last && /^systematic-review\//.test(last.key || '') ? 'systematic-review' : 'journey';
  }
  function sections() {
    var pw = pathway(), subs = RS.store.get('sub', {}) || {};
    return data.sections.map(function (s) {
      var items = s[pw].map(function (x) {
        var key = pw + '/' + x[0], m = (subs[key] || {})[x[1]] || {}, text = (m.t || '').trim();
        return { h: x[2], key: key, step: F.steps[key], href: up + key + '/' + index + '#sub-' + x[1], text: text, ready: !!(text && m.d), state: text ? (m.d ? 'Ready' : 'Being written') : m.d ? 'Ticked, no text' : 'Not started' };
      }).filter(function (x) { return !RS.notNeeded(x.key) || x.text; });
      var ready = items.filter(function (x) { return x.ready; }), some = items.some(function (x) { return x.text; });
      return { id: s.id, name: s.name, target: s.target, items: items, ready: ready.length, words: items.reduce(function (n, x) { return n + count(x.text); }, 0), status: items.length && ready.length === items.length ? ['Ready', 't-ok'] : some ? ['Being written', 't-doing'] : ['Not started', 't-todo'] };
    });
  }
  function aiStatement() {
    if (!T) return null;
    var log = RS.store.get('ailog', {}) || {}, all = [];
    Object.keys(log).forEach(function (k) { (log[k] || []).forEach(function (e) { var x = {}; for (var p in e) x[p] = e[p]; x.step = F.steps[k] ? F.steps[k].t : k; all.push(x); }); });
    return { n: all.length, text: all.length ? [T.disclosure(all).methods, T.disclosure(all).ack].filter(Boolean).join('\n') : '' };
  }
  function title() { return RS.store.get('topic', '') || 'My research'; }

  function paint() {
    var list = sections(), ready = list.reduce(function (n, s) { return n + s.ready; }, 0), total = list.reduce(function (n, s) { return n + s.items.length; }, 0);
    if (!list.some(function (s) { return s.id === picked; })) picked = (list.filter(function (s) { return s.words; })[0] || list[2]).id;
    $('[data-paper-title]').textContent = title() + ' · manuscript';
    $('[data-paper-sum]').textContent = ready + ' of ' + total + ' parts ready. Built from the tasks you finished in this browser.';
    root.querySelectorAll('[data-paper-out]').forEach(function (b) { b.disabled = !ready; });
    $('[data-paper-empty]').hidden = !!ready;
    $('[data-paper-sections]').innerHTML = list.map(function (s) {
      var pct = Math.min(100, Math.round(s.words / s.target * 100));
      return '<button type="button" class="sec' + (s.id === picked ? ' on' : '') + '" data-paper-pick="' + s.id + '" aria-pressed="' + (s.id === picked) + '"><span class="grow"><b>' + esc(s.name) + '</b><small>' + s.ready + ' of ' + s.items.length + ' parts ready</small></span><span class="tag ' + s.status[1] + '">' + s.status[0] + '</span><span class="wbar"><span class="track"><i data-w="' + pct + '"></i></span><small>' + s.words + ' / ' + s.target + ' words</small></span></button>';
    }).join('');
    root.querySelectorAll('[data-w]').forEach(function (i) { i.style.width = i.getAttribute('data-w') + '%'; });
    var sec = list.filter(function (s) { return s.id === picked; })[0];
    $('[data-paper-name]').textContent = sec.name;
    $('[data-paper-items]').innerHTML = sec.items.map(function (x) {
      return '<div class="tile item"><div class="row"><b>' + esc(x.h) + '</b><span class="tag ' + (x.ready ? 't-ok' : x.text ? 't-doing' : 't-todo') + '">' + x.state + '</span></div><small>From step ' + x.step.n + ', ' + esc(x.step.t) + '</small>' + (x.text ? '<p class="ex">' + esc(x.text).replace(/\n/g, '<br>') + '</p>' : '') + '<a class="pill" href="' + esc(x.href) + '">' + (x.text ? 'Edit in its task' : 'Open the task') + '</a></div>';
    }).join('');
    // reporting checklist
    var d = RS.store.get('design', null), g = d ? data.checklist[d.slug] : '', items = g ? data.items[g] : null, box = $('[data-paper-check]');
    if (!d) box.innerHTML = '<p class="small soft">Choose your study design and its checklist shows here.</p><a class="pill" href="' + up + 'designs/' + index + '#quiz">Find my study design</a>';
    else if (!items) box.innerHTML = '<p class="small soft">' + esc(d.name) + ' reports with ' + esc(data.reporting[d.slug] || 'its own guideline') + '.</p><a class="pill" href="' + up + 'reporting-guidelines/' + index + '">Open the guideline</a>';
    else {
      items = items.filter(function (x) { return !RS.notNeeded(x.k); });
      var on = items.filter(function (x) { return RS.fraction(x.k) >= 1; }).length;
      box.innerHTML = '<p class="small soft">' + esc(g) + ' · ' + on + ' of ' + items.length + ' items have a finished step behind them</p><div class="track"><i></i></div><details class="qhelp"><summary>Show the items</summary><div class="qhelp-body">' + items.map(function (x) { return '<div class="ck"><span class="cdot' + (RS.fraction(x.k) >= 1 ? ' on' : '') + '"></span><span class="grow">' + esc(x.n + ' ' + x.t) + '</span><a href="' + up + x.k + '/' + index + '">Step ' + F.steps[x.k].n + '</a></div>'; }).join('') + '</div></details>';
      $('.track i', box).style.width = (items.length ? Math.round(on / items.length * 100) : 0) + '%';
    }
    var ai = aiStatement();
    $('[data-paper-ai]').textContent = ai && ai.n ? ai.text : 'Your AI use log is empty. When you copy a prompt in a task, press “Add to the AI use log” and the statement is drafted here.';
  }
  function parts() {
    var out = sections().filter(function (s) { return s.ready; }).map(function (s) { return [s.name, s.items.filter(function (x) { return x.ready; })]; });
    var ai = aiStatement();
    if (ai && ai.n) out.push(['AI-use statement', [{ h: '', text: ai.text }]]);
    return out;
  }
  function asText() { return title() + '\n\n' + parts().map(function (p) { return p[0].toUpperCase() + '\n\n' + p[1].map(function (x) { return (x.h ? x.h + '\n' : '') + x.text; }).join('\n\n'); }).join('\n\n\n') + '\n'; }
  function asDoc() {
    return '<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(title()) + '</title></head><body><h1>' + esc(title()) + '</h1>' +
      parts().map(function (p) { return '<h2>' + esc(p[0]) + '</h2>' + p[1].map(function (x) { return (x.h ? '<h3>' + esc(x.h) + '</h3>' : '') + '<p>' + esc(x.text).replace(/\n/g, '<br>') + '</p>'; }).join(''); }).join('') + '</body></html>';
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-paper-pick]');
    if (!b) return;
    picked = b.getAttribute('data-paper-pick'); paint();
    $('[data-paper-pick="' + picked + '"]').focus({ preventScroll: true });
    var card = $('[data-paper-section]');
    if (card.getBoundingClientRect().top > window.innerHeight - 160) card.scrollIntoView({ block: 'start' });
  });
  $('[data-paper-out="word"]').addEventListener('click', function () {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + asDoc()], { type: 'application/msword' })); a.download = 'manuscript.doc';
    document.body.appendChild(a); a.click(); a.remove();
    RS.toast('Downloaded. It opens in Word and in Google Docs.');
  });
  $('[data-paper-out="copy"]').addEventListener('click', function () {
    var ok = function () { RS.toast('Copied. Paste it into your document.'); }, no = function () { RS.toast('Copying is blocked here. Use Download for Word.'); };
    try { navigator.clipboard.writeText(asText()).then(ok, no); } catch (x) { no(); }
  });
  document.addEventListener('rs-sync', paint);
  paint();
  window.RS_PAPER = { text: asText, doc: asDoc };
})();
