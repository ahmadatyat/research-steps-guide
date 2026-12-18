// How each research step fits each study design.
// A step that is not listed for a design applies as written.
// Kinds:
//   ['change', new step name, what to do instead]  the step still happens, in another form
//   ['skip', why]                                  the design does not need this step
//   ['optional', why]                              do it only in some projects
// `home` names the pathway a design follows. Reviews follow the systematic review pathway,
// so on the research journey each step points to the review step that replaces it.

const reviewJourney = (kind) => ({
  'research-question': ['change', kind === 'scoping' ? 'Set a PCC question' : 'Set the review question', `Frame it with ${kind === 'scoping' ? 'PCC (population, concept, context)' : 'PICO'} and check no recent review answers it. See [review step 01](@sr:question).`],
  'literature-review': ['change', 'Check for existing reviews', 'Your full search comes later and is the study itself. Here, only check that the review is needed. See [review step 01](@sr:question).'],
  sampling: ['change', 'Set the eligibility criteria', 'You do not pick people. The "sample" is every study that meets your criteria. The criteria go into the review protocol. See [review step 02](@sr:protocol).'],
  'data-collection-tools': ['change', kind === 'scoping' ? 'Build the charting form' : 'Build the extraction form', `Your tool is a form for pulling the same items out of every ${kind === 'umbrella' ? 'review' : 'study'}. See [review step 05](@sr:extraction).`],
  'analysis-plan': ['change', kind === 'scoping' ? 'Plan the evidence map in the protocol' : 'Plan the synthesis in the protocol', `A review has no separate analysis plan. ${kind === 'scoping' ? 'Say in the review protocol how you will chart and summarise what you find.' : 'Say in the review protocol how you will combine the results, and ask a statistician to check that part.'} See [review step 02](@sr:protocol).`],
  protocol: ['change', 'Write the review protocol', `The protocol sets out every method before you see the ${kind === 'umbrella' ? 'reviews' : 'studies'}. See [review step 02](@sr:protocol).`],
  ethics: ['skip', 'Reviews use published data, so most committees do not need to approve them. Check your institution\'s rule.'],
  'registration-pilot': ['change', kind === 'scoping' ? 'Register on OSF' : 'Register on PROSPERO', `${kind === 'scoping' ? 'PROSPERO does not take scoping reviews, so use OSF.' : 'Register on PROSPERO before screening starts.'} The pilots of the screening and the ${kind === 'scoping' ? 'charting' : 'extraction'} form happen inside the review pathway. See [review step 02](@sr:protocol).`],
  'data-gathering': ['change', 'Search, then screen', 'Run the search in each database, then screen titles, abstracts and full texts in pairs. See [review step 03](@sr:search) and [step 04](@sr:screening).'],
  'data-analysis': ['change', kind === 'scoping' ? 'Map the evidence' : 'Synthesise the results', kind === 'scoping' ? 'Count and describe what exists, in tables and charts. No meta-analysis. See [review step 07](@sr:synthesis).' : 'Combine the results, by meta-analysis if the studies are alike enough. See [review step 07](@sr:synthesis).'],
  interpretation: kind === 'scoping'
    ? ['change', 'Describe the gaps', 'Say where evidence is thin or missing. Scoping reviews do not rate certainty.']
    : ['change', 'Rate certainty with GRADE', 'Say how sure the evidence lets you be. See [review step 08](@sr:certainty).'],
  writing: ['change', `Write it up with ${kind === 'scoping' ? 'PRISMA-ScR' : kind === 'umbrella' ? 'PRIOR' : 'PRISMA 2020'}`, 'Include the flow diagram and the search strings. See [review step 09](@sr:reporting).'],
});

export const fitKinds = {
  change: { label: 'Changes', word: 'becomes' },
  skip: { label: 'Skip', word: 'skip' },
  optional: { label: 'Optional', word: 'optional' },
};

