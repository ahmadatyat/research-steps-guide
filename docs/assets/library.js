// The v2 Library (work order 09): search at the top, a switch for the kind of card, and "Yours" for the saved study design.
(function () {
  var library = document.querySelector('[data-library]');
  if (!library) return;
  var $ = function (s) { return library.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(library.querySelectorAll(s)); };
  var search = $('[data-library-search]');
  var sw = $('[data-sw="Library kinds"]');
  var buttons = sw ? $$('[data-sw="Library kinds"] button') : [];
  var cards = $$('[data-library-tile]');
  var empty = $('[data-library-empty]');
  var fullSearch = $('[data-library-full-search]');
  var fullSearchHref = fullSearch.getAttribute('href');
  var picked = $('[data-library-picked]');
  var kind = 'All';
  var design = window.RS ? window.RS.store.get('design', null) : null;
  var mine = function (card) { return !!design && (' ' + card.getAttribute('data-for') + ' ').indexOf(' ' + design.slug + ' ') >= 0; };
  cards.forEach(function (card) { var tag = card.querySelector('[data-yours-tag]'); if (tag) tag.hidden = !mine(card); });
  var yours = cards.filter(mine);
  if (design && yours.length) {
    picked.hidden = false;
    $('[data-library-picked-h]').textContent = 'Picked for your project · ' + design.name.toLowerCase();
    $('[data-library-picked-list]').textContent = yours.map(function (c) { return c.querySelector('h2').textContent; }).join(', ');
  }
  // the last step opened is where "Back" goes
  var last = window.RS && window.RS.store.get('last', null), back = $('[data-library-back]');
  if (back) { if (last && last.href && /^(https?|file):/.test(last.href)) back.href = last.href; else back.hidden = true; }
  function pick(v) {
    kind = v;
    buttons.forEach(function (b) { var on = b.getAttribute('data-sw-v') === v; b.classList.toggle('v-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    var on = buttons.filter(function (b) { return b.getAttribute('data-sw-v') === v; })[0], gl = sw && sw.querySelector('.v-gl');
    if (on && gl) { gl.style.width = on.offsetWidth + 'px'; gl.style.transform = 'translateX(' + (on.offsetLeft - 3) + 'px)'; }
    paint();
  }
  function paint() {
    var q = search.value.trim().toLowerCase(), shown = 0;
    cards.forEach(function (card) {
      var inKind = kind === 'All' || (kind === 'Yours' ? mine(card) : card.getAttribute('data-kind') === kind);
      card.hidden = !inKind || (q && card.textContent.toLowerCase().indexOf(q) === -1);
      if (!card.hidden) shown++;
    });
    empty.hidden = shown > 0;
    if (picked && yours.length) picked.hidden = !!q || kind !== 'All';
    fullSearch.href = fullSearchHref + (q ? '?q=' + encodeURIComponent(search.value.trim()) : '');
  }
  buttons.forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-sw-v')); }); });
  var yb = $('[data-library-yours]'); if (yb) yb.addEventListener('click', function () { pick('Yours'); });
  $('[data-library-clear]').addEventListener('click', function () { search.value = ''; pick('All'); search.focus(); });
  search.addEventListener('input', paint);
  pick('All');
})();
