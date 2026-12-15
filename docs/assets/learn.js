/* researchsteps. learning features: self-tests, the practice page, PubMed filters, template copy buttons
   and the My progress page. Runs in the browser only; results are saved in this browser (localStorage). */
(function () {
  'use strict';
  var d = document;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var get = function (k, dflt) { try { var v = localStorage.getItem('rs.' + k); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } };
  var set = function (k, v) { try { localStorage.setItem('rs.' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } };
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
  if (prog) {
    var checks = get('checks', {}) || {};
    var tests = get('tests', {}) || {};
    var isDone = function (k) { var c = checks[k]; return !!(c && c.total && c.done && c.done.length >= c.total); };
    var stepsDone = 0, stepsAll = 0, testsDone = 0, testsAll = 0;
    var works = get('work', {}) || {};
    $$('[data-pkey]', prog).forEach(function (li) {
      var k = li.getAttribute('data-pkey'), f = window.RS ? window.RS.fraction(k) : (isDone(k) ? 1 : 0), w = works[k];
      var fe = window.RS && window.RS.fit ? window.RS.fit(k) : null;
      if (fe && fe[0] !== 'change') {
        var m = get('design', null);
        li.classList.add('fit-' + fe[0]);
        $('.st', li).textContent = (fe[0] === 'skip' ? 'Not needed for ' : 'Optional for ') + (m ? m.name : 'your design');
        return;
      }
      stepsAll++;
      var st = $('.st', li), score = w && w.scores && w.scores.some(function (x) { return x !== null && x !== undefined; }) ? ', work scored ' + Math.round(100 * w.scores.reduce(function (a, x) { return a + (+x || 0); }, 0) / (2 * w.scores.length)) + '%' : '';
      if (f >= 1) { stepsDone++; li.classList.add('done'); st.textContent = 'Done' + score; }
      else if (f > 0) { li.classList.add('partly'); st.textContent = 'About ' + Math.round(f * 100) + '% done' + score; }
      else st.textContent = 'Not started';
    });
    $$('[data-tkey]', prog).forEach(function (li) {
      var k = li.getAttribute('data-tkey'), t = tests[k];
      testsAll++;
      var st = $('.st', li);
      if (t && t.right >= Math.ceil(t.total * PASS)) { testsDone++; li.classList.add('done'); st.textContent = 'Passed, ' + t.right + ' of ' + t.total; }
      else if (t) { li.classList.add('partly'); st.textContent = 'Best ' + t.right + ' of ' + t.total; }
      else st.textContent = 'Not tried';
    });
    var sum = $('[data-progress-sum]', prog);
    if (sum) sum.textContent = stepsDone + ' of ' + stepsAll + ' steps done · ' + testsDone + ' of ' + testsAll + ' self-tests passed';
    $$('[data-progress-bar]', prog).forEach(function (bar) {
      var kind = bar.getAttribute('data-progress-bar');
      var v = kind === 'steps' ? (stepsAll ? stepsDone / stepsAll : 0) : (testsAll ? testsDone / testsAll : 0);
      bar.style.width = Math.round(v * 100) + '%';
    });
    var clear = $('[data-tests-clear]', prog);
    if (clear) clear.addEventListener('click', function () {
      if (!clear.classList.contains('armed')) { clear.classList.add('armed'); clear.textContent = 'Press again to clear'; setTimeout(function () { clear.classList.remove('armed'); clear.textContent = 'Clear self-test results'; }, 3000); return; }
      set('tests', {}); location.reload();
    });
  }
})();
