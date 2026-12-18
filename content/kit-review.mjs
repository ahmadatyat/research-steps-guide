// Subtasks for the nine steps of the systematic review pathway.
// One list per step: the old "What to do", "Your plan", "Before you move on" and scoring rubric, merged.
// weeks: [low, high] typical weeks for the step. ask: the question the "Where am I?" check asks.
// output: the named document the step produces. subtasks: k is Do, Search, Write, Check or Ask.
//   Search items with q open PubMed (in: 'pubmed'); {topic} is filled from the user's topic. url/label items open an outside site.
// ex: one short example from the made-up exercise review (see examples.mjs). No real study or result is named.
// must: earlier steps of this pathway that have to be done first, with the reason.
// Rule: t, d, box and must reasons never name the output of a LATER step.

const UK = {
  ctgov: 'https://clinicaltrials.gov/',
  prospero: 'https://www.crd.york.ac.uk/prospero/',
  equator: 'https://www.equator-network.org/',
  mesh: 'https://meshb.nlm.nih.gov/',
};

export const kitReview = {
  // ---------------------------------------------------------------- 01
  'systematic-review/question': {
    weeks: [1, 2],
    ask: 'Do you have a review question and eligibility criteria, and know no recent review answers it?',
    output: { name: 'Review question sheet', d: 'The PICOS question, the eligibility criteria and the proof that a new review is needed.' },
    subtasks: [
      { id: 'existing-reviews', k: 'Search', t: 'Look for existing systematic reviews on your topic.', d: 'Use PubMed with the systematic review filter, and the Cochrane Library.', box: 'Reviews found, with year', q: '{topic} AND systematic[sb]', in: 'pubmed' },
      { id: 'prospero', k: 'Search', t: 'Check PROSPERO for reviews already under way.', d: 'A review registered last year on the same question is a reason to change yours.', ex: 'Search PROSPERO for "exercise depression students" before going further.', box: 'Registered reviews found', url: UK.prospero, label: 'PROSPERO' },
      { id: 'need', k: 'Write', t: 'Write why a new review is needed.', d: 'If similar reviews exist, say what yours adds: newer studies, a different population, better methods or a different outcome.', ex: 'An older review exists, but many trials have been published since.', box: 'What this review adds' },
      { id: 'scoping-search', k: 'Do', t: 'Run a quick scoping search.', d: 'Estimate how many studies exist. Too few may mean an empty review; thousands may mean the question is too broad.', ex: 'A quick search finds about 20 likely trials: enough for a review, not too many.', box: 'Rough number of eligible studies' },
      { id: 'picos', k: 'Write', t: 'Write the question with PICOS.', d: 'Population, Intervention or exposure, Comparison, Outcomes, and the Study designs you will include. Pick one or two primary outcomes. The [PICO question builder](@page:tools/pico) can help.', ex: 'Population: university students. Intervention: exercise. Comparison: no exercise or usual care. Outcome: depressive symptoms. Studies: randomized trials.', box: 'P, I, C, O and S' },
      { id: 'criteria', k: 'Write', t: 'Write the inclusion and exclusion criteria.', d: 'Turn PICOS into explicit rules. Add language and date limits if any, with a reason for each.', ex: 'Include randomized trials in students aged 17 or over; exclude trials in people with a diagnosed psychiatric illness.', box: 'Include, exclude, reason' },
      { id: 'criteria-test', k: 'Check', t: 'Test the criteria on five abstracts with a colleague.', d: 'The criteria must be specific enough for two people to agree. Fix any rule you disagreed on.', box: 'Disagreements and fixes' },
      { id: 'supervisor', k: 'Ask', t: 'Check the question with your supervisor.', d: 'If you can, ask a librarian too. Ask a clinician which outcomes matter to patients and decisions.', box: 'Date agreed and changes' },
    ],
  },
  // ---------------------------------------------------------------- 02
  'systematic-review/protocol': {
    weeks: [2, 4],
    ask: 'Is your review protocol written and registered on PROSPERO?',
    output: { name: 'Registered protocol', d: 'The review protocol with every method fixed in advance, and its PROSPERO or OSF registration number.' },
    must: [['systematic-review/question', 'the protocol is built on the question']],
    subtasks: [
      { id: 'outline', k: 'Write', t: 'Write the protocol following the PRISMA-P headings.', d: 'PRISMA-P lists what a protocol should contain: question, eligibility, sources, search, selection, extraction, risk of bias, synthesis and certainty assessment. Copy the checklist into your document and fill each item.', ex: 'Use the PRISMA-P checklist as the outline of your protocol.', box: 'PRISMA-P items still missing' },
      { id: 'methods', k: 'Write', t: 'Name the databases, screening method and risk-of-bias tool.', d: 'Fix them in advance. Name the screening software and the risk-of-bias tool, for example RoB 2 for randomized trials or ROBINS-I version 2 for non-randomized studies of interventions.', ex: 'Rayyan for screening, RoB 2 for risk of bias.', box: 'Databases, software and tools' },
      { id: 'synthesis-plan', k: 'Write', t: 'Fix the outcomes and the synthesis plan.', d: 'Name the primary outcome, the effect measure and the meta-analysis model. Say when you would or would not pool results. "Meta-analysis will be done" is not a plan.', ex: 'Standardized mean difference as the effect measure.', box: 'Primary outcome, measure, model' },
      { id: 'heterogeneity', k: 'Write', t: 'Plan the subgroup and sensitivity analyses.', d: 'Pre-specify a few, with a reason for each. Many unplanned subgroups produce chance findings.', ex: 'Plan subgroups by type of exercise (aerobic or resistance), with a reason for each.', box: 'Planned analyses and reasons' },
      { id: 'timeline', k: 'Do', t: 'Plan the dates for the review.', d: 'Use the [timeline planner](@page:tools/timeline).', box: 'Start and end dates' },
      { id: 'supervisor', k: 'Ask', t: 'Agree the protocol with your supervisor.', d: 'Do this before you register. If you can, ask a statistician to review the synthesis plan.', box: 'Date agreed and changes' },
      { id: 'register', k: 'Search', t: 'Register on PROSPERO before you start screening.', d: 'PROSPERO takes reviews with health outcomes; use OSF for other review types. If screening has already begun, register now and report the date honestly. Keep the registration updated if methods change.', ex: 'Register on PROSPERO before screening the first record.', box: 'Registration number and date', url: UK.prospero, label: 'PROSPERO' },
      { id: 'publish', k: 'Do', t: 'Decide whether to publish the protocol.', d: 'This is optional. Journals such as Systematic Reviews publish protocols.', ex: 'Optional: submit the protocol to a journal that publishes protocols.', box: 'Decision and where' },
    ],
  },
  // ---------------------------------------------------------------- 03
  'systematic-review/search': {
    weeks: [2, 4],
    ask: 'Have you run the full search in at least two databases and removed duplicates?',
    output: { name: 'Search record', d: 'The full search string for each source exactly as run, with the date, the number of results and the count after duplicates were removed.' },
    must: [['systematic-review/protocol', 'the search should follow the registered plan']],
    subtasks: [
      { id: 'concepts', k: 'Do', t: 'Split the question into concept blocks.', d: 'Usually the population and the intervention or exposure. Outcomes are often left out because they are poorly indexed.', ex: 'Concept 1: university students. Concept 2: exercise.', box: 'Concept blocks' },
      { id: 'terms', k: 'Search', t: 'Find MeSH terms and synonyms for each concept block.', d: 'Collect controlled vocabulary (MeSH in MEDLINE, Emtree in Embase) and free-text synonyms, spellings and abbreviations.', ex: 'Exercise: "Exercise"[MeSH], physical activity, aerobic*, yoga, running.', box: 'Terms for each block', url: UK.mesh, label: 'MeSH browser' },
      { id: 'string', k: 'Search', t: 'Build the PubMed search string.', d: 'OR within a concept, AND between concepts. Use truncation (child*) and phrase searching carefully.', ex: '(students OR undergraduates) AND (exercise OR "physical activity").', box: 'PubMed search string', q: '{topic}[mh] OR {topic}[tiab]', in: 'pubmed' },
      { id: 'test-set', k: 'Check', t: 'Test the search against studies you already know.', d: 'It should find your set of known eligible studies. If it misses some, find out why and adjust.', ex: 'Check that the search finds the five trials you already know about.', box: 'Known studies found and missed' },
      { id: 'peer-check', k: 'Ask', t: 'Ask a librarian or a second person to check the search.', d: 'A librarian can check it with the PRESS checklist.', box: 'Who checked and what changed' },
      { id: 'translate', k: 'Do', t: 'Translate the search for a second database.', d: 'Use Embase, Scopus or Web of Science, and run both searches on the same day. Syntax and vocabulary differ, so keep each final version.', ex: 'Adapt the MEDLINE search for Embase, PsycINFO and CENTRAL, and save each version.', box: 'Databases searched' },
      { id: 'other-sources', k: 'Search', t: 'Search grey literature and trial registries.', d: 'Add the reference lists of included studies and citation searching.', ex: 'Search ClinicalTrials.gov and the reference lists of included trials.', box: 'Other sources searched', url: UK.ctgov, label: 'ClinicalTrials.gov' },
      { id: 'strings-saved', k: 'Write', t: 'Save each search exactly as run.', d: 'For each source, keep the full string, the date and the number of results. Save the searches in each database so you can run them again later.', ex: 'MEDLINE, searched on one date: 512 results.', box: 'Source, date, number of results' },
      { id: 'dedupe', k: 'Do', t: 'Export everything and remove duplicates.', d: 'Use your reference manager or Rayyan. Record the number of records from each source and the number left after duplicates are removed. You will need these numbers in the next step.', ex: 'After removing duplicates across all sources: 1,392 records.', box: 'Records before and after' },
    ],
  },
  // ---------------------------------------------------------------- 04
  'systematic-review/screening': {
    weeks: [2, 6],
    ask: 'Have you screened all titles, abstracts and full texts?',
    output: { name: 'Flow counts', d: 'The number of records at each screening stage, the reasons for each full-text exclusion and the final list of included studies.' },
    must: [['systematic-review/search', 'there are no records to screen yet']],
    subtasks: [
      { id: 'guide', k: 'Write', t: 'Write a one-page screening guide.', d: 'A short version of the eligibility criteria with examples of include and exclude decisions.', ex: 'Include: randomized, students, an exercise programme. Exclude: single exercise sessions.', box: 'Screening rules with examples' },
      { id: 'tool', k: 'Do', t: 'Load the records into a screening tool.', d: 'This site does not screen records. Export your records as a RIS file and import them into a screening tool such as Rayyan or Covidence. Turn on blind mode so reviewers cannot see each other\'s decisions.', box: 'Tool used and records loaded' },
      { id: 'test-round', k: 'Do', t: 'Screen the same 50 to 100 records with a second reviewer.', d: 'Compare your decisions and fix the guide where you disagreed. Most disagreements come from unclear criteria.', ex: 'Two reviewers screen the same 100 records, then discuss where they disagreed.', box: 'Disagreements and guide changes' },
      { id: 'titles', k: 'Do', t: 'Screen titles and abstracts in pairs, independently.', d: 'When in doubt, include. The full text will decide.', ex: 'Unsure whether a yoga class counts as exercise? Include it for now.', box: 'Records screened and excluded' },
      { id: 'full-texts', k: 'Do', t: 'Get the full texts and screen them in pairs.', d: 'Record one main reason for each excluded full text. Have a second reviewer screen at least the full texts.', ex: 'Excluded because "not randomized" (34 full texts).', box: 'Exclusion reasons with numbers' },
      { id: 'conflicts', k: 'Do', t: 'Resolve every disagreement.', d: 'By discussion first, then by a third reviewer.', ex: 'Reviewers disagree on 6 full texts; a third reviewer decides.', box: 'Conflicts and who decided' },
      { id: 'counts', k: 'Write', t: 'Record the counts from the screening tool here.', d: 'Records identified, removed, screened, excluded, full texts assessed, excluded with reasons, and included.', ex: '1,392 screened, 92 full texts assessed, 14 studies included.', box: 'Count for each stage' },
      { id: 'flow', k: 'Check', t: 'Draw the flow diagram and check it adds up.', d: 'Use the [PRISMA flow tool](@page:tools/prisma-flow). Every box must sum correctly.', box: 'Boxes that did not add up' },
    ],
  },
  // ---------------------------------------------------------------- 05
  'systematic-review/extraction': {
    weeks: [2, 4],
    ask: 'Have you extracted the data from all included studies?',
    output: { name: 'Extraction table', d: 'One table with the characteristics and results of every included study, checked by a second person, with the source of each number.' },
    must: [['systematic-review/screening', 'you need the final list of studies']],
    subtasks: [
      { id: 'form', k: 'Do', t: 'Build the extraction form from your protocol.', d: 'Study ID, design, country, setting, participants, intervention and comparison details, outcomes with definitions and time points, results, funding and conflicts.', ex: 'Columns: study ID, country, number of students, type of exercise, weeks, depression scale, results.', box: 'Columns in the form' },
      { id: 'numbers', k: 'Do', t: 'Add columns for the numbers you need for pooling.', d: 'For binary outcomes, events and totals per group. For continuous outcomes, means, SDs and numbers. Or effect estimates with confidence intervals.', ex: 'For each group: mean depression score, SD and number of students.', box: 'Numbers to extract per outcome' },
      { id: 'form-test', k: 'Do', t: 'Try the form on two or three studies.', d: 'Both extractors use it and compare, then refine it before full extraction.', ex: 'Both extractors fill the form for two trials, then fix the unclear columns.', box: 'Changes made to the form' },
      { id: 'extract', k: 'Do', t: 'Extract in pairs, independently.', d: 'If two people cannot extract everything, have a second person check every entry, or at least the outcome data.', box: 'Who extracted and who checked' },
      { id: 'source', k: 'Write', t: 'Note the page or table for every number.', d: 'Keep a column for the source so anyone can check where a value came from.', box: 'Studies with sources complete' },
      { id: 'duplicate-reports', k: 'Check', t: 'Look for duplicate reports of the same study.', d: 'Same trial registration, authors and dates. Link them so no patients are counted twice.', box: 'Reports linked to one study' },
      { id: 'authors', k: 'Do', t: 'Email authors for missing data.', d: 'Record whom you contacted, when, and what they provided.', ex: 'Email the author of one trial for the missing SDs and record the date.', box: 'Who, when and reply' },
      { id: 'compare', k: 'Check', t: 'Compare the two extractions and resolve every difference.', d: 'By discussion and, if needed, a third reviewer. Keep a log of what changed.', ex: 'They disagree on the follow-up time in one trial and agree after rereading the paper.', box: 'Differences and how resolved' },
    ],
  },
  // ---------------------------------------------------------------- 06
  'systematic-review/risk-of-bias': {
    weeks: [1, 3],
    ask: 'Have you assessed the risk of bias of every included study?',
    output: { name: 'Risk-of-bias table', d: 'The judgement for each domain and overall for every study, with one sentence of support for each.' },
    must: [['systematic-review/screening', 'you need the final list of studies']],
    subtasks: [
      { id: 'tool', k: 'Do', t: 'Pick the tool for each study design.', d: 'RoB 2 for randomized trials, ROBINS-I version 2 for non-randomized studies of interventions, QUADAS-2 for diagnostic accuracy, and the Newcastle-Ottawa Scale or JBI tools for other observational studies.', ex: 'All included studies are randomized, so use RoB 2.', box: 'Tool for each design' },
      { id: 'guidance', k: 'Do', t: 'Read the guidance document of the tool.', d: 'Each domain has signalling questions and rules for reaching a judgement. Calibrate on two studies together before you assess the rest.', ex: 'Read the RoB 2 guidance before judging the first trial.', box: 'Guidance read and studies calibrated' },
      { id: 'assess', k: 'Do', t: 'Assess each study in pairs, independently.', d: 'Assess per outcome where the tool requires it. RoB 2 judges a specific result, not the whole study.', ex: 'Judge the depression result at the end of the programme.', box: 'Studies assessed by both' },
      { id: 'support', k: 'Write', t: 'Write one sentence of support for every domain judgement.', d: 'Quote the paper where you can. Do not judge "low risk" only because the paper does not mention a problem.', ex: 'Two reviewers judge each trial and write the reason, for example "allocation not concealed".', box: 'Domains still without a reason' },
      { id: 'resolve', k: 'Check', t: 'Resolve disagreements and record the agreement.', d: 'A second assessor rates all studies. Note where you disagreed and what you decided.', box: 'Disagreements and decisions' },
      { id: 'chart', k: 'Do', t: 'Make the table and the traffic-light chart.', d: 'Use the [risk-of-bias tool](@page:tools/risk-of-bias). Keep the domain wording of the tool so readers recognise it.', ex: '4 trials at low risk, 7 with some concerns, 3 at high risk, shown as a traffic-light plot.', box: 'Studies at each risk level' },
      { id: 'use', k: 'Check', t: 'Plan how risk of bias will feed the synthesis.', d: 'For example a sensitivity analysis without the high-risk studies. The judgements are also used later when you rate certainty.', ex: 'Re-run the analysis without the 3 high-risk trials.', box: 'How the judgements will be used' },
    ],
  },
  // ---------------------------------------------------------------- 07
  'systematic-review/synthesis': {
    weeks: [2, 4],
    ask: 'Have you synthesised the results (meta-analysis or structured narrative)?',
    output: { name: 'Synthesis results', d: 'The forest plots and pooled estimates, or the structured narrative synthesis, with heterogeneity and the sensitivity analyses.' },
    must: [['systematic-review/extraction', 'there are no data to combine yet'], ['systematic-review/risk-of-bias', 'you need it to judge which studies to trust']],
    subtasks: [
      { id: 'pool-decision', k: 'Write', t: 'Decide whether pooling makes sense and write why.', d: 'Compare populations, interventions, comparators, outcomes and designs across studies first. Write why the studies are, or are not, similar enough to combine.', ex: '12 of the 14 trials report numbers that can be combined; the other 2 are described in words.', box: 'Pool or not, and why' },
      { id: 'measure-model', k: 'Do', t: 'Pick the effect measure and the model.', d: 'Use the ones fixed in the protocol. Risk ratio or odds ratio for binary outcomes; mean difference or standardized mean difference for continuous ones; hazard ratio for time-to-event. Random-effects models are common when true effects are expected to vary between studies.', ex: 'Trials use different depression scales, so use the standardized mean difference. Exercise programmes vary, so use a random-effects model.', box: 'Effect measure and model' },
      { id: 'pool', k: 'Do', t: 'Run the analysis and draw the forest plot.', d: 'Look at the plot before you read the pooled number. Report the number of studies and participants in each analysis.', box: 'Pooled effect with 95% CI' },
      { id: 'heterogeneity', k: 'Do', t: 'Look at heterogeneity and explore its causes.', d: 'Look at the forest plot, I² and tau². Explore causes with the planned subgroup analyses, or meta-regression when there are enough studies. Describe what you found, not only the number.', ex: 'I² is 58%: moderate variation. Check the planned subgroups, such as supervised against unsupervised exercise.', box: 'I², tau² and subgroup findings' },
      { id: 'sensitivity', k: 'Do', t: 'Run the planned sensitivity analyses.', d: 'For example, excluding high risk-of-bias studies or using a different model.', ex: 'Without the 3 high-risk trials the effect is −0.35, close to the main result of −0.42.', box: 'Result of each sensitivity analysis' },
      { id: 'small-study', k: 'Check', t: 'Check for small-study effects and publication bias.', d: 'Funnel plots and tests such as Egger\'s are usually only meaningful with about 10 or more studies.', ex: 'With 12 trials pooled, a funnel plot is reasonable to look at.', box: 'Funnel plot done, or why not' },
      { id: 'narrative', k: 'Write', t: 'If you cannot pool, write a structured narrative synthesis.', d: 'Say why you did not pool. Group studies, tabulate results consistently and describe the direction of effects. Guidance such as SWiM (Synthesis Without Meta-analysis) helps.', ex: 'If the scales could not be combined, group trials by type of exercise and describe the direction of effect.', box: 'Groups and direction of effect' },
      { id: 'changes', k: 'Write', t: 'List every change from the protocol.', d: 'The analysis should follow the protocol. Write what changed and the reason.', box: 'Changes and reasons' },
      { id: 'supervisor', k: 'Ask', t: 'Go through the results with your supervisor.', d: 'If you can, check the analysis with a statistician too.', box: 'Date checked and changes' },
    ],
  },
  // ---------------------------------------------------------------- 08
  'systematic-review/certainty': {
    weeks: [1, 2],
    ask: 'Have you rated the certainty of the evidence with GRADE?',
    output: { name: 'Summary of findings table', d: 'One row per main outcome with the effect, the number of studies and participants, and the GRADE certainty with reasons.' },
    must: [['systematic-review/synthesis', 'GRADE rates the pooled results']],
    subtasks: [
      { id: 'start', k: 'Do', t: 'Set the starting level for each main outcome.', d: 'Evidence from randomized trials starts at high certainty. Evidence from observational studies usually starts at low. Rate each outcome, not the review as a whole.', ex: 'All randomized trials, so start at high certainty.', box: 'Outcome and starting level' },
      { id: 'rate-down', k: 'Do', t: 'Consider the five reasons to rate down.', d: 'Risk of bias, inconsistency, indirectness, imprecision and publication bias.', ex: 'Rate down once for risk of bias, because most trials had some concerns.', box: 'Downgrades for each outcome' },
      { id: 'rate-up', k: 'Do', t: 'Consider rating up observational evidence.', d: 'For a large effect, a dose-response gradient, or plausible confounding that would reduce the observed effect.', ex: 'Not used here: the evidence comes from randomized trials.', box: 'Upgrades, or not used' },
      { id: 'reasons', k: 'Write', t: 'Write a reason for every downgrade.', d: 'Each one becomes a footnote. Clear reasons let readers disagree on informed grounds.', box: 'Reason for each downgrade' },
      { id: 'second-check', k: 'Check', t: 'Have a second reviewer check each rating.', d: 'Agree the final judgements and note where you disagreed.', box: 'Disagreements and final ratings' },
      { id: 'table', k: 'Write', t: 'Make the summary of findings table.', d: 'One row per main outcome: the number of studies and participants, the effect, absolute effects, and the certainty with reasons in footnotes. GRADEpro GDT, free for academic use, can build it.', ex: 'Depressive symptoms: 14 studies, the pooled effect, and the certainty.', box: 'Outcomes in the table' },
      { id: 'wording', k: 'Write', t: 'Use the certainty level in every conclusion.', d: 'Say "probably" for moderate and "may" for low certainty. Avoid firm claims from low or very low certainty evidence.', ex: 'Moderate certainty, so write "exercise probably reduces depressive symptoms".', box: 'One conclusion per main outcome' },
    ],
  },
  // ---------------------------------------------------------------- 09
  'systematic-review/reporting': {
    weeks: [3, 6],
    ask: 'Do you have a full draft written to PRISMA 2020?',
    output: { name: 'Review manuscript', d: 'The full review written to PRISMA 2020, with the completed checklist, the flow diagram and the supplements.' },
    must: [['systematic-review/synthesis', 'there are no results to report yet']],
    subtasks: [
      { id: 'checklist-open', k: 'Search', t: 'Open the PRISMA 2020 checklist.', d: 'Keep it open as you write. Use the PRISMA 2020 for Abstracts checklist for the abstract.', box: 'Checklist version used', url: UK.equator, label: 'EQUATOR Network' },
      { id: 'sections', k: 'Write', t: 'Write each section of the review.', d: 'Present study characteristics and results in tables, with the forest plots, the risk-of-bias figures and the summary of findings table. Say in the title that it is a systematic review.', ex: 'Table 1: each trial\'s students, programme and length. Figure 2: the forest plot.', box: 'Sections drafted' },
      { id: 'flow', k: 'Check', t: 'Add the flow diagram and check it against the text.', d: 'Use the numbers from your search and screening log. Check each count in the text against the diagram.', ex: 'Flow diagram: 1,904 records identified, 1,392 screened, 14 studies included.', box: 'Counts that did not match' },
      { id: 'deviations', k: 'Write', t: 'Report every deviation from the protocol.', d: 'What changed, when and why.', ex: '"A planned subgroup could not be run because too few trials reported it."', box: 'What changed, when and why' },
      { id: 'conclusions', k: 'Check', t: 'Check the conclusions match the certainty of the evidence.', d: 'Soften any conclusion based on low-certainty evidence.', box: 'Conclusions softened' },
      { id: 'rerun', k: 'Do', t: 'Re-run the search if months have passed.', d: 'Many journals expect searches to be recent at submission. Update the flow diagram.', ex: 'Your search was ten months ago, so run it again before submitting.', box: 'Date of the last search' },
      { id: 'supplements', k: 'Do', t: 'Prepare the supplementary files.', d: 'Full search strategies, extracted data and analysis code where possible.', ex: 'Upload the full search strategies and the extracted data as supplementary files.', box: 'Supplementary files ready' },
      { id: 'checklist-filled', k: 'Check', t: 'Fill the checklist with the page number of every item.', d: 'Go through it and add each missing item to the text.', ex: 'Next to PRISMA item 7 ("search strategy"), write "Supplementary file 1".', box: 'Items still missing' },
      { id: 'submit', k: 'Do', t: 'Pick a journal and submit.', d: 'Follow the research journey from here: [choose the journal](@journey:choose-journal), then [prepare and submit](@journey:journal-submission).', box: 'Journal and date submitted' },
    ],
  },
};
