// Pro version: the decisions to settle at each step and the reporting-checklist items the step feeds.
// Item numbers: STROBE (22 items), CONSORT 2010 numbering, PRISMA 2020 (27 items), each checked against the published checklists.
// CONSORT 2025 renumbers its items, so the CONSORT numbers below are labelled 2010.

const S = (n, t) => ({ g: 'STROBE', n, t });
const C = (n, t) => ({ g: 'CONSORT 2010', n, t });
const P = (n, t) => ({ g: 'PRISMA 2020', n, t });
const O = (g, t) => ({ g, n: '', t });

export const proNotes = {
  consort: 'CONSORT items use the 2010 numbering, which most journals still print. CONSORT 2025 renumbers them, so check the version your journal asks for.',
};

export const proSteps = {
  'journey/research-question': {
    decide: [
      'Descriptive, analytic or causal question? It fixes the design and the analysis.',
      'One primary outcome, with how and when it is measured.',
      'Feasible with your access, time and sample, checked with your supervisor.',
    ],
    items: [S(2, 'Background and rationale'), S(3, 'Objectives'), C('2a', 'Background'), C('2b', 'Objectives and hypotheses')],
  },
  'journey/literature-review': {
    decide: [
      'Is there a recent systematic review? Search PROSPERO and the Cochrane Library first.',
      'Which gap you fill: population, setting, outcome or method.',
      'Which prior estimates feed your sample size, and which tools and definitions you reuse.',
    ],
    items: [S(2, 'Background and rationale'), C('2a', 'Background')],
  },
  'journey/study-design': {
    decide: [
      'Can you assign the exposure? If yes, a trial is the default.',
      'Rare outcome points to case-control; rare exposure points to cohort.',
      'Name the reporting guideline now and plan to its items.',
    ],
    items: [S(1, 'Design named in title or abstract'), S(4, 'Study design'), C('3a', 'Trial design')],
  },
  'journey/protocol': {
    decide: [
      'Primary outcome and main analysis pre-specified, with dates.',
      'Trials: register before the first participant (ICMJE requires it).',
      'Where the protocol is archived (registry, OSF or a journal).',
    ],
    items: [C(23, 'Registration'), C(24, 'Protocol access'), O('SPIRIT', 'Whole checklist for trial protocols')],
  },
  'journey/ethics': {
    decide: [
      'Type of review (full, expedited or exempt), decided by your committee.',
      'Consent model: written, verbal, or a waiver with its justification.',
      'Data protection: what is identifiable, where it is stored, for how long.',
    ],
    items: [O('ICMJE', 'Ethics approval and consent statement in the methods')],
  },
  'journey/sampling': {
    decide: [
      'Probability or non-probability sample, and what it does to generalisability.',
      'Sample size from a stated precision or power, with a source for every input.',
      'Inflate for non-response; for clustered samples, multiply by the design effect.',
    ],
    items: [S(6, 'Participants: eligibility and selection'), S(10, 'Study size'), C('4a', 'Eligibility criteria'), C('7a', 'Sample size')],
  },
  'journey/data-collection-tools': {
    decide: [
      'Validated instrument, or a new one with pilot and validity evidence.',
      'Every variable defined: outcome, exposure, confounders, effect modifiers.',
      'Translation and cultural adaptation if the tool was built elsewhere.',
    ],
    items: [S(7, 'Variables'), S(8, 'Data sources and measurement'), C('6a', 'Outcomes')],
  },
  'journey/data-gathering': {
    decide: [
      'Who collects the data, how they are trained, and what they are blinded to.',
      'Data quality: validation rules, weekly checks, an audit trail.',
      'Flow counts kept live: invited, eligible, enrolled, analysed.',
    ],
    items: [S(5, 'Setting and dates'), S(13, 'Participants at each stage'), C('13a', 'Participant flow'), C('14a', 'Recruitment dates')],
  },
  'journey/data-analysis': {
    decide: [
      'Analysis plan fixed before you see outcome data.',
      'Confounders chosen from a causal diagram, not by stepwise p-values.',
      'How much is missing, and how it is handled.',
    ],
    items: [S(11, 'Quantitative variables'), S(12, 'Statistical methods'), C('12a', 'Statistical methods'), C('12b', 'Additional analyses')],
  },
  'journey/interpretation': {
    decide: [
      'Effect sizes with 95% CI lead; p-values follow.',
      'Chance, bias and confounding weighed for each main result.',
      'Generalise only as far as the sample allows.',
    ],
    items: [S(18, 'Key results'), S(19, 'Limitations'), S(20, 'Interpretation'), S(21, 'Generalisability'), C(20, 'Limitations'), C(21, 'Generalisability'), C(22, 'Interpretation')],
  },
  'journey/writing': {
    decide: [
      'Target journal chosen before drafting; its instructions followed.',
      'Checklist filled with page numbers as you write.',
      'Abstract written last and checked against every table.',
    ],
    items: [S(1, 'Title and abstract'), S(14, 'Descriptive data'), S(16, 'Main results'), S(22, 'Funding'), C('1a', 'Title'), C('1b', 'Abstract'), C(15, 'Baseline data'), C('17a', 'Outcomes and estimation')],
  },
  'journey/journal-submission': {
    decide: [
      'Scope, readership, indexing and fees of three candidate journals.',
      'Trustworthiness checked against the indexes themselves.',
      'Declarations ready: ethics, funding, conflicts, data, author contributions.',
    ],
    items: [S(22, 'Funding'), C(25, 'Funding'), O('ICMJE', 'Disclosure of interests')],
  },
  'journey/peer-review': {
    decide: [
      'Point-by-point response table with the location of every change.',
      'Where you disagree, answer with evidence.',
      'If rejected, reformat and resubmit within weeks.',
    ],
    items: [O('Any guideline', 'Update the checklist page numbers after revision')],
  },
  'journey/dissemination': {
    decide: [
      'Authorship order agreed against ICMJE criteria; contributions recorded.',
      'Preprint: allowed by the target journal?',
      'Data and code shared as far as the approval allows.',
    ],
    items: [O('ICMJE', 'Authorship criteria and data-sharing statement')],
  },
  'systematic-review/question': {
    decide: [
      'Framework: PICO, PECO or PCC, and which study designs are eligible.',
      'Is a new review justified next to existing ones?',
      'Eligibility criteria written so two people apply them the same way.',
    ],
    items: [P(4, 'Objectives'), P(5, 'Eligibility criteria')],
  },
  'systematic-review/protocol': {
    decide: [
      'Register on PROSPERO (or OSF) before screening starts.',
      'Risk-of-bias tool, effect measure and model named in advance.',
      'Subgroups and sensitivity analyses pre-specified, with reasons.',
    ],
    items: [P('24a', 'Registration'), P('24b', 'Protocol access'), P('24c', 'Amendments'), O('PRISMA-P', 'Whole checklist for the protocol')],
  },
  'systematic-review/search': {
    decide: [
      'At least two major databases, plus trial registers and citation chasing.',
      'Search peer reviewed (PRESS) and tested against known studies.',
      'Full strings, dates and counts saved for each source.',
    ],
    items: [P(6, 'Information sources'), P(7, 'Search strategy'), O('PRISMA-S', 'Search reporting')],
  },
  'systematic-review/screening': {
    decide: [
      'Two independent reviewers at both stages, after a pilot.',
      'How disagreements are resolved, and by whom.',
      'A reason recorded for every full-text exclusion.',
    ],
    items: [P(8, 'Selection process'), P('16a', 'Study selection: flow'), P('16b', 'Excluded studies that look eligible')],
  },
  'systematic-review/extraction': {
    decide: [
      'Form built from the protocol and piloted on two or three studies.',
      'Dual extraction, and which numbers you need for pooling.',
      'Author contacts for missing data, logged.',
    ],
    items: [P(9, 'Data collection process'), P('10a', 'Outcome data items'), P('10b', 'Other data items'), P(17, 'Study characteristics')],
  },
  'systematic-review/risk-of-bias': {
    decide: [
      'Tool by design: RoB 2 for randomised trials, ROBINS-I for non-randomised.',
      'Judged per outcome, by two people, with a reason for each judgement.',
      'How judgements enter the analysis: sensitivity analysis and GRADE.',
    ],
    items: [P(11, 'Study risk of bias assessment'), P(18, 'Risk of bias in studies')],
  },
  'systematic-review/synthesis': {
    decide: [
      'Pool or not: are populations, interventions and outcomes similar enough?',
      'Effect measure and model, as registered.',
      'Heterogeneity, sensitivity and small-study effects, as planned.',
    ],
    items: [P(12, 'Effect measures'), P(13, 'Synthesis methods (13a to 13f)'), P(14, 'Reporting bias assessment'), P(19, 'Results of individual studies'), P(20, 'Results of syntheses (20a to 20d)'), P(21, 'Reporting biases')],
  },
  'systematic-review/certainty': {
    decide: [
      'Start rating by design; rate down for risk of bias, inconsistency, indirectness, imprecision, publication bias.',
      'Summary of findings table for the main outcomes.',
      'Conclusion wording matched to the certainty.',
    ],
    items: [P(15, 'Certainty assessment'), P(22, 'Certainty of evidence')],
  },
  'systematic-review/reporting': {
    decide: [
      'PRISMA 2020 checklist with page numbers; PRISMA for Abstracts.',
      'Deviations from the protocol reported with reasons.',
      'Search re-run if months have passed.',
    ],
    items: [P(1, 'Title'), P(2, 'Abstract'), P(23, 'Discussion (23a to 23d)'), P(25, 'Support'), P(26, 'Competing interests'), P(27, 'Availability of data, code and materials')],
  },
};
