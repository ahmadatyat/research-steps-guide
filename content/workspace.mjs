// "Your plan", "Your work" and "Where am I?" content for every step.
// weeks: [low, high] typical weeks for the step, used for the time left.
// ask: the one question the "Where am I?" check asks about the step.
// plan: the numbered plan shown at the top of the step. k is the kind of action.
//   Search items with q open PubMed (in: 'pubmed') or Google Scholar (in: 'scholar'); {topic} is filled from the user's topic.
// rubric: criteria the user scores their work against; fix is the specific feedback when a criterion is not met.
// must: earlier steps that have to be done before this one, with the reason (used to warn about out-of-order work).

const UK = {
  ctgov: 'https://clinicaltrials.gov/',
  prospero: 'https://www.crd.york.ac.uk/prospero/',
  equator: 'https://www.equator-network.org/',
  osf: 'https://osf.io/registries',
  mesh: 'https://meshb.nlm.nih.gov/',
  tcs: 'https://thinkchecksubmit.org/',
  doaj: 'https://doaj.org/',
  orcid: 'https://orcid.org/',
};

export const kit = {
  // ------------------------------------------------------------------ original study
  'journey/research-question': {
    weeks: [1, 3],
    ask: 'Do you have one research question, written in a single sentence and agreed with your supervisor?',
    plan: [
      { k: 'Do', t: 'List three problems you have seen on the wards or read about, and pick the one you care most about.' },
      { k: 'Search', t: 'Find recent reviews on your topic to learn what is already known.', q: '{topic} AND (review[pt] OR systematic review[pt]) AND "last 5 years"[dp]', in: 'pubmed' },
      { k: 'Search', t: 'Check nobody is already running the same study.', url: UK.ctgov, label: 'ClinicalTrials.gov' },
      { k: 'Write', t: 'Draft the question in the [PICO builder](@page:tools/pico): population, intervention or exposure, comparison, outcome.' },
      { k: 'Check', t: 'Test it against FINER and narrow it until it is feasible with your data and time.' },
      { k: 'Ask', t: 'Send the one-sentence question to your supervisor and agree it in writing.' },
    ],
    rubric: [
      { c: 'The question is one sentence with one primary outcome.', fix: 'Cut it to one sentence and one primary outcome. Move the other outcomes to secondary questions.' },
      { c: 'Population, intervention or exposure, comparison and outcome are each named.', fix: 'Name each part explicitly. The PICO builder shows which part is missing.' },
      { c: 'You know where the data will come from and can get it in time.', fix: 'Write where each variable will come from and how long it takes. If you cannot get it, narrow the population or the outcome.' },
      { c: 'You checked it has not already been answered in your setting.', fix: 'Search PubMed for recent reviews and ClinicalTrials.gov for ongoing studies, then write one line on what is new about yours.' },
      { c: 'Your supervisor has agreed the question.', fix: 'Send the question and ask: "Is this feasible with our data and time?"' },
    ],
  },
  'journey/literature-review': {
    weeks: [2, 4],
    ask: 'Have you searched at least two databases and summarised what is known?',
    plan: [
      { k: 'Do', t: 'Split your question into two or three concept blocks (population, exposure, outcome) and list synonyms for each.' },
      { k: 'Search', t: 'Find the MeSH terms for each block.', url: UK.mesh, label: 'MeSH browser' },
      { k: 'Search', t: 'Run the search in PubMed with MeSH terms and title or abstract words.', q: '{topic}[tiab]', in: 'pubmed' },
      { k: 'Search', t: 'Run it again in Google Scholar to catch other studies and citations.', q: '{topic}', in: 'scholar' },
      { k: 'Do', t: 'Save every useful paper in a reference manager such as Zotero, which is free.' },
      { k: 'Write', t: 'Fill a summary table (study, design, population, result, limitation), then write one paragraph on the gap.' },
    ],
    rubric: [
      { c: 'You searched at least two sources with a written search string.', fix: 'Write the full search string, run it in PubMed and one more source, and note the date of the search.' },
      { c: 'The key papers are in a reference manager.', fix: 'Import them into Zotero or Mendeley now. Citing by hand later causes errors.' },
      { c: 'You have a summary table of the main studies.', fix: 'Make one row per study: design, population, main result and limitation.' },
      { c: 'You can state the gap in two or three sentences.', fix: 'Write "What is known… What is not known… This study will…" and check it with your supervisor.' },
      { c: 'The sources include recent reviews and the landmark papers.', fix: 'Add reviews from the last five years and check older findings have not been overtaken.' },
    ],
  },
  'journey/study-design': {
    weeks: [0.5, 1],
    ask: 'Have you chosen and named your study design?',
    must: [['journey/research-question', 'the design has to fit a fixed question']],
    plan: [
      { k: 'Do', t: 'Answer the questions in the [design chooser](@page:designs).' },
      { k: 'Do', t: 'Read the guide for the design it suggests, including its main biases.' },
      { k: 'Search', t: 'Find two published studies with the same design on your topic and read their methods.', q: '{topic} AND (cohort studies[mh] OR cross-sectional studies[mh] OR case-control studies[mh] OR randomized controlled trial[pt])', in: 'pubmed' },
      { k: 'Search', t: 'Find the reporting guideline for the design (STROBE, CONSORT, STARD…).', url: UK.equator, label: 'EQUATOR Network' },
      { k: 'Write', t: 'Write one paragraph that names the design, says why it fits and names its main bias.' },
    ],
    rubric: [
      { c: 'The design is named correctly.', fix: 'Check the definition on the design page. A comparison at one point in time is cross-sectional, not case-control.' },
      { c: 'The design can answer your question.', fix: 'A "how common is it" question needs a descriptive design; a "does X lead to Y" question needs an analytic one.' },
      { c: 'You named the main bias and how you will limit it.', fix: 'Pick the top bias from the design page and write one sentence on how you will reduce it.' },
      { c: 'You found the reporting guideline that fits.', fix: 'Find it on EQUATOR and keep it open while you write the protocol.' },
    ],
  },
  'journey/protocol': {
    weeks: [2, 4],
    ask: 'Do you have a written protocol, registered if your design needs it?',
    must: [['journey/study-design', 'the methods follow from the design']],
    plan: [
      { k: 'Do', t: 'Copy the headings of the reporting guideline for your design as the protocol outline.' },
      { k: 'Write', t: 'Write the background and objectives from your question and literature summary.' },
      { k: 'Write', t: 'Write the methods: setting, participants, variables, sample size and the analysis plan.' },
      { k: 'Do', t: 'Put dates on every step with the [timeline planner](@page:tools/timeline).' },
      { k: 'Search', t: 'Register it: trials on a trial registry, other designs can use OSF.', url: UK.osf, label: 'OSF registries' },
      { k: 'Ask', t: 'Get your supervisor to sign off the full protocol.' },
    ],
    rubric: [
      { c: 'Every variable has a definition and a source.', fix: 'Make a variable table: name, definition, how and when it is measured, units.' },
      { c: 'The primary outcome and its analysis are fixed in advance.', fix: 'Write the primary outcome, its time point and the exact test before you see any data.' },
      { c: 'The sample size is justified.', fix: 'Use the sample size tool and paste its inputs and result into the protocol.' },
      { c: 'There is a dated timeline and a budget.', fix: 'Use the timeline planner and the budget template, even if the budget is small.' },
      { c: 'It is registered, or you checked it does not need to be.', fix: 'Trials must be registered before the first participant. Ask your supervisor about the rest.' },
    ],
  },
  'journey/ethics': {
    weeks: [2, 8],
    ask: 'Do you have ethics approval, or a written exemption, with a reference number?',
    must: [['journey/protocol', 'the committee reviews the protocol']],
    plan: [
      { k: 'Ask', t: "Ask your institution's research office for the ethics forms, the meeting dates and the submission deadline." },
      { k: 'Write', t: "Write the participant information sheet and consent form in the participants' language." },
      { k: 'Write', t: 'Write the data protection plan: who sees identifiable data, where it is stored and when it is deleted.' },
      { k: 'Do', t: 'Submit the protocol, the data collection forms and the consent form together.' },
      { k: 'Check', t: "Answer the committee's questions quickly and keep the approval letter and its number." },
    ],
    rubric: [
      { c: 'You have an approval letter or written exemption with a reference number.', fix: 'Do not collect any data yet. Ask the committee when to expect a decision.' },
      { c: "The consent form is in plain language and the participants' language.", fix: 'Use short sentences, explain risks, that taking part is voluntary and how to withdraw.' },
      { c: 'You have a written data protection plan.', fix: 'Write who can see identifiable data, where it is kept, how it is coded and when it is destroyed.' },
      { c: 'You know how to report a change to the protocol.', fix: 'Keep a log of changes and send amendments to the committee before you apply them.' },
    ],
  },
  'journey/sampling': {
    weeks: [1, 2],
    ask: 'Do you have a calculated sample size and a written sampling plan?',
    must: [['journey/research-question', 'the sample size comes from the primary outcome']],
    plan: [
      { k: 'Write', t: 'Write who is eligible (inclusion and exclusion) and the list or place you will sample from.' },
      { k: 'Do', t: 'Choose the sampling method (random, consecutive or convenience) and write why.' },
      { k: 'Search', t: 'Find the expected proportion or effect size from a previous study.', q: '{topic} AND (prevalence OR incidence)', in: 'pubmed' },
      { k: 'Do', t: 'Calculate the number with the [sample size tool](@page:tools/sample-size).' },
      { k: 'Do', t: 'Add 10 to 20% for non-response and missing data, and check you can reach the number in time.' },
    ],
    rubric: [
      { c: 'Eligibility criteria and the sampling frame are written.', fix: 'List exactly who is eligible and where you will find them.' },
      { c: 'The sample size is calculated, with a source for every input.', fix: 'Use the sample size tool and cite where the expected proportion or effect came from.' },
      { c: 'You allowed for non-response or drop-out.', fix: 'Increase the number by the loss you expect, often 10 to 20%.' },
      { c: 'The number is reachable in your time.', fix: 'Estimate eligible people per week. If too few, add a site or extend the time.' },
    ],
  },
  'journey/data-collection-tools': {
    weeks: [1, 3],
    ask: 'Are your data collection forms or questionnaire ready and piloted?',
    must: [['journey/protocol', 'the form collects what the protocol defines']],
    plan: [
      { k: 'Search', t: 'Look for a validated questionnaire before writing your own.', q: '{topic} AND (questionnaire OR scale) AND (validation OR validity)', in: 'pubmed' },
      { k: 'Do', t: 'Build the form in a tool you can use offline, such as Google Forms, KoboToolbox or REDCap.' },
      { k: 'Write', t: 'Write a data dictionary: each variable, its code and its allowed values.' },
      { k: 'Do', t: 'Pilot it on 5 to 10 people like your sample and time it.' },
      { k: 'Check', t: 'Fix what confused people, then freeze version 1.' },
    ],
    rubric: [
      { c: 'You used a validated tool where one exists, and cite it.', fix: 'Search for a validated scale. If none fits, explain how you built and checked yours.' },
      { c: 'Each variable has a code and allowed values.', fix: 'Make a data dictionary table with names, codes and allowed values.' },
      { c: 'You piloted the form and changed it after.', fix: 'Pilot on 5 to 10 people and write down what confused them.' },
      { c: 'The form only collects what the protocol needs.', fix: 'Delete questions that do not match an objective.' },
    ],
  },
  'journey/data-gathering': {
    weeks: [4, 12],
    ask: 'Have you collected your data (or most of it)?',
    must: [
      ['journey/ethics', 'data collected before approval may not be usable or publishable'],
      ['journey/sampling', 'you need to know whom and how many to recruit'],
      ['journey/data-collection-tools', 'the forms should be piloted first'],
    ],
    plan: [
      { k: 'Check', t: 'Have the approval letter in hand before the first participant.' },
      { k: 'Do', t: 'Train everyone who collects data on the same script and form.' },
      { k: 'Do', t: 'Keep a recruitment log: approached, eligible, consented, completed.' },
      { k: 'Do', t: 'Check the data every week for impossible values and gaps.' },
      { k: 'Do', t: 'Back up to two places and keep names separate from the data.' },
    ],
    rubric: [
      { c: 'Data collection started after approval.', fix: 'Stop and tell your supervisor. Data collected before approval may not be usable.' },
      { c: 'You have a recruitment log.', fix: 'Rebuild it from your records now. You need it for the flow diagram.' },
      { c: 'The data are checked for errors regularly.', fix: 'Check ranges and missing values each week, not at the end.' },
      { c: 'Identifiable data are kept separate and backed up.', fix: 'Replace names with codes, keep the code key apart and back it all up.' },
    ],
  },
  'journey/data-analysis': {
    weeks: [2, 6],
    ask: 'Have you analysed your data?',
    must: [['journey/data-gathering', 'there is nothing to analyse yet']],
    plan: [
      { k: 'Do', t: 'Save the raw file untouched, then clean a copy: ranges, duplicates and missing values.' },
      { k: 'Do', t: 'Describe the sample in Table 1.' },
      { k: 'Do', t: 'Run the primary analysis exactly as the protocol says.' },
      { k: 'Write', t: 'Report each main result as an effect size with its 95% confidence interval.' },
      { k: 'Write', t: 'Save the code or a written list of steps so someone could repeat it.' },
    ],
    rubric: [
      { c: 'You kept the raw file and wrote down every cleaning step.', fix: 'Save the raw file read-only and list each change you made to the cleaned copy.' },
      { c: 'Table 1 describes the sample.', fix: 'Add counts and percentages or means and SDs for the main characteristics.' },
      { c: 'The primary analysis matches the protocol.', fix: 'Run the planned analysis first and label any other analysis as exploratory.' },
      { c: 'Results show effect sizes with confidence intervals, not only p-values.', fix: 'Add the effect and its 95% CI for every main result. The 2×2 tool gives them for simple tables.' },
      { c: 'Someone else could repeat the analysis from your notes or code.', fix: 'Write the steps or save the script next to the data.' },
    ],
  },
  'journey/interpretation': {
    weeks: [1, 2],
    ask: 'Have you interpreted your results, including the limitations?',
    must: [['journey/data-analysis', 'there are no results to interpret yet']],
    plan: [
      { k: 'Write', t: 'State the main finding in one sentence with its number and confidence interval.' },
      { k: 'Search', t: 'Find studies to compare with, and note why results differ.', q: '{topic}', in: 'pubmed' },
      { k: 'Write', t: 'List the limitations: bias, confounding, chance and who the results apply to.' },
      { k: 'Write', t: 'Say what it means for practice or research, without going beyond the data.' },
      { k: 'Ask', t: 'Talk it through with your supervisor before writing the discussion.' },
    ],
    rubric: [
      { c: 'The main finding is stated with its size and precision.', fix: 'Write it as "X was N (95% CI a to b)", not only "significant".' },
      { c: 'You compared it with previous studies and explained differences.', fix: 'Pick the three closest studies and say why results might differ.' },
      { c: 'Limitations are named with the direction they push the result.', fix: 'For each bias, say whether it likely made the effect bigger or smaller.' },
      { c: 'The conclusion does not claim more than the design allows.', fix: 'Replace "causes" with "is associated with" unless the design is a trial.' },
    ],
  },
  'journey/writing': {
    weeks: [3, 6],
    ask: 'Do you have a full first draft of the paper?',
    must: [['journey/data-analysis', 'methods and results come from the analysis']],
    plan: [
      { k: 'Search', t: 'Open the reporting checklist for your design.', url: UK.equator, label: 'EQUATOR Network' },
      { k: 'Do', t: 'Make the tables and figures first.' },
      { k: 'Write', t: 'Write Methods and Results, then Discussion, Introduction and the abstract last.' },
      { k: 'Do', t: 'Agree the author order in writing (see the authorship template).' },
      { k: 'Check', t: 'Go through the reporting checklist item by item and send the draft to all co-authors.' },
    ],
    rubric: [
      { c: 'The draft covers every item of the reporting guideline.', fix: 'Fill the checklist with the page number of each item and add what is missing.' },
      { c: 'Numbers in the abstract match the results.', fix: 'Check each abstract number against the tables.' },
      { c: 'Every reference was read and supports its sentence.', fix: 'Open each cited paper and confirm it says what you claim.' },
      { c: 'Authorship is agreed in writing and all co-authors read the draft.', fix: 'Use the authorship template and send the draft to everyone with a deadline.' },
    ],
  },
  'journey/journal-submission': {
    weeks: [1, 2],
    ask: 'Have you chosen a journal and submitted the paper?',
    must: [['journey/writing', 'there is no manuscript yet']],
    plan: [
      { k: 'Search', t: 'See which journals published the papers most like yours.', q: '{topic}', in: 'pubmed' },
      { k: 'Check', t: 'Check the journal is genuine and indexed, and what it charges.', url: UK.tcs, label: 'Think. Check. Submit.' },
      { k: 'Do', t: "Format the manuscript to the journal's instructions for authors." },
      { k: 'Write', t: 'Write a short cover letter (see the cover letter template).' },
      { k: 'Do', t: 'Submit, and save the confirmation email and manuscript number.' },
    ],
    rubric: [
      { c: 'The journal publishes this kind of study and is indexed.', fix: 'Pick from the journals that published similar papers and check its indexing.' },
      { c: 'You checked it is not a predatory journal and know the fees.', fix: 'Use the Think. Check. Submit. checklist and DOAJ before you send anything.' },
      { c: 'The manuscript follows the author instructions.', fix: 'Check word limits, reference style, figures and required statements.' },
      { c: 'All co-authors approved the final version.', fix: 'Get a written OK from every author before you submit.' },
    ],
  },
  'journey/peer-review': {
    weeks: [2, 8],
    ask: 'Have you received and answered the reviewer comments?',
    must: [['journey/journal-submission', 'reviews come after submission']],
    plan: [
      { k: 'Do', t: 'Read every comment, then wait a day before answering.' },
      { k: 'Write', t: 'Put each comment in a table with your reply and the change you made (see the response template).' },
      { k: 'Do', t: 'Make the changes and mark them in the manuscript.' },
      { k: 'Ask', t: 'Share the replies with co-authors before resubmitting.' },
      { k: 'Do', t: 'Resubmit before the deadline the editor gave.' },
    ],
    rubric: [
      { c: 'Every comment has a reply.', fix: 'Number all comments and check none is skipped.' },
      { c: 'Each reply says what changed and where.', fix: 'Add the page and line of each change.' },
      { c: 'Disagreements are polite and backed by evidence.', fix: 'Thank the reviewer, give the reason and a reference.' },
      { c: 'Co-authors approved the revision.', fix: 'Send the revision and replies to all authors before resubmitting.' },
    ],
  },
  'journey/dissemination': {
    weeks: [1, 4],
    ask: 'Have you shared the work beyond the paper (talk, poster or summary)?',
    plan: [
      { k: 'Write', t: 'Write a plain-language summary for participants and the site (see the template).' },
      { k: 'Do', t: 'Present it at your department or a student conference.' },
      { k: 'Do', t: "Share the accepted version where the journal's policy allows it." },
      { k: 'Search', t: 'Add the paper to your ORCID record.', url: UK.orcid, label: 'ORCID' },
      { k: 'Do', t: 'Tell the people who helped, and list next questions for a follow-up study.' },
    ],
    rubric: [
      { c: 'Participants or the site got a plain-language summary.', fix: 'Use the plain summary template and send it to the site lead.' },
      { c: 'You presented it at least once.', fix: 'Ask your supervisor for a department meeting slot or a student conference.' },
      { c: 'Your ORCID and CV list it.', fix: 'Add it to ORCID now so it is linked to your name.' },
    ],
  },

  // ------------------------------------------------------------------ systematic review
  'systematic-review/question': {
    weeks: [1, 2],
    ask: 'Do you have a review question and eligibility criteria, and know no recent review answers it?',
    plan: [
      { k: 'Search', t: 'Look for existing systematic reviews on your topic.', q: '{topic} AND systematic[sb]', in: 'pubmed' },
      { k: 'Search', t: 'Check PROSPERO for reviews already under way.', url: UK.prospero, label: 'PROSPERO' },
      { k: 'Write', t: 'Write the question with PICOS (including the study designs you will include).' },
      { k: 'Write', t: 'Write the inclusion and exclusion criteria.' },
      { k: 'Ask', t: 'Check the question with your supervisor and, if you can, a librarian.' },
    ],
    rubric: [
      { c: 'No recent review answers the same question, or you say why a new one is needed.', fix: 'Search PubMed and PROSPERO and write what your review adds.' },
      { c: 'PICOS is complete, including eligible study designs.', fix: 'Add the missing element, especially which designs count.' },
      { c: 'Eligibility criteria are specific enough for two people to agree.', fix: 'Test them on five abstracts with a colleague and fix any disagreement.' },
    ],
  },
  'systematic-review/protocol': {
    weeks: [2, 4],
    ask: 'Is your review protocol written and registered on PROSPERO?',
    must: [['systematic-review/question', 'the protocol is built on the question']],
    plan: [
      { k: 'Write', t: 'Write the protocol following PRISMA-P headings.' },
      { k: 'Write', t: 'Fix in advance: databases, screening method, risk-of-bias tool and the synthesis plan.' },
      { k: 'Search', t: 'Register on PROSPERO before you start screening.', url: UK.prospero, label: 'PROSPERO' },
      { k: 'Do', t: 'Plan the dates with the [timeline planner](@page:tools/timeline).' },
    ],
    rubric: [
      { c: 'The protocol covers the PRISMA-P items.', fix: 'Go through PRISMA-P and add the missing items.' },
      { c: 'Outcomes and the synthesis plan are fixed in advance.', fix: 'Name the primary outcome and say when you would or would not pool results.' },
      { c: 'It is registered before screening started.', fix: 'Register now and report the date honestly if screening already began.' },
    ],
  },
  'systematic-review/search': {
    weeks: [2, 4],
    ask: 'Have you run the full search in at least two databases and removed duplicates?',
    must: [['systematic-review/protocol', 'the search should follow the registered plan']],
    plan: [
      { k: 'Search', t: 'Find MeSH terms and synonyms for each concept block.', url: UK.mesh, label: 'MeSH browser' },
      { k: 'Search', t: 'Build and test the PubMed search string.', q: '{topic}[mh] OR {topic}[tiab]', in: 'pubmed' },
      { k: 'Do', t: 'Translate it for a second database (Embase, Scopus or Web of Science) and run both on the same day.' },
      { k: 'Search', t: 'Search grey literature and trial registries.', url: UK.ctgov, label: 'ClinicalTrials.gov' },
      { k: 'Do', t: 'Export everything, remove duplicates and record the numbers for the flow diagram.' },
    ],
    rubric: [
      { c: 'At least two databases plus grey literature were searched.', fix: 'Add a second database and a trial registry.' },
      { c: 'The full search strings and dates are saved.', fix: 'Save each string exactly as run, with the date and number of results.' },
      { c: 'The search was checked by a librarian or a second person.', fix: 'Ask a librarian to check it with the PRESS checklist.' },
      { c: 'Duplicates are removed and counts recorded.', fix: 'Use your reference manager or Rayyan to deduplicate and note the counts.' },
    ],
  },
  'systematic-review/screening': {
    weeks: [2, 6],
    ask: 'Have you screened all titles, abstracts and full texts?',
    must: [['systematic-review/search', 'there are no records to screen yet']],
    plan: [
      { k: 'Do', t: 'Pilot the criteria on 50 records with a second reviewer and fix disagreements.' },
      { k: 'Do', t: 'Screen titles and abstracts in pairs, independently.' },
      { k: 'Do', t: 'Get the full texts and screen them in pairs, recording the reason for each exclusion.' },
      { k: 'Do', t: 'Draw the flow with the [PRISMA flow tool](@page:tools/prisma-flow).' },
    ],
    rubric: [
      { c: 'Two people screened independently.', fix: 'Have a second reviewer screen at least the full texts and resolve conflicts.' },
      { c: 'Each full-text exclusion has a reason.', fix: 'Record one reason per excluded full text for the flow diagram.' },
      { c: 'The PRISMA flow diagram adds up.', fix: 'Check that every box sums correctly in the PRISMA tool.' },
    ],
  },
  'systematic-review/extraction': {
    weeks: [2, 4],
    ask: 'Have you extracted the data from all included studies?',
    must: [['systematic-review/screening', 'you need the final list of studies']],
    plan: [
      { k: 'Do', t: 'Build the extraction form from your protocol and pilot it on three studies.' },
      { k: 'Do', t: 'Extract in pairs, or have a second person check every entry.' },
      { k: 'Do', t: 'Email authors for missing data and record who replied.' },
      { k: 'Check', t: 'Look for duplicate reports of the same study (same trial registration, authors and dates) and link them so no patients are counted twice.' },
      { k: 'Check', t: 'Compare the two extractions, resolve every difference and keep a log of what changed.' },
    ],
    rubric: [
      { c: 'The form was piloted before full extraction.', fix: 'Try it on three studies and adjust it.' },
      { c: 'A second person extracted or checked the data.', fix: 'Ask a co-author to double-check at least the outcome data.' },
      { c: 'Missing data were requested from authors.', fix: 'Email the corresponding authors and note the replies.' },
    ],
  },
  'systematic-review/risk-of-bias': {
    weeks: [1, 3],
    ask: 'Have you assessed the risk of bias of every included study?',
    must: [['systematic-review/screening', 'you need the final list of studies']],
    plan: [
      { k: 'Do', t: 'Pick the tool for each design: RoB 2 for trials, ROBINS-I or Newcastle-Ottawa for observational studies.' },
      { k: 'Do', t: 'Assess each study in pairs, independently, and resolve disagreements.' },
      { k: 'Do', t: 'Make the summary chart with the [risk-of-bias tool](@page:tools/risk-of-bias).' },
      { k: 'Write', t: 'Write one sentence of support for every domain judgement, quoting the paper where you can.' },
      { k: 'Check', t: 'Plan how risk of bias will feed the synthesis, for example a sensitivity analysis without the high-risk studies.' },
    ],
    rubric: [
      { c: 'The tool matches the study design.', fix: 'Use RoB 2 for randomised trials and a non-randomised tool for the rest.' },
      { c: 'Two people assessed every study.', fix: 'Have a second assessor rate all studies and record agreement.' },
      { c: 'Each judgement has a short reason.', fix: 'Add one sentence of support for every domain rated.' },
    ],
  },
  'systematic-review/synthesis': {
    weeks: [2, 4],
    ask: 'Have you synthesised the results (meta-analysis or structured narrative)?',
    must: [['systematic-review/extraction', 'there are no data to combine yet'], ['systematic-review/risk-of-bias', 'you need it to judge which studies to trust']],
    plan: [
      { k: 'Do', t: 'Decide whether pooling makes sense: similar populations, interventions and outcomes.' },
      { k: 'Do', t: 'Pick the effect measure and the model, as fixed in the protocol.' },
      { k: 'Do', t: 'Look at heterogeneity and run the planned sensitivity analyses.' },
      { k: 'Write', t: 'If you cannot pool, use a structured narrative synthesis and say why.' },
    ],
    rubric: [
      { c: 'The decision to pool or not is justified.', fix: 'Write why the studies are, or are not, similar enough to combine.' },
      { c: 'Heterogeneity is explored, not only reported.', fix: 'Run the planned subgroup or sensitivity analyses and describe them.' },
      { c: 'The analysis follows the protocol, with changes reported.', fix: 'List any change from the protocol and the reason.' },
    ],
  },
  'systematic-review/certainty': {
    weeks: [1, 2],
    ask: 'Have you rated the certainty of the evidence with GRADE?',
    must: [['systematic-review/synthesis', 'GRADE rates the pooled results']],
    plan: [
      { k: 'Do', t: 'Rate each main outcome with GRADE: risk of bias, inconsistency, indirectness, imprecision and publication bias.' },
      { k: 'Write', t: 'Make a summary of findings table.' },
      { k: 'Write', t: 'Use the certainty level in every conclusion.' },
      { k: 'Check', t: 'Have a second reviewer check each rating and note where you disagreed.' },
    ],
    rubric: [
      { c: 'Each main outcome has a GRADE rating with reasons.', fix: 'Rate every main outcome and give a reason for each downgrade.' },
      { c: 'There is a summary of findings table.', fix: 'Build one row per outcome with effect, number of studies and certainty.' },
      { c: 'The conclusions use wording that matches the certainty.', fix: 'Say "probably" for moderate and "may" for low certainty, and avoid firm claims from low or very low evidence.' },
    ],
  },
  'systematic-review/reporting': {
    weeks: [3, 6],
    ask: 'Do you have a full draft written to PRISMA 2020?',
    must: [['systematic-review/synthesis', 'there are no results to report yet']],
    plan: [
      { k: 'Search', t: 'Open the PRISMA 2020 checklist.', url: UK.equator, label: 'EQUATOR Network' },
      { k: 'Write', t: 'Write each section, with the flow diagram and the summary of findings table.' },
      { k: 'Check', t: 'Fill the checklist with the page number of every item.' },
      { k: 'Do', t: 'Pick a journal and submit, as in the [submission step](@journey:journal-submission).' },
    ],
    rubric: [
      { c: 'Every PRISMA 2020 item is reported.', fix: 'Go through the checklist and add each missing item.' },
      { c: 'The flow diagram and the text give the same numbers.', fix: 'Check each count in the text against the diagram.' },
      { c: 'Conclusions match the certainty of the evidence.', fix: 'Soften any conclusion based on low-certainty evidence.' },
    ],
  },
};
