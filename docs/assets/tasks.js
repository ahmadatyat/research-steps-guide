// Enhance the step's existing work fields with the v2 board and task sheet.
(function () {
  var box = document.querySelector('[data-subs]');
  if (!box || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var $ = function (selector, root) { return (root || box).querySelector(selector); };
  var board = $('.sub-list');
  var rows = Array.from(board.querySelectorAll('[data-sub]'));
  var labels = ['To do', 'Doing', 'Done'];
  var tones = ['t-todo', 't-doing', 't-ok'];
  var lanes = labels.map(function (label, index) {
    var lane = document.createElement('li');
    lane.className = 'task-lane ' + tones[index];
    var heading = document.createElement('h3');
    heading.id = 'task-lane-' + index;
    var count = document.createElement('span');
    count.className = 'task-lane-count';
    heading.append(label, ' ', count);
    var list = document.createElement('ol');
    list.setAttribute('aria-labelledby', heading.id);
    lane.append(heading, list);
    board.append(lane);
    return { lane: lane, list: list, count: count };
  });
  board.classList.add('task-board');

  var dialog = $('[data-task-dialog]').content.firstElementChild.cloneNode(true);
  var panel = $('.task-dialog-main', dialog);
  var body = $('[data-task-dialog-body]', dialog);
  var title = $('#task-dialog-title', dialog);
  var badge = $('[data-task-state]', dialog);
  var done = $('[data-task-done]', dialog);
  var activeRow = null;
  var gripStart = null;

  function stateOf(row) {
    if ($('[data-sub-done]', row).checked) return 2;
    return $('[data-sub-text]', row).value.trim() || $('[data-sub-owner]', row).value.trim() ? 1 : 0;
  }

  function paint() {
    if (activeRow) {
      var state = stateOf(activeRow);
      badge.className = 'tag ' + tones[state];
      badge.textContent = labels[state];
      done.textContent = state === 2 ? 'Mark undone' : 'Mark done';
      return;
    }
    var focus = document.activeElement;
    var counts = [0, 0, 0];
    rows.forEach(function (row) {
      var index = stateOf(row), list = lanes[index].list;
      var position = list.children[counts[index]];
      if (position !== row) list.insertBefore(row, position || null);
      counts[index]++;
    });
    lanes.forEach(function (item, index) {
      item.count.textContent = counts[index];
      item.lane.toggleAttribute('data-empty', counts[index] === 0);
    });
    if (focus && focus !== document.activeElement && box.contains(focus)) focus.focus({ preventScroll: true });
  }

  function open(row) {
    if (activeRow) return;
    activeRow = row;
    var disclosure = $('[data-sub-body]', row);
    disclosure.open = false;
    title.textContent = $('.sub-main h3', row).textContent;
    body.append($('[data-task-editor]', disclosure));
    row.append(dialog);
    paint();
    dialog.showModal();
    document.documentElement.classList.add('has-task-dialog');
  }

  dialog.addEventListener('close', function () {
    var row = activeRow;
    if (!row) return;
    var disclosure = $('[data-sub-body]', row);
    disclosure.append($('[data-task-editor]', body));
    dialog.remove();
    panel.style.removeProperty('--task-drag');
    gripStart = null;
    activeRow = null;
    document.documentElement.classList.remove('has-task-dialog');
    paint();
    if (dialog.returnValue === 'ai') {
      document.dispatchEvent(new CustomEvent('rs-task-ai', { detail: row.getAttribute('data-sub') }));
    } else $('summary', disclosure).focus({ preventScroll: true });
  });

  $('[data-task-close]', dialog).addEventListener('click', function () { dialog.close(); });
  done.addEventListener('click', function () {
    $('[data-sub-done]', activeRow).click();
    dialog.close();
  });
  $('[data-task-ai]', dialog).addEventListener('click', function () { dialog.close('ai'); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });

  var grip = $('[data-task-grip]', dialog);
  grip.addEventListener('pointerdown', function (event) {
    if (!event.isPrimary || event.button !== 0) return;
    gripStart = event.clientY;
    grip.setPointerCapture(event.pointerId);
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

  rows.forEach(function (row) {
    $('[data-sub-body] > summary', row).addEventListener('click', function (event) {
      event.preventDefault();
      dialog.returnValue = '';
      open(row);
    });
  });
  document.addEventListener('rs-subs-changed', paint);
  function openLinkedTask() {
    var row = rows.find(function (item) { return location.hash === '#' + item.id; });
    if (row && !activeRow) {
      dialog.returnValue = '';
      open(row);
    }
  }
  window.addEventListener('hashchange', openLinkedTask);
  paint();
  openLinkedTask();
})();
