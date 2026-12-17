class Component extends DCLogic {
  constructor(p) {
    super(p);
    const w = typeof window !== 'undefined' ? window : null;
    this.mq = w && w.matchMedia ? w.matchMedia('(prefers-reduced-motion: reduce)') : null;
    this.dq = w && w.matchMedia ? w.matchMedia('(prefers-color-scheme: dark)') : null;
    this.D = this.data();
    const P0 = this.props || {};
    const DEF = __DEFAULTS__;
    const P = {};
    Object.keys(DEF).forEach((k) => { P[k] = P0[k] != null && P0[k] !== '' ? P0[k] : DEF[k]; });
    this.P = P;
    const tab = P.tab || '';
    const SET = ['Profile', 'Project', 'Notifications', 'Appearance', 'AI connections', 'Data'];
    this.state = {
      screen: P.screen || 'home', theme: P.theme || 'Light', sysDark: !!(this.dq && this.dq.matches),
      compact: false, leaving: false,
      stepsTab: tab === 'Files' ? 'Files' : 'Steps', teamTab: tab === 'Workload' ? 'Workload' : 'Members',
      calTab: tab === 'Timeline' ? 'Timeline' : 'Calendar', setTab: SET.indexOf(tab) >= 0 ? tab : 'Profile', helpTab: 'Guides',
      q: '', phaseF: 0, sortBy: 'due', fileStep: 'all', fileKind: 'all', fileMode: 'List',
      board: 'Board', mine: false, supView: false, stageTab: 1, sel: '05.4', dragId: null, overCol: -1,
      ai: 'Claude', copied: false, logText: '', logChecked: true, logs: this.D.logs.slice(),
      tasks: this.D.tasks.map((t) => Object.assign({}, t)),
      tl: this.D.tl.map((b) => Object.assign({}, b)), tlMode: 'Timeline', tlMine: false, tlDrag: null,
      homeMine: false, calY: 2026, calM: 11, calD: 18, calKind: 'All', events: this.D.events.slice(),
      metric: 0, weeks: 12, count: 1, prev: null, lineHover: -1, barHover: -1,
      teamF: 'Everyone', invites: [], msgs: this.D.msgs.slice(), msgText: '',
      secSel: 3, secs: this.D.secs.map((s) => Object.assign({}, s, { items: s.items.map((i) => Object.assign({}, i)) })),
      syncing: false, synced: 'Synced 2 min ago', libF: 'All',
      alerts: { Mentions: true, Deadlines: true, 'Supervisor replies': true, 'Every upload': false, 'Morning digest': false },
      conn: { claude: true, chatgpt: false, google: true }, unread: 3,
      modal: P.open ? this.initialModal(P.open) : null, modalOut: false, palQ: '', palCur: 0,
      dragY: 0, sheetDrag: false, sheetGone: false, toast: null, busy: {}, wiz: 0,
      idea: 'Does poor sleep make medical students do worse in exams?',
      pico: ['Medical students, years 1 to 6, at our university', 'Poor sleep quality (PSQI score above 5)', 'Good sleep quality (PSQI 5 or less)', 'Score in the last end-of-term exam'],
      dq: [0, 0, 0], form: {}, formErr: '', reveal: null
    };
    this.rootRef = (el) => { this.root = el; };
    this.scrollRef = (el) => { this.scroller = el; };
    this.palRef = (el) => { if (el && el !== this.palEl) { this.palEl = el; try { el.focus({ preventScroll: true }); } catch (e) {} } };
  }

  initialModal(k) {
    if (k === 'step') return { kind: 'step', code: '05' };
    if (k === 'new' || k === 'notif' || k === 'account') return { kind: k, top: 62, right: 14 };
    if (k === 'edit') return { kind: 'edit', id: '05.4' };
    return { kind: k };
  }

  data() {
    const people = [
      { id: 0, ini: 'SH', name: 'Sara Haddad', first: 'Sara', role: 'Leader', kind: 'Students', av: '', email: 'sara@uni.example', credit: 'Conceptualization, project lead, writing (first draft)', hours: 28, load: 70 },
      { id: 1, ini: 'OK', name: 'Omar Khalil', first: 'Omar', role: 'Member', kind: 'Students', av: 'av1', email: 'omar@uni.example', credit: 'Methodology, data collection tools', hours: 24, load: 60 },
      { id: 2, ini: 'NS', name: 'Noor Saleh', first: 'Noor', role: 'Member', kind: 'Students', av: 'av2', email: 'noor@uni.example', credit: 'Data curation, formal analysis', hours: 30, load: 82 },
      { id: 3, ini: 'YA', name: 'Yousef Amin', first: 'Yousef', role: 'Member', kind: 'Students', av: '', email: 'yousef@uni.example', credit: 'Investigation, writing (review and editing)', hours: 20, load: 45 },
      { id: 4, ini: 'LM', name: 'Dr Lina Mansour', first: 'Dr Lina', role: 'Supervisor', kind: 'Supervisor', av: 'av1', email: 'l.mansour@hospital.example', credit: 'Supervision. Approves steps with one tap.', hours: 4, load: 25 }
    ];
    const phases = ['Set up', 'Question', 'Design and plan', 'Approvals', 'Conduct', 'Analysis', 'Writing', 'Submission', 'After'];
    // code, name, phase, status, pct, due, owner, used, subDone, subAll
    const S = [
      ['00', 'Team, supervisor and authorship', 0, 'ok', 100, '2 Oct', 0, 100, 4, 4],
      ['01', 'Question', 1, 'ok', 100, '16 Oct', 0, 100, 5, 5],
      ['02', 'Literature', 1, 'ok', 100, '6 Nov', 3, 100, 6, 6],
      ['03', 'Design and reporting guideline', 2, 'ok', 100, '27 Nov', 1, 100, 4, 4],
      ['04', 'Sample and sample size', 2, 'wait', 90, '11 Dec', 2, 95, 2, 3],
      ['05', 'Variables and data tools', 2, 'doing', 50, '28 Dec', 0, 65, 4, 8],
      ['06', 'Analysis plan and data plan', 2, 'doing', 10, '8 Jan', 2, 20, 0, 2],
      ['07', 'Protocol', 2, 'todo', 0, '15 Jan', 0, 0, 0, 5],
      ['08', 'Ethics and permissions', 3, 'todo', 0, '29 Jan', 1, 0, 0, 6],
      ['09', 'Registration and pilot', 3, 'todo', 0, '12 Feb', 3, 0, 0, 4],
      ['10', 'Data gathering', 4, 'todo', 0, '12 Mar', 1, 0, 0, 5],
      ['11', 'Analysis', 5, 'todo', 0, '2 Apr', 2, 0, 0, 6],
      ['12', 'Interpretation', 5, 'todo', 0, '16 Apr', 0, 0, 0, 3],
      ['13', 'Choose a journal', 6, 'todo', 0, '23 Apr', 3, 0, 0, 3],
      ['14', 'Write', 6, 'todo', 0, '21 May', 0, 0, 0, 8],
      ['15', 'Submit', 7, 'todo', 0, '4 Jun', 0, 0, 0, 4],
      ['16', 'Peer review', 7, 'todo', 0, 'Aug', 0, 0, 0, 3],
      ['17', 'Share', 8, 'todo', 0, 'Sep', 3, 0, 0, 3]
    ];
    const steps = S.map((x, i) => ({ code: x[0], name: x[1], phase: x[2], st: x[3], pct: x[4], due: x[5], owner: x[6], used: x[7], subDone: x[8], subAll: x[9], order: i }));
    const T = [
      ['05.1', '05', 'List every variable from your question', 0, 3, '2026-12-14', 'Outcome: exam score (0 to 100). Exposure: PSQI global score. Confounders: year of study, sex, caffeine, screen time, study hours, paid job.', 'List every variable we need for this question: outcome, exposure and possible confounders. Explain each in one line.'],
      ['05.2', '05', 'Write the data dictionary', 2, 3, '2026-12-15', '18 variables defined in the sheet "data dictionary v2". Missing answers coded as 99.', 'Check our data dictionary for missing variables, unclear coding or units. Here is a summary of it: [paste a summary, no participant data].'],
      ['05.3', '05', 'Pick a validated sleep scale and check its licence', 1, 2, '2026-12-16', 'PSQI, 19 items, validated in student groups. Free for non-commercial research with citation.', 'Compare validated sleep quality scales for students (for example PSQI) on length, validation and licence. Say if you are unsure about a licence.'],
      ['05.4', '05', 'Decide how exam scores are collected', 0, 1, '2026-12-20', 'Option A: students type their score (fast, may be wrong). Option B: faculty records with consent (accurate, needs permission). Leaning to B.', 'List the pros and cons of self-reported exam scores versus official faculty records, including bias and the permissions each needs.'],
      ['05.5', '05', 'Draft the questionnaire in order', 3, 1, '2026-12-23', 'Consent page, then demographics, then PSQI, then confounders, exam score last.', 'Suggest a question order for a student survey on sleep and exam scores, and say where people tend to stop answering.'],
      ['05.6', '05', 'Add confounder questions', 2, 1, '2026-12-22', 'Dr Lina: add caffeine and paid work questions, keep it under 10 minutes.', 'Write short, neutral survey questions for caffeine intake, screen time before bed and paid work hours.'],
      ['05.7', '05', 'Choose an approved form platform', 1, 0, '2026-12-24', '', 'List what to ask our university before using an online form tool for health research data.'],
      ['05.8', '05', 'Plan the pilot', 0, 0, '2026-12-28', '', 'Make a short plan to pilot a 10-minute student survey with 10 people, and what to measure in the pilot.'],
      ['04.2', '04', 'Sample size sheet', 2, 2, '2026-12-11', '220 students needed for 80% power.', 'Explain how to check a sample size for comparing mean exam scores between two groups.'],
      ['04.1', '04', 'Agree the sampling frame', 0, 3, '2026-12-04', 'All students in years 1 to 6.', ''],
      ['06.1', '06', 'Write the analysis plan (SAP)', 2, 1, '2027-01-08', '', 'Draft a statistical analysis plan outline for a cross-sectional survey with a continuous outcome.'],
      ['06.2', '06', 'Data management plan', 1, 0, '2027-01-08', '', '']
    ];
    const tasks = T.map((x) => ({ id: x[0], step: x[1], title: x[2], owner: x[3], status: x[4], due: x[5], work: x[6], prompt: x[7], back: x[0] === '05.6' }));
    const events = [
      ['2026-11-13', 'Literature search done', 'Deadline', '', '', '02'],
      ['2026-11-27', 'Dr Lina approved Step 02', 'Supervisor', '', '', '02'],
      ['2026-12-04', 'Dr Lina approved Step 03', 'Supervisor', '', '', '03'],
      ['2026-12-11', 'Step 04 due · sample size', 'Deadline', '', '', '04'],
      ['2026-12-14', 'Team meeting', 'Meeting', '19:00', '20:00', ''],
      ['2026-12-16', 'PSQI sent for review', 'Supervisor', '', '', '05'],
      ['2026-12-18', 'Team call', 'Meeting', '19:00', '19:45', ''],
      ['2026-12-20', 'Exam score decision due', 'Deadline', '', '', '05'],
      ['2026-12-22', 'Dr Lina office hour', 'Supervisor', '13:00', '13:30', ''],
      ['2026-12-23', 'Questionnaire draft due', 'Deadline', '', '', '05'],
      ['2026-12-28', 'Step 05 due', 'Deadline', '', '', '05'],
      ['2026-12-30', 'Pilot planning', 'Meeting', '18:00', '19:00', ''],
      ['2027-01-08', 'Step 06 due · analysis plan', 'Deadline', '', '', '06'],
      ['2027-01-11', 'Faculty office: exam records', 'Data', '10:00', '10:30', '10'],
      ['2027-01-29', 'Ethics application due', 'Deadline', '', '', '08']
    ].map((e) => ({ date: e[0], t: e[1], kind: e[2], from: e[3], to: e[4], code: e[5] }));
    const tl = [
      { code: '04', start: 0, len: 1, st: 'wait' }, { code: '05', start: 0, len: 4, st: 'doing' },
      { code: '06', start: 3, len: 3, st: 'doing' }, { code: '07', start: 6, len: 2, st: 'plan' },
      { code: '08', start: 8, len: 3, st: 'plan' }, { code: '09', start: 11, len: 2, st: 'plan' },
      { code: '10', start: 13, len: 3, st: 'plan' }
    ];
    const links = [['05', '07'], ['06', '07'], ['07', '08'], ['08', '09'], ['09', '10']];
    const I = (h, src, text, st) => ({ h, src, text, st });
    const secs = [
      { name: 'Title', src: 'From Step 01', status: 'Done', tag: 't-ok', words: 14, target: 20, items: [I('Title', 'From Step 01', 'Sleep quality and exam performance among medical students: a cross-sectional survey', 'indoc')] },
      { name: 'Abstract', src: 'Written last', status: 'Not started', tag: 't-todo', words: 0, target: 250, items: [I('Structured abstract', 'After Step 12', 'Background, methods, results and conclusion, about 250 words.', 'wait')] },
      { name: 'Introduction', src: 'Steps 01 and 02', status: 'Drafting', tag: 't-doing', words: 420, target: 600, items: [I('What is known', 'From Step 02', 'Poor sleep is common among medical students, and studies from other countries link it to lower grades.', 'indoc'), I('The gap', 'From Step 01', 'No study has looked at students at our university, where exams cluster in two short periods.', 'indoc'), I('Aim', 'From Step 01', 'To find whether poor sleep quality is linked to lower end-of-term exam scores.', 'ready')] },
      { name: 'Methods', src: 'Steps 03 to 08', status: 'Drafting', tag: 't-doing', words: 610, target: 1200, items: [I('Study design', 'From Step 03', 'Cross-sectional survey of medical students at [UNIVERSITY] between [MONTH] and [MONTH] 2027.', 'indoc'), I('Participants', 'From Step 04', 'All students in years 1 to 6 were invited. We needed 220 students, based on the sample size sheet.', 'indoc'), I('Variables', 'From subtasks 05.1 to 05.3', 'Sleep quality was measured with the Pittsburgh Sleep Quality Index (PSQI); a global score above 5 meant poor sleep.', 'ready'), I('Statistical analysis', 'Waits for Step 06', 'Fills in when the analysis plan is approved.', 'wait'), I('Ethics', 'Waits for Step 08', 'Committee name and approval number go here.', 'wait')] },
      { name: 'Results', src: 'After Step 11', status: 'Not started', tag: 't-todo', words: 0, target: 900, items: [I('Results tables', 'After Step 11', 'Table shells from your analysis plan, ready to fill.', 'wait')] },
      { name: 'Discussion', src: 'After Step 12', status: 'Not started', tag: 't-todo', words: 0, target: 1000, items: [I('Discussion', 'After Step 12', 'Main finding, strengths and limits, and what it means for students.', 'wait')] },
      { name: 'Declarations', src: 'Step 00 and the AI-use log', status: 'For review', tag: 't-wait', words: 150, target: 300, items: [I('Author contributions', 'From Step 00', 'CRediT roles as agreed: Sara Haddad (conceptualization, writing), Omar Khalil (methodology), Noor Saleh (data curation, analysis), Yousef Amin (investigation, editing), Lina Mansour (supervision).', 'ready'), I('AI use', 'From the AI-use log', 'Drafted from the log entries. See the disclosure card.', 'ready'), I('Funding and conflicts', 'From Step 00', 'No funding. No conflicts of interest.', 'indoc')] }
    ];
    const logs = [
      { who: 'Noor', tool: 'ChatGPT', when: 'Today 10:05', what: 'Checked the data dictionary for missing units' },
      { who: 'Sara', tool: 'Claude', when: 'Yesterday', what: 'Listed ways to collect exam scores, and their bias' }
    ];
    const msgs = [
      { p: 3, when: '11:30', text: 'Should the exam score question come last? People may stop early.' },
      { p: 4, when: '12:02', text: 'Yes, last. And records are better than self-report if the faculty agrees.' },
      { p: 0, when: '12:10', text: '@Omar can you check if REDCap is approved for us?' }
    ];
    const files = [
      ['Manuscript', 'DOC', '14', 0, '10 min ago', 'live'], ['Questionnaire draft v3.docx', 'DOCX', '05', 3, '2 h ago', '48 KB'],
      ['Data dictionary v2.xlsx', 'XLSX', '05', 2, 'Yesterday', '22 KB'], ['PSQI licence note.pdf', 'PDF', '05', 1, '2 days ago', '180 KB'],
      ['Sample size sheet.xlsx', 'XLSX', '04', 2, '4 days ago', '15 KB'], ['Ethics form template.docx', 'DOCX', '08', 1, '1 week ago', '60 KB'],
      ['Search strategy (PubMed).docx', 'DOCX', '02', 3, '3 weeks ago', '30 KB'], ['Authorship agreement.pdf', 'PDF', '00', 0, '6 weeks ago', '95 KB']
    ].map((f) => ({ name: f[0], ext: f[1], step: f[2], by: f[3], when: f[4], size: f[5] }));
    const lib = [
      ['Study designs', 'Cross-sectional study', 'Measure exposure and outcome at one point in time. Good for how common, and for links.', 'yours'],
      ['Study designs', 'Cohort study', 'Follow people over time to see if an exposure comes before an outcome.', ''],
      ['Study designs', 'Case-control study', 'Start from people with the outcome and look back at exposures.', ''],
      ['Study designs', 'Randomized controlled trial', 'You assign the treatment. The strongest test of cause.', ''],
      ['Study designs', 'Systematic review', 'Find, appraise and combine every study on one question.', ''],
      ['Tools', 'Sample size calculator', 'Two groups, proportions or means. Saves into Step 04.', 'yours'],
      ['Tools', 'PICO builder', 'Turn an idea into a clear question.', ''],
      ['Tools', 'Literature search', 'Search PubMed, Europe PMC and OpenAlex. Export to Zotero.', ''],
      ['Tools', 'PRISMA 2020 flow diagram', 'For reviews. Paste counts from Rayyan or Covidence.', ''],
      ['Templates', 'Statistical analysis plan (SAP)', 'Write the analysis before you see data, with empty table shells.', 'new'],
      ['Templates', 'Data management plan', 'Where data live, who sees them, coding key, backups, sharing.', 'new'],
      ['Templates', 'AI-use disclosure', 'A ready statement built from your AI-use log.', 'new'],
      ['Templates', 'Authorship agreement', 'ICMJE criteria and CRediT roles, signed at the start.', ''],
      ['Templates', 'Supervisor email and cover letter', 'Ready wording for the first ask and for submission.', ''],
      ['Guidelines', 'STROBE', 'Reporting checklist for observational studies.', 'yours'],
      ['Guidelines', 'CROSS', 'Reporting checklist for survey studies.', 'yours'],
      ['Guidelines', 'CONSORT 2025 and SPIRIT 2025', 'Trials and trial protocols, new item numbers.', 'upd'],
      ['Guidelines', 'PROBAST+AI and ROBINS-I v2', 'Updated risk-of-bias tools, 2025.', 'upd'],
      ['Glossary', 'Confounder', 'A third factor linked to both exposure and outcome that can fake or hide a link.', ''],
      ['Glossary', 'Effect size and 95% CI', 'How big the difference is, and how sure we are. Report it, not only p.', '']
    ].map((x) => ({ kind: x[0], t: x[1], d: x[2], tag: x[3] }));
    const series = [
      [3, 5, 4, 6, 8, 5, 7, 9, 6, 8, 10, 12], [60, 70, 65, 72, 80, 75, 78, 82, 79, 85, 88, 90],
      [22, 30, 26, 35, 41, 33, 38, 44, 36, 40, 47, 52], [0, 0, 120, 300, 150, 400, 250, 500, 380, 620, 540, 780]
    ];
    const dates = ['28 Sep', '5 Oct', '12 Oct', '19 Oct', '26 Oct', '2 Nov', '9 Nov', '16 Nov', '23 Nov', '30 Nov', '7 Dec', '14 Dec'];
    const heat = [[4, 5, 3, 6, 4], [3, 4, 5, 4, 2], [5, 6, 6, 5, 4], [2, 3, 4, 3, 3], [0.5, 0, 1, 0, 0.5]];
    const homeBlocks = [
      { p: 0, d0: 3, len: 3, task: '05.4', st: 'doing' }, { p: 0, d0: 0, len: 1, task: '05.1', st: 'done' },
      { p: 1, d0: 1, len: 2, task: '05.3', st: 'wait' }, { p: 1, d0: 4, len: 3, task: '05.7', st: 'plan' },
      { p: 2, d0: 0, len: 2, task: '05.2', st: 'done' }, { p: 2, d0: 3, len: 3, task: '05.6', st: 'doing' },
      { p: 3, d0: 2, len: 5, task: '05.5', st: 'doing' }
    ];
    const icons = {
      home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', steps: 'M4 20h4v-4h4v-4h4V8h4V4',
      cal: 'M3 5h18v16H3zM3 10h18M7 3v4M17 3v4', paper: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
      team: 'M9 3a4 4 0 1 0 .1 0M2 20q7-13 14 0M16 4q7 4 0 8M18 14l4 6', lib: 'M4 4h5v16H4zM10 4h5v16h-5zM16.5 5.2l3.8-1 3 14.6-3.8 1z',
      prog: 'M2 21h20M6 17V9M12 17V3M18 17v-6', more: 'M5 12h.01M12 12h.01M19 12h.01',
      set: 'M12 8.5a3.5 3.5 0 1 0 .1 0M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1',
      help: 'M12 3a9 9 0 1 0 .1 0M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17.5v.5'
    };
    return { people, phases, steps, tasks, events, tl, links, secs, logs, msgs, files, lib, series, dates, heat, homeBlocks, icons };
  }

  componentDidMount() {
    this.onDq = () => this.setState({ sysDark: !!(this.dq && this.dq.matches) });
    this.onMq = () => this.forceUpdate();
    try { if (this.dq) this.dq.addEventListener('change', this.onDq); if (this.mq) this.mq.addEventListener('change', this.onMq); } catch (e) {}
    const s = this.state.screen;
    if (s === 'home' || s === 'progress' || (s === 'team' && this.state.teamTab === 'Workload')) this.startCount(null);
  }
  componentWillUnmount() {
    try { if (this.dq) this.dq.removeEventListener('change', this.onDq); if (this.mq) this.mq.removeEventListener('change', this.onMq); } catch (e) {}
    [this.lt, this.mT, this.tT, this.rvT, this.bT, this.sT].forEach((t) => clearTimeout(t));
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  reduced() { return !!(this.mq && this.mq.matches); }
  phone() { return this.P.device === 'phone'; }
  isDark(s) { return s.theme === 'Dark' || (s.theme === 'Match system' && s.sysDark); }
  scale() { if (!this.root || !this.root.offsetWidth) return 1; return this.root.getBoundingClientRect().width / this.root.offsetWidth || 1; }

  startCount(prev) {
    if (this.raf) cancelAnimationFrame(this.raf);
    if (this.reduced() || typeof requestAnimationFrame === 'undefined') { this.setState({ count: 1, prev: null }); return; }
    const begin = performance.now();
    this.setState({ count: 0, prev });
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - begin) / 710));
      this.setState({ count: 1 - Math.pow(1 - t, 4) });
      if (t < 1) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  go(screen, extra) {
    const s = this.state;
    const ex = extra || {};
    if (screen === s.screen && !Object.keys(ex).length) { if (s.modal) this.close(); return; }
    const apply = () => {
      this.setState(Object.assign({ screen, leaving: false, modal: null, modalOut: false, q: '', phaseF: 0, teamF: 'Everyone', libF: 'All', lineHover: -1, barHover: -1 }, ex));
      if (this.scroller) this.scroller.scrollTop = 0;
      const tt = ex.teamTab || s.teamTab;
      if (screen === 'home' || screen === 'progress' || (screen === 'team' && tt === 'Workload')) this.startCount(null);
    };
    clearTimeout(this.lt);
    if (this.reduced() || screen === s.screen) { apply(); return; }
    this.setState({ leaving: true, modal: null, modalOut: false });
    this.lt = setTimeout(apply, 150);
  }

  open(kind, extra) {
    clearTimeout(this.mT);
    this.palEl = null;
    this.setState({ modal: Object.assign({ kind }, extra || {}), modalOut: false, dragY: 0, sheetGone: false, sheetDrag: false, palQ: '', palCur: 0, formErr: '' });
  }
  close() {
    const s = this.state;
    if (!s.modal || s.modalOut) return;
    if (this.reduced()) { this.setState({ modal: null }); return; }
    const k = s.modal.kind;
    const ms = ['step', 'person', 'more'].indexOf(k) >= 0 ? (this.phone() ? 240 : 300) : ['new', 'notif', 'account'].indexOf(k) >= 0 ? 120 : 175;
    this.setState({ modalOut: true });
    this.mT = setTimeout(() => this.setState({ modal: null, modalOut: false, dragY: 0, sheetGone: false }), ms);
  }
  openPop(kind, e) {
    if (this.state.modal && this.state.modal.kind === kind && !this.state.modalOut) { this.close(); return; }
    let top = 62, right = 14;
    const el = e && e.currentTarget;
    if (el && this.root) {
      const r = el.getBoundingClientRect(), rr = this.root.getBoundingClientRect();
      const sc = this.scale();
      top = Math.round((r.bottom - rr.top) / sc + 8);
      right = Math.max(10, Math.round((rr.right - r.right) / sc));
      if (!this.phone() && typeof window !== 'undefined') { top = Math.round(r.bottom / sc + 8); right = Math.max(10, Math.round((rr.right - r.right) / sc)); }
    }
    this.open(kind, { top, right });
  }

  toast(msg, undo) {
    clearTimeout(this.tT);
    this.undoFn = undo || null;
    this.setState({ toast: null }, () => this.setState({ toast: { msg, undo: !!undo } }));
    this.tT = setTimeout(() => this.setState({ toast: null }), 5000);
  }
  busyFor(key, ms, done) {
    this.setState({ busy: Object.assign({}, this.state.busy, { [key]: true }) });
    clearTimeout(this.bT);
    this.bT = setTimeout(() => { this.setState({ busy: Object.assign({}, this.state.busy, { [key]: false }) }); if (done) done(); }, ms);
  }

  setTheme(value, e) {
    const s = this.state;
    const next = Object.assign({}, s, { theme: value });
    const changed = this.isDark(next) !== this.isDark(s);
    const el = e && e.currentTarget;
    if (!changed || !el || this.reduced()) { this.setState({ theme: value }); return; }
    const r = el.getBoundingClientRect();
    const doc = typeof document !== 'undefined' ? document : null;
    if (doc && doc.startViewTransition) {
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const W = window.innerWidth, H = window.innerHeight;
      const rad = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
      const root = doc.documentElement;
      root.style.setProperty('--reveal-origin', x + 'px ' + y + 'px');
      root.style.setProperty('--reveal-end', rad + 'px');
      root.classList.add('rs-revealing');
      try {
        const t = doc.startViewTransition(() => new Promise((res) => this.setState({ theme: value }, res)));
        t.finished.finally(() => root.classList.remove('rs-revealing'));
      } catch (err) { root.classList.remove('rs-revealing'); this.setState({ theme: value }); }
      return;
    }
    const rr = this.root ? this.root.getBoundingClientRect() : { left: 0, top: 0 };
    const sc = this.scale();
    const x = (r.left + r.width / 2 - rr.left) / sc, y = (r.top + r.height / 2 - rr.top) / sc;
    const W = this.root ? this.root.offsetWidth : 1440, H = this.root ? this.root.offsetHeight : 900;
    const rad = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    this.setState({ reveal: { x, y, r: rad, bg: this.isDark(next) ? '#0d0d0d' : '#e5e5e2' } });
    clearTimeout(this.rvT);
    this.rvT = setTimeout(() => this.setState({ theme: value, reveal: null }), 450);
  }

  shift(rows, idx, delta) {
    const W = 16;
    const R = rows.map((r) => Object.assign({}, r));
    const by = {};
    R.forEach((r) => { by[r.code] = r; });
    const L = this.D.links;
    const end = (r) => r.start + r.len;
    const latest = (r) => { const succ = L.filter((l) => l[0] === r.code).map((l) => latest(by[l[1]])); return Math.min.apply(null, [W].concat(succ)) - r.len; };
    const me = R[idx];
    const min = Math.max.apply(null, [0].concat(L.filter((l) => l[1] === me.code).map((l) => end(by[l[0]]))));
    me.start = Math.max(min, Math.min(latest(me), me.start + delta));
    const push = (r) => { L.forEach((l) => { if (l[0] === r.code) { const t = by[l[1]]; if (t.start < end(r)) { t.start = end(r); push(t); } } }); };
    push(me);
    return R;
  }
  moveBlock(idx, delta) {
    const old = this.state.tl;
    const rows = this.shift(old, idx, delta);
    if (rows[idx].start === old[idx].start) { this.toast('Step ' + rows[idx].code + ' cannot move further'); return; }
    this.setState({ tl: rows, tlDrag: null });
    this.toast('Step ' + rows[idx].code + ' now starts ' + this.weekLabel(rows[idx].start), () => this.setState({ tl: old }));
  }
  weekLabel(w) {
    const d = new Date(2026, 10, 30 + w * 7);
    return d.getDate() + ' ' + d.toLocaleString('en', { month: 'short' });
  }

  fmtDue(iso) {
    const d = new Date(iso + 'T00:00:00');
    const days = Math.round((d - new Date(2026, 11, 18)) / 86400000);
    const label = d.toLocaleString('en', { weekday: 'short' }) + ' ' + d.getDate() + ' ' + d.toLocaleString('en', { month: 'short' });
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return label;
  }
  daysLeft(iso) { return Math.round((new Date(iso + 'T00:00:00') - new Date(2026, 11, 18)) / 86400000); }

  sw(key, opts, cur, set, cls) {
    const n = opts.length;
    const i = Math.max(0, opts.indexOf(cur));
    return {
      n, gw: 'calc((100% - 6px) / ' + n + ')', gx: i * 100,
      opts: opts.map((o, j) => ({ label: o, on: j === i, cls: j === i ? 'on' : '', pick: () => set(o, j) }))
    };
  }
  tabs(opts, cur, set) { return opts.map((o) => ({ label: o, on: o === cur, cls: o === cur ? 'on' : '', pick: () => set(o) })); }

  openTask(id) {
    const t = this.state.tasks.find((x) => x.id === id);
    if (!t) return;
    this.open('edit', { id });
    this.setState({ form: { title: t.title, owner: String(t.owner), status: String(t.status), due: t.due, work: t.work, hasWork: !!t.work } });
  }
  newTask(status) {
    this.open('edit', { id: null, status: status || 0 });
    this.setState({ form: { title: '', owner: '0', status: String(status || 0), due: '2026-12-28', work: '', hasWork: false } });
  }

  renderVals() {
    const s = this.state, D = this.D;
    const phone = this.phone();
    const dark = this.isDark(s);
    const people = D.people;
    const COLS = ['To do', 'Doing', 'For review', 'Approved'];
    const ST = { ok: ['Approved', 't-ok'], wait: ['Waiting for Dr Lina', 't-wait'], doing: ['In progress', 't-doing'], todo: ['Not started', 't-todo'] };
    const TS = ['To do', 'Doing', 'Waiting for Dr Lina', 'Approved'];
    const scr = s.screen;
    const go = (x, ex) => () => this.go(x, ex);
    const tasks = s.tasks;
    const stepOf = (code) => D.steps.find((x) => x.code === code);

    // titles
    const TT = {
      start: ['Start a project', 'Most groups finish this in under 10 minutes'],
      home: ['Sleep and exam scores', 'Friday 18 December · 3 subtasks due this week · 2 waiting for Dr Lina'],
      steps: ['Steps', '18 steps in 9 phases · 4 approved · trimmed for a cross-sectional survey'],
      step: ['Variables and data tools', 'Step 05 of 18 · Design and plan · ' + tasks.filter((t) => t.step === '05' && t.status === 3).length + ' of 8 approved · due Mon 28 Dec'],
      cal: ['Calendar', 'Deadlines, meetings, supervisor reviews and data days'],
      paper: ['Paper', 'Written in your Google Doc · organised here · IMRaD with STROBE and CROSS'],
      team: ['Team', '4 students and 1 supervisor · 4 of 5 agreed authorship'],
      progress: ['Progress', 'How the group\u2019s time turns into finished work'],
      library: ['Library', 'Designs, tools, templates, guidelines and words, in one place'],
      settings: ['Settings', 'Your account, project, theme and AI connections'],
      help: ['Help', 'Guides and support for researchsteps']
    };
    const tt = TT[scr] || TT.home;
    const T = { title: tt[0], sub: tt[1], letters: Array.from(tt[0]).map((c, i) => ({ c: c === ' ' ? '\u00a0' : c, i })) };

    // nav
    const NAV = [['home', 'Home', 'home'], ['steps', 'Steps', 'steps'], ['cal', 'Calendar', 'cal'], ['paper', 'Paper', 'paper'], ['team', 'Team', 'team'], ['library', 'Library', 'lib'], ['progress', 'Progress', 'prog']];
    const activeKey = scr === 'step' ? 'steps' : scr;
    let x = 0, gx = 0, gw = 0, found = false;
    const myOpen = tasks.filter((t) => t.owner === 0 && t.status < 3).length;
    const navItems = NAV.map((n) => {
      const hasCnt = n[0] === 'steps';
      const w = Math.round(57 + n[1].length * 7.3 + (hasCnt ? 26 : 0));
      const on = n[0] === activeKey;
      if (on) { gx = x; gw = w; found = true; }
      x += w + 2;
      return { label: n[1], icon: D.icons[n[2]], w, cls: on ? 'on' : '', cur: on ? 'page' : 'false', go: go(n[0]), hasCnt, cnt: myOpen };
    });
    const navA = { items: navItems, x: gx, w: gw || 80, o: found ? 1 : 0, i: Math.max(0, NAV.findIndex((n) => n[0] === activeKey)) };
    const PB = [['home', 'Home', 'home'], ['steps', 'Steps', 'steps'], ['cal', 'Calendar', 'cal'], ['paper', 'Paper', 'paper'], ['more', 'More', 'more']];
    const inMore = ['team', 'library', 'progress', 'settings', 'help'].indexOf(scr) >= 0;
    let pIdx = PB.findIndex((n) => n[0] === activeKey);
    const moreOpen = s.modal && s.modal.kind === 'more' && !s.modalOut;
    if (inMore || moreOpen) pIdx = 4;
    const pbar = {
      x: Math.max(0, pIdx) * 100, o: pIdx < 0 ? 0 : 1,
      items: PB.map((n, i) => ({ label: n[1], icon: D.icons[n[2]], cls: i === pIdx ? 'on' : '', cur: i === pIdx ? 'page' : 'false', go: n[0] === 'more' ? () => (moreOpen ? this.close() : this.open('more')) : go(n[0]) }))
    };
    const moreItems = [['team', 'Team', 'team'], ['library', 'Library', 'lib'], ['progress', 'Progress', 'prog'], ['settings', 'Settings', 'set'], ['help', 'Help', 'help']].map((n) => ({ label: n[1], icon: D.icons[n[2]], go: go(n[0]) }));

    const chrome = scr !== 'start';
    const v = {
      start: scr === 'start', home: scr === 'home', steps: scr === 'steps', step: scr === 'step', cal: scr === 'cal', paper: scr === 'paper',
      team: scr === 'team', progress: scr === 'progress', library: scr === 'library', settings: scr === 'settings', help: scr === 'help',
      stepsGrid: s.stepsTab === 'Steps', stepsFiles: s.stepsTab === 'Files', calMonth: s.calTab === 'Calendar', calTimeline: s.calTab === 'Timeline',
      teamMembers: s.teamTab === 'Members', teamLoad: s.teamTab === 'Workload'
    };

    // count-up helper
    const cnt = (target, i) => { const pv = s.prev && s.prev[i] != null ? s.prev[i] : 0; return pv + (target - pv) * s.count; };

    // progress data
    const M = ['Subtasks done', 'On time', 'Hours logged', 'Words written'];
    const plans = [7, 80, 40, 400];
    const vals = D.series[s.metric].slice(-s.weeks);
    const dts = D.dates.slice(-s.weeks);
    const fmt = (n, m) => { const r = Math.round(n); return [r.toLocaleString('en-GB'), r + '%', r + 'h', r.toLocaleString('en-GB')][m == null ? s.metric : m]; };
    const max = Math.max.apply(null, vals.concat([plans[s.metric]]));
    const sum = vals.reduce((a, b) => a + b, 0), avg = sum / vals.length;
    const n = vals.length;
    const pts = vals.map((val, i) => [(i * 800) / (n - 1), 240 - (209 * val) / max]);
    let line = 'M0 ' + pts[0][1].toFixed(1);
    for (let i = 1; i < n; i++) { const mx = ((pts[i][0] + pts[i - 1][0]) / 2).toFixed(1); line += ' C' + mx + ' ' + pts[i - 1][1].toFixed(1) + ' ' + mx + ' ' + pts[i][1].toFixed(1) + ' ' + pts[i][0].toFixed(1) + ' ' + pts[i][1].toFixed(1); }
    const py = (240 - (209 * plans[s.metric]) / max).toFixed(1);
    const best = vals.indexOf(Math.max.apply(null, vals));
    const progTargets = [s.metric === 1 ? avg : sum, vals[best], vals[n - 1], s.metric === 0 ? avg / 4 : avg];
    const lh = s.lineHover, bh = s.barHover;
    const ch = {
      name: M[s.metric], line, area: line + ' L800 240 L0 240 Z', plan: 'M0 ' + py + ' L800 ' + py,
      scale: [0, 1, 2, 3, 4].map((i) => fmt(max * (1 - i / 4))), scale2: [0, 1, 2].map((i) => fmt(max * (1 - i / 2))),
      dates: dts.filter((d, i) => i % 2 === 0),
      tip: lh >= 0 && lh < n, tipX: lh >= 0 ? (lh / (n - 1)) * 100 : 0, tipY: lh >= 0 && lh < n ? (1 - (0.871 * vals[lh]) / max) * 100 : 0,
      tipV: lh >= 0 && lh < n ? fmt(vals[lh]) : '', tipD: lh >= 0 && lh < n ? 'Week of ' + dts[lh] : '',
      read: bh >= 0 && bh < n ? 'Week of ' + dts[bh] + ' · ' + fmt(vals[bh]) : 'Point at a bar, or tab to it and use the arrow keys',
      btip: bh >= 0 && bh < n, btX: bh >= 0 ? ((bh + 0.5) / n) * 100 : 0, btY: bh >= 0 && bh < n ? 100 - (90 * vals[bh]) / max : 0,
      btV: bh >= 0 && bh < n ? fmt(vals[bh]) : '', btD: bh >= 0 && bh < n ? dts[bh] : '',
      bars: vals.map((val, i) => ({
        h: ((90 * val) / max).toFixed(1), d: i * 25, td: i * 12, lab: dts[i].split(' ')[0], cls: i === bh ? 'hot' : '',
        aria: 'Week of ' + dts[i] + ', ' + fmt(val),
        hover: () => this.setState({ barHover: i }),
        key: (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n; this.setState({ barHover: j }); const sib = e.currentTarget.parentElement.querySelectorAll('.bar')[j]; if (sib) sib.focus(); } if (e.key === 'Escape') this.setState({ barHover: -1 }); }
      }))
    };
    const lineMove = (e) => { const r = e.currentTarget.getBoundingClientRect(); const xx = e.clientX - r.left; const i = Math.min(n - 1, Math.max(0, Math.round((xx / r.width) * (n - 1)))); if (i !== this.state.lineHover) this.setState({ lineHover: i }); };
    const curStatsTargets = () => {
      if (scr === 'progress') return progTargets;
      return null;
    };
    const setMetric = (o, j) => { const pv = progTargets.slice(); this.setState({ metric: j, lineHover: -1, barHover: -1 }); this.startCount(pv); };
    const setWeeks = (o, j) => { const pv = progTargets.slice(); this.setState({ weeks: j ? 12 : 6, lineHover: -1, barHover: -1 }); this.startCount(pv); };

    // stats per screen
    const approved = D.steps.filter((x) => x.st === 'ok').length;
    const openSubs = tasks.filter((t) => t.status < 3).length;
    const waiting = tasks.filter((t) => t.status === 2).length;
    let stats;
    if (scr === 'progress') {
      stats = [
        { label: M[s.metric], value: fmt(cnt(progTargets[0], 0)), final: fmt(progTargets[0]), hasUp: true, up: '6%', note: 'vs the previous period', cls: 'black s0' },
        { label: 'Best week', value: fmt(cnt(progTargets[1], 1)), final: fmt(progTargets[1]), note: 'Week of ' + dts[best], cls: 's1' },
        { label: 'Latest week', value: fmt(cnt(progTargets[2], 2)), final: fmt(progTargets[2]), note: 'Most recent week', cls: 's2' },
        { label: s.metric === 0 ? 'Per student' : 'Weekly average', value: s.metric === 0 ? cnt(progTargets[3], 3).toFixed(1) : fmt(cnt(progTargets[3], 3)), final: s.metric === 0 ? progTargets[3].toFixed(1) : fmt(progTargets[3]), note: 'A week, on average', cls: 's3' }
      ];
    } else if (scr === 'team') {
      stats = [
        { label: 'Team booked', value: Math.round(68 * s.count) + '%', final: '68%', note: 'This week', cls: 'black s0' },
        { label: 'Free hours', value: Math.round(22 * s.count) + 'h', final: '22h', note: 'Available', cls: 's1' },
        { label: 'Over full', value: '0', final: '0', note: 'Across the team', cls: 's2' },
        { label: 'Team size', value: '5', final: '5', note: '4 students, 1 supervisor', cls: 's3' }
      ];
    } else {
      stats = [
        { label: 'Group progress', value: Math.round(27 * s.count) + '%', final: '27%', hasUp: true, up: '4%', note: 'this week', cls: 'black s0' },
        { label: 'Steps approved', value: Math.round(approved * s.count) + ' / 18', final: approved + ' of 18', note: 'Next phase: Approvals', cls: 's1' },
        { label: 'Open subtasks', value: String(Math.round(openSubs * s.count)), final: String(openSubs), note: 'Across 3 steps', cls: 's2' },
        { label: 'AI uses logged', value: String(Math.round(s.logs.length * s.count)), final: String(s.logs.length), note: 'Ready for your disclosure', cls: 's3' }
      ];
    }
    stats.forEach((x) => { if (!x.hasUp) { x.hasUp = false; x.up = ''; } });

    // home
    const nowPct = ((4 + 10.4 / 24) / 7) * 100;
    const blocks = D.homeBlocks.filter((b) => !s.homeMine || b.p === 0);
    const week = {
      days: ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18', 'Sat 19', 'Sun 20'], now: nowPct.toFixed(2),
      lanes: people.slice(0, 4).filter((p) => !s.homeMine || p.id === 0).map((p) => ({
        ini: p.ini, av: p.av, first: p.first, booked: blocks.filter((b) => b.p === p.id).length + ' subtasks',
        blocks: blocks.filter((b) => b.p === p.id).map((b) => {
          const t = tasks.find((z) => z.id === b.task);
          return { l: ((b.d0 / 7) * 100).toFixed(2), w: ((b.len / 7) * 100).toFixed(2), cls: b.st, mark: b.st === 'done' ? '✓' : b.st === 'wait' ? '◐' : '↗', name: t ? t.title : b.task, title: t ? t.id + ' · ' + t.title : '', open: () => this.openTask(b.task) };
        })
      }))
    };
    const nextT = tasks.find((t) => t.id === '05.4');
    const next = { title: nextT.title, meta: 'Due ' + this.fmtDue(nextT.due) + ' · Step 05 · subtask 4 of 8', open: () => this.go('step', { sel: '05.4' }) };
    const later = ['05.6', '05.5', '05.7'].map((id) => { const t = tasks.find((z) => z.id === id); return { when: this.fmtDue(t.due), title: t.title, who: people[t.owner].first, open: () => this.openTask(id) }; });
    const phasePct = D.phases.map((ph, i) => { const st = D.steps.filter((z) => z.phase === i); return Math.round(st.reduce((a, z) => a + z.pct, 0) / st.length); });
    const phaseBars = D.phases.slice(0, 5).map((ph, i) => ({ name: ph, pct: phasePct[i] }));
    const overall = (D.steps.reduce((a, z) => a + z.pct, 0) / 18).toFixed(1) + '%';
    const openStep = (code) => () => this.open('step', { code });
    const activeSteps = D.steps.filter((z) => z.st === 'wait' || z.st === 'doing').map((z) => ({ code: z.code, name: z.name, statusLabel: ST[z.st][0], pct: z.pct, open: openStep(z.code) }));

    // steps grid
    const PF = ['All', 'Question', 'Design', 'Approvals', 'Conduct', 'Write'];
    const PFmap = [null, [0, 1], [2], [3], [4, 5], [6, 7, 8]];
    const q = s.q.trim().toLowerCase();
    let sl = D.steps.filter((z) => (!PFmap[s.phaseF] || PFmap[s.phaseF].indexOf(z.phase) >= 0) && (!q || (z.code + ' ' + z.name + ' ' + D.phases[z.phase]).toLowerCase().indexOf(q) >= 0));
    if (s.sortBy === 'pct') sl = sl.slice().sort((a, b) => b.pct - a.pct);
    else if (s.sortBy === 'due') sl = sl.slice().sort((a, b) => (a.st === 'ok') - (b.st === 'ok') || a.order - b.order);
    const stepCards = sl.map((z) => {
      const behind = z.used - z.pct;
      const owner = people[z.owner];
      const help = people[(z.owner + 1) % 4];
      return {
        code: z.code, name: z.name, phase: D.phases[z.phase], pct: z.pct, used: z.used, statusLabel: ST[z.st][0],
        cls: z.code === '05' ? 'black' : '',
        ownerLine: 'Owner · ' + owner.first + ' · due ' + z.due,
        subLine: 'Subtask ' + z.subDone + ' of ' + z.subAll,
        dots: '●'.repeat(z.subDone) + '○'.repeat(Math.max(0, z.subAll - z.subDone)),
        usedNote: z.used === 0 ? 'Not started yet' : behind > 0 ? behind + '% of time used ahead of the work' : 'On track',
        av: [owner, help].map((p) => ({ ini: p.ini, cls: p.av })), open: openStep(z.code)
      };
    });
    const fq = q;
    const files = D.files.filter((f) => (s.fileStep === 'all' || f.step === s.fileStep) && (s.fileKind === 'all' || f.ext === s.fileKind) && (!fq || f.name.toLowerCase().indexOf(fq) >= 0)).map((f) => ({
      name: f.name, ext: f.ext, step: 'Step ' + f.step, by: people[f.by].first, ini: people[f.by].ini, av: people[f.by].av, when: f.when, size: f.size,
      open: f.ext === 'DOC' ? () => this.toast('Opens the manuscript in Google Docs') : openStep(f.step)
    }));

    // board
    const selT = tasks.find((t) => t.id === s.sel) || tasks[3];
    const bq = q;
    const colItems = (j) => tasks.filter((t) => t.step === '05' && t.status === j && (!s.mine || t.owner === 0) && (!bq || t.title.toLowerCase().indexOf(bq) >= 0)).map((t) => {
      const dl = this.daysLeft(t.due);
      return {
        id: t.id, step: t.step, title: t.title, ini: people[t.owner].ini, av: people[t.owner].av,
        dueLabel: (t.status === 3 ? 'Approved' : this.fmtDue(t.due)) + ' · ' + people[t.owner].first,
        urgent: t.status < 2 && dl >= 0 && dl <= 2, back: !!t.back && t.status < 2,
        cls: (s.dragId === t.id ? 'ghost' : '') + (t.id === s.sel ? ' sel' : ''),
        supActions: s.supView && t.status === 2,
        open: () => this.openTask(t.id),
        dragStart: (e) => { this.dragId = t.id; try { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move'; } catch (err) {} this.setState({ dragId: t.id }); },
        dragEnd: () => { this.dragId = null; this.setState({ dragId: null, overCol: -1 }); },
        approve: () => this.setTask(t.id, { status: 3, back: false }, 'Approved · ' + t.id + ' moved to Approved'),
        sendBack: () => this.setTask(t.id, { status: 1, back: true }, 'Sent back to ' + people[t.owner].first + ' with a note')
      };
    });
    const cols = COLS.map((name, j) => {
      const items = colItems(j);
      return {
        name, items, count: items.length, empty: !items.length,
        cls: (s.overCol === j ? 'over' : '') + (j !== s.stageTab && s.board === 'Board' ? ' inactive' : ''),
        over: (e) => { if (this.dragId == null) return; e.preventDefault(); if (this.state.overCol !== j) this.setState({ overCol: j }); },
        leave: (e) => { if (!e.currentTarget.contains(e.relatedTarget)) this.setState({ overCol: -1 }); },
        drop: (e) => { e.preventDefault(); const id = this.dragId; this.dragId = null; if (id == null) return; const t = this.state.tasks.find((z) => z.id === id); this.setState({ dragId: null, overCol: -1 }); if (!t || t.status === j) return; this.setTask(id, { status: j, back: j >= 2 ? false : t.back }, 'Moved to ' + name); },
        add: () => this.newTask(j)
      };
    });
    const AIs = ['Claude', 'ChatGPT', 'Gemini'];
    const connOn = s.ai === 'Claude' ? s.conn.claude : s.ai === 'ChatGPT' ? s.conn.chatgpt : false;
    const ai = {
      selId: selT.id, prompt: 'I am a medical student on a research team. Our study: a cross-sectional survey on sleep quality (PSQI) and end-of-term exam scores. Step 05: variables and data tools.\n\nTask: ' + (selT.prompt || selT.title) + '\n\nUse plain words. Say when you are not sure. Do not invent references.',
      copyLabel: s.copied ? 'Copied ✓' : 'Copy prompt',
      href: s.ai === 'Claude' ? 'https://claude.ai/new' : s.ai === 'ChatGPT' ? 'https://chatgpt.com/' : 'https://gemini.google.com/',
      openLabel: 'Open ' + s.ai + ' ↗',
      dot: s.ai === 'Gemini' ? '' : connOn ? 'on' : s.ai === 'ChatGPT' ? 'paid' : '',
      connName: s.ai === 'Gemini' ? 'Gemini · prompts only for now' : s.ai + ' connector · ' + (connOn ? 'connected' : 'not connected'),
      connNote: s.ai === 'Claude' ? 'Your Claude can read this step and save suggestions you approve.' : s.ai === 'ChatGPT' ? 'Needs a ChatGPT paid plan. Web only.' : 'Copy the prompt, then paste it in Gemini.',
      connBtn: s.ai === 'Gemini' ? 'How' : connOn ? 'Settings' : 'Connect',
      connAct: s.ai === 'Gemini' ? () => this.toast('Copy the prompt, open Gemini, paste, then log the use') : connOn ? go('settings', { setTab: 'AI connections' }) : () => this.connect(s.ai === 'Claude' ? 'claude' : 'chatgpt')
    };

    // calendar
    const y = s.calY, mo = s.calM;
    const first = new Date(y, mo, 1), count = new Date(y, mo + 1, 0).getDate();
    const lead = (first.getDay() + 6) % 7;
    const key = (d) => y + '-' + String(mo + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const evOf = (d) => s.events.filter((e) => e.date === key(d) && (s.calKind === 'All' || e.kind === s.calKind));
    const isToday = (d) => y === 2026 && mo === 11 && d === 18;
    const cells = [];
    for (let i = 0; i < lead; i++) cells.push({ n: '', blank: true, cls: '', chips: [], aria: 'Empty', pick: () => {} });
    for (let d = 1; d <= count; d++) {
      const ev = evOf(d);
      cells.push({ n: d, blank: false, cls: (s.calD === d ? 'selected ' : '') + (isToday(d) ? 'today' : ''), aria: d + ' ' + first.toLocaleString('en', { month: 'long' }) + (ev.length ? ', ' + ev.length + ' events' : ''), chips: ev.slice(0, 2).map((e) => ({ t: e.t, cls: e.kind === 'Deadline' ? 'deadline' : '' })), pick: () => this.setState({ calD: d }) });
    }
    const dayEv = evOf(s.calD);
    const cal = {
      monthLabel: first.toLocaleString('en', { month: 'long', year: 'numeric' }), heads: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], cells,
      dayTitle: isToday(s.calD) ? 'Today' : new Date(y, mo, s.calD).toLocaleString('en', { weekday: 'long' }),
      daySub: new Date(y, mo, s.calD).toLocaleString('en', { month: 'long' }) + ' ' + s.calD,
      dayEvents: dayEv.map((e) => ({ t: e.t, kind: e.kind, time: e.from ? e.from + ' to ' + e.to : 'All day', open: e.code ? openStep(e.code) : () => this.toast(e.t + ' · ' + (e.from || 'all day')) })),
      dayEmpty: !dayEv.length,
      deadlines: [['20 Dec', 'Exam score decision', '05'], ['28 Dec', 'Step 05 · Variables', '05'], ['8 Jan', 'Step 06 · Analysis plan', '06'], ['29 Jan', 'Step 08 · Ethics', '08']].map((d) => ({ date: d[0], t: d[1], open: openStep(d[2]) }))
    };
    const changeMonth = (k) => { const d = new Date(s.calY, s.calM + k, 1); this.setState({ calY: d.getFullYear(), calM: d.getMonth(), calD: 1 }); };

    // timeline
    const W = 16;
    const tlRows = s.tlDrag ? this.shift(s.tl, s.tlDrag.i, s.tlDrag.delta) : s.tl;
    const rowH = 51;
    const shown = tlRows.map((r, i) => ({ r, i })).filter((o) => !s.tlMine || stepOf(o.r.code).owner === 0);
    const posOf = {};
    shown.forEach((o, k) => { posOf[o.r.code] = k; });
    const dayLabel = (d) => d.getDate() + ' ' + d.toLocaleString('en', { month: 'short' });
    const rangeOf = (r) => this.weekLabel(r.start) + ' to ' + dayLabel(new Date(2026, 10, 30 + (r.start + r.len) * 7 - 1));
    const tlr = shown.map((o) => {
      const r = o.r, i = o.i, z = stepOf(r.code), p = people[z.owner];
      const moving = s.tlDrag && s.tlDrag.i === i;
      return {
        code: r.code, short: z.name.split(' ')[0], label: z.name, ini: p.ini, av: p.av, range: rangeOf(r),
        l: ((r.start / W) * 100).toFixed(3), w: ((Math.min(r.len, W - r.start) / W) * 100).toFixed(3),
        cls: (r.st === 'wait' ? 'wait' : r.st === 'doing' ? 'doing' : r.st === 'ok' ? 'done' : 'plan') + (moving ? ' moving' : ''),
        mark: r.st === 'wait' ? '◐' : r.st === 'doing' ? '↗' : '○', tag: ST[z.st][1], statusLabel: ST[z.st][0],
        aria: 'Step ' + r.code + ', ' + z.name + ', ' + rangeOf(r) + '. Arrow keys move it one week.',
        down: (e) => { if (e.button) return; this.drag = { i, x: e.clientX, w: e.currentTarget.parentElement.getBoundingClientRect().width, moved: false }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {} },
        move: (e) => { const d = this.drag; if (!d || d.i !== i) return; const dx = e.clientX - d.x; if (!d.moved && Math.abs(dx) < 5) return; d.moved = true; const delta = Math.round(dx / (d.w / W)); if (!this.state.tlDrag || this.state.tlDrag.delta !== delta) this.setState({ tlDrag: { i, delta } }); },
        up: () => { const d = this.drag; this.drag = null; if (!d || d.i !== i) return; if (d.moved) { this.justDragged = true; const delta = this.state.tlDrag ? this.state.tlDrag.delta : 0; this.setState({ tlDrag: null }); if (delta) this.moveBlock(i, delta); } },
        cancel: () => { this.drag = null; this.setState({ tlDrag: null }); },
        key: (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); this.moveBlock(i, e.key === 'ArrowRight' ? 1 : -1); } },
        click: () => { if (this.justDragged) { this.justDragged = false; return; } this.open('tl', { i }); },
        info: () => this.open('tl', { i })
      };
    });
    const segs = [];
    D.links.forEach((l) => {
      if (posOf[l[0]] == null || posOf[l[1]] == null) return;
      const a = tlRows.find((r) => r.code === l[0]), b = tlRows.find((r) => r.code === l[1]);
      const x1 = ((a.start + a.len) / W) * 100, x2 = (b.start / W) * 100;
      const y1 = posOf[l[0]] * rowH + rowH / 2, y2 = posOf[l[1]] * rowH + rowH / 2;
      if (x2 - x1 >= 2) {
        const xm = (x1 + x2) / 2;
        segs.push({ cls: 'h', l: x1.toFixed(2), t: y1, w: (xm - x1).toFixed(2) + '%', h: '1.5px' });
        segs.push({ cls: 'v', l: xm.toFixed(2), t: Math.min(y1, y2), w: '1.5px', h: Math.abs(y2 - y1) + 'px' });
        segs.push({ cls: 'h', l: xm.toFixed(2), t: y2, w: (x2 - xm).toFixed(2) + '%', h: '1.5px' });
        segs.push({ cls: 'ah', l: x2.toFixed(2), t: y2, w: '0', h: '0' });
      } else {
        const xv = x2 + 0.9;
        segs.push({ cls: 'v', l: xv.toFixed(2), t: y1 + 19, w: '1.5px', h: Math.max(4, y2 - y1 - 38) + 'px' });
        segs.push({ cls: 'ad', l: xv.toFixed(2), t: y2 - 19, w: '0', h: '0' });
      }
    });
    const tl = { weeks: Array.from({ length: W }, (_, i) => this.weekLabel(i)), rows: tlr, segs, now: ((18 / 7 / W) * 100).toFixed(2) };
    const ti = s.modal && s.modal.kind === 'tl' ? s.modal.i : 0;
    const tir = s.tl[ti] || s.tl[0];
    const tlInfo = {
      meta: 'Step ' + tir.code + ' · ' + stepOf(tir.code).name + ' · owner ' + people[stepOf(tir.code).owner].first, range: rangeOf(tir),
      earlier: () => this.moveBlock(ti, -1), later: () => this.moveBlock(ti, 1), open: () => this.go('step')
    };
    const tlNums = [['Subtasks due', '4'], ['Meetings', '2'], ['Reviews', String(waiting)], ['AI uses', String(s.logs.length)]].map((x) => ({ k: x[0], v: x[1] }));
    const room = people.slice(0, 4).map((p) => ({ ini: p.ini, av: p.av, name: p.first, free: 100 - p.load }));

    // team
    const teamCards = people.filter((p) => (s.teamF === 'Everyone' || p.kind === s.teamF) && (!q || (p.name + ' ' + p.credit).toLowerCase().indexOf(q) >= 0)).map((p) => {
      const mine = tasks.filter((t) => t.owner === p.id);
      return {
        ini: p.ini, av: p.av, name: p.name, role: p.role, credit: p.credit, load: p.load,
        loadNote: p.load + '% of planned hours booked',
        mini: [{ v: D.steps.filter((z) => z.owner === p.id && z.st !== 'todo').length, k: 'steps' }, { v: p.id === 4 ? waiting : mine.filter((t) => t.status < 3).length, k: p.id === 4 ? 'to review' : 'open subtasks' }, { v: p.hours + 'h', k: 'this month' }],
        open: () => this.open('person', { p: p.id })
      };
    });
    const msgs = s.msgs.map((m) => ({ ini: people[m.p].ini, av: people[m.p].av, who: people[m.p].first, when: m.when, text: m.text }));
    const heat = D.heat.map((row, i) => ({
      ini: people[i].ini, av: people[i].av, name: people[i].first, total: row.reduce((a, b) => a + b, 0),
      cells: row.map((h) => ({ v: h, cls: h >= 6 ? 'over' : '', bg: 'color-mix(in srgb, var(--ink) ' + (h >= 6 ? 100 : Math.round(6 + h * 6)) + '%, transparent)' }))
    }));

    // paper
    const secs = s.secs.map((x, i) => ({ name: x.name, src: x.src, status: x.status, tag: x.tag, words: x.words, target: x.target, pct: Math.min(100, Math.round((x.words / x.target) * 100)), cls: i === s.secSel ? 'on' : '', pick: () => this.setState({ secSel: i }) }));
    const cs = s.secs[s.secSel];
    const sec = {
      name: cs.name,
      items: cs.items.map((it, j) => ({
        h: it.h, src: it.src, text: it.text, canExport: it.st === 'ready',
        state: it.st === 'indoc' ? 'In the Doc' : it.st === 'ready' ? 'Ready to send' : 'Waiting',
        tag: it.st === 'indoc' ? 't-ok' : it.st === 'ready' ? 't-doing' : 't-todo',
        exp: () => this.exportItem(s.secSel, j)
      }))
    };
    const checkList = [['1 Design named in the title', 'Title', 1], ['3 Objectives', 'Introduction', 1], ['5 Setting and dates', 'Methods', 1], ['6 Participants', 'Methods', 1], ['7 Variables defined', 'Methods', s.secs[3].items[2].st === 'indoc' ? 1 : 0], ['8 Measurement (PSQI)', 'Methods', s.secs[3].items[2].st === 'indoc' ? 1 : 0], ['10 Study size', 'Methods', 1], ['12 Statistical methods', 'Step 06', 0], ['CROSS: survey pilot', 'Step 09', 0], ['13 Participant flow', 'After data', 0]];
    const placed = 12 + checkList.filter((c) => c[2]).length;
    const checks = checkList.map((c) => ({ t: c[0], where: c[1], cls: c[2] ? 'on' : '' }));

    // library
    const LK = ['All', 'Study designs', 'Tools', 'Templates', 'Guidelines', 'Glossary'];
    const TAG = { yours: ['Your project', 't-ok'], new: ['New', 't-doing'], upd: ['Updated', 't-wait'] };
    const lib = D.lib.filter((it) => (s.libF === 'All' || (s.libF === 'Yours' ? it.tag === 'yours' : it.kind === s.libF)) && (!q || (it.t + ' ' + it.d).toLowerCase().indexOf(q) >= 0)).map((it) => ({
      kind: it.kind, t: it.t, d: it.d, hasTag: !!it.tag, tag: it.tag ? TAG[it.tag][0] : '', tagCls: it.tag ? TAG[it.tag][1] : '',
      open: () => this.toast('Opens "' + it.t + '"')
    }));

    // settings
    const SET = ['Profile', 'Project', 'Notifications', 'Appearance', 'AI connections', 'Data'];
    const set = { profile: s.setTab === 'Profile', project: s.setTab === 'Project', notif: s.setTab === 'Notifications', appear: s.setTab === 'Appearance', ai: s.setTab === 'AI connections', data: s.setTab === 'Data' };
    const ADESC = { Mentions: 'When someone writes @ your name', Deadlines: 'Two days before a subtask or step is due', 'Supervisor replies': 'When Dr Lina approves or sends back', 'Every upload': 'When a teammate adds a file', 'Morning digest': 'One email at 8:00 with the day\u2019s work' };
    const alerts = Object.keys(s.alerts).map((k) => ({ k, d: ADESC[k], on: !!s.alerts[k], toggle: () => this.setState({ alerts: Object.assign({}, this.state.alerts, { [k]: !this.state.alerts[k] }) }) }));
    const themes = ['Light', 'Dark', 'Match system'].map((t) => ({ label: t + (s.theme === t ? '  ✓' : ''), cls: s.theme === t ? 'chosen' : '', pick: (e) => this.setTheme(t, e) }));
    const conns = [
      { logo: 'C', name: 'Claude connector', tag: s.conn.claude ? 'Connected' : 'Works on Claude Free and paid', tagCls: s.conn.claude ? 't-ok' : 't-todo', note: 'Your Claude reads this project\u2019s steps and saves suggestions that a person approves. Claude Free allows one connector.', btn: s.conn.claude ? 'Disconnect' : 'Connect', btnCls: s.conn.claude ? 'pill' : 'primary', act: () => this.connect('claude') },
      { logo: 'G', name: 'ChatGPT connector', tag: 'Needs ChatGPT paid plan', tagCls: 't-wait', note: (s.conn.chatgpt ? 'Connected. ' : '') + 'Works on ChatGPT on the web with a paid plan. Your ChatGPT reads steps and saves suggestions that a person approves.', btn: s.conn.chatgpt ? 'Disconnect' : 'Connect', btnCls: s.conn.chatgpt ? 'pill' : 'primary', act: () => this.connect('chatgpt') },
      { logo: 'Ge', name: 'Gemini', tag: 'Prompts only for now', tagCls: 't-todo', note: 'Copy a prompt from any step and paste it in Gemini. Log each use.', btn: 'Copy prompt pack', btnCls: 'pill', act: () => this.toast('Prompt pack for Step 05 copied') },
      { logo: 'D', name: 'Google Docs', tag: s.conn.google ? 'Connected' : 'Not connected', tagCls: s.conn.google ? 't-ok' : 't-todo', note: 'Signed in as sara@uni.example. Reads section status and receives work you send from subtasks.', btn: 'Change Doc', btnCls: 'pill', act: go('settings', { setTab: 'Project' }) }
    ];

    // help
    const FAQ = [
      ['Steps', 'How do I move a subtask?', 'Drag its card to another column, or open it and change the status. Undo brings it back.'],
      ['Calendar', 'What moves when I drag a step on the timeline?', 'Steps that follow it move later too, so nothing overlaps. Undo restores the row.'],
      ['Paper', 'Where do we write the paper?', 'In your group\u2019s Google Doc. researchsteps tracks each section and sends finished subtask work into the right section.'],
      ['AI', 'Can we use ChatGPT, Claude or Gemini?', 'Yes. Every step has ready prompts for any AI. Claude and ChatGPT can also connect directly (ChatGPT needs a paid plan). Log each use for your disclosure.'],
      ['AI', 'What must never go into an AI?', 'Names, student IDs, file numbers or raw answers from participants. Share summaries only.'],
      ['Team', 'Who can approve a step?', 'Only the supervisor\u2019s account. Dr Lina gets an email with a one-tap Approve.'],
      ['Phone', 'Does it work on my phone?', 'Yes. On a phone, tap a step on the timeline and use the week buttons instead of dragging.'],
      ['Data', 'Where is our work saved?', 'Online, in your shared project. Everyone on the team sees changes live.']
    ];
    const faq = FAQ.filter((f) => !q || (f[1] + ' ' + f[2]).toLowerCase().indexOf(q) >= 0).map((f, i) => ({ cat: f[0], q: f[1], a: f[2], open: i === 0 }));
    const help = { guides: s.helpTab === 'Guides', contact: s.helpTab === 'Contact', news: s.helpTab === 'What\u2019s new' };

    // progress table
    const progRows = D.steps.slice(0, 9).map((z) => ({ code: z.code, name: z.name, phase: D.phases[z.phase], pct: z.pct, used: z.used, due: z.due, left: z.st === 'ok' ? 'Done' : z.code === '04' ? '0 days' : ['05', '06', '07', '08'].indexOf(z.code) >= 0 ? ({ '05': '10 days', '06': '21 days', '07': '28 days', '08': '42 days' })[z.code] : '', open: openStep(z.code) }));

    // drawers
    const ms = s.modal || {};
    const dz = stepOf(ms.code || '05') || D.steps[5];
    const dTasks = tasks.filter((t) => t.step === dz.code);
    const stIdx = dz.st === 'ok' ? 3 : dz.st === 'wait' ? 2 : dz.st === 'doing' ? 1 : 0;
    const dstep = {
      phase: 'Phase ' + dz.phase + ' · ' + D.phases[dz.phase] + ' · owner ' + people[dz.owner].first,
      stats: [{ k: 'Progress', v: dz.pct + '%' }, { k: 'Subtasks', v: dz.subDone + ' of ' + dz.subAll }, { k: 'Due', v: dz.due }],
      stages: ['Not started', 'In progress', 'With Dr Lina', 'Approved'].map((lab, j) => ({ label: lab, mark: j < stIdx ? '✓' : j === stIdx ? '◉' : '○', cls: j === stIdx ? 'current' : '' })),
      used: dz.used,
      team: [people[dz.owner], people[(dz.owner + 1) % 4]].map((p) => ({ ini: p.ini, av: p.av, name: p.name, open: () => this.open('person', { p: p.id }) })),
      tasks: dTasks.map((t) => ({ id: t.id, title: t.title, statusLabel: TS[t.status], open: () => this.openTask(t.id) })),
      noTasks: !dTasks.length, noTaskText: dz.st === 'ok' ? 'All subtasks approved and archived.' : 'Subtasks appear when the step starts.',
      go: () => this.go('step')
    };
    const dp = people[ms.p != null ? ms.p : 0];
    const dperson = {
      role: dp.role, credit: dp.credit, load: dp.load, loadNote: dp.load + '% of planned hours booked this week',
      tasks: tasks.filter((t) => (dp.id === 4 ? t.status === 2 : t.owner === dp.id)).map((t) => ({ step: t.step, title: t.title, statusLabel: TS[t.status], open: () => this.openTask(t.id) }))
    };

    // palette
    const pq = s.palQ.trim().toLowerCase();
    const GO = [['Home', 'home'], ['Steps', 'steps'], ['Calendar', 'cal'], ['Timeline', 'cal', { calTab: 'Timeline' }], ['Paper', 'paper'], ['Team', 'team'], ['Workload', 'team', { teamTab: 'Workload' }], ['Library', 'library'], ['Progress', 'progress'], ['Settings', 'settings'], ['AI connections', 'settings', { setTab: 'AI connections' }], ['Help', 'help']];
    const rawSecs = [
      ['Steps', D.steps.map((z) => ({ t: 'Step ' + z.code + ' · ' + z.name, d: D.phases[z.phase] + ' · ' + ST[z.st][0], go: () => this.open('step', { code: z.code }) }))],
      ['Go to', GO.map((g) => ({ t: g[0], d: 'Page', go: () => this.go(g[1], g[2] || {}) }))],
      ['People', people.map((p) => ({ t: p.name, d: p.role, go: () => this.open('person', { p: p.id }) }))],
      ['Subtasks', tasks.map((t) => ({ t: t.title, d: t.id + ' · ' + TS[t.status], go: () => this.openTask(t.id) }))],
      ['Files', D.files.map((f) => ({ t: f.name, d: 'Step ' + f.step, go: () => this.go('steps', { stepsTab: 'Files' }) }))]
    ];
    let flat = [];
    const palSecs = rawSecs.map((r) => ({ name: r[0], items: r[1].filter((it) => !pq || (it.t + ' ' + it.d).toLowerCase().indexOf(pq) >= 0).slice(0, pq ? 8 : (r[0] === 'Go to' ? 12 : 4)) })).filter((r) => r.items.length);
    palSecs.forEach((r) => { r.items = r.items.map((it) => { const k = flat.length; flat.push(it); return Object.assign({}, it, { cls: k === s.palCur ? 'pointed' : '' }); }); });
    this.palFlat = flat;
    const pal = { sections: palSecs, empty: !flat.length };

    // overlay
    const mk = ms.kind;
    const POP = { new: 1, notif: 1, account: 1 }, DRW = { step: 1, person: 1, more: 1 };
    const isPop = !!POP[mk], isDrw = !!DRW[mk], isPal = mk === 'search', isDlg = !!mk && !isPop && !isDrw && !isPal;
    const popItems = {
      new: [['New subtask', () => this.newTask(0)], ['Add event', () => this.openEvent()], ['Upload or link a file', () => this.open('upload')], ['Invite a teammate', () => this.openInvite()], ['Log AI use', () => this.open('ailog')]].map((x) => ({ t: x[0], plus: true, go: x[1] })),
      notif: [['Mark all read', () => { this.setState({ unread: 0 }); this.close(); this.toast('Notifications cleared'); }, ''],
        ['Dr Lina approved Step 03 · Design', openStep('03'), 'Yesterday, 18:40'], ['Omar sent the PSQI scale for review', () => this.go('step'), 'Today, 09:12'],
        ['Noor logged AI use (ChatGPT)', () => this.go('step'), 'Today, 10:05'], ['Questionnaire draft due Wed 23 Dec', () => this.go('cal'), 'Deadline']].map((x) => ({ t: x[0], d: x[2], go: x[1] })),
      account: [['Light', (e) => this.setTheme('Light', e)], ['Dark', (e) => this.setTheme('Dark', e)], ['Match system', (e) => this.setTheme('Match system', e)], ['Profile', go('settings', { setTab: 'Profile' })], ['Settings', go('settings')], ['Help', go('help')], ['Keyboard shortcuts  ?', () => this.open('shortcuts')]].map((x) => ({ t: x[0] + (s.theme === x[0] ? '  ✓' : ''), go: x[1] }))
    };
    const ovItems = (popItems[mk] || []).map((it) => Object.assign({ plus: false, hasD: !!it.d, d: '' }, it));
    const titles = { new: 'New', notif: 'Notifications', account: 'Sara Haddad', edit: ms.id ? 'Edit subtask ' + ms.id : 'New subtask', event: 'Add event', invite: 'Invite a teammate', upload: 'Upload or link a file', ailog: 'Log AI use', shortcuts: 'Keyboard shortcuts', leave: 'Leave this project?', agree: 'Authorship agreement', tl: 'Move a step', step: 'Step ' + dz.code + ' · ' + dz.name, person: dp.name, more: 'More' };
    const ov = {
      show: !!mk, isPop, isDrw, isPal, isDlg, title: titles[mk] || '', items: ovItems,
      cls: (s.modalOut ? 'out ' : '') + (isPop ? 'clear' : ''), popCls: mk === 'notif' ? 'wide' : '',
      top: ms.top || 62, right: ms.right || 14,
      drwCls: s.sheetGone ? 'gone' : s.sheetDrag ? 'dragging' : 'spring',
      k: { edit: mk === 'edit', event: mk === 'event', invite: mk === 'invite', upload: mk === 'upload', ailog: mk === 'ailog', shortcuts: mk === 'shortcuts', leave: mk === 'leave', agree: mk === 'agree', tl: mk === 'tl', step: mk === 'step', person: mk === 'person', more: mk === 'more' }
    };
    const setF = {};
    ['title', 'owner', 'status', 'due', 'date', 'kind', 'from', 'to'].forEach((f) => { setF[f] = (e) => this.setState({ form: Object.assign({}, this.state.form, { [f]: e.target.value }), formErr: '' }); });

    // wizard
    const WZ = ['Idea', 'Question', 'Design', 'Team', 'Authorship', 'Ready'];
    const ok = 't-ok', wait = 't-wait';
    const wz = s.wiz;
    const D3 = [['Will you give anyone a treatment?', 'No', 'Yes'], ['Measure once, or follow people over time?', 'Once', 'Over time'], ['Where will the data come from?', 'A survey', 'Records']];
    const design = s.dq[0] ? 'Randomized trial or quasi-experiment' : s.dq[1] ? 'Cohort study' : 'Cross-sectional survey';
    const wiz = {
      mins: Math.max(1, 9 - wz * 2), first: wz === 0, notLast: wz < 5, nextLabel: wz === 4 ? 'Create project' : 'Next →',
      s0: wz === 0, s1: wz === 1, s2: wz === 2, s3: wz === 3, s4: wz === 4, s5: wz === 5,
      ideas: ['Burnout in interns', 'Vitamin D in ICU patients', 'Hand hygiene on our wards'].map((t) => ({ t, pick: () => this.setState({ idea: t }) })),
      pico: ['P · Population', 'E · Exposure', 'C · Comparison', 'O · Outcome'].map((k, i) => ({ k, v: s.pico[i], set: (e) => { const pc = this.state.pico.slice(); pc[i] = e.target.value; this.setState({ pico: pc }); } })),
      question: 'Among ' + s.pico[0].toLowerCase() + ', is ' + s.pico[1].toLowerCase() + ' linked to a different ' + s.pico[3].toLowerCase() + ' than ' + s.pico[2].toLowerCase() + '?',
      finer: [['Feasible', ok], ['Interesting', ok], ['Novel? Check for a local study', wait], ['Ethical', ok], ['Relevant', ok]].map((x) => ({ t: x[0], cls: x[1] })),
      dq: D3.map((d, i) => ({ q: d[0], a0: d[1], a1: d[2], gx: s.dq[i] * 100, c0: s.dq[i] ? '' : 'on', c1: s.dq[i] ? 'on' : '', p0: () => { const a = this.state.dq.slice(); a[i] = 0; this.setState({ dq: a }); }, p1: () => { const a = this.state.dq.slice(); a[i] = 1; this.setState({ dq: a }); } })),
      design, designNote: design === 'Cross-sectional survey' ? 'Report with STROBE + CROSS. Your steps are trimmed to fit this design.' : 'Your steps and checklists change to fit this design.',
      authors: [['1', 'Sara Haddad', 'Idea, project lead, writing first draft', 'Agreed', ok], ['2', 'Omar Khalil', 'Methods, data collection tools', 'Agreed', ok], ['3', 'Noor Saleh', 'Data curation, formal analysis', 'Agreed', ok], ['4', 'Yousef Amin', 'Literature, review and editing', 'Waiting', wait], ['Last', 'Dr Lina Mansour', 'Supervision', 'Agreed', ok]].map((a) => ({ pos: a[0], name: a[1], roles: a[2], agree: a[3], cls: a[4] })),
      summary: [['Idea', s.idea], ['Question', 'Poor vs good sleep (PSQI) and end-of-term exam score'], ['Design', design + (design === 'Cross-sectional survey' ? ' · STROBE + CROSS' : '')], ['Team', 'Sara, Omar, Noor, Yousef + Dr Lina (supervisor)'], ['Authorship', 'Order and CRediT roles agreed']].map((r, i) => ({ k: r[0], v: i < wz || (i === 0 && wz === 0) ? r[1] : 'Not yet', cls: i < wz ? 'on' : '' }))
    };
    const wizSw = this.sw('wiz', WZ, WZ[wz], (o, j) => this.setState({ wiz: j }));

    const sp = (st) => Object.assign({}, st);
    return {
      rootRef: this.rootRef, scrollRef: this.scrollRef, palRef: this.palRef,
      rootCls: (phone ? 'phone' : 'pc') + (dark ? ' dark' : '') + (s.compact ? ' compact' : ''),
      frameCls: chrome ? '' : 'bare', mainCls: s.leaving ? 'leaving' : '',
      showHdr: !phone && chrome, showPhdr: phone && chrome, showPbar: phone && chrome,
      navA, pbar, moreItems, v, T, stats, week, next, later, overall, phaseBars, activeSteps,
      stepCards, noSteps: !stepCards.length, files, fileList: s.fileMode === 'List' && files.length > 0, filePrev: s.fileMode === 'Previews' && files.length > 0, noFiles: !files.length,
      fileStep: s.fileStep, fileKind: s.fileKind, sortBy: s.sortBy, q: s.q,
      cols, boardCls: s.board === 'List' ? 'list' : '', sel: s.sel, ai, logs: s.logs, logText: s.logText, logChecked: s.logChecked, logCount: s.logs.length,
      cal, tl, tlInfo, tlNums, room, tlIsTimeline: s.tlMode === 'Timeline', tlIsAgenda: s.tlMode === 'Agenda',
      teamCards, noPeople: !teamCards.length, msgs, msgText: s.msgText, invites: s.invites, noInvites: !s.invites.length, heat,
      secs, sec, checks, placed, placedPct: Math.round((placed / 33) * 100), synced: s.synced, syncing: s.syncing,
      ch, lineMove, lineLeave: () => this.setState({ lineHover: -1 }), barLeave: () => this.setState({ barHover: -1 }), progRows,
      lib, noLib: !lib.length, set, alerts, themes, compactCls: s.compact ? 'chosen' : '', compactMark: s.compact ? '  ✓' : '', conns,
      faq, noFaq: !faq.length, help, shortcuts: ['⌘ / Ctrl K or /  ·  Search', 'N  ·  New', '← →  ·  Move a step on the timeline', 'Esc  ·  Close', '?  ·  Shortcuts', 'G then H  ·  Home', 'G then S  ·  Steps', 'G then C  ·  Calendar', 'G then P  ·  Paper', 'G then T  ·  Team', 'G then L  ·  Library', 'G then R  ·  Progress'],
      dstep, dperson, pal, palQ: s.palQ, ov, form: sp(s.form), formErr: s.formErr, setF, dragY: s.dragY,
      toast: { show: !!s.toast, msg: s.toast ? s.toast.msg : '', hasUndo: !!(s.toast && s.toast.undo) },
      reveal: { show: !!s.reveal, x: s.reveal ? s.reveal.x : 0, y: s.reveal ? s.reveal.y : 0, r: s.reveal ? s.reveal.r : 0, bg: s.reveal ? s.reveal.bg : 'transparent' },
      busy: { steps: !!s.busy.steps, tl: !!s.busy.tl, paper: !!s.busy.paper, csv: !!s.busy.csv, all: !!s.busy.all },
      hasUnread: s.unread > 0, unread: s.unread, isDark: dark, idea: s.idea, wiz, people: people.map((p) => ({ ini: p.ini, av: p.av, name: p.name + (p.id === 0 ? ' (you)' : ''), email: p.email, role: p.role, roleTag: p.id === 4 ? 't-ok' : p.id === 0 ? 't-doing' : 't-todo' })),
      ai_: s.ai,
      // switches
      wizSw, homeSw: this.sw('h', ['Everyone', 'Mine'], s.homeMine ? 'Mine' : 'Everyone', (o) => this.setState({ homeMine: o === 'Mine' })),
      phaseSw: this.sw('p', PF, PF[s.phaseF], (o, j) => this.setState({ phaseF: j })),
      fileSw: this.sw('f', ['List', 'Previews'], s.fileMode, (o) => this.setState({ fileMode: o })),
      mineSw: this.sw('m', ['Everyone', 'Mine'], s.mine ? 'Mine' : 'Everyone', (o) => this.setState({ mine: o === 'Mine' })),
      viewSw: this.sw('vw', ['Sara\u2019s view', 'Dr Lina\u2019s view'], s.supView ? 'Dr Lina\u2019s view' : 'Sara\u2019s view', (o, j) => this.setState({ supView: j === 1 })),
      boardSw: this.sw('b', ['Board', 'List'], s.board, (o) => this.setState({ board: o })),
      stageSw: this.sw('st', ['To do', 'Doing', 'Review', 'Approved'], ['To do', 'Doing', 'Review', 'Approved'][s.stageTab], (o, j) => this.setState({ stageTab: j })),
      aiSw: this.sw('ai', AIs, s.ai, (o) => this.setState({ ai: o, copied: false })),
      calSw: this.sw('c', ['All', 'Deadline', 'Meeting', 'Supervisor', 'Data'], s.calKind, (o) => this.setState({ calKind: o })),
      tlMineSw: this.sw('tm', ['All steps', 'Mine'], s.tlMine ? 'Mine' : 'All steps', (o) => this.setState({ tlMine: o === 'Mine' })),
      tlModeSw: this.sw('tmo', ['Timeline', 'Agenda'], s.tlMode, (o) => this.setState({ tlMode: o })),
      teamSw: this.sw('t', ['Everyone', 'Students', 'Supervisor'], s.teamF, (o) => this.setState({ teamF: o })),
      metricSw: this.sw('mt', M, M[s.metric], setMetric), weeksSw: this.sw('wk', ['6 weeks', '12 weeks'], s.weeks === 6 ? '6 weeks' : '12 weeks', setWeeks),
      libSw: this.sw('l', LK.concat(['Yours']), s.libF, (o) => this.setState({ libF: o })),
      stepsTabs: this.tabs(['Steps', 'Files'], s.stepsTab, (o) => this.setState({ stepsTab: o, q: '' })),
      calTabs: this.tabs(['Calendar', 'Timeline'], s.calTab, (o) => this.setState({ calTab: o })),
      teamTabs: this.tabs(['Members', 'Workload'], s.teamTab, (o) => { this.setState({ teamTab: o, q: '' }); if (o === 'Workload') this.startCount(null); }),
      setTabs: this.tabs(SET, s.setTab, (o) => this.setState({ setTab: o })),
      helpTabs: this.tabs(['Guides', 'Contact', 'What\u2019s new'], s.helpTab, (o) => this.setState({ helpTab: o, q: '' })),
      // handlers
      onKey: (e) => this.onKey(e), close: () => this.close(), doUndo: () => { const f = this.undoFn; this.undoFn = null; if (f) f(); this.toast('Undone'); },
      goHome: go('home'), goStep: go('step'), goSteps: go('steps'),
      openSearch: () => this.open('search'), openNotif: (e) => this.openPop('notif', e), openAccount: (e) => this.openPop('account', e), openNew: (e) => this.openPop('new', e),
      toggleTheme: (e) => this.setTheme(dark ? 'Light' : 'Dark', e), toggleCompact: () => this.setState({ compact: !s.compact }),
      newTask: () => this.newTask(0), openEvent: () => this.openEvent(), openInvite: () => this.openInvite(), openShortcuts: () => this.open('shortcuts'),
      openAgreement: () => this.open('agree'), openLeave: () => this.open('leave'),
      confirmLeave: () => { this.close(); this.toast('You left the project (preview only)'); },
      copyInvite: () => this.toast('Invite link copied'),
      setQ: (e) => this.setState({ q: e.target.value }), setSort: (e) => this.setState({ sortBy: e.target.value }),
      setFileStep: (e) => this.setState({ fileStep: e.target.value }), setFileKind: (e) => this.setState({ fileKind: e.target.value }),
      clearFilters: () => this.setState({ q: '', phaseF: 0, fileStep: 'all', fileKind: 'all', teamF: 'Everyone', libF: 'All' }),
      setSel: (e) => this.setState({ sel: e.target.value, copied: false }), setAi: (e) => this.setState({ ai: e.target.value }),
      copyPrompt: () => { try { if (navigator.clipboard) navigator.clipboard.writeText(ai.prompt).catch(() => {}); } catch (err) {} this.setState({ copied: true }); this.toast('Prompt copied. Paste it in ' + s.ai + '.'); },
      setLogText: (e) => this.setState({ logText: e.target.value }), toggleLogChecked: () => this.setState({ logChecked: !s.logChecked }),
      addLog: () => this.addLog(),
      calPrev: () => changeMonth(-1), calNext: () => changeMonth(1), calToday: () => this.setState({ calY: 2026, calM: 11, calD: 18 }),
      exportSteps: () => this.busyFor('steps', 700, () => this.toast('steps.csv saved')),
      exportTimeline: () => this.busyFor('tl', 700, () => this.toast('timeline.csv saved')),
      exportCsv: () => this.busyFor('csv', 700, () => this.toast('progress.csv saved')),
      downloadAll: () => this.busyFor('all', 900, () => this.toast('Project data saved as a .zip')),
      exportAll: () => this.exportAll(), syncNow: () => this.syncNow(),
      insertDisclosure: () => this.toast('Disclosure added to Declarations › AI use in the Google Doc', () => {}),
      setMsg: (e) => this.setState({ msgText: e.target.value }),
      sendMsg: () => { const t = this.state.msgText.trim(); if (!t) { this.toast('Write a message first'); return; } this.setState({ msgs: this.state.msgs.concat([{ p: 0, when: 'now', text: t }]), msgText: '' }); },
      goTeamChat: go('team', { teamTab: 'Members' }),
      libYours: () => this.setState({ libF: 'Yours' }),
      discard: () => this.toast('Changes discarded'), savePrefs: () => this.toast('Saved for the whole team'),
      saveDraft: () => this.toast('Draft saved'), sendHelp: () => this.toast('Sent to Dr Lina'),
      setPalQ: (e) => this.setState({ palQ: e.target.value, palCur: 0 }), palKey: (e) => this.palKey(e), menuKey: (e) => this.menuKey(e),
      gripDown: (e) => this.gripDown(e), gripMove: (e) => this.gripMove(e), gripUp: (e) => this.gripUp(e),
      saveTask: () => this.saveTask(), askAi: () => { const id = (this.state.modal || {}).id; this.close(); if (id) this.go('step', { sel: id }); },
      sendToDoc: () => { this.close(); this.toast('Sent to Methods › Variables in the Google Doc', () => {}); },
      saveEvent: () => this.saveEvent(), saveInvite: () => this.saveInvite(), saveUpload: () => { this.close(); this.toast('File added to Step 05'); },
      wizNext: () => this.setState({ wiz: Math.min(5, wz + 1) }), wizBack: () => this.setState({ wiz: Math.max(0, wz - 1) }),
      setIdea: (e) => this.setState({ idea: e.target.value })
    };
  }

  setTask(id, patch, msg) {
    const old = this.state.tasks;
    this.setState({ tasks: old.map((t) => (t.id === id ? Object.assign({}, t, patch) : t)) });
    this.toast(msg, () => this.setState({ tasks: old }));
  }
  saveTask() {
    const s = this.state, f = s.form, m = s.modal || {};
    if (!f.title || !f.title.trim()) { this.setState({ formErr: 'Give the subtask a name.' }); return; }
    const old = s.tasks;
    if (m.id) {
      this.setState({ tasks: old.map((t) => (t.id === m.id ? Object.assign({}, t, { title: f.title, owner: +f.owner, status: +f.status, due: f.due || t.due }) : t)) });
    } else {
      const nid = '05.' + (old.filter((t) => t.step === '05').length + 1);
      this.setState({ tasks: old.concat([{ id: nid, step: '05', title: f.title, owner: +f.owner, status: +f.status, due: f.due || '2026-12-28', work: '', prompt: '', back: false }]) });
    }
    this.close();
    this.toast(m.id ? 'Subtask saved' : 'Subtask added to Step 05', () => this.setState({ tasks: old }));
  }
  openEvent() {
    const s = this.state;
    this.open('event');
    this.setState({ form: { title: '', date: s.calY + '-' + String(s.calM + 1).padStart(2, '0') + '-' + String(s.calD).padStart(2, '0'), kind: 'Meeting', from: '19:00', to: '20:00' } });
  }
  saveEvent() {
    const f = this.state.form;
    if (!f.title || !f.title.trim()) { this.setState({ formErr: 'Give the event a title.' }); return; }
    if (f.from >= f.to) { this.setState({ formErr: 'The end time must come after the start time.' }); return; }
    const old = this.state.events;
    const parts = (f.date || '2026-12-18').split('-').map(Number);
    this.setState({ events: old.concat([{ date: f.date, t: f.title, kind: f.kind, from: f.from, to: f.to, code: '' }]), calY: parts[0], calM: parts[1] - 1, calD: parts[2], calKind: 'All' });
    this.close();
    if (this.state.screen !== 'cal') this.go('cal', { calTab: 'Calendar' });
    this.toast('Event added for the team', () => this.setState({ events: old }));
  }
  openInvite() { this.open('invite'); this.setState({ form: { title: '', kind: 'Member' } }); }
  saveInvite() {
    const f = this.state.form;
    if (!f.title || !f.title.trim()) { this.setState({ formErr: 'Add the person\u2019s name.' }); return; }
    this.setState({ invites: this.state.invites.concat([{ name: f.title, role: f.kind }]) });
    this.close();
    if (this.state.screen !== 'team') this.go('team', { teamTab: 'Members' });
    this.toast('Invite sent to ' + f.title);
  }
  addLog() {
    const s = this.state;
    if (!s.logText.trim()) { this.toast('Say in a few words what the AI did'); return; }
    if (!s.logChecked) { this.toast('Check the output yourself first, then tick the box'); return; }
    const old = s.logs;
    this.setState({ logs: [{ who: 'Sara', tool: s.ai, when: 'Just now', what: s.logText.trim() }].concat(old), logText: '' });
    if (s.modal && s.modal.kind === 'ailog') this.close();
    this.toast('Added to the AI-use log', () => this.setState({ logs: old }));
  }
  connect(which) {
    const c = Object.assign({}, this.state.conn);
    c[which] = !c[which];
    this.setState({ conn: c });
    const name = which === 'claude' ? 'Claude' : 'ChatGPT';
    this.toast(c[which] ? name + ' connected (preview)' + (which === 'chatgpt' ? ' · needs a paid plan' : '') : name + ' disconnected');
  }
  exportItem(si, j) {
    const old = this.state.secs;
    const secs = old.map((x, i) => (i !== si ? x : Object.assign({}, x, { words: x.words + 60, items: x.items.map((it, k) => (k === j ? Object.assign({}, it, { st: 'indoc' }) : it)) })));
    this.setState({ secs });
    this.toast('Added to ' + old[si].name + ' › ' + old[si].items[j].h + ' in the Google Doc', () => this.setState({ secs: old }));
  }
  exportAll() {
    const old = this.state.secs;
    let n = 0;
    const secs = old.map((x) => { const r = x.items.filter((it) => it.st === 'ready').length; n += r; return Object.assign({}, x, { words: x.words + r * 60, items: x.items.map((it) => (it.st === 'ready' ? Object.assign({}, it, { st: 'indoc' }) : it)) }); });
    this.busyFor('paper', 800, () => { this.setState({ secs }); this.toast(n ? n + ' pieces sent to the Google Doc' : 'Nothing ready to send yet', n ? () => this.setState({ secs: old }) : null); });
  }
  syncNow() {
    this.setState({ syncing: true });
    clearTimeout(this.sT);
    this.sT = setTimeout(() => {
      const secs = this.state.secs.map((x, i) => (i === 3 ? Object.assign({}, x, { words: x.words + 35 }) : x));
      this.setState({ syncing: false, synced: 'Synced just now', secs });
      this.toast('Status read from the Google Doc');
    }, 900);
  }
  palKey(e) {
    const flat = this.palFlat || [];
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (!flat.length) return;
    if (e.key === 'Enter') { e.preventDefault(); const it = flat[this.state.palCur]; if (it) it.go(); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const c = (this.state.palCur + (e.key === 'ArrowDown' ? 1 : -1) + flat.length) % flat.length;
      this.setState({ palCur: c }, () => { try { const el = this.root && this.root.querySelector('.pal .tile.pointed'); if (el) el.scrollIntoView({ block: 'nearest' }); } catch (err) {} });
    }
  }
  menuKey(e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = Array.prototype.slice.call(e.currentTarget.querySelectorAll('.tile'));
    const i = items.indexOf(document.activeElement);
    const j = i < 0 ? (e.key === 'ArrowDown' ? 0 : items.length - 1) : (i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
    if (items[j]) items[j].focus();
  }
  onKey(e) {
    const tag = (e.target && e.target.tagName) || '';
    const typing = /INPUT|SELECT|TEXTAREA/.test(tag);
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); this.open('search'); return; }
    if (e.key === 'Escape') { if (this.state.modal) { e.preventDefault(); this.close(); } return; }
    if (typing || this.state.modal || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = (e.key || '').toLowerCase();
    const G = { h: 'home', s: 'steps', c: 'cal', p: 'paper', t: 'team', l: 'library', r: 'progress' };
    if (Date.now() - (this.gAt || 0) < 1200 && G[k]) { this.gAt = 0; this.go(G[k]); return; }
    if (k === 'g') { this.gAt = Date.now(); return; }
    if (e.key === '?') this.open('shortcuts');
    else if (k === 'n') this.open('new', { top: 62, right: 14 });
    else if (e.key === '/') { e.preventDefault(); this.open('search'); }
  }
  gripDown(e) {
    if (!this.phone() || e.button || (e.target.closest && e.target.closest('button'))) return;
    this.gy = e.clientY; this.gsc = this.scale();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    this.setState({ sheetDrag: true, dragY: 0 });
  }
  gripMove(e) { if (!this.state.sheetDrag) return; this.setState({ dragY: Math.max(0, (e.clientY - this.gy) / (this.gsc || 1)) }); }
  gripUp(e) {
    if (!this.state.sheetDrag) return;
    const dy = this.state.dragY;
    if (e.type === 'pointerup' && dy > 84) {
      this.setState({ sheetDrag: false, sheetGone: true });
      clearTimeout(this.mT);
      this.mT = setTimeout(() => this.setState({ modal: null, dragY: 0, sheetGone: false }), this.reduced() ? 0 : 205);
    } else this.setState({ sheetDrag: false, dragY: 0 });
  }
}
