/* researchsteps. learning features: self-tests, the practice page, PubMed filters, template copy buttons
   and the My progress page. Runs in the browser only; results are saved in this browser (localStorage). */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var get = function (k, dflt) { try { var v = localStorage.getItem('rs.' + k); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } };
  var set = function (k, v) { try { localStorage.setItem('rs.' + k, JSON.stringify(v)); } catch (e) { document.dispatchEvent(new CustomEvent('rs-save-failed')); } };
  var PASS = 0.75; // pass mark: three in four

  // ---------- self-tests and practice questions ----------
  // Each [data-mcq] holds fieldsets with data-a (the right option). Feedback shows as soon as an option is picked.
  $$('[data-mcq]').forEach(function (box) {
    var key = box.getAttribute('data-mcq');
    var qs = $$('.mcq-q', box);
    var score = $('[data-mcq-score]', box);
    var tests = get('tests', {}) || {};
    var paint = function () {
      var answered = qs.filter(function (q) { return q.getAttribute('data-picked') != null; });
      var right = answered.filter(function (q) { return q.getAttribute('data-picked') === q.getAttribute('data-a'); }).length;
      var need = Math.ceil(qs.length * PASS);
      var best = tests[key];
      if (answered.length < qs.length) {
        score.textContent = answered.length ? answered.length + ' of ' + qs.length + ' answered.' : (best ? 'Best so far: ' + best.right + ' of ' + best.total + (best.right >= Math.ceil(best.total * PASS) ? ', passed.' : '.') : 'Pass mark: ' + need + ' of ' + qs.length + '.');
        return;
      }
      var passed = right >= need;
      score.textContent = right + ' of ' + qs.length + ' right. ' + (passed ? 'Passed.' : 'The pass mark is ' + need + '. Read the feedback and try again.');
      box.classList.toggle('passed', passed);
      if (!best || right > best.right || best.total !== qs.length) { tests[key] = { right: right, total: qs.length, title: box.getAttribute('data-mcq-title') || key }; set('tests', tests); }
    };
    qs.forEach(function (q) {
      var why = $('.mcq-why', q);
      q.addEventListener('change', function (e) {
        if (e.target.type !== 'radio') return;
        var ok = e.target.value === q.getAttribute('data-a');
        q.setAttribute('data-picked', e.target.value);
        q.classList.toggle('right', ok);
        q.classList.toggle('wrong', !ok);
        $$('label', q).forEach(function (l) { l.classList.remove('is-right', 'is-wrong'); });
        e.target.closest('label').classList.add(ok ? 'is-right' : 'is-wrong');
        if (!ok) { var good = $('input[value="' + q.getAttribute('data-a') + '"]', q); if (good) good.closest('label').classList.add('is-right'); }
        if (why) { why.hidden = false; $('.verdict', why).textContent = ok ? 'Right. ' : 'Not quite. '; }
        paint();
      });
    });
    var again = $('[data-mcq-reset]', box);
    if (again) again.addEventListener('click', function () {
      qs.forEach(function (q) {
        q.removeAttribute('data-picked'); q.classList.remove('right', 'wrong');
        $$('input', q).forEach(function (i) { i.checked = false; });
        $$('label', q).forEach(function (l) { l.classList.remove('is-right', 'is-wrong'); });
        var why = $('.mcq-why', q); if (why) why.hidden = true;
      });
      box.classList.remove('passed');
      paint();
    });
    paint();
  });

  // ---------- PubMed filter: builds a search link as you type ----------
  $$('[data-pubmed]').forEach(function (box) {
    var filter = box.getAttribute('data-pubmed');
    var input = $('input', box), link = $('[data-pubmed-link]', box), q = $('[data-pubmed-q]', box);
    var update = function () {
      var topic = (input.value || '').trim();
      var term = topic ? '(' + topic + ') AND ' + filter : filter;
      link.href = 'https://pubmed.ncbi.nlm.nih.gov/?term=' + encodeURIComponent(term);
      q.textContent = term;
    };
    input.addEventListener('input', update);
    box.addEventListener('submit', function (e) { e.preventDefault(); update(); try { window.open(link.href, '_blank', 'noopener'); } catch (err) { /* blocked */ } });
    update();
  });

  // ---------- copy a template ----------
  $$('[data-copy-from]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = d.getElementById(btn.getAttribute('data-copy-from'));
      if (!src) return;
      var text = src.value != null && src.tagName === 'TEXTAREA' ? src.value : src.textContent;
      var label = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', label);
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1400); };
      var manual = function () {
        var holder = btn.closest('.tpl');
        if (holder) holder.classList.add('show-text');
        try { src.focus(); src.select(); } catch (e) { /* */ }
        btn.textContent = 'Press Ctrl+C to copy';
        setTimeout(function () { btn.textContent = label; }, 2500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, manual); else manual();
    });
  });

  // ---------- My progress ----------
  var prog = $('[data-progress]');
  var paintProg = function () {
    var tests = get('tests', {}) || {};
    var stepsDone = 0, stepsAll = 0, tasksDone = 0, tasksAll = 0, testsDone = 0, testsAll = 0;
    $$('[data-pkey]', prog).forEach(function (li) {
      var k = li.getAttribute('data-pkey'), f = window.RS ? window.RS.fraction(k) : 0, c = window.RS && window.RS.subCount ? window.RS.subCount(k) : [0, 0];
      ['done', 'partly', 'fit-skip', 'fit-optional'].forEach(function (c2) { li.classList.remove(c2); });
      var fe = window.RS && window.RS.fit ? window.RS.fit(k) : null;
      if (fe && fe[0] !== 'change') {
        var m = get('design', null);
        li.classList.add('fit-' + fe[0]);
        $('.st', li).textContent = (fe[0] === 'skip' ? 'Not needed for ' : 'Optional for ') + (m ? m.name : 'your design');
        return;
      }
      stepsAll++;
      tasksDone += c[0];
      tasksAll += c[1];
      var st = $('.st', li);
      if (f >= 1) { stepsDone++; li.classList.add('done'); st.textContent = 'Done, ' + c[1] + ' of ' + c[1] + ' subtasks'; }
      else if (f > 0) { li.classList.add('partly'); st.textContent = c[0] + ' of ' + c[1] + ' subtasks done'; }
      else st.textContent = 'Not started';
    });
    $$('[data-tkey]', prog).forEach(function (li) {
      var k = li.getAttribute('data-tkey'), t = tests[k];
      testsAll++;
      li.classList.remove('done', 'partly');
      var st = $('.st', li);
      if (t && t.right >= Math.ceil(t.total * PASS)) { testsDone++; li.classList.add('done'); st.textContent = 'Passed, ' + t.right + ' of ' + t.total; }
      else if (t) { li.classList.add('partly'); st.textContent = 'Best ' + t.right + ' of ' + t.total; }
      else st.textContent = 'Not tried';
    });
    var sum = $('[data-progress-sum]', prog);
    if (sum) sum.textContent = stepsDone + ' of ' + stepsAll + ' steps done · ' + testsDone + ' of ' + testsAll + ' self-tests passed';
    var totals = { steps: [stepsDone, stepsAll], tasks: [tasksDone, tasksAll], tests: [testsDone, testsAll] };
    $$('[data-progress-value]', prog).forEach(function (value) {
      var total = totals[value.dataset.progressValue];
      value.textContent = total[0] + ' of ' + total[1];
    });
    $$('[data-progress-bar]', prog).forEach(function (bar) {
      var total = totals[bar.dataset.progressBar];
      bar.style.width = (total[1] ? Math.round(total[0] / total[1] * 100) : 0) + '%';
    });
  };
  if (prog) {
    paintProg();
    document.addEventListener('rs-sync', paintProg);
    var clear = $('[data-tests-clear]', prog);
    if (clear) clear.addEventListener('click', function () {
      if (!clear.classList.contains('armed')) { clear.classList.add('armed'); clear.textContent = 'Press again to clear'; setTimeout(function () { clear.classList.remove('armed'); clear.textContent = 'Clear self-test results'; }, 3000); return; }
      var before = get('tests', {});
      set('tests', {}); clear.classList.remove('armed'); clear.textContent = 'Clear self-test results'; paintProg();
      if (window.RS && window.RS.toast) window.RS.toast('Self-test results cleared.', { undo: function () { window.RS.putBack('tests', before); } });
    });
  }
})();
