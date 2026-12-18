/* researchsteps: the text side of "Use your AI". No page code here, so the build, the browser and the tests share it.
   - scan(text): looks for things that may identify a person (emails, phone numbers, record numbers, exact dates, titles with names).
   - assemble(prompt, work): the prompt, the standard rules and the student's own work, kept under 14,000 characters.
   - disclosure(entries): a draft AI-use statement for the cover letter, the methods and the acknowledgements. */
(function (g) {
  var LIMIT = 14000;
  var RULES = 'Rules for your answer: Use plain language. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Do not invent references, numbers or quotes. I have not included names, record numbers, dates of birth or raw participant data, and you should not ask for them.';

  // ---------------------------------------------------------------- privacy scan
  var MONTHS = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  var CHECKS = [
    ['an email address', /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g],
    ['a date of birth', /\b(?:DOB|D\.O\.B\.?|date of birth|born on)\b/gi],
    ['an exact date', new RegExp('\\b(?:\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{2,4}|\\d{4}-\\d{1,2}-\\d{1,2}|\\d{1,2}(?:st|nd|rd|th)?\\s+' + MONTHS + '\\.?,?\\s+\\d{4}|' + MONTHS + '\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4})\\b', 'gi')],
    ['a record or ID number', /\b(?:MRN|NHS|NIN|SSN|hospital|medical record|record|file|patient|case|chart|ID|identity|passport)\s*(?:no\.?|number|num|#)?\s*[:#-]?\s*[A-Z]{0,3}[0-9][0-9 -]{3,}[0-9A-Z]\b/gi],
    ['a phone number', /(?:\+|\b00)\d[\d\s().-]{7,}\d|\(\d{2,4}\)\s?\d[\d\s.-]{5,}\d|\b0\d{2,4}[\s.-]?\d{3}[\s.-]?\d{3,4}\b/g],
    ['a long number that may be an ID', /\b\d(?:[\s-]?\d){6,}\b/g],
    ['a title and a name', /\b(?:Mr|Mrs|Ms|Miss|Mx)\.?\s+[A-Z][a-z]+/g],
  ];
  // References, DOIs, PubMed IDs, web links and years are not personal data: take them out before scanning.
  function clean(text) {
    return String(text || '')
      .replace(/\b10\.\d{4,9}\/\S+/g, ' ')
      .replace(/https?:\/\/\S+/g, ' ')
      .replace(/\b(?:PMID|PMCID|PMC|ISBN|ISSN|doi)\s*:?\s*[A-Z]*\d[\d-]*/gi, ' ');
  }
  function scan(text) {
    var t = clean(text), found = [], seen = {};
    CHECKS.forEach(function (c) {
      var m = t.match(c[1]);
      if (!m) return;
      m.forEach(function (x) {
        x = x.trim();
        if (c[0] === 'a long number that may be an ID' && /^\d{4}$/.test(x)) return;
        // a number already counted as a phone number or record number is not counted again
        var key = x.replace(/\D/g, '') || x;
        if (seen[key]) return;
        seen[key] = 1;
        found.push({ kind: c[0], text: x.length > 40 ? x.slice(0, 40) + '…' : x });
      });
    });
    return found;
  }

  // ---------------------------------------------------------------- the prompt sent to an AI
  function assemble(prompt, work, workLabel) {
    var head = String(prompt || '').trim() + '\n\n' + RULES;
    var w = String(work || '').trim();
    if (!w) return head;
    var label = '\n\n' + (workLabel || 'My work') + ':\n';
    var NOTE = '\n(cut to fit the length an AI chat accepts)';
    var room = LIMIT - head.length - label.length;
    if (w.length > room) w = w.slice(0, Math.max(0, room - NOTE.length - 1)).replace(/\s+\S*$/, '') + NOTE;
    return head + label + w;
  }

  // ---------------------------------------------------------------- AI-use disclosure draft
  // Entry: { step, tool, version, date, kind, what, prompt, checked }.
  // kind: writing | planning | literature | analysis | other.
  // ICMJE: describe AI use in the cover letter and in the submitted work. Writing help goes in the acknowledgements;
  // AI used for data collection, analysis or figures goes in the methods, with the WAME detail (tool, version, date, prompt).
  var KINDS = { writing: 'Writing or editing help', planning: 'Planning or checking our work', literature: 'Searching or summarising literature', analysis: 'Data collection, analysis or figures', other: 'Something else' };
  var IN_METHODS = { literature: 1, analysis: 1 };
  function nameOf(e) { return (String(e.tool || '').trim() || 'an AI tool') + (String(e.version || '').trim() ? ' (' + String(e.version).trim() + ')' : ''); }
  function whatOf(e) { var w = String(e.what || '').trim().replace(/\.+$/, ''); return w ? w.charAt(0).toLowerCase() + w.slice(1) : 'help with this work'; }
  function list(a) { return a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function disclosure(entries) {
    entries = (entries || []).filter(function (e) { return e && (String(e.tool || '').trim() || String(e.what || '').trim()); });
    if (!entries.length) {
      return {
        none: true,
        cover: 'We did not use generative AI tools in preparing this work.',
        methods: '',
        ack: '',
        prompts: '',
        note: 'Your AI use log is empty. Use this only if nobody in the team used an AI tool for this work. If someone did, add it to the log on the step where it was used.'
      };
    }
    var tools = [];
    entries.forEach(function (e) { var n = nameOf(e); if (tools.indexOf(n) === -1) tools.push(n); });
    var m = entries.filter(function (e) { return IN_METHODS[e.kind]; }), a = entries.filter(function (e) { return !IN_METHODS[e.kind]; });
    var where = [m.length ? 'the Methods' : '', a.length ? 'the Acknowledgements' : ''].filter(Boolean);
    var cover = 'We used generative AI tools while preparing this work: ' + list(tools) + '. We describe this use in ' + list(where) + '. The authors checked all AI output and take full responsibility for the content. No AI tool is listed as an author.';
    var sentence = function (e) { var n = nameOf(e); return n.charAt(0).toUpperCase() + n.slice(1) + ' was used' + (String(e.date || '').trim() ? ' on ' + String(e.date).trim() : '') + ' for this task: ' + whatOf(e) + '.'; };
    var methods = m.length ? m.map(sentence).join(' ') + ' The full prompts are given in the supplementary material. The authors checked every output against the source data and the papers cited.' : '';
    var ack = a.length ? a.map(sentence).join(' ') + ' The authors reviewed and edited all AI output and take responsibility for the final text.' : '';
    var prompts = m.filter(function (e) { return String(e.prompt || '').trim(); }).map(function (e, i) { return 'Prompt ' + (i + 1) + ' (' + nameOf(e) + (e.date ? ', ' + e.date : '') + '):\n' + String(e.prompt).trim(); }).join('\n\n');
    var unchecked = entries.filter(function (e) { return !e.checked; }).length;
    return {
      none: false, cover: cover, methods: methods, ack: ack, prompts: prompts,
      note: (unchecked ? unchecked + ' log entr' + (unchecked === 1 ? 'y is' : 'ies are') + ' not marked as checked. Check that output before you submit. ' : '') + 'Check your journal\'s AI policy and the GAMER reporting guideline before you submit.'
    };
  }
  function disclosureText(d) {
    return ['Cover letter:\n' + d.cover, d.methods ? 'Methods:\n' + d.methods : '', d.ack ? 'Acknowledgements:\n' + d.ack : '', d.prompts ? 'Supplementary material, AI prompts:\n' + d.prompts : ''].filter(Boolean).join('\n\n');
  }
  g.RS_AI_TEXT = { scan: scan, assemble: assemble, disclosure: disclosure, disclosureText: disclosureText, KINDS: KINDS, RULES: RULES, LIMIT: LIMIT };
})(typeof window !== 'undefined' ? window : globalThis);
