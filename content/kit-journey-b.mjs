// Subtask lists for journey steps 09 to 17 (registration and pilot, to sharing).
// One entry per step, in the subtask schema of work order 02:
//   weeks: [low, high] typical weeks. ask: the question the "Where am I?" check asks.
//   output: the named document the step ends with.
//   subtasks: the single list a group ticks off. k is Do, Search, Write, Check or Ask.
//     Search items with q open PubMed (in: 'pubmed'); {topic} is filled from the user's topic. url + label open an outside site.
//   must: earlier steps this one truly depends on, with the reason.
// Examples (ex) follow the made-up burnout survey. No real study, journal or result is named.

const UK = {
  ctgov: 'https://clinicaltrials.gov/',
  equator: 'https://www.equator-network.org/',
  osf: 'https://osf.io/registries',
  tcs: 'https://thinkchecksubmit.org/',
  doaj: 'https://doaj.org/',
  orcid: 'https://orcid.org/',
};

export const kitJourneyB = {
  // ------------------------------------------------------------------ 09
  'journey/registration-pilot': {
    weeks: [1, 2],
    ask: 'Is the study registered if your design needs it, and are the tools piloted and locked as version 1?',
    output: { name: 'Registration and pilot record', d: 'The registration number (or a note on why none is needed), what the pilot showed, what you changed, and the date version 1 of the tools was locked.' },
    subtasks: [
      { id: 'registration-need', k: 'Check', t: 'Check whether your design must be registered.', d: 'Trials must be registered in a public registry at or before the first participant consents. Other designs can register on OSF if they wish. Ask your supervisor if you are not sure.', ex: 'A survey does not have to be registered, but you can time-stamp the protocol on a free registry such as OSF.', box: 'Must we register, and where' },
      { id: 'register', k: 'Do', t: 'Register the study and save the registration number.', d: `Trials go on a trial registry such as [ClinicalTrials.gov](${UK.ctgov}) or one in the [WHO registry network](https://www.who.int/clinical-trials-registry-platform). Copy the question, the primary outcome and the main analysis from the protocol without changing them.`, box: 'Registry, registration number and date', url: UK.osf, label: 'OSF registries' },
      { id: 'pilot-cover', k: 'Check', t: 'Confirm the approval letter covers the pilot.', d: 'A pilot on people is research on people, so it needs ethics cover. Run it under your approval and collect nothing before you have the letter.', box: 'Approval number and date' },
      { id: 'run-pilot', k: 'Do', t: 'Pilot the tools and procedures on 5 to 10 people.', d: 'Choose people like your participants. Time how long it takes, and note every item they misunderstand and every technical problem.', ex: 'Ten students from another year try the survey: it takes 12 minutes and one question confuses them.', box: 'Who took part and how long it took' },
      { id: 'pilot-findings', k: 'Write', t: 'Write down what the pilot showed.', d: 'List what confused people and what went wrong. Where it is relevant, check reliability: for scales, internal consistency (for example Cronbach\'s alpha); for record extraction, agreement between two extractors.', ex: 'Check that the burnout scale holds together in your sample, for example with Cronbach\'s alpha.', box: 'Problems found in the pilot' },
      { id: 'revise-tools', k: 'Do', t: 'Fix what confused people.', d: 'Change the wording, the order or the form settings, and write each change next to its reason. Check that electronic forms still have validation rules and prevent duplicate answers.', box: 'Each change and its reason' },
      { id: 'amendment', k: 'Ask', t: 'Send an amendment before you change anything the committee approved.', d: 'If a fix changes the protocol or a document the committee approved, agree it with your supervisor, send the amendment to the committee and wait for the answer. Make the change only after that.', box: 'Amendment needed? Date sent and answer' },
      { id: 'lock-tools', k: 'Do', t: 'Lock version 1 of the tools.', d: 'Save the final forms as version 1 with the date. From now on nobody changes them without an amendment.', box: 'File name and date of version 1' },
      { id: 'supervisor-record', k: 'Ask', t: 'Show the registration and pilot record to your supervisor.', d: 'One page: the registration number or why none is needed, what the pilot showed, what you changed, and the date the tools were locked. Ask for a clear yes before the first real participant.', box: 'Date your supervisor agreed' },
    ],
    must: [
      ['journey/ethics', 'a pilot on people needs ethics cover'],
      ['journey/protocol', 'you register what the protocol says'],
      ['journey/data-collection-tools', 'the pilot tests the tools you drafted'],
    ],
  },

  // ------------------------------------------------------------------ 10
  'journey/data-gathering': {
    weeks: [4, 12],
    ask: 'Have you collected your data, cleaned a copy and locked the dataset?',
    output: { name: 'Locked dataset', d: 'The cleaned, dated, read-only data file that the main analysis will use, with the untouched raw file, the cleaning log and the recruitment log beside it.' },
    subtasks: [
      { id: 'approval-in-hand', k: 'Check', t: 'Have the approval letter in hand before the first participant.', d: 'Data collected before approval may not be usable or publishable. If any were collected early, stop and tell your supervisor. Use only version 1 of the tools.', box: 'Approval date and date of first participant' },
      { id: 'train-collectors', k: 'Do', t: 'Train everyone who collects data.', d: 'Use one short written procedure and the same form, and practise on the same examples so everyone records data the same way.', ex: 'A one-page guide on when to send reminders and how to answer student questions.', box: 'Who was trained and when' },
      { id: 'recruitment-log', k: 'Do', t: 'Keep a recruitment log from the first day.', d: 'Count the people approached, eligible, consented, refused and completed, with reasons. This becomes your flow diagram. If you have no log, rebuild it from your records now.', ex: 'Invited 362, consented 301, completed 295.', box: 'Approached, eligible, consented, completed' },
      { id: 'enter-data', k: 'Do', t: 'Enter data straight into an electronic form where possible.', d: 'If you use paper, enter it promptly and double-enter a sample to check for errors.', ex: 'Use an online form with required fields and set ranges, such as age 17 to 40.', box: 'How the data are entered' },
      { id: 'weekly-check', k: 'Check', t: 'Check the data every week.', d: 'Look for out-of-range values, impossible combinations and missing fields while you can still go back to the source. Fix errors at the source, and log every departure from the protocol.', ex: 'Every Monday, look for impossible answers, such as 25 hours of sleep.', box: 'Day of the weekly check and who does it' },
      { id: 'store-securely', k: 'Do', t: 'Store the data as your data management plan says.', d: 'Use encrypted, access-controlled storage approved by your institution. Replace names with codes, keep the key that links codes to people somewhere separate, and back up to two places.', ex: 'Keep the data on the university drive, never on a personal laptop or a USB stick.', box: 'Where the data, the key and the backups are' },
      { id: 'keep-raw', k: 'Do', t: 'Save the raw data untouched.', d: 'When collection ends, export the data once and make that file read-only. Never edit it.', ex: 'Save "raw_export.csv" as read-only.', box: 'Raw file name and date' },
      { id: 'clean-copy', k: 'Do', t: 'Clean a copy with a script or a log.', d: 'Check ranges, duplicates and missing values on a copy of the raw file. Record every change in a script or a written log, so someone else could repeat it.', ex: 'Clean a copy called "clean.csv" and list each change you made.', box: 'Where the cleaning log or script is' },
      { id: 'lock-dataset', k: 'Do', t: 'Lock the dataset before the main analysis.', d: 'When cleaning is finished, save the cleaned file as a dated, read-only version. The main analysis uses this file and no other.', box: 'Locked file name and date' },
      { id: 'supervisor-lock', k: 'Ask', t: 'Tell your supervisor the dataset is locked.', d: 'Send the final recruitment numbers and the cleaning log, and agree that the analysis can start.', box: 'Date your supervisor agreed' },
    ],
    must: [
      ['journey/ethics', 'data collected before approval may not be usable or publishable'],
      ['journey/sampling', 'you need to know whom and how many to recruit'],
      ['journey/analysis-plan', 'the data management plan says where the data live and who can open them'],
      ['journey/registration-pilot', 'the tools should be piloted and locked first, and a trial must be registered before the first participant'],
    ],
  },

  // ------------------------------------------------------------------ 11
  'journey/data-analysis': {
    weeks: [2, 6],
    ask: 'Have you analysed your data as the plan says?',
    output: { name: 'Results tables', d: 'Table 1 and the main results tables, filled in from the table shells, with every effect size and its 95% confidence interval.' },
    subtasks: [
      { id: 'open-plan', k: 'Check', t: 'Open the statistical analysis plan and the locked dataset.', d: 'Work only on the locked file. The raw file stays read-only and every cleaning step is already written down. Run what the plan says before anything else.', box: 'Plan version and locked file name' },
      { id: 'table-one', k: 'Do', t: 'Describe the sample in Table 1.', d: 'Give the characteristics of participants: counts and percentages for categories, and mean (SD) or median (IQR) for numbers, depending on the distribution.', ex: 'Table 1: year of study, sex and hours on clinical duty, with counts and percentages.', box: 'What Table 1 shows' },
      { id: 'distributions', k: 'Check', t: 'Check the distributions and assumptions.', d: 'Look at histograms and outliers before you run any test.', ex: 'A histogram of burnout scores shows they are skewed, so report the median.', box: 'What the histograms showed' },
      { id: 'primary-analysis', k: 'Do', t: 'Run the primary analysis exactly as planned.', d: 'The test follows the outcome type and the design: for example chi-square or Fisher for proportions, t-test or Mann-Whitney for two groups, paired tests for before-after data. Run the planned analysis first.', ex: 'Proportion with high burnout and its 95% confidence interval, as planned.', box: 'Primary result' },
      { id: 'adjust-confounders', k: 'Do', t: 'Adjust for confounders when the question is causal.', d: 'Use regression with confounders chosen in advance from theory and the literature, not from univariable p-values.', ex: 'Odds ratio for poor sleep, adjusted for year of study and duty hours chosen before analysis.', box: 'Confounders adjusted for' },
      { id: 'effect-sizes', k: 'Write', t: 'Report each main result with its 95% confidence interval.', d: 'Give the risk ratio, odds ratio, mean difference or hazard ratio with the interval, and the p-value as supporting information. The [2×2 tool](@page:tools/two-by-two) gives them for simple tables.', ex: 'Write "odds ratio 2.1 (95% CI 1.3 to 3.4)" rather than only "p < 0.05".', box: 'Main results with intervals' },
      { id: 'exploratory', k: 'Write', t: 'Label every unplanned analysis as exploratory.', d: 'Subgroups and extra outcomes that are not in the plan can only suggest new hypotheses. Say so wherever you report them.', ex: 'A difference between men and women that was not planned is reported as exploratory.', box: 'Analyses that were not in the plan' },
      { id: 'deviations', k: 'Write', t: 'Record any change from the plan with its reason.', d: 'If you had to analyse something differently from the plan, write what changed and why.', box: 'Changes from the plan and why' },
      { id: 'repeatable', k: 'Write', t: 'Save the code or a written list of steps.', d: 'Keep the script or the steps next to the data, so someone else could repeat the analysis.', box: 'Where the code or steps are saved' },
      { id: 'supervisor-results', k: 'Ask', t: 'Show the results tables to your supervisor.', d: 'Fill in the table shells from your plan and go through them together before you interpret anything.', box: 'Date and what your supervisor said' },
    ],
    must: [
      ['journey/data-gathering', 'there is nothing to analyse until the dataset is locked'],
      ['journey/analysis-plan', 'the analysis follows the plan written before you saw the data'],
    ],
  },

  // ------------------------------------------------------------------ 12
  'journey/interpretation': {
    weeks: [1, 2],
    ask: 'Have you interpreted your results, including the limitations?',
    output: { name: 'Key messages', d: 'The main finding in one sentence with its number and confidence interval, what else could explain it, the limitations, and what it means.' },
    subtasks: [
      { id: 'main-finding', k: 'Write', t: 'State the main finding in one sentence.', d: 'Include its number and confidence interval. Write it as "X was N (95% CI a to b)", not only "significant".', box: 'Main finding with its 95% CI' },
      { id: 'chance', k: 'Check', t: 'Consider chance.', d: 'How wide are the confidence intervals? Is this one of many tests?', ex: 'The interval is 38.8% to 50.1%: fairly precise for one school.', box: 'Could chance explain it' },
      { id: 'bias', k: 'Check', t: 'Consider bias.', d: 'Could selection, measurement or loss to follow-up explain the result? For each bias, say whether it likely made the effect bigger or smaller.', ex: 'If exhausted students were less likely to reply, the true prevalence could be higher.', box: 'Each bias and its direction' },
      { id: 'confounding', k: 'Check', t: 'Consider confounding.', d: 'Is there a factor linked to both the exposure and the outcome that you did not measure?', ex: 'Workload might cause both poor sleep and burnout, which is why it was adjusted for.', box: 'Confounders you could not rule out' },
      { id: 'importance', k: 'Check', t: 'Judge clinical importance.', d: 'Is the effect big enough to change practice? Compare it with a minimal important difference.', ex: 'Burnout in close to half of students is large enough for the school to act on.', box: 'Is the effect big enough to matter' },
      { id: 'compare-studies', k: 'Search', t: 'Compare your result with other studies.', d: 'Pick the three closest studies. Note where they agree and disagree with you, and plausible reasons for the differences.', ex: 'Our figure sits within the range other schools report.', box: 'Three closest studies and why they differ', q: '{topic}', in: 'pubmed' },
      { id: 'limitations', k: 'Write', t: 'Write honest limitations and what they mean.', d: 'Cover bias, confounding, chance and who the results apply to. For each limitation, say how it may have affected the results.', ex: '"One school only, so the results may not apply to other schools."', box: 'Limitations and their likely effect' },
      { id: 'meaning', k: 'Write', t: 'Say what it means without going beyond the data.', d: 'State what it means for practice or research. Match the wording to the design: replace "causes" with "is associated with" unless the design is a trial.', box: 'What it means for practice or research' },
      { id: 'supervisor-messages', k: 'Ask', t: 'Talk the key messages through with your supervisor.', d: 'Do this before you write the discussion. Agree the main finding, the limitations and the conclusion.', box: 'Date and what you agreed' },
    ],
    must: [
      ['journey/data-analysis', 'there are no results to interpret yet'],
      ['journey/study-design', 'the conclusion cannot claim more than the design allows'],
    ],
  },

  // ------------------------------------------------------------------ 13
  'journey/choose-journal': {
    weeks: [1, 1],
    ask: 'Do you have a shortlist of three trustworthy journals, in order?',
    output: { name: 'Journal shortlist', d: 'Three journals in order of choice, each with its scope, indexing, fees and main author instructions.' },
    subtasks: [
      { id: 'similar-papers', k: 'Search', t: 'See which journals published the papers most like yours.', d: 'Look where the papers you cite were published. Write down every journal that comes up more than once.', box: 'Journals that published similar papers', q: '{topic}', in: 'pubmed' },
      { id: 'scope', k: 'Check', t: 'Check the scope of each journal.', d: 'Read its scope and article types. Does it publish your kind of study, and is it indexed where your readers search? Sending to the wrong journal leads to quick rejection and lost time.', box: 'Journals whose scope fits' },
      { id: 'trust', k: 'Check', t: 'Check each journal is trustworthy.', d: `Is it indexed in databases like MEDLINE? Is it a member of COPE, or listed in [DOAJ](${UK.doaj}) if it is open access? Is the peer review process described? Go through the Think. Check. Submit. checklist before you send anything.`, ex: 'Check that the journal is indexed in MEDLINE and is a COPE member.', box: 'Indexing and trust checks for each', url: UK.tcs, label: 'Think. Check. Submit.' },
      { id: 'predatory', k: 'Check', t: 'Rule out predatory journals.', d: 'A predatory journal takes your fee, does no real peer review and is not trusted by readers. Flattering invitation emails that promise fast publication are a warning sign. Drop any journal that fails the trust checks.', box: 'Journals dropped and why' },
      { id: 'fees', k: 'Check', t: 'Check the fees and ask about waivers.', d: 'Many open-access journals charge article processing fees. Ask your institution about agreements and waivers.', ex: 'One journal charges a fee; your university has a waiver agreement with another.', box: 'Fee and waiver for each journal' },
      { id: 'shortlist', k: 'Write', t: 'Write a shortlist of three journals in order.', d: 'Put your best fit first. The second and third are ready if the first says no.', ex: 'Three journals: two medical education journals and one general student journal.', box: 'First, second and third choice' },
      { id: 'instructions', k: 'Do', t: 'Read the instructions for authors of your first choice.', d: 'Note the word limit, structure, abstract format, reference style, the reporting checklist it asks for and its preprint policy. These shape the draft, so read them before you write.', ex: 'A medical education journal with a 3,000-word limit, a structured abstract and Vancouver references.', box: 'Word limit, structure, reference style' },
      { id: 'agree-journal', k: 'Ask', t: 'Agree the shortlist with your supervisor and co-authors.', d: 'Every author should agree with the journal choice. Get the yes in writing.', box: 'Date everyone agreed' },
    ],
    must: [
      ['journey/interpretation', 'the key messages show which readers and journals fit'],
      ['journey/study-design', 'the journal must publish your kind of study'],
    ],
  },

  // ------------------------------------------------------------------ 14
  'journey/writing': {
    weeks: [3, 6],
    ask: 'Do you have a full first draft of the paper?',
    output: { name: 'Manuscript', d: 'The full draft in the target journal\'s format, with the reporting checklist filled in, read by every co-author.' },
    subtasks: [
      { id: 'open-checklist', k: 'Search', t: 'Open the reporting checklist and the journal\'s instructions.', d: 'Write to your target journal\'s word limit, structure and reference style, and keep the reporting checklist for your design open while you write.', box: 'Checklist name and word limit', url: UK.equator, label: 'EQUATOR Network' },
      { id: 'tables-figures', k: 'Do', t: 'Make the tables and figures first.', d: 'Start from your results tables. The text is written around them.', ex: 'Draft Table 1 and the main results table, then describe them in the same order.', box: 'List of tables and figures' },
      { id: 'methods', k: 'Write', t: 'Write the methods.', d: 'Adapt them from the protocol. They are the easiest part and anchor everything else.', ex: 'Adapt the methods from the protocol: design, setting, participants, questionnaires and analysis.', box: 'Methods drafted (date)' },
      { id: 'results', k: 'Write', t: 'Write the results around the tables.', d: 'Report results without interpretation, in the same order as the methods.', box: 'Results drafted (date)' },
      { id: 'discussion', k: 'Write', t: 'Write the discussion in the standard order.', d: 'Main finding, comparison with other studies, possible explanations, strengths and limitations, implications, conclusion. Build it from your key messages.', ex: 'Start with "Close to half of our students had high burnout", then compare with other schools.', box: 'First sentence of the discussion' },
      { id: 'introduction', k: 'Write', t: 'Write the introduction as a funnel.', d: 'Known, unknown, the gap, and your aim. Usually three or four paragraphs.', ex: 'Burnout is common, no local data exists, sleep is rarely measured, so we measured both.', box: 'The gap and the aim in one line each' },
      { id: 'abstract-title', k: 'Write', t: 'Write the abstract and title last.', d: 'Include the design in the title, for example "…: a cross-sectional study". Check each number in the abstract against the tables.', box: 'Title' },
      { id: 'numbers-references', k: 'Check', t: 'Check every number and every reference.', d: 'Numbers must match across the abstract, text, tables and figures. Open each cited paper and confirm it says what you claim.', box: 'Date checked and by whom' },
      { id: 'fill-checklist', k: 'Check', t: 'Fill in the reporting checklist with page numbers.', d: 'Go through it item by item, write the page number of each item and add what is missing.', box: 'Items still missing' },
      { id: 'co-authors', k: 'Ask', t: 'Send the draft to all co-authors with a deadline.', d: 'Every author reads and approves the draft. Check the author order against your authorship agreement and update it in writing if roles have changed.', box: 'Date sent and date all replied' },
    ],
    must: [
      ['journey/data-analysis', 'methods and results come from the analysis'],
      ['journey/interpretation', 'the discussion is built on the key messages'],
      ['journey/choose-journal', 'the target journal sets the word limit, structure and reference style'],
    ],
  },

  // ------------------------------------------------------------------ 15
  'journey/journal-submission': {
    weeks: [1, 2],
    ask: 'Have you submitted the paper to one journal, with every declaration and every author\'s approval?',
    output: { name: 'Submission pack', d: 'The formatted manuscript, the declarations, the reporting checklist, the cover letter, and the confirmation of submission.' },
    subtasks: [
      { id: 'format', k: 'Do', t: 'Format the manuscript to the journal\'s instructions.', d: 'Check the structure, word count, reference style, figures, title page and required statements, and attach the reporting checklist.', ex: 'Word count, structured abstract, Vancouver references and the STROBE checklist.', box: 'What still does not match' },
      { id: 'declarations', k: 'Write', t: 'Gather the declarations.', d: 'Ethics approval number, consent, funding, conflicts of interest, a data sharing statement (required for trials), author contributions with the CRediT role names, and each author\'s ORCID iD.', ex: 'Ethics approval number, funding ("none"), conflicts ("none") and each author\'s ORCID.', box: 'Declarations still missing' },
      { id: 'ai-disclosure', k: 'Write', t: 'Write the AI-use disclosure.', d: 'ICMJE asks authors to describe any use of AI tools in both the cover letter and the submitted work. Writing help goes in the acknowledgements; AI used in data collection, analysis or figures goes in the methods. An AI tool cannot be an author, and the authors stay responsible for every fact and reference. GAMER is the reporting guideline for this.', box: 'Which AI tools, for what, and where disclosed' },
      { id: 'final-checks', k: 'Check', t: 'Run the final checks.', d: 'Every number matches across the abstract, text and tables. Every reference has been read and is not retracted. Run a similarity check if your institution offers one.', box: 'Date of final checks and by whom' },
      { id: 'preprint', k: 'Do', t: 'Decide whether to post a preprint.', d: 'Preprint servers such as medRxiv share results early. ICMJE does not treat a preprint as prior publication, but you must tell the journal and give it the link. Check the journal\'s policy first.', ex: 'Check the target journal\'s preprint policy before posting the paper on medRxiv.', box: 'Preprint: yes or no, and the link' },
      { id: 'cover-letter', k: 'Write', t: 'Write a short cover letter.', d: 'Say what you studied, the main finding, why it suits this journal, and the required statements, including any AI use. The cover letter template is on the [templates page](@page:templates).', ex: 'Five sentences: what you studied, the main finding, why it suits this journal, and the required statements.', box: 'Why the paper suits this journal' },
      { id: 'all-authors-approve', k: 'Ask', t: 'Get a written OK from every author.', d: 'Each author, your supervisor included, approves the final version and the journal before you submit.', box: 'Date each author approved' },
      { id: 'submit', k: 'Do', t: 'Submit to one journal at a time.', d: 'Never send the same paper to two journals at once. Save the confirmation email and the manuscript number.', box: 'Journal, date and manuscript number' },
    ],
    must: [
      ['journey/writing', 'there is no manuscript yet'],
      ['journey/choose-journal', 'you format and submit to the first journal on your shortlist'],
      ['journey/team', 'the contributions statement comes from the authorship agreement'],
      ['journey/ethics', 'the declarations need the ethics approval number'],
    ],
  },

  // ------------------------------------------------------------------ 16
  'journey/peer-review': {
    weeks: [2, 8],
    ask: 'Have you received and answered the reviewer comments?',
    output: { name: 'Response letter', d: 'A numbered reply to every reviewer comment, with each change and where it is in the revised manuscript.' },
    subtasks: [
      { id: 'read-wait', k: 'Do', t: 'Read every comment, then wait a day.', d: 'First reactions to criticism are rarely the best basis for a reply.', ex: 'The reviews arrive on Monday; you reply on Wednesday.', box: 'Date the reviews arrived and the deadline' },
      { id: 'comment-table', k: 'Write', t: 'List every comment in a table.', d: 'Number each comment, plan the response and assign it to an author. Check none is skipped. The response template is on the [templates page](@page:templates).', ex: 'Comment 2.3 asks about non-response; plan to add a sentence and assign it to the first author.', box: 'Number of comments and who answers which' },
      { id: 'revise', k: 'Do', t: 'Change the manuscript where the comment is fair.', d: 'In your reply, quote the changed text and give its location, with page and line.', ex: '"We added the response rate by year (Results, paragraph 1)."', box: 'Changes made and where' },
      { id: 'disagree', k: 'Write', t: 'Disagree politely, with evidence, where you need to.', d: 'Thank the reviewer, explain your reasoning and cite a source.', ex: '"We kept the cut-off of 50 because it was fixed in the protocol before data collection."', box: 'Comments you did not accept and why' },
      { id: 'track-changes', k: 'Do', t: 'Mark the changes in the manuscript.', d: 'Use tracked changes, and submit a marked-up and a clean version if the journal asks.', ex: 'Upload a version with tracked changes and a clean version.', box: 'Marked and clean versions saved' },
      { id: 'consistency', k: 'Check', t: 'Check consistency after the revision.', d: 'Numbers, abstract and conclusions must still match.', ex: 'The new response rate in the results must match the abstract.', box: 'Date checked and by whom' },
      { id: 'co-authors-approve', k: 'Ask', t: 'Send the revision and replies to all authors.', d: 'Every author, your supervisor included, approves the revised manuscript and the response letter before you resubmit.', box: 'Date all authors approved' },
      { id: 'resubmit', k: 'Do', t: 'Resubmit before the editor\'s deadline.', d: 'Upload the response letter and the revised files together, and save the confirmation.', box: 'Date resubmitted' },
      { id: 'if-rejected', k: 'Do', t: 'If rejected, go to the next journal on your shortlist.', d: 'Use the comments to improve the paper, reformat it to the next journal\'s instructions and write a new cover letter. Still one journal at a time.', box: 'Next journal and date sent' },
      { id: 'after-acceptance', k: 'Check', t: 'After acceptance, check the proofs, the licence and the fees.', d: 'Read the proofs carefully and check every number and name. Complete the licence form, and pay the fee or use the waiver you found earlier.', box: 'Proofs returned, licence, fee or waiver' },
    ],
    must: [
      ['journey/journal-submission', 'reviews come after submission'],
      ['journey/choose-journal', 'after a rejection you move to the next journal on the shortlist'],
    ],
  },

  // ------------------------------------------------------------------ 17
  'journey/dissemination': {
    weeks: [1, 4],
    ask: 'Have you shared the work beyond the paper (talk, poster or summary)?',
    output: { name: 'Lay summary', d: 'A one-page plain-language summary of what you found, sent to the participants and the site.' },
    subtasks: [
      { id: 'contributions', k: 'Check', t: 'Record who did what in the contributions statement.', d: 'Use the CRediT role names and check the statement against your authorship agreement. Every author must still meet the ICMJE criteria; other helpers go in the acknowledgements.', ex: 'Student A: data curation. Student B: formal analysis. Supervisor: supervision and review.', box: 'Each author and their roles' },
      { id: 'lay-summary', k: 'Write', t: 'Write a plain-language summary.', d: 'One page for participants, your department or the public, as promised in your consent forms. The plain summary template is on the [templates page](@page:templates). Send it to the site lead.', ex: 'Send a one-page summary to the student office and the students.', box: 'Who received the summary and when' },
      { id: 'present', k: 'Do', t: 'Present the work at least once.', d: 'Student and national meetings are good first venues. Ask your supervisor for a department meeting slot. If the paper is not published yet, check whether presenting affects publication in your journal.', ex: 'Present a poster at a national student research day.', box: 'Where and when you presented' },
      { id: 'share-paper', k: 'Do', t: 'Share the accepted version where the journal allows.', d: 'Check the journal\'s policy before you post the accepted paper anywhere.', box: 'Where the paper is shared' },
      { id: 'registry-results', k: 'Do', t: 'Post trial results in the registry.', d: 'If you ran a trial, add the results to its registry record. Other designs can skip this.', box: 'Date results were posted, or not a trial', url: UK.ctgov, label: 'ClinicalTrials.gov' },
      { id: 'archive', k: 'Do', t: 'Archive the data and code responsibly.', d: 'Follow your data management plan, within the limits of your ethics approval and consent. Share de-identified data only if they allow it.', ex: 'Share the de-identified data only if the consent page said so.', box: 'Where data and code are stored, and until when' },
      { id: 'orcid', k: 'Search', t: 'Add the paper to your ORCID record and CV.', d: 'Do it now, so the paper is linked to your name.', box: 'Added to ORCID (date)', url: UK.orcid, label: 'ORCID' },
      { id: 'correction', k: 'Check', t: 'Ask the journal for a correction if you find an error.', d: 'If anyone finds a mistake after publication, tell your supervisor and co-authors, then write to the editor and ask for a correction.', box: 'Errors found after publication, if any' },
      { id: 'thank-next', k: 'Do', t: 'Tell the people who helped, and list the next questions.', d: 'Thank everyone who helped and send them the paper. Write down the questions this study raised, for a follow-up study.', box: 'Next questions for a follow-up study' },
    ],
    must: [
      ['journey/interpretation', 'you can only share findings you have interpreted'],
      ['journey/team', 'the contributions statement follows the authorship agreement'],
      ['journey/analysis-plan', 'the data management plan says how data and code are kept and shared'],
    ],
  },
};
