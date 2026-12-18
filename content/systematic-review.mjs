import { R } from './refs.mjs';

export const systematicReview = {
  base: 'systematic-review',
  active: 'sr',
  name: 'Systematic review pathway',
  eyebrow: 'Systematic reviews and meta-analysis',
  title: 'A systematic review, step by step.',
  lede: 'Reviews follow their own path: a registered protocol, a reproducible search, screening and extraction in pairs, risk of bias, synthesis and the certainty of evidence. Read the [design guide](@design:systematic-review) first if you are new to reviews.',
  notes: [
    'Work in a team of at least three: two independent reviewers for each screening and extraction stage, and a third to resolve disagreements.',
    'Steps 01 and 02 must be finished before you screen a single record. Registration after screening weakens the review.',
    'Keep one decisions log for the whole review. Every step below adds to it.',
  ],
  after: { href: '@journey:choose-journal', label: 'Choose a journal and submit' },
  steps: [
    // ---------------------------------------------------------------- 01
    {
      slug: 'question', short: 'Question', title: 'Set the review question and check it is needed',
      summary: 'A focused PICO and proof that no recent review exists.',
      lede: 'A systematic review answers one focused question. Define it with PICO, decide which study designs you will include, and check that a recent review on the same question does not already exist.',
      facts: [
        { k: 'Output', v: 'Review question sheet' },
        { k: 'Framework', v: 'PICOS (PICO plus study design)' },
        { k: 'Check', v: 'PROSPERO, Cochrane Library, PubMed' },
        { k: 'Typical time', v: '1 to 2 weeks' },
      ],
      why: [
        'Duplicate and unnecessary reviews are a recognized problem in the literature. Editors increasingly reject reviews that repeat a recent one without a clear reason.',
      ],
      insights: [
        { t: 'An empty review is still publishable, but rarely useful.', d: 'If the scoping search finds almost nothing, consider a [scoping review](@design:scoping-review) or a primary study instead.' },
        { t: 'Outcomes need a hierarchy.', d: 'Pick one or two primary outcomes. Collecting every outcome reported makes the review unreadable.' },
      ],
      tips: [
        'Ask a clinician which outcomes actually matter to patients and decisions.',
        'Write the eligibility criteria as a table: include, exclude, reason.',
        'Consider an umbrella review (a review of reviews) if many reviews already exist.',
        'Use the quick scoping search to judge the size of the job. Too few studies may mean an empty review; thousands may mean the question is too broad.',
      ],
      pitfalls: [
        'Starting a review identical to one registered on PROSPERO last year.',
        'Including "all study designs" without a plan to synthesise them.',
        'Outcomes so broad that no two studies measure the same thing.',
      ],
      refs: [R.cochrane, R.prospero, R.prisma2020],
    },
    // ---------------------------------------------------------------- 02
    {
      slug: 'protocol', short: 'Protocol', title: 'Write the protocol and register on PROSPERO',
      summary: 'Fix the methods in advance and register them.',
      lede: 'The protocol sets out every method before you see the studies. Registering it on PROSPERO creates a public, dated record that protects your review from claims of selective reporting.',
      facts: [
        { k: 'Output', v: 'Registered protocol' },
        { k: 'Guideline', v: 'PRISMA-P' },
        { k: 'Where', v: 'PROSPERO (health outcomes); OSF for other review types' },
        { k: 'Timing', v: 'Before screening starts' },
      ],
      why: [
        'Reviewers and readers check whether your methods changed after you saw the data. A registered protocol is your evidence that they did not, or that changes were documented.',
      ],
      insights: [
        { t: 'A good protocol makes the review faster.', d: 'Every decision made in advance is a debate you do not have during screening.' },
        { t: 'Subgroups need a reason.', d: 'Pre-specify a few subgroups based on clinical logic. Many post hoc subgroups produce chance findings.' },
      ],
      tips: [
        'Copy the PRISMA-P checklist into your document and fill each item.',
        'Write the PROSPERO number into every later document and the abstract.',
        'Ask a statistician to review the synthesis plan.',
        'You can also publish the protocol. Journals such as Systematic Reviews publish protocols.',
      ],
      pitfalls: [
        'Registering after screening is complete.',
        'A synthesis plan that says only "meta-analysis will be done".',
        'Changing outcomes without updating the registration.',
      ],
      refs: [R.prismaP, R.prospero, R.osf, R.cochrane],
    },
    // ---------------------------------------------------------------- 03
    {
      slug: 'search', short: 'Search', title: 'Build and run the search strategy',
      summary: 'A reproducible search across several databases.',
      lede: 'The search must find as many eligible studies as possible and be reproducible by anyone who reads your methods. Search several databases with controlled vocabulary and free text, and report the full strategy.',
      facts: [
        { k: 'Output', v: 'Search record' },
        { k: 'Databases', v: 'MEDLINE/PubMed, Embase, CENTRAL; others by topic' },
        { k: 'Reporting', v: 'PRISMA-S' },
        { k: 'Help', v: 'An information specialist or librarian' },
      ],
      why: [
        'Studies missed by the search are missing from your answer. Searching a single database misses studies, and searches that cannot be reproduced cannot be checked or updated.',
      ],
      insights: [
        { t: 'Sensitivity first, precision second.', d: 'A systematic review search is built to miss as little as possible, so expect thousands of records and many irrelevant ones.' },
        { t: 'Database combinations matter.', d: 'Research on search performance shows that combining databases such as Embase, MEDLINE, Web of Science and Google Scholar finds far more relevant studies than any one alone.' },
        { t: 'Outcomes are often left out of the search.', d: 'Outcomes are poorly indexed, so most searches combine only the population and the intervention or exposure.' },
        { t: 'Search filters can save time.', d: 'Validated filters, such as the Cochrane filter for randomized trials, narrow results by design without losing much sensitivity.' },
      ],
      tips: [
        'Ask your university librarian to review the search strategy; peer review of searches is good practice.',
        'Save searches in each database so you can re-run them before submission.',
        'Put every full search string in a supplement.',
        'Syntax and vocabulary differ between databases (MeSH in MEDLINE, Emtree in Embase), so each one needs its own version of the search.',
        'Record the date and the number of results for each source. You will need these numbers for the PRISMA flow diagram.',
        'Use a reference manager (for example Zotero or EndNote) or screening software to remove duplicates.',
      ],
      pitfalls: [
        'Searching PubMed only.',
        'Using only keywords or only MeSH terms.',
        'Restricting to English or recent years without a reason.',
        'Not recording the search date.',
      ],
      refs: [R.prismaS, R.bramer, R.cochrane, R.mesh],
    },
    // ---------------------------------------------------------------- 04
    {
      slug: 'screening', short: 'Screening', title: 'Screen titles, abstracts and full texts',
      summary: 'Two reviewers decide independently against the criteria.',
      lede: 'Screening applies your eligibility criteria to every record, first by title and abstract, then by full text. Two reviewers screen independently, and disagreements are resolved by discussion or a third reviewer.',
      facts: [
        { k: 'Output', v: 'Flow counts' },
        { k: 'Tools', v: 'Rayyan, Covidence, EPPI-Reviewer' },
        { k: 'Who', v: 'Two independent reviewers plus a tiebreaker' },
        { k: 'Typical time', v: 'Weeks, depending on the number of records' },
      ],
      why: [
        'One person screening alone misses eligible studies and introduces personal bias. Independent dual screening is a standard expectation in Cochrane and PRISMA guidance.',
      ],
      insights: [
        { t: 'Agreement improves after the pilot.', d: 'Most disagreements come from unclear criteria, not careless screening. Fix the guide, not the reviewer.' },
        { t: 'Reports are not studies.', d: 'One study may have several papers (protocol, main results, follow-up). Link them so you do not count the same participants twice.' },
      ],
      tips: [
        'Turn on "blind" mode in your screening tool so reviewers cannot see each other\'s decisions.',
        'Screen in short sessions to stay accurate.',
        'When in doubt at the title and abstract stage, include. The full text will decide.',
        'Try to obtain missing full texts through your library or by emailing authors before excluding them as unavailable.',
      ],
      pitfalls: [
        'One reviewer screening everything.',
        'Excluding full texts without recording the reason.',
        'Counting multiple reports of one study as separate studies.',
      ],
      refs: [R.prisma2020, R.cochrane],
    },
    // ---------------------------------------------------------------- 05
    {
      slug: 'extraction', short: 'Extraction', title: 'Extract the data',
      summary: 'A tested form, filled in by two people.',
      lede: 'Data extraction collects the details you need from each included study: characteristics, participants, interventions, outcomes and results. Use a piloted form and extract in pairs.',
      facts: [
        { k: 'Output', v: 'Extraction table' },
        { k: 'Tools', v: 'Spreadsheet, Covidence, REDCap or similar' },
        { k: 'Who', v: 'Two independent extractors' },
        { k: 'Typical time', v: 'Depends on the number of studies' },
      ],
      why: [
        'Extraction errors are common and flow straight into the meta-analysis. Independent double extraction catches most of them.',
      ],
      insights: [
        { t: 'Decide the time point rules in advance.', d: 'Studies report outcomes at different times. Choose which time point you extract before you start, or results will be cherry-picked.' },
        { t: 'Standard errors and confidence intervals can be converted.', d: 'The Cochrane Handbook explains how to obtain SDs from standard errors, confidence intervals and p-values.' },
      ],
      tips: [
        'Keep a column for page or table numbers so anyone can check where a value came from.',
        'Use one row per study and outcome time point to keep the sheet tidy.',
        'Extract risk-of-bias information at the same time to save rereading.',
      ],
      pitfalls: [
        'Extracting percentages without denominators.',
        'Mixing standard errors and standard deviations.',
        'Silently choosing the most favourable result when several are reported.',
      ],
      refs: [R.cochrane, R.prisma2020],
    },
    // ---------------------------------------------------------------- 06
    {
      slug: 'risk-of-bias', short: 'Risk of bias', title: 'Assess risk of bias',
      summary: 'Judge how much each study can be trusted.',
      lede: 'Risk of bias assessment judges whether each included study\'s design and conduct could have distorted its results. Use a tool that matches the study design and judge each domain with reasons.',
      facts: [
        { k: 'Output', v: 'Risk-of-bias table' },
        { k: 'Tools', v: 'RoB 2 (RCTs), ROBINS-I version 2 (non-randomized interventions), QUADAS-2 (diagnostic), NOS (observational)' },
        { k: 'Who', v: 'Two independent assessors' },
        { k: 'Figures', v: 'Traffic-light and summary plots' },
      ],
      why: [
        'Your pooled result is only as trustworthy as the studies inside it. Risk of bias feeds directly into sensitivity analyses and the GRADE certainty rating.',
      ],
      insights: [
        { t: 'Risk of bias is not reporting quality.', d: 'A well-written paper can describe a biased study. Judge what was done, not how well it was described.' },
        { t: 'Use the current version of each tool.', d: 'For non-randomized studies of interventions the current tool is ROBINS-I version 2, released in 2025. It covers immortal time bias. The 2016 ROBINS-I paper is background reading.' },
        { t: 'Some tools judge a result, not a study.', d: 'RoB 2 judges a specific result, not the whole study. Assess per outcome where the tool requires it.' },
        { t: 'Avoid summary scores.', d: 'Adding up points across domains hides which bias matters. Domain-based judgements are preferred in current guidance.' },
      ],
      tips: [
        'Calibrate on two studies together before assessing the rest independently.',
        'Keep the domain wording of the tool in your table so readers recognise it.',
        'Read the guidance document of the tool first. Each domain has signalling questions and rules for reaching a judgement.',
      ],
      pitfalls: [
        'Using a randomized trial tool for observational studies.',
        'Judging "low risk" because the paper does not mention a problem.',
        'Assessing risk of bias and then ignoring it in the synthesis.',
      ],
      refs: [R.rob2, R.robinsI2, R.robinsI, R.quadas2, R.cochrane],
    },
    // ---------------------------------------------------------------- 07
    {
      slug: 'synthesis', short: 'Synthesis', title: 'Synthesise and meta-analyse',
      summary: 'Pool similar studies, explore differences, check for bias.',
      lede: 'Synthesis brings the results together. When studies are similar enough in population, intervention, outcome and design, a meta-analysis pools them. When they are not, use a structured narrative synthesis.',
      facts: [
        { k: 'Output', v: 'Synthesis results' },
        { k: 'Software', v: 'RevMan, R (meta, metafor), Stata' },
        { k: 'Key measures', v: 'Pooled effect with 95% CI; I² and tau²' },
        { k: 'Who', v: 'You with a statistician' },
      ],
      why: [
        'A meta-analysis can give a more precise estimate than any single study, but only if the studies are measuring the same thing. Pooling very different studies gives a precise answer to no real question.',
      ],
      insights: [
        { t: 'I² is not an absolute measure.', d: 'It describes the proportion of variability due to heterogeneity, not how big the differences are. Always look at the forest plot and the spread of effects.' },
        { t: 'The model is an assumption about the studies.', d: 'Random-effects models are common when true effects are expected to vary between studies. Fixed-effect models assume one true effect.' },
        { t: 'The effect measure follows the type of outcome.', d: 'Risk ratio or odds ratio for binary outcomes; mean difference or standardized mean difference for continuous ones; hazard ratio for time-to-event.' },
        { t: 'Funnel plots need enough studies.', d: 'Funnel plots and tests such as Egger\'s are usually only meaningful with about 10 or more studies.' },
        { t: 'Subgroup differences are observational.', d: 'Even within a meta-analysis of trials, comparisons between subgroups of studies are not randomized and can be confounded.' },
      ],
      tips: [
        'Draw the forest plot before reading the pooled number; the picture tells you whether pooling makes sense.',
        'Report the number of studies and participants in each analysis.',
        'If you cannot pool, guidance such as SWiM (Synthesis Without Meta-analysis) helps you synthesise systematically.',
        'Use a prediction interval with random-effects models to show the range of likely effects in a new setting.',
      ],
      pitfalls: [
        'Pooling studies because the software allows it.',
        'Running funnel plots with five studies.',
        'Many unplanned subgroup analyses.',
        'Double-counting participants from multi-arm trials.',
      ],
      refs: [R.cochrane, R.higginsI2, R.egger, R.sterneFunnel],
    },
    // ---------------------------------------------------------------- 08
    {
      slug: 'certainty', short: 'Certainty', title: 'Rate the certainty of evidence with GRADE',
      summary: 'How sure can readers be of each main result?',
      lede: 'GRADE rates how confident we can be in each main result: high, moderate, low or very low. It turns your review into a clear message for clinicians and guideline makers.',
      facts: [
        { k: 'Output', v: 'Summary of findings table' },
        { k: 'Levels', v: 'High, moderate, low, very low' },
        { k: 'Tool', v: 'GRADEpro GDT' },
        { k: 'Who', v: 'Two reviewers, agreed judgements' },
      ],
      why: [
        'A pooled result says what the evidence shows. GRADE says how much to trust it. Readers need both to make decisions.',
      ],
      insights: [
        { t: 'The starting level depends on the design.', d: 'Evidence from randomized trials starts at high certainty; evidence from observational studies usually starts at low. Observational evidence can be rated up for a large effect, a dose-response gradient, or plausible confounding that would reduce the observed effect.' },
        { t: 'The wording carries the certainty.', d: 'GRADE guidance suggests wording such as "probably reduces" for moderate certainty and "may reduce" for low certainty.' },
        { t: 'Absolute effects matter to patients.', d: 'A risk ratio of 0.5 means very different things when baseline risk is 2% or 40%. Show both relative and absolute effects.' },
        { t: 'Every downgrade needs a footnote.', d: 'Transparent reasons let readers disagree with your judgement on informed grounds.' },
      ],
      tips: [
        'Use GRADEpro GDT, which is free for academic use, to build the table.',
        'Rate certainty per outcome, not for the review as a whole.',
      ],
      pitfalls: [
        'Strong recommendations or conclusions from low-certainty evidence.',
        'Downgrading without explaining why.',
        'Skipping GRADE because the review is "only for a student project".',
      ],
      refs: [R.grade, R.cochrane],
    },
    // ---------------------------------------------------------------- 09
    {
      slug: 'reporting', short: 'Reporting', title: 'Write the review with PRISMA 2020',
      summary: 'Report every item, every number and every change.',
      lede: 'Write the review following the PRISMA 2020 checklist, include the flow diagram, and report any differences from the registered protocol.',
      facts: [
        { k: 'Output', v: 'Review manuscript' },
        { k: 'Guideline', v: 'PRISMA 2020 (+ PRISMA-S for searches)' },
        { k: 'Supplements', v: 'Search strings, extraction data, risk-of-bias details' },
        { k: 'Next', v: '[Choose a journal](@journey:choose-journal), then [submit](@journey:journal-submission)' },
      ],
      why: [
        'Editors and readers use the PRISMA checklist to judge completeness. Reviews of published systematic reviews have repeatedly found incomplete reporting, which reduces their usefulness.',
      ],
      insights: [
        { t: 'The title should say what it is.', d: 'Identify the report as a systematic review, with "and meta-analysis" if you pooled data.' },
        { t: 'The discussion should be about certainty.', d: 'Organise it around what the evidence shows and how certain it is, not around each individual study.' },
      ],
      tips: [
        'Use the PRISMA 2020 for Abstracts checklist for the abstract.',
        'Put the PROSPERO number in the abstract.',
        'Many journals expect the search to be recent at submission, so re-run it if months have passed and update the flow diagram.',
        'Ask a co-author who did not do the screening to check that the flow diagram adds up.',
      ],
      pitfalls: [
        'A flow diagram whose numbers do not match the text.',
        'No full search strategy in the supplement.',
        'Hiding protocol changes.',
      ],
      refs: [R.prisma2020, R.prismaS, R.amstar2],
    },
  ],
};
