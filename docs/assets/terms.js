/* researchsteps. Beginner version: underlines the first use of up to 12 glossary terms on a page
   and shows a short definition on hover, focus or tap. Definitions come from assets/terms-data.js. */
(function () {
  var T = window.RS_TERMS;
  if (!T || !T.length || document.documentElement.getAttribute('data-mode') === 'pro') return;
  var root = document.querySelector('main article');
  if (!root) return;
  var names = [];
  T.forEach(function (t, i) { t.n.forEach(function (n) { names.push({ n: n, l: n.toLowerCase(), i: i }); }); });
  names.sort(function (a, b) { return b.n.length - a.n.length; });
  var quote = function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
  var re = new RegExp('\\b(' + names.map(function (x) { return quote(x.n); }).join('|') + ')\\b', 'gi');
  var SKIP = { A: 1, BUTTON: 1, LABEL: 1, SUMMARY: 1, H1: 1, H2: 1, H3: 1, DFN: 1, CODE: 1, PRE: 1, SCRIPT: 1, STYLE: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, svg: 1, SVG: 1 };
  var skip = function (node) {
    for (var el = node.parentNode; el && el !== root; el = el.parentNode) {
      if (SKIP[el.nodeName] || (el.classList && (el.classList.contains('tool-host') || el.classList.contains('checklist')))) return true;
    }
    return false;
  };
  var nodes = [];
  var walk = document.createTreeWalker(root, 4, null);
  for (var n = walk.nextNode(); n; n = walk.nextNode()) if (n.nodeValue.trim() && !skip(n)) nodes.push(n);
  var used = {}, count = 0, MAX = 12, defs = {};
  var byName = {};
  names.forEach(function (x) { byName[x.l] = x.i; });
  for (var k = 0; k < nodes.length && count < MAX; k++) {
    var node = nodes[k], text = node.nodeValue, m, hit = null;
    re.lastIndex = 0;
    while ((m = re.exec(text))) { var i = byName[m[1].toLowerCase()]; if (i !== undefined && !used[i]) { hit = { m: m, i: i }; break; } }
    if (!hit) continue;
    used[hit.i] = 1; count++;
    var after = node.splitText(hit.m.index);
    var rest = after.splitText(hit.m[1].length);
    if (!defs[hit.i]) {
      var d = document.createElement('span');
      d.id = 'term-def-' + hit.i; d.hidden = true; d.textContent = T[hit.i].d;
      document.body.appendChild(d); defs[hit.i] = d.id;
    }
    var dfn = document.createElement('dfn');
    dfn.className = 'term'; dfn.tabIndex = 0;
    dfn.setAttribute('data-def', T[hit.i].d);
    dfn.setAttribute('aria-describedby', defs[hit.i]);
    dfn.textContent = after.nodeValue;
    after.parentNode.replaceChild(dfn, after);
    nodes.splice(k + 1, 0, rest);
  }
})();
