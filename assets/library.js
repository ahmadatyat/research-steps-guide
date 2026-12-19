(function () {
  var library = document.querySelector('[data-library]');
  if (!library) return;
  var search = library.querySelector('[data-library-search]');
  var filters = Array.from(library.querySelectorAll('[data-library-filter]'));
  var groups = Array.from(library.querySelectorAll('[data-library-category]'));
  var empty = library.querySelector('[data-library-empty]');
  var fullSearch = library.querySelector('[data-library-full-search]');
  var picked = library.querySelector('[data-library-picked]');
  var fullSearchHref = fullSearch.getAttribute('href');
  var category = 'All';
  var design = window.RS.store.get('design', null);
  var guide = Array.from(library.querySelectorAll('[data-library-design-link]')).find(function (link) {
    return design && link.dataset.libraryDesignLink === design.slug;
  });
  if (guide) {
    guide.hidden = false;
    library.querySelector('[data-library-design]').textContent = design.name;
  }
  function paint() {
    var query = search.value.trim().toLowerCase();
    var hasMatch = false;
    groups.forEach(function (group) {
      var inCategory = category === 'All' || group.dataset.libraryCategory === category;
      var cards = Array.from(group.querySelectorAll('[data-library-tile]'));
      cards.forEach(function (card) {
        card.hidden = !inCategory || card.textContent.toLowerCase().indexOf(query) === -1;
      });
      group.hidden = cards.every(function (card) { return card.hidden; });
      if (!group.hidden) hasMatch = true;
    });
    empty.hidden = hasMatch;
    picked.hidden = !guide || !!query || category !== 'All';
    fullSearch.href = fullSearchHref + (query ? '?q=' + encodeURIComponent(search.value.trim()) : '');
  }
  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      category = button.dataset.libraryFilter;
      filters.forEach(function (item) { item.setAttribute('aria-pressed', String(item === button)); });
      paint();
    });
  });
  search.addEventListener('input', paint);
  library.querySelector('[data-library-filters]').hidden = false;
  paint();
})();
