// The v2 step board (work order 09): four columns, To do, Doing, For review, Approved, and the v2 subtask form.
// Status is kept with the subtask in rs.sub: s = doing, d = done (ticked). A ticked subtask waits in For review.
// Approved needs the supervisor's account (orders 07 and 08), so nothing moves there until accounts are on.
// Ticking stays the only meaning of "done" for a step (fraction() in main.js).
(function () {
  var box = document.querySelector('[data-subs]');
  if (!box || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var $ = function (selector, root) { return (root || box).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || box).querySelectorAll(selector)); };
  var list = $('.sub-list');
  var rows = $$('[data-sub]', list);
  // Each row's fields, kept here because the editor moves into the sheet while a subtask is open.
  rows.forEach(function (row) {
    row._f = { done: $('[data-sub-done]', row), doing: $('[data-sub-doing]', row), text: $('[data-sub-text]', row), owner: $('[data-sub-owner]', row), due: $('[data-sub-due]', row) };
  });
  var labels = ['To do', 'Doing', 'For review', 'Approved'];
  var empties = ['Drop a subtask here', 'Drop a subtask here', 'Drop a subtask here', 'Your supervisor approves here once accounts are on'];

  var board = document.createElement('div');
  board.className = 'v-board';
  var cols = labels.map(function (label, index) {
    var col = document.createElement('section');
    col.className = 'v-column';
    col.setAttribute('aria-label', label);
    var head = document.createElement('div');
    head.className = 'v-row v-ch';
    var b = document.createElement('b');
    var count = document.createElement('span');
    count.className = 'v-sm v-in';
    b.append('○ ' + label + ' ', count);
    head.append(b);
    var ol = document.createElement('ol');
    ol.setAttribute('aria-label', label);
    var empty = document.createElement('p');
    empty.className = 'v-emptyc';
    empty.textContent = empties[index];
    col.append(head, ol, empty);
    board.append(col);
    return { col: col, ol: ol, count: count, empty: empty };
  });
  list.after(board);
  list.hidden = true;
  box.classList.add('is-board');

  // the v2 subtask form, as a dialog on a computer and a bottom sheet on a phone
  var dialog = $('[data-task-dialog]').content.firstElementChild.cloneNode(true);
  var panel = dialog.querySelector('.task-dialog-main');
  var body = dialog.querySelector('[data-task-dialog-body]');
  var status = dialog.querySelector('[data-task-status]');
  var err = dialog.querySelector('[data-task-err]');
  var activeRow = null, gripStart = null;
  // The sheet opens inside the subtask's own row, so typing in it saves through work.js like before.

  function tick(row) { return row._f.done; }
  function doing(row) { return row._f.doing; }
  function stateOf(row) {
    if (tick(row).checked) return 2;
    return doing(row).checked || row._f.text.value.trim() ? 1 : 0;
  }
  function setState(row, state) {
    if (state === 3) { say('Only your supervisor can approve, once accounts are on. Ticked subtasks wait in For review.'); return false; }
    var t = tick(row);
    doing(row).checked = state === 1;
    if ((state === 2) !== t.checked) t.click();
    else t.dispatchEvent(new Event('change', { bubbles: true }));
    paint();
    return true;
  }
  function say(text) {
    if (activeRow) { err.textContent = text; return; }
    if (window.RS_TOAST) window.RS_TOAST(text);
  }
  function initials(name) { return name.split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function dueText(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return '';
    return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  }
  function meta(row) {
    var owner = row._f.owner.value.trim(), due = dueText(row._f.due ? row._f.due.value : '');
    var ini = $('[data-sub-ini]', row);
    ini.textContent = owner ? initials(owner) : '–';
    ini.classList.toggle('v-av2', !owner);
    $('[data-sub-meta]', row).textContent = [due, owner].filter(Boolean).join(' · ') || 'No owner yet';
  }
  var query = '';
  function paint() {
    var counts = [0, 0, 0, 0];
    rows.forEach(function (row) {
      var state = stateOf(row);
      meta(row);
      row.hidden = !!query && row.textContent.toLowerCase().indexOf(query) < 0;
      cols[state].ol.append(row);
      counts[state]++;
      row.classList.toggle('v-sel', row === activeRow);
    });
    cols.forEach(function (c, index) {
      c.count.textContent = counts[index];
      c.empty.hidden = counts[index] > 0;
      c.col.classList.toggle('v-inactive', !counts[index]);
    });
    if (activeRow) status.value = String(stateOf(activeRow));
  }

  function open(row) {
    if (activeRow) return;
    activeRow = row;
    err.textContent = '';
    dialog.querySelector('[data-task-title]').value = $('h3', row).textContent.trim();
    dialog.querySelector('[data-task-where]').textContent = $('.sub-tile small', row).textContent;
    body.append($('[data-task-editor]', row));
    paint();
    row.append(dialog);
    dialog.showModal();
    document.documentElement.classList.add('has-task-dialog');
  }
  dialog.addEventListener('close', function () {
    var row = activeRow;
    if (!row) return;
    $('[data-sub-body]', row).append(body.querySelector('[data-task-editor]'));
    dialog.remove();
    panel.style.removeProperty('--task-drag');
    gripStart = null;
    activeRow = null;
    document.documentElement.classList.remove('has-task-dialog');
    paint();
    if (dialog.returnValue === 'ai') document.dispatchEvent(new CustomEvent('rs-task-ai', { detail: row.getAttribute('data-sub') }));
    else { var b = $('[data-sub-open]', row); if (b) b.focus({ preventScroll: true }); }
  });
  dialog.querySelector('[data-task-close]').addEventListener('click', function () { dialog.close(); });
  dialog.querySelector('[data-task-save]').addEventListener('click', function () { dialog.close(); if (window.RS_TOAST) window.RS_TOAST('Subtask saved'); });
  dialog.querySelector('[data-task-ai]').addEventListener('click', function () { dialog.close('ai'); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  status.addEventListener('change', function () { if (!setState(activeRow, +status.value)) status.value = String(stateOf(activeRow)); });
  body.addEventListener('input', function () { paint(); });
  body.addEventListener('change', function () { paint(); });

  // drag down past 84px to close the sheet on a phone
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

  // open from the tile; drag a tile to another column, with Undo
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
      if (!row) return;
      var before = stateOf(row);
      if (before === index) return;
      if (setState(row, index) && window.RS_TOAST) window.RS_TOAST('Moved to ' + labels[index], function () { setState(row, before); });
    });
  });

  // search at the top of the board, and the board or list view
  var q = $('[data-sub-q]');
  if (q) q.addEventListener('input', function () { query = q.value.trim().toLowerCase(); paint(); });
  var view = box.querySelector('[data-sw="View"]');
  if (view) $$('button', view).forEach(function (b) {
    b.addEventListener('click', function () {
      board.classList.toggle('v-list', b.getAttribute('data-sw-v') === 'list');
      $$('button', view).forEach(function (x) { var on = x === b; x.classList.toggle('v-on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var gl = view.querySelector('.v-gl'); if (gl) gl.style.transform = 'translateX(' + ($$('button', view).indexOf(b) * 100) + '%)';
    });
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
