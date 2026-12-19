// The v2 step board: the subtask list becomes three columns (To do, Doing, Done) and each tile opens the subtask sheet.
// Status is kept with the subtask in rs.sub: d = done (ticked), s = doing. Ticking stays the only way a step becomes done.
(function () {
  var box = document.querySelector('[data-subs]');
  if (!box || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var $ = function (selector, root) { return (root || box).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || box).querySelectorAll(selector)); };
  var list = $('.sub-list');
  var rows = $$('[data-sub]', list);
  var labels = ['To do', 'Doing', 'Done'];
  var tones = ['v-t-todo', 'v-t-doing', 'v-t-ok'];
  var marks = ['○', '◐', '●'];

  // three columns
  var board = document.createElement('div');
  board.className = 'v-board v-board3';
  var cols = labels.map(function (label, index) {
    var col = document.createElement('section');
    col.className = 'v-column';
    col.setAttribute('aria-label', label);
    col.setAttribute('data-col', index);
    var head = document.createElement('div');
    head.className = 'v-row v-ch';
    var h = document.createElement('h3');
    var b = document.createElement('b');
    var count = document.createElement('span');
    count.className = 'v-sm v-in';
    b.append(marks[index] + ' ' + label + ' ', count);
    h.append(b);
    head.append(h);
    var ol = document.createElement('ol');
    ol.setAttribute('aria-label', label);
    var empty = document.createElement('p');
    empty.className = 'v-emptyc';
    empty.textContent = index === 2 ? 'Finished subtasks land here' : index === 1 ? 'Drop a subtask here when you start it' : 'Nothing left to do';
    col.append(head, ol, empty);
    board.append(col);
    return { col: col, ol: ol, count: count, empty: empty };
  });
  list.after(board);
  list.hidden = true;
  box.classList.add('is-board');

  // the sheet
  var dialog = $('[data-task-dialog]').content.firstElementChild.cloneNode(true);
  var panel = dialog.querySelector('.task-dialog-main');
  var body = dialog.querySelector('[data-task-dialog-body]');
  var title = dialog.querySelector('#task-dialog-title');
  var badge = dialog.querySelector('[data-task-state]');
  var done = dialog.querySelector('[data-task-done]');
  var statusSw = dialog.querySelector('.v-task-status');
  var activeRow = null, gripStart = null;
  document.body.append(dialog);

  function tick(row) { return $('[data-sub-done]', row); }
  function doing(row) { return $('[data-sub-doing]', row); }
  function stateOf(row) {
    if (tick(row).checked) return 2;
    return doing(row).checked || $('[data-sub-text]', row).value.trim() ? 1 : 0;
  }
  function changed(row) {
    // work.js saves on input and change; tell it something changed.
    tick(row).dispatchEvent(new Event('change', { bubbles: true }));
  }
  function setState(row, state) {
    var t = tick(row);
    doing(row).checked = state === 1;
    if ((state === 2) !== t.checked) t.click();
    else changed(row);
    paint();
  }
  function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase() || '–'; }
  function meta(row) {
    var owner = $('[data-sub-owner]', row).value.trim(), words = $('[data-sub-text]', row).value.trim().split(/\s+/).filter(Boolean).length;
    $('[data-sub-ini]', row).textContent = owner ? initials(owner) : '–';
    $('[data-sub-ini]', row).classList.toggle('v-av2', !owner);
    $('[data-sub-meta]', row).textContent = (owner || 'No owner yet') + (words ? ' · ' + words + ' words' : '');
  }
  function paintSwitch(sw, value) {
    var buttons = $$('button', sw), i = 0;
    buttons.forEach(function (b, k) { var on = b.getAttribute('data-sw-v') === String(value); b.classList.toggle('v-on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) i = k; });
    var gl = sw.querySelector('.v-gl'); if (gl) gl.style.transform = 'translateX(' + (i * 100) + '%)';
  }
  var query = '';
  function paint() {
    if (activeRow) {
      var state = stateOf(activeRow);
      badge.className = 'v-tag ' + tones[state];
      badge.textContent = labels[state];
      done.textContent = state === 2 ? 'Mark as not done' : 'Mark done';
      paintSwitch(statusSw, state);
      var owner = $('[data-sub-owner]', activeRow).value.trim();
      dialog.querySelector('[data-task-ini]').textContent = owner ? initials(owner) : '–';
      dialog.querySelector('[data-task-owner]').textContent = owner || 'No owner yet';
    }
    var counts = [0, 0, 0];
    rows.forEach(function (row) {
      var state = stateOf(row), target = cols[state].ol;
      meta(row);
      row.hidden = !!query && row.textContent.toLowerCase().indexOf(query) < 0;
      if (row.parentNode !== target) target.append(row);
      counts[state]++;
    });
    // keep the subtask order inside each column
    cols.forEach(function (c, index) {
      rows.filter(function (r) { return r.parentNode === c.ol; }).forEach(function (r) { c.ol.append(r); });
      c.count.textContent = counts[index];
      c.empty.hidden = counts[index] > 0;
    });
  }

  function open(row) {
    if (activeRow) return;
    activeRow = row;
    var disclosure = $('[data-sub-body]', row);
    title.textContent = $('h3', row).textContent;
    dialog.querySelector('[data-task-where]').textContent = $('.sub-tile small', row).textContent;
    body.append($('[data-task-editor]', disclosure));
    paint();
    dialog.showModal();
    document.documentElement.classList.add('has-task-dialog');
  }
  dialog.addEventListener('close', function () {
    var row = activeRow;
    if (!row) return;
    $('[data-sub-body]', row).append(body.querySelector('[data-task-editor]'));
    panel.style.removeProperty('--task-drag');
    gripStart = null;
    activeRow = null;
    document.documentElement.classList.remove('has-task-dialog');
    paint();
    if (dialog.returnValue === 'ai') document.dispatchEvent(new CustomEvent('rs-task-ai', { detail: row.getAttribute('data-sub') }));
    else { var b = $('[data-sub-open]', row); if (b) b.focus({ preventScroll: true }); }
  });
  dialog.querySelector('[data-task-close]').addEventListener('click', function () { dialog.close(); });
  done.addEventListener('click', function () { setState(activeRow, stateOf(activeRow) === 2 ? 0 : 2); dialog.close(); });
  dialog.querySelector('[data-task-ai]').addEventListener('click', function () { dialog.close('ai'); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  $$('button', statusSw).forEach(function (b) { b.addEventListener('click', function () { setState(activeRow, +b.getAttribute('data-sw-v')); }); });
  body.addEventListener('input', function () { paint(); });

  // drag down to close the sheet on a phone
  var grip = dialog.querySelector('[data-task-grip]');
  grip.addEventListener('pointerdown', function (event) {
    if (!event.isPrimary || event.button !== 0) return;
    gripStart = event.clientY;
    if (grip.setPointerCapture) grip.setPointerCapture(event.pointerId);
  });
  grip.addEventListener('pointermove', function (event) {
    if (gripStart !== null && event.isPrimary) panel.style.setProperty('--task-drag', Math.max(0, event.clientY - gripStart) + 'px');
  });
  function endDrag(event) {
    if (gripStart === null || !event.isPrimary) return;
    if (event.type === 'pointerup' && event.clientY - gripStart > 84) dialog.close();
    gripStart = null;
    panel.style.removeProperty('--task-drag');
  }
  grip.addEventListener('pointerup', endDrag);
  grip.addEventListener('pointercancel', endDrag);

  // open from the tile, drag between columns
  rows.forEach(function (row) {
    $('[data-sub-open]', row).addEventListener('click', function () { dialog.returnValue = ''; open(row); });
    row.setAttribute('draggable', 'true');
    row.addEventListener('dragstart', function (e) { row.classList.add('v-ghost'); try { e.dataTransfer.setData('text/plain', row.id); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
    row.addEventListener('dragend', function () { row.classList.remove('v-ghost'); cols.forEach(function (c) { c.col.classList.remove('v-over'); }); });
  });
  cols.forEach(function (c, index) {
    c.col.addEventListener('dragover', function (e) { e.preventDefault(); c.col.classList.add('v-over'); });
    c.col.addEventListener('dragleave', function () { c.col.classList.remove('v-over'); });
    c.col.addEventListener('drop', function (e) {
      e.preventDefault(); c.col.classList.remove('v-over');
      var id = ''; try { id = e.dataTransfer.getData('text/plain'); } catch (x) {}
      var row = rows.find(function (r) { return r.id === id; });
      if (row && stateOf(row) !== index) setState(row, index);
    });
  });

  // search and the board or list view
  var q = $('[data-sub-q]');
  if (q) q.addEventListener('input', function () { query = q.value.trim().toLowerCase(); paint(); });
  var view = box.querySelector('[data-sw="View"]');
  if (view) $$('button', view).forEach(function (b) {
    b.addEventListener('click', function () { board.classList.toggle('v-list', b.getAttribute('data-sw-v') === 'list'); paintSwitch(view, b.getAttribute('data-sw-v')); });
  });

  document.addEventListener('rs-subs-changed', paint);
  box.addEventListener('change', function () { if (!activeRow) paint(); });
  function openLinkedTask() {
    var row = rows.find(function (item) { return location.hash === '#' + item.id; });
    if (row && !activeRow) { dialog.returnValue = ''; open(row); }
  }
  window.addEventListener('hashchange', openLinkedTask);
  paint();
  openLinkedTask();
})();
