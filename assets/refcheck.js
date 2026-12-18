/* researchsteps reference checker.
   Paste a reference list, one reference per line. Each DOI or PubMed ID is looked up in PubMed, OpenAlex and
   Europe PMC, straight from the browser. Anything that cannot be found, or that belongs to a different paper,
   is flagged. It catches made-up references, whoever or whatever wrote them.
   Only the DOI, the PubMed ID or the reference line itself is sent, and only when Check is pressed. */
(function () {
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var API = {
    pubmed: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',
    epmc: 'https://www.ebi.ac.uk/europepmc/webservices/rest/search',
    openalex: 'https://api.openalex.org/works'
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

  // ---------------------------------------------------------------- reading the pasted list
  function parse(text) {
    return String(text || '').split(/\r?\n/).map(function (line) { return line.replace(/\s+/g, ' ').trim(); }).filter(function (line) { return line.length > 5; }).slice(0, 200).map(function (line) {
      var doi = (line.match(/\b10\.\d{4,9}\/[^\s"<>]+/) || [''])[0].replace(/[.,;:)\]]+$/, '');
      var pm = line.match(/\bPMID:?\s*(\d{1,9})\b/i) || line.match(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d{1,9})/i) || line.match(/ncbi\.nlm\.nih\.gov\/pubmed\/(\d{1,9})/i);
      return { raw: line, doi: doi.toLowerCase(), pmid: pm ? pm[1] : '' };
    });
  }
  // The words of the reference that are not its identifiers, links, numbers or very short words.
  function words(s) {
    return String(s || '').toLowerCase().replace(/https?:\/\/\S+/g, ' ').replace(/\b10\.\d{4,9}\/\S+/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[^a-z\u00c0-\u024f\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
  }
  // How much of the found title appears in the pasted reference: 0 to 1.
  function overlap(title, line) {
    var t = words(title), l = words(line), n = 0;
    if (!t.length) return 0;
    t.forEach(function (w) { if (l.indexOf(w) !== -1) n++; });
    return n / t.length;
  }

  // ---------------------------------------------------------------- asking the databases
  function getJson(url, ms) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, ms || 15000) : null;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (timer) clearTimeout(timer);
      if (r.status === 404) return { __missing: true };
      if (!r.ok) throw new Error('status ' + r.status);
      return r.json();
    }, function (e) { if (timer) clearTimeout(timer); throw e; });
  }
  // Each lookup answers { found: true, title } or { found: false }, or rejects when the service cannot be reached.
  function byPmid(pmid) {
    return getJson(API.pubmed + 'esummary.fcgi?db=pubmed&retmode=json&tool=researchsteps&id=' + encodeURIComponent(pmid)).then(function (j) {
      var r = j && j.result && j.result[pmid];
      return r && !r.error && r.title ? { found: true, title: r.title, src: 'PubMed' } : { found: false };
    });
  }
  function doiOpenAlex(doi) {
    return getJson(API.openalex + '/https://doi.org/' + encodeURI(doi) + '?select=title,doi').then(function (j) {
      return j && !j.__missing && j.title ? { found: true, title: j.title, src: 'OpenAlex' } : { found: false };
    });
  }
  function doiEpmc(doi) {
    return getJson(API.epmc + '?format=json&resultType=lite&pageSize=1&query=' + encodeURIComponent('DOI:"' + doi + '"')).then(function (j) {
      var r = j && j.resultList && j.resultList.result && j.resultList.result[0];
      return r && r.title ? { found: true, title: r.title, src: 'Europe PMC' } : { found: false };
    });
  }
  function titleOpenAlex(line) {
    var q = words(line).slice(0, 25).join(' ');
    if (!q) return Promise.resolve({ found: false });
    return getJson(API.openalex + '?per-page=3&select=title,doi&search=' + encodeURIComponent(q)).then(function (j) {
      var best = null;
      ((j && j.results) || []).forEach(function (r) { var o = overlap(r.title, line); if (r.title && words(r.title).length >= 3 && (!best || o > best.o)) best = { o: o, title: r.title, doi: (r.doi || '').replace(/^https?:\/\/doi\.org\//, '') }; });
      return best && best.o >= 0.85 ? { found: true, title: best.title, doi: best.doi, src: 'OpenAlex' } : { found: false };
    });
  }
  // Ask each source in turn until one finds the record. "Not found" needs at least one source to have answered.
  function firstFound(fns) {
    var answered = 0;
    return fns.reduce(function (p, fn) {
      return p.then(function (hit) {
        if (hit) return hit;
        return fn().then(function (r) { answered++; return r.found ? r : null; }, function () { return null; });
      });
    }, Promise.resolve(null)).then(function (hit) { return hit || (answered ? { found: false } : { failed: true }); });
  }
  // verdict: ok | mismatch | notfound | title (found by title only) | noid (no identifier, not found by title) | error
  function check(e) {
    var fns = [];
    if (e.pmid) fns.push(function () { return byPmid(e.pmid); });
    if (e.doi) { fns.push(function () { return doiOpenAlex(e.doi); }); fns.push(function () { return doiEpmc(e.doi); }); }
    var id = e.pmid ? 'PubMed ID ' + e.pmid : e.doi ? 'DOI ' + e.doi : '';
    if (!fns.length) {
      return firstFound([function () { return titleOpenAlex(e.raw); }]).then(function (r) {
        if (r.failed) return { v: 'error', msg: 'Could not reach the databases. Try again.' };
        if (r.found) return { v: 'title', msg: 'No DOI or PubMed ID, but a paper with this title exists' + (r.doi ? ' (DOI ' + r.doi + ')' : '') + '. Add its DOI and check again.', title: r.title };
        return { v: 'noid', msg: 'No DOI or PubMed ID, and no paper with this title was found. Find the paper yourself before you cite it.' };
      });
    }
    return firstFound(fns).then(function (r) {
      if (r.failed) return { v: 'error', msg: 'Could not reach the databases. Try again.' };
      if (!r.found) return { v: 'notfound', msg: 'The ' + id + ' was not found in PubMed, OpenAlex or Europe PMC. This reference may be made up. Find the paper yourself before you cite it.' };
      var mine = words(e.raw);
      if (mine.length >= 5 && overlap(r.title, e.raw) < 0.5) return { v: 'mismatch', msg: 'The ' + id + ' exists, but it belongs to a different paper. Check which one you mean.', title: r.title };
      return { v: 'ok', msg: 'Found in ' + r.src + '.', title: r.title };
    });
  }
  function checkAll(list, onEach) {
    var out = [], i = 0;
    function next() {
      if (i >= list.length) return Promise.resolve(out);
      var k = i++;
      return check(list[k]).then(function (r) { out[k] = r; if (onEach) onEach(k, r); return next(); });
    }
    // two at a time keeps within the services' fair-use limits
    return Promise.all([next(), next()]).then(function () { return out; });
  }
  var FLAG = { ok: false, mismatch: true, notfound: true, title: true, noid: true, error: true };
  var LABEL = { ok: 'Found', mismatch: 'Different paper', notfound: 'Not found', title: 'Add the DOI', noid: 'Cannot confirm', error: 'Not checked' };
  window.RS_REFCHECK = { parse: parse, check: check, checkAll: checkAll, overlap: overlap, FLAG: FLAG };

  // ---------------------------------------------------------------- the page
  Array.prototype.slice.call(document.querySelectorAll('[data-tool="refcheck"]')).forEach(function (root) {
    var form = $('form', root), ta = $('textarea[name="refs"]', root), out = $('[data-out]', root), status = $('[data-status]', root), btn = $('[data-refcheck-go]', root);
    var KEY = 'rs.tool.refcheck';
    var empty = out.innerHTML;
    try { var saved = JSON.parse(localStorage.getItem(KEY) || 'null'); if (saved && typeof saved.refs === 'string') ta.value = saved.refs; } catch (e) {}
    ta.addEventListener('input', function () { try { localStorage.setItem(KEY, JSON.stringify({ refs: ta.value.slice(0, 60000) })); } catch (e) {} });
    function row(k, e, r) {
      return '<li class="ref-item ref-v-' + (r ? r.v : 'wait') + '" data-ref="' + k + '"><span class="ref-tag">' + (r ? LABEL[r.v] : 'Checking') + '</span><div><p class="ref-raw">' + esc(e.raw) + '</p>' +
        (r ? '<p class="ref-msg small">' + esc(r.msg) + '</p>' + (r.title && r.v !== 'ok' ? '<p class="ref-title small"><span class="k">The record says</span> ' + esc(String(r.title).replace(/<[^>]+>/g, '')) + '</p>' : '') : '') + '</div></li>';
    }
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var list = parse(ta.value);
      if (!list.length) { status.textContent = 'Paste your reference list first, one reference per line.'; out.innerHTML = empty; return; }
      btn.disabled = true;
      status.textContent = 'Checking ' + list.length + ' reference' + (list.length === 1 ? '' : 's') + '…';
      out.innerHTML = '<ol class="ref-list" role="list">' + list.map(function (e, k) { return row(k, e, null); }).join('') + '</ol>';
      checkAll(list, function (k, r) {
        var li = $('[data-ref="' + k + '"]', out);
        if (li) li.outerHTML = row(k, list[k], r);
      }).then(function (res) {
        var flagged = res.filter(function (r) { return FLAG[r.v]; }).length, failed = res.filter(function (r) { return r.v === 'error'; }).length;
        status.textContent = (list.length - flagged) + ' of ' + list.length + ' found. ' + (flagged ? flagged + ' need your attention' + (failed ? ' (' + failed + ' could not be checked)' : '') + '.' : 'Nothing flagged. Still read every paper you cite.');
        btn.disabled = false;
      });
    });
    var clr = $('[data-tool-reset]', root);
    if (clr) clr.addEventListener('click', function () { ta.value = ''; out.innerHTML = empty; status.textContent = ''; try { localStorage.removeItem(KEY); } catch (e) {} });
    var ex = $('[data-tool-example]', root);
    if (ex) ex.addEventListener('click', function () {
      ta.value = 'Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 statement: an updated guideline for reporting systematic reviews. BMJ. 2021;372:n71. doi:10.1136/bmj.n71\nSmith J, Lee K. Coffee intake and exam scores in medical students: a made-up example. J Imaginary Med. 2024;12:1-9. doi:10.9999/jim.2024.00123';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    });
  });
})();
