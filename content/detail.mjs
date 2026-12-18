// "More detail" fold: the decisions to settle at each step and the reporting-checklist items the step feeds.
// Item numbers: STROBE (22 items), CONSORT 2025 (30 items), PRISMA 2020 (27 items).
// CONSORT 2025 renumbered its items, so the CONSORT 2010 numbers are different. Only CONSORT 2025 numbers are used below.

const S = (n, t) => ({ g: 'STROBE', n, t });
const C = (n, t) => ({ g: 'CONSORT 2025', n, t });
const P = (n, t) => ({ g: 'PRISMA 2020', n, t });
const O = (g, t) => ({ g, n: '', t });

export const detailNotes = {
  consort: 'CONSORT items use the CONSORT 2025 numbering. The older CONSORT 2010 checklist numbers its items differently, so check which version your journal asks for.',
};

export const detailSteps = {
  'journey/team': {
    decide: [
      'Who is in the group, who supervises, and who does what.',
      'Authorship agreed in writing against the four ICMJE criteria, with CRediT role names, and revisited at milestones.',
      'Integrity basics: no fabrication, falsification or plagiarism, honest authorship, good record keeping. Research-ethics or GCP training if your institution needs it.',
    ],
    items: [O('ICMJE', 'Authorship criteria'), O('CRediT', 'Contributor role names')],
  },
  'journey/research-question': {
    decide: [
      'Descriptive, analytic or causal question? It fixes the design and the analysis.',
      'One primary outcome, with how and when it is measured.',
      'Feasible with your access, time and sample, checked with your supervisor.',
    ],
    items: [S(2, 'Background and rationale'), S(3, 'Objectives'), C(6, 'Background and rationale'), C(7, 'Objectives')],
  },
  'journey/literature-review': {
    decide: [
      'Is there a recent systematic review? Search PROSPERO and the Cochrane Library first.',
      'Which gap you fill: population, setting, outcome or method.',
      'Which prior estimates feed your sample size, and which tools and definitions you reuse.',
    ],
    items: [S(2, 'Background and rationale'), C(6, 'Background and rationale')],
  },
  'journey/study-design': {
    decide: [
      'Can you assign the exposure? If yes, a trial is the default.',
      'Rare outcome points to case-control; rare exposure points to cohort.',
      'Name the reporting guideline and any extension now (RECORD, CROSS, CHERRIES, TIDieR) and plan to its items.',
    ],
    items: [S(1, 'Design named in title or abstract'), S(4, 'Study design'), C(9, 'Trial design')],
  },
  'journey/sampling': {
    decide: [
      'Probability or non-probability sample, and what it does to generalisability.',
      'Sample size from a stated precision or power, with a source for every input.',
      'Inflate for non-response; for clustered samples, multiply by the design effect.',
    ],
    items: [S(6, 'Participants: eligibility and selection'), S(10, 'Study size'), C('12a', 'Eligibility criteria'), C('16a', 'Sample size')],
  },
  'journey/data-collection-tools': {
    decide: [
      'Validated instrument, or a new one with pilot and validity evidence.',
      'Every variable defined: outcome, exposure, confounders, effect modifiers.',
      'Translation and cultural adaptation if the tool was built elsewhere.',
    ],
    items: [S(7, 'Variables'), S(8, 'Data sources and measurement'), C(14, 'Outcomes')],
  },
  'journey/analysis-plan': {
    decide: [
      'Analysis plan written before you see any data, with table shells. For trials, the guideline for statistical analysis plans has 55 items.',
      'Confounders chosen from a causal diagram, not by stepwise p-values.',
      'Data plan: where the data live, who can access them, the coding key, backups, retention and sharing.',
    ],
    items: [S(12, 'Statistical methods'), C('21a', 'Statistical methods'), C('21d', 'Additional analyses'), C(3, 'Protocol and statistical analysis plan'), C(4, 'Data sharing')],
  },
  'journey/protocol': {
    decide: [
      'Primary outcome and main analysis pre-specified, with dates.',
      'Trials follow SPIRIT 2025; other designs use their reporting guideline as the skeleton.',
      'Timeline, budget and funding written down, and where the protocol is archived (registry, OSF or a journal).',
    ],
    items: [C(3, 'Protocol and statistical analysis plan'), O('SPIRIT 2025', 'Whole checklist for trial protocols')],
  },
  'journey/ethics': {
    decide: [
      'Type of review (full, expedited or exempt), decided by your committee.',
      'Consent model: written, verbal, or a waiver with its justification.',
      'Data protection: what is identifiable, where it is stored, for how long.',
    ],
    items: [O('ICMJE', 'Ethics approval and consent statement in the methods')],
  },
  'journey/registration-pilot': {
    decide: [
      'Trials: register in a public registry at or before first patient consent (ICMJE requires it). Other designs: optional, on OSF.',
      'Pilot the procedures and tools under the approval. A pilot on people needs ethics cover.',
      'Revise, lock version 1, and send an amendment to the committee before changing the protocol.',
    ],
    items: [C(2, 'Trial registration')],
  },
  'journey/data-gathering': {
    decide: [
      'Who collects the data, how they are trained, and what they are blinded to.',
      'Data quality: validation rules, weekly checks, an audit trail.',
      'Flow counts kept live: invited, eligible, enrolled, analysed.',
    ],
    items: [S(5, 'Setting and dates'), S(13, 'Participants at each stage'), C('22a', 'Participant flow'), C('23a', 'Recruitment dates')],
  },
  'journey/data-analysis': {
    decide: [
      'Run the analysis exactly as the analysis plan says.',
      'Anything not in the plan is labelled exploratory, and each deviation is recorded with its reason.',
      'How much is missing, and how it is handled.',
    ],
    items: [S(11, 'Quantitative variables'), S(12, 'Statistical methods'), C('21a', 'Statistical methods'), C('21d', 'Additional analyses')],
  },
  'journey/interpretation': {
    decide: [
      'Effect sizes with 95% CI lead; p-values follow.',
      'Chance, bias and confounding weighed for each main result.',
      'Generalise only as far as the sample allows.',
    ],
    items: [S(18, 'Key results'), S(19, 'Limitations'), S(20, 'Interpretation'), S(21, 'Generalisability'), C(29, 'Interpretation'), C(30, 'Limitations, including generalisability')],
  },
  'journey/choose-journal': {
    decide: [
      'Scope, readership, indexing and fees of three candidate journals.',
      'Trustworthiness checked against the indexes themselves.',
      'Author instructions read, and a shortlist of three written in order.',
    ],
    items: [O('Any guideline', 'Check which checklist, and which version, the journal asks for')],
  },
  'journey/writing': {
    decide: [
      'Written to the chosen journal\'s format; its instructions followed.',
      'Checklist filled with page numbers as you write.',
      'Abstract written last and checked against every table.',
    ],
    items: [S(1, 'Title and abstract'), S(14, 'Descriptive data'), S(16, 'Main results'), S(22, 'Funding'), C('1a', 'Title'), C('1b', 'Abstract'), C(25, 'Baseline data'), C(26, 'Numbers analysed, outcomes and estimation')],
  },
  'journey/journal-submission': {
    decide: [
      'Declarations ready: ethics, funding, conflicts, data sharing, author contributions and AI use.',
      'Every author approves the final version, and the preprint decision is made.',
      'One journal at a time, with a cover letter.',
    ],
    items: [S(22, 'Funding'), C('5a', 'Funding'), C('5b', 'Conflicts of interest'), O('ICMJE', 'Disclosure of interests'), O('ICMJE', 'AI use described in the cover letter and in the submitted work')],
  },
  'journey/peer-review': {
    decide: [
      'Point-by-point response table with the location of every change.',
      'Where you disagree, answer with evidence.',
      'If rejected: use the comments, reformat, send to the next journal on the shortlist with a new cover letter.',
    ],
    items: [O('Any guideline', 'Update the checklist page numbers after revision')],
  },
  'journey/dissemination': {
    decide: [
      'Contributions statement matches the authorship agreement made at the start.',
      'Data and code shared as far as the approval allows. Trials post results in the registry.',
      'If an error is found after publication, ask the journal for a correction.',
    ],
    items: [O('ICMJE', 'Author contributions and data-sharing statement'), C(4, 'Data sharing')],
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
      'Tool by design: RoB 2 for randomised trials, ROBINS-I version 2 for non-randomised.',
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
