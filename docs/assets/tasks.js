// The v2 board and task sheet around the step's work fields.
// The sheet keeps going: Mark done shows the next task, so a step can be worked through without hunting for it.
(function () {
  var box = document.querySelector('[data-subs]');
  if (!box || !window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  var RS = window.RS;
  var $ = function (selector, root) { return (root || box).querySelector(selector); };
  var stepKey = box.getAttribute('data-subs');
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
  var place = $('[data-task-place]', dialog);
  var saved = $('[data-task-saved]', dialog);
  var done = $('[data-task-done]', dialog);
  var ai = $('[data-task-ai-panel]', dialog);
  var nextRow = $('[data-step-next]'), nextTitle = $('[data-step-next-title]');
  var activeRow = null;
  var gripStart = null;
  var ownsHistory = false; // the sheet added a history entry, so the phone's Back button closes it

  var name = function (row) { return $('.sub-main h3', row).textContent; };
  function stateOf(row) {
    if ($('[data-sub-done]', row).checked) return 2;
    return $('[data-sub-text]', row).value.trim() || $('[data-sub-owner]', row).value.trim() ? 1 : 0;
  }
  // The next unticked task after this one, or else the first one left on the step.
  function after(row) {
    var i = rows.indexOf(row), left = function (r) { return stateOf(r) !== 2; };
    return rows.slice(i + 1).find(left) || rows.slice(0, Math.max(0, i)).find(left) || null;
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
    var next = after(null);
    nextRow.hidden = !next;
    if (next) nextTitle.textContent = name(next);
    if (focus && focus !== document.activeElement && box.contains(focus)) focus.focus({ preventScroll: true });
  }

  function putEditorBack() {
    if (activeRow) $('[data-sub-body]', activeRow).append($('[data-task-editor]', body));
    ai.hidden = true;
  }
  function fill(row) {
    putEditorBack();
    activeRow = row;
    $('[data-sub-body]', row).open = false;
    title.textContent = name(row);
    place.textContent = 'Task ' + (rows.indexOf(row) + 1) + ' of ' + rows.length;
    body.append($('[data-task-editor]', $('[data-sub-body]', row)));
    row.append(dialog);
    saved.textContent = stateOf(row) ? 'Saved in this browser' : 'Saves as you type';
    var last = RS.store.get('last', null) || {};
    if (last.key === stepKey) { last.sub = row.getAttribute('data-sub'); RS.store.set('last', last); }
    paint();
  }
  function focusIn() {
    var typing = false;
    try { typing = matchMedia('(pointer: fine)').matches; } catch (e) {}
    (typing && !$('[data-sub-text]', body).value ? $('[data-sub-text]', body) : title).focus({ preventScroll: true });
  }
  function open(row, linked) {
    if (activeRow) return;
    fill(row);
    dialog.showModal();
    focusIn();
    document.documentElement.classList.add('has-task-dialog');
    if (!linked) { history.pushState({ rsTask: 1 }, ''); ownsHistory = true; }
  }
  // Moves the open sheet to another task. Moving the dialog in the page closes it, so it is opened again at once.
  function go(row) {
    moving = true;
    dialog.close();
    fill(row);
    dialog.showModal();
    moving = false;
    panel.classList.remove('is-next');
    void panel.offsetWidth;
    panel.classList.add('is-next');
    panel.scrollTop = 0; dialog.scrollTop = 0;
    RS.toastPlace();
    focusIn();
  }
  var moving = false;

  dialog.addEventListener('close', function () {
    if (moving || !activeRow || dialog.open) return;
    var row = activeRow;
    putEditorBack();
    activeRow = null;
    dialog.remove(); RS.toastPlace();
    panel.style.removeProperty('--task-drag');
    gripStart = null;
    document.documentElement.classList.remove('has-task-dialog');
    paint();
    if (ownsHistory) { ownsHistory = false; if (history.state && history.state.rsTask) history.back(); }
    else if (location.hash.indexOf('#sub-') === 0) history.replaceState(null, '', location.pathname + location.search);
    if (dialog.returnValue === 'ai') document.dispatchEvent(new CustomEvent('rs-task-ai', { detail: row.getAttribute('data-sub') }));
    else if (dialog.returnValue === 'finished') {
      var end = $('[data-subs-done]');
      if (end.scrollIntoView) end.scrollIntoView({ block: 'center' });
      $('[data-step-go-next]', end).focus({ preventScroll: true });
    } else $('[data-sub-body] > summary', row).focus({ preventScroll: true });
  });
  window.addEventListener('popstate', function () { if (activeRow && ownsHistory) { ownsHistory = false; dialog.close(''); } });

  function shut(value) { dialog.close(value || ''); }
  $('[data-task-close]', dialog).addEventListener('click', function () { shut(); });
  function markDone() {
    var row = activeRow, was = stateOf(row) === 2;
    $('[data-sub-done]', row).click();
    if (was) { paint(); return; }
    var next = after(row);
    if (next) go(next); else shut('finished');
  }
  done.addEventListener('click', markDone);
  dialog.addEventListener('keydown', function (event) { if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); markDone(); } });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) shut(); });

  // Ask my AI, without leaving the task. The privacy box and the warning stay next to the copy button (assets/ai.js).
  $('[data-task-ai]', dialog).addEventListener('click', function () {
    if (!window.RS_AI || !window.RS_AI.forTask) { shut('ai'); return; }
    ai.hidden = !ai.hidden;
    if (ai.hidden) return;
    window.RS_AI.openTask(ai, activeRow.getAttribute('data-sub'));
    if (ai.scrollIntoView) ai.scrollIntoView({ block: 'nearest' });
    $('[data-ai-ok]', ai).focus({ preventScroll: true });
  });
  $('[data-task-ai-more]', dialog).addEventListener('click', function () { shut('ai'); });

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
    if (event.type === 'pointerup' && event.clientY - gripStart > 84) shut();
    gripStart = null;
    panel.style.removeProperty('--task-drag');
  }
  grip.addEventListener('pointerup', endDrag);
  grip.addEventListener('pointercancel', endDrag);

  rows.forEach(function (row) {
    // The whole card opens the task; the tick box, links and the sheet itself keep their own job.
    row.addEventListener('click', function (event) {
      if (activeRow || event.target.closest('label, a, input, textarea, dialog')) return;
      event.preventDefault();
      dialog.returnValue = '';
      open(row);
    });
  });
  $('[data-step-next-task]').addEventListener('click', function () { var row = after(null); if (row) open(row); });
  document.addEventListener('rs-subs-changed', function (event) {
    if (activeRow) saved.textContent = event.detail && event.detail.saved === false ? 'Not saved: this browser is full or blocks saving' : 'Saved in this browser';
    paint();
  });
  function openLinkedTask() {
    var row = rows.find(function (item) { return location.hash === '#' + item.id; });
    if (row && !activeRow) {
      dialog.returnValue = '';
      open(row, true);
    }
  }
  window.addEventListener('hashchange', openLinkedTask);
  paint();
  openLinkedTask();
})();