export const fit = {
  'systematic-review': { home: 'systematic-review', journey: reviewJourney('sr') },

  'scoping-review': {
    home: 'systematic-review',
    journey: reviewJourney('scoping'),
    'systematic-review': {
      question: ['change', 'Set a PCC question', 'Use population, concept and context instead of PICO. Scoping questions are broad on purpose.'],
      protocol: ['change', 'Write the protocol and register on OSF', 'PROSPERO does not accept scoping reviews.'],
      extraction: ['change', 'Chart the data', 'Same idea as extraction, but you record what was studied and how, not effect sizes.'],
      'risk-of-bias': ['optional', 'Scoping reviews usually skip it, because they map evidence rather than judge it. Say in the methods whether you did it.'],
      synthesis: ['change', 'Map and summarise', 'Tables, counts and charts of what exists. No meta-analysis.'],
      certainty: ['skip', 'GRADE rates the certainty of effects, and a scoping review does not estimate effects.'],
      reporting: ['change', 'Write it up with PRISMA-ScR', 'The scoping review version of PRISMA.'],
    },
  },

  'umbrella-review': {
    home: 'systematic-review',
    journey: reviewJourney('umbrella'),
    'systematic-review': {
      search: ['change', 'Search for reviews', 'Search for systematic reviews, not primary studies. Add a review filter and search Epistemonikos and the Cochrane Library.'],
      screening: ['change', 'Screen reviews', 'Each record is a review. Decide in advance what to do with old or overlapping reviews.'],
      extraction: ['change', 'Extract review results and overlap', 'Record each review\'s pooled results, its search date and which primary studies it includes, then check overlap with the [overlap calculator](@design:umbrella-review).'],
      'risk-of-bias': ['change', 'Appraise the reviews', 'Use AMSTAR 2 or ROBIS on each review, not a primary-study tool.'],
      synthesis: ['change', 'Summarise across reviews', 'Present each review\'s results side by side. Re-pool only after removing studies counted twice.'],
      reporting: ['change', 'Write it up with PRIOR', 'The reporting guideline for overviews of reviews.'],
    },
  },

  'case-report': {
    journey: {
      'research-question': ['change', 'Say why this case is worth reporting', 'A rare condition, an unusual presentation, a new treatment effect or a lesson. Write it in one sentence.'],
      'literature-review': ['change', 'Check how often it has been reported', 'Search PubMed for similar cases. Fewer than a handful makes your case more useful.'],
      sampling: ['skip', 'There is one patient, so there is nothing to sample.'],
      'data-collection-tools': ['skip', 'The data already exist in the patient\'s records.'],
      'analysis-plan': ['skip', 'One case has no statistics, so there is no analysis plan. Still agree where the records are kept and who can see them.'],
      protocol: ['skip', 'A single case needs no protocol. The CARE checklist guides what to collect and write.'],
      ethics: ['change', 'Get the patient\'s written consent', 'Most journals require signed consent to publish, from the patient or a guardian. Some hospitals also want you to notify the ethics committee.'],
      'registration-pilot': ['skip', 'A single case has no protocol to register and no tool to pilot.'],
      'data-gathering': ['change', 'Collect the records and build a timeline', 'History, tests, images and treatment, in date order. Remove anything that identifies the patient.'],
      'data-analysis': ['skip', 'One case has no statistics. You describe what happened.'],
      writing: ['change', 'Write it up with CARE', 'Include the timeline and, if you can, the patient\'s own view.'],
    },
  },

  'case-series': {
    journey: {
      sampling: ['change', 'Say how the cases were found', 'Take every eligible case over a period (consecutive cases), and write the dates and the source.'],
      'data-collection-tools': ['change', 'Build a record extraction form', 'The same items for every case, with clear definitions.'],
      'analysis-plan': ['change', 'Plan the description and the data handling', 'Decide before you look which counts, percentages and medians you will report. There is no comparison group, so no tests of difference. Add where the data are kept and who can see them.'],
      protocol: ['change', 'Write a short plan', 'One page: which cases, from when, which items you will record and how you will describe them.'],
      'registration-pilot': ['change', 'Try the form on the first records', 'Registration is optional (OSF). Try the extraction form on a few records after approval, fix unclear items, then lock it.'],
      'data-analysis': ['change', 'Describe the cases', 'Counts, percentages and medians. There is no comparison group, so no tests of difference.'],
    },
  },

  rct: {},
  'quasi-experimental': {},
  cohort: {},
  'cross-sectional': {},
  'diagnostic-accuracy': {
    journey: {
      sampling: ['change', 'Recruit patients suspected of the condition', 'Take consecutive patients in whom the test would really be used, and size the study for sensitivity or specificity.'],
    },
  },
  'prediction-model': {
    journey: {
      sampling: ['change', 'Size the study by outcome events', 'What matters is the number of people with the outcome compared with the number of predictors. Use the Riley sample size criteria, not the older rule of 10 events per variable, and plan it with a statistician.'],
    },
  },

  'case-control': {
    journey: {
      sampling: ['change', 'Choose cases and controls', 'Pick people by outcome: cases have it, controls do not and come from the same population. Size it from the odds ratio you want to detect.'],
    },
  },

  qualitative: {
    journey: {
      sampling: ['change', 'Sample on purpose and judge saturation', 'Choose people who have the experience you study, for variety. Stop when new interviews add nothing new. No power calculation.'],
      'data-collection-tools': ['change', 'Write the topic guide', 'Open questions and prompts. Try it on a colleague first.'],
      'analysis-plan': ['change', 'Plan the coding and the data handling', 'No statistics. Say how you will code the transcripts and build themes, and who the second coder is. Add where recordings and transcripts are kept and who can hear or read them.'],
      'registration-pilot': ['change', 'Pilot the topic guide', 'Registration is optional (OSF). After approval, pilot the guide in one or two interviews and revise it.'],
      'data-gathering': ['change', 'Interview and transcribe', 'Record with consent, transcribe word for word and keep field notes.'],
      'data-analysis': ['change', 'Code and build themes', 'Code the transcripts, group codes into themes and check them with a second coder.'],
      writing: ['change', 'Write it up with COREQ or SRQR', 'Use quotes to show each theme.'],
    },
  },

  'clinical-audit': {
    journey: {
      'research-question': ['change', 'Pick the standard to audit against', 'A guideline or local policy that says what should happen, with a target, for example 95%.'],
      'literature-review': ['change', 'Find the guideline behind the standard', 'Use the latest national or society guideline. That is usually all the reading an audit needs.'],
      'study-design': ['skip', 'An audit is already the design: measure practice against a standard, change, measure again.'],
      sampling: ['change', 'Choose the cases to check', 'For example, the last 50 admissions. No sample size formula.'],
      'data-collection-tools': ['change', 'Build the audit form', 'One yes or no question per criterion of the standard.'],
      'analysis-plan': ['change', 'Plan the comparison with the standard', 'One line per criterion: the percentage that meets it, set against the target. Add where the audit data are kept and who can see them.'],
      protocol: ['change', 'Write a short audit plan', 'Standard, criteria, sample, time period and who collects the data.'],
      ethics: ['change', 'Register with the audit or quality team', 'Audits usually do not need ethics approval. Check locally, and ask before you plan to publish.'],
      'registration-pilot': ['change', 'Try the audit form on a few cases', 'An audit is registered with the audit or quality team, not in a public registry. Try the form on a few records and fix unclear questions before the full run.'],
      'data-analysis': ['change', 'Compare with the standard', 'Percentage meeting each criterion against the target.'],
      interpretation: ['change', 'Plan changes and re-audit', 'Agree what to change, then measure again to close the loop.'],
      'choose-journal': ['optional', 'Most audits stay local. Choose a journal only if the change or the method is useful to others.'],
      writing: ['change', 'Present it locally first', 'Share the results in a departmental meeting. Use SQUIRE 2.0 if you publish.'],
      'journal-submission': ['optional', 'Only if you chose a journal. Most audits stay local.'],
      'peer-review': ['optional', 'Only if you submit to a journal.'],
    },
  },

  ecological: {
    journey: {
      sampling: ['change', 'Choose the units and the years', 'Regions, countries or time periods, with the reason for each. No sample size formula.'],
      'data-collection-tools': ['change', 'List the datasets and variables', 'Name each source, the variable, its unit and its year.'],
      ethics: ['change', 'Check whether approval is needed', 'Public data on groups usually do not need ethics approval. Check your institution\'s rule.'],
      'registration-pilot': ['optional', 'Registration on OSF is optional. There are no participants, so there is no pilot on people.'],
      'data-gathering': ['change', 'Download and link the data', 'Join sources by area and year, and record every step so it can be repeated.'],
    },
  },

  'mixed-methods': {
    journey: {
      sampling: ['change', 'Plan a sample for each part', 'A sample size for the survey or trial part, and purposive sampling for the interviews.'],
      'data-collection-tools': ['change', 'Prepare both tools', 'The questionnaire or data form, and the topic guide.'],
      'analysis-plan': ['change', 'Plan each part and how you will join them', 'Write the analysis of each part by its own rules, then say how you will bring the two together, for example in a joint display table. The data plan covers both the numbers and the transcripts.'],
      'registration-pilot': ['change', 'Register and pilot both tools', 'Registration is optional (OSF) unless the numeric part is a trial. After approval, pilot the questionnaire or data form and the topic guide, then revise them.'],
      'data-analysis': ['change', 'Analyse each part, then join them', 'Analyse each part by its own rules, then show where they agree and differ, for example in a joint display table.'],
    },
  },

  'economic-evaluation': {
    journey: {
      sampling: ['change', 'Follow the trial, or gather model inputs', 'Alongside a trial, use the trial\'s sample. For a model, you need costs and effects from the literature, not participants.'],
      'data-collection-tools': ['change', 'Build the cost form or the model', 'A form for resource use and quality of life, or a decision model.'],
      ethics: ['change', 'Check what approval covers it', 'A model built from published data usually needs none. Alongside a trial, the trial\'s approval covers it.'],
      'registration-pilot': ['optional', 'A model built from published data has no participants to pilot on, and registration on OSF is optional. Alongside a trial, follow the trial.'],
      'data-gathering': ['change', 'Collect costs and outcomes', 'Prices with their year and currency, and outcomes as QALYs.'],
      'data-analysis': ['change', 'Work out the ICER and test it', 'Incremental cost per QALY, then sensitivity analysis. Use the [cost-effectiveness calculator](@design:economic-evaluation).'],
      writing: ['change', 'Write it up with CHEERS 2022', 'Report every input and its source.'],
    },
  },
};
