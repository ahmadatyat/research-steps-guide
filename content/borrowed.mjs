// Features inspired by four similar sites (see similarSites at the end). Only the ideas were taken.
// Every word below is written for this site; nothing is copied from those sites.

// ---------- 1. Evidence pyramid (idea: Study Design 101, GWU Himmelfarb Library) ----------
// Tiers from the top. A common teaching picture for questions about treatments and causes, not a rule.
export const pyramid = {
  tiers: [
    { name: 'Systematic reviews and meta-analyses', short: 'Reviews of studies', designs: ['systematic-review', 'umbrella-review'] },
    { name: 'Randomized controlled trials', short: 'Randomized trials', designs: ['rct'] },
    { name: 'Non-randomized intervention studies', short: 'Non-randomized trials', designs: ['quasi-experimental'] },
    { name: 'Cohort studies', short: 'Cohort studies', designs: ['cohort'] },
    { name: 'Case-control studies', short: 'Case-control studies', designs: ['case-control'] },
    { name: 'Cross-sectional and ecological studies', short: 'Cross-sectional studies', designs: ['cross-sectional', 'ecological'] },
    { name: 'Case series and case reports', short: 'Case series and reports', designs: ['case-series', 'case-report'] },
    { name: 'Expert opinion and background reading', short: 'Expert opinion', designs: [] },
  ],
  // Designs that answer other kinds of question, so they do not sit on this pyramid.
  off: [
    { design: 'diagnostic-accuracy', why: 'Tests have their own ladder of evidence: a cross-sectional comparison against a reference standard in the right patients is the core design.' },
    { design: 'prediction-model', why: 'Judged by how well the model predicts in new patients (validation), not by a place on the pyramid.' },
    { design: 'qualitative', why: 'Answers "how" and "why" questions about experience. It is judged by its own quality criteria.' },
    { design: 'mixed-methods', why: 'Combines numbers and experience, so each part is judged by its own standard.' },
    { design: 'economic-evaluation', why: 'Asks whether an option is worth its cost. It draws its effect sizes from the studies above.' },
    { design: 'scoping-review', why: 'Maps what has been studied. It does not judge the size of an effect.' },
    { design: 'clinical-audit', why: 'Checks local care against a standard. It improves care rather than producing general evidence.' },
  ],
  beginner: [
    'Higher usually means less risk of bias for questions about whether a treatment works or what causes a disease.',
    'Higher also means rarer: there are far more case reports than systematic reviews.',
    'A well-run study low on the pyramid can be more trustworthy than a poorly run one higher up. Read the methods, not only the label.',
  ],
  pro: [
    'A teaching heuristic for intervention and aetiology questions only. GRADE rates the body of evidence per outcome, starting randomized evidence high and observational evidence low, then moves it for risk of bias, inconsistency, indirectness, imprecision and publication bias, or up for large effects and dose-response.',
    'Placing systematic reviews at the apex assumes their included studies are sound; many modern versions show reviews as a lens over the pyramid instead.',
  ],
};

// ---------- 2. Self-test questions on each design page (idea: Study Design 101's self-tests) ----------
// Each: q, options, a (index of the right option), why (feedback shown after answering).
export const selfTests = {
  'systematic-review': [
    { q: 'What makes a review "systematic"?', options: ['It includes only randomized trials', 'It follows a pre-planned, reproducible method to find, select and appraise studies', 'It always pools results in a meta-analysis', 'It is written by more than one author'], a: 1, why: 'The method is planned in advance and written down so others could repeat it. Pooling is optional, and any design can be included.' },
    { q: 'When should you register a systematic review protocol on PROSPERO?', options: ['After the meta-analysis', 'After screening, once you know how many studies you have', 'Before screening starts', 'Only if a journal asks'], a: 2, why: 'Registering before screening shows that the methods were fixed before you saw the studies.' },
  ],
  'scoping-review': [
    { q: 'Which question suits a scoping review best?', options: ['Does drug A lower blood pressure more than drug B?', 'What has been studied about telemedicine in rural surgery, and where are the gaps?', 'How accurate is a rapid test for malaria?', 'Is smoking linked to bladder cancer?'], a: 1, why: 'Scoping reviews map a field. Questions about the size of an effect suit a systematic review.' },
    { q: 'Which reporting guideline fits a scoping review?', options: ['CONSORT', 'STROBE', 'PRISMA-ScR', 'CHEERS'], a: 2, why: 'PRISMA-ScR is the PRISMA extension written for scoping reviews.' },
  ],
  rct: [
    { q: 'What is the main reason to randomize?', options: ['To make recruitment faster', 'So that known and unknown factors are balanced between groups on average', 'So participants know which group they are in', 'To avoid needing ethics approval'], a: 1, why: 'Chance allocation balances confounders on average, including ones you cannot measure.' },
    { q: 'Allocation concealment means:', options: ['Participants do not know which treatment they get', 'The analyst does not know the group labels', 'Whoever enrols a participant cannot know or change the next allocation', 'The results are hidden until publication'], a: 2, why: 'Concealment protects the randomization at the moment of enrolment. Blinding is a different thing and comes after.' },
  ],
  'quasi-experimental': [
    { q: 'What makes a study quasi-experimental?', options: ['There is no comparison group at all', 'The researchers assign the intervention, but not by randomization', 'It uses only qualitative data', 'Participants choose their own outcome'], a: 1, why: 'The team still decides who gets the intervention, but without chance allocation.' },
    { q: 'Which design strengthens a before-and-after study the most?', options: ['A larger sample in the same single group', 'Measuring at many time points before and after (interrupted time series)', 'Asking participants whether they improved', 'Dropping the "before" measurement'], a: 1, why: 'Several points before and after show the trend the intervention interrupts, which a single before-after pair cannot.' },
  ],
  cohort: [
    { q: 'A cohort study starts from:', options: ['People who already have the outcome', 'People grouped by exposure, followed to see who develops the outcome', 'A random allocation to treatment', 'Published studies'], a: 1, why: 'Cohorts move from exposure to outcome. Starting from the outcome is a case-control design.' },
    { q: 'Which measure can a cohort study give that a case-control study cannot?', options: ['Odds ratio', 'Incidence (risk) in each exposure group', 'A p-value', 'A confidence interval'], a: 1, why: 'Because you follow everyone from the start, you can count new cases and calculate risk and the risk ratio.' },
  ],
  'case-control': [
    { q: 'Case-control studies are especially useful when:', options: ['The outcome is rare', 'You want to measure incidence', 'You need to randomize', 'The exposure is rare and the outcome is common'], a: 0, why: 'Starting from people who already have a rare outcome is far more efficient than waiting for it to appear in a cohort.' },
    { q: 'How should controls be chosen?', options: ['From the same population that gave rise to the cases, regardless of their exposure', 'Only from hospital staff', 'From people known to be unexposed', 'From the cases\' family members only'], a: 0, why: 'Controls should represent the exposure in the population the cases came from. Choosing them by exposure biases the result.' },
  ],
  'cross-sectional': [
    { q: 'What is the main limit of a cross-sectional study?', options: ['It cannot measure prevalence', 'Exposure and outcome are measured at the same time, so you often cannot tell which came first', 'It always needs thousands of participants', 'It cannot use questionnaires'], a: 1, why: 'Measuring both at one point in time leaves the order of events, and so cause, uncertain.' },
    { q: 'The natural measure from a cross-sectional survey is:', options: ['Incidence', 'Prevalence', 'Hazard ratio', 'Number needed to treat'], a: 1, why: 'A snapshot counts existing cases, which is prevalence.' },
  ],
  'case-report': [
    { q: 'Which is a good reason to write a case report?', options: ['To prove a treatment works', 'To describe a new, rare or unexpected finding that others should know about', 'To estimate how common a disease is', 'To compare two drugs'], a: 1, why: 'One patient cannot prove effectiveness or frequency, but can alert others to something new.' },
    { q: 'What do most journals require before publishing a case report?', options: ['A sample size calculation', 'The patient\'s written consent', 'A control group', 'Registration on PROSPERO'], a: 1, why: 'Patient consent to publication is a standard requirement, and the CARE guideline covers what to report.' },
  ],
  'case-series': [
    { q: 'What separates a case series from a cohort study?', options: ['A case series has more patients', 'A case series has no comparison group and is usually selected by outcome or treatment', 'A case series is always prospective', 'There is no difference'], a: 1, why: 'Without a comparison group, a case series describes; it cannot test whether an exposure changes risk.' },
    { q: 'Which helps a case series most?', options: ['Including only the best outcomes', 'Consecutive inclusion of all eligible patients', 'Leaving out patients lost to follow-up without saying so', 'Mixing several different conditions'], a: 1, why: 'Taking every eligible patient in order reduces selection bias.' },
  ],
  'diagnostic-accuracy': [
    { q: 'Sensitivity is the proportion of:', options: ['People with a positive test who have the disease', 'People with the disease who test positive', 'People without the disease who test negative', 'All people who test positive'], a: 1, why: 'Sensitivity is counted among people who have the disease. The first option is the positive predictive value.' },
    { q: 'Why does the predictive value of a test change between settings?', options: ['Sensitivity changes every time', 'It depends on how common the disease is in the people tested', 'Because of the reference standard\'s cost', 'It never changes'], a: 1, why: 'With the same sensitivity and specificity, PPV falls as prevalence falls. Try it in the 2×2 table tool.' },
  ],
  'prediction-model': [
    { q: 'What is external validation of a prediction model?', options: ['Checking it in the same data it was built on', 'Testing it in new patients from another time or place', 'Asking experts if it looks reasonable', 'Adding more predictors'], a: 1, why: 'Models usually perform worse in new data. External validation shows how well it travels.' },
    { q: 'Calibration describes:', options: ['How well the model separates people with and without the outcome', 'How close predicted risks are to observed risks', 'How many predictors the model has', 'The model\'s p-value'], a: 1, why: 'Discrimination is about ranking (the C statistic). Calibration is about whether a predicted 20% really means 20%.' },
  ],
  qualitative: [
    { q: 'How is the sample size usually decided in qualitative research?', options: ['A power calculation', 'By the depth of data needed to answer the question, often judged as the analysis goes on', 'Always 1,000 participants', 'By random sampling'], a: 1, why: 'Qualitative studies sample for richness and relevance, not for statistical power.' },
    { q: 'Which reporting guideline fits interview and focus group studies?', options: ['COREQ', 'CONSORT', 'PRISMA', 'STARD'], a: 0, why: 'COREQ was written for interviews and focus groups; SRQR covers qualitative research more broadly.' },
  ],
  'clinical-audit': [
    { q: 'What does a clinical audit compare?', options: ['Two new treatments', 'Current local practice against an agreed standard', 'Patients with and without a disease', 'Results of published studies'], a: 1, why: 'Audit measures care against a standard, changes something, then measures again.' },
    { q: 'What closes the audit cycle?', options: ['Publishing a paper', 'Re-auditing after making a change', 'Getting a grant', 'Writing a protocol'], a: 1, why: 'The cycle is only complete when you measure again to see whether the change worked.' },
  ],
  'umbrella-review': [
    { q: 'What are the units of analysis in an umbrella review?', options: ['Individual patients', 'Primary studies', 'Systematic reviews', 'Clinical guidelines only'], a: 2, why: 'An umbrella review brings together existing systematic reviews on related questions.' },
    { q: 'Which problem is specific to umbrella reviews?', options: ['Recall bias', 'The same primary study appearing in several included reviews (overlap)', 'Loss to follow-up', 'Contamination between trial arms'], a: 1, why: 'Overlap can count the same evidence twice, so it should be measured and handled.' },
  ],
  ecological: [
    { q: 'What is the unit of analysis in an ecological study?', options: ['Individual patients', 'Groups, such as countries, regions or years', 'Cells in a laboratory', 'Published reviews'], a: 1, why: 'Ecological studies use group-level data only.' },
    { q: 'The ecological fallacy is:', options: ['Assuming a link seen between groups also holds for individuals', 'Measuring the outcome twice', 'Using too small a sample', 'Randomizing whole regions'], a: 0, why: 'A pattern across countries may not hold for the people inside them.' },
  ],
  'mixed-methods': [
    { q: 'What makes a study mixed methods rather than two studies side by side?', options: ['Using two questionnaires', 'Deliberately integrating the numeric and the qualitative parts to answer the question', 'Having two authors', 'Collecting data at two sites'], a: 1, why: 'Integration, through design, analysis or interpretation, is the defining feature.' },
    { q: 'In an explanatory sequential design:', options: ['Interviews come first, then a survey', 'A survey comes first, then interviews explain its results', 'Both are collected at the same time', 'There is no qualitative part'], a: 1, why: 'Numbers first, then interviews to explain them. The reverse order is exploratory sequential.' },
  ],
  'economic-evaluation': [
    { q: 'An incremental cost-effectiveness ratio (ICER) is:', options: ['Total cost divided by total patients', 'Extra cost divided by extra health gain of one option over another', 'The price of a drug', 'The number needed to treat'], a: 1, why: 'The ICER compares two options: how much more you pay for each extra unit of benefit, such as one QALY.' },
    { q: 'Which guideline covers reporting of health economic evaluations?', options: ['CHEERS', 'STROBE', 'COREQ', 'TRIPOD'], a: 0, why: 'CHEERS is the reporting standard for health economic evaluations.' },
  ],
};

// ---------- 3. Find published studies of each design in PubMed (idea: Study Design 101's "Finding specific study types") ----------
// [pt] = publication type, [mh] = MeSH heading, [tiab] = words in title or abstract.
export const pubmedFilters = {
  'systematic-review': { f: '(systematic review[pt] OR meta-analysis[pt])', note: 'Publication types that PubMed indexers add.' },
  'scoping-review': { f: '"scoping review"[tiab]', note: 'Searches the words, so it also finds papers that only mention scoping reviews.' },
  rct: { f: 'randomized controlled trial[pt]', note: 'A publication type that PubMed indexers add.' },
  'quasi-experimental': { f: '("quasi-experimental"[tiab] OR "interrupted time series"[tiab] OR "controlled before-after"[tiab])', note: 'PubMed has no single label for these, so this searches the words.' },
  cohort: { f: 'cohort studies[mh]', note: 'The MeSH heading for cohort designs.' },
  'case-control': { f: 'case-control studies[mh]', note: 'The MeSH heading for case-control designs.' },
  'cross-sectional': { f: 'cross-sectional studies[mh]', note: 'The MeSH heading for cross-sectional designs.' },
  'case-report': { f: 'case reports[pt]', note: 'A publication type that PubMed indexers add.' },
  'case-series': { f: '("case series"[tiab] OR case reports[pt])', note: 'PubMed has no separate label for case series, so this adds the words to the case report type.' },
  'diagnostic-accuracy': { f: 'sensitivity and specificity[mh]', note: 'The MeSH heading most diagnostic accuracy studies get.' },
  'prediction-model': { f: '("prediction model"[tiab] OR "prognostic model"[tiab] OR "risk score"[tiab])', note: 'Searches the words.' },
  qualitative: { f: 'qualitative research[mh]', note: 'The MeSH heading for qualitative research.' },
  'clinical-audit': { f: 'clinical audit[mh]', note: 'The MeSH heading for clinical audit.' },
  'umbrella-review': { f: '("umbrella review"[tiab] OR "overview of reviews"[tiab] OR "overview of systematic reviews"[tiab])', note: 'Searches the words.' },
  ecological: { f: '("ecological study"[tiab] OR "ecological analysis"[tiab])', note: 'Searches the words.' },
  'mixed-methods': { f: '"mixed methods"[tiab]', note: 'Searches the words.' },
  'economic-evaluation': { f: '(cost-benefit analysis[mh] OR "cost-effectiveness"[tiab])', note: 'A MeSH heading plus the words.' },
};

// ---------- 4. Phases of the research journey (idea: Stellenbosch University's undergraduate research roadmap) ----------
// Each phase covers a run of journey steps, by step number (1-based, inclusive).
export const phases = [
  { name: 'Explore', from: 1, to: 2, d: 'Find a question worth asking and learn what is already known.', milestone: 'A focused question and a one-page summary of the literature.' },
  { name: 'Plan and get approval', from: 3, to: 7, d: 'Choose the design, write the protocol, get ethics approval and prepare your sample and tools.', milestone: 'Ethics approval, a sample size and piloted data collection tools.' },
  { name: 'Collect and analyse', from: 8, to: 10, d: 'Gather the data, analyse it as planned and work out what it means.', milestone: 'A clean dataset and results you can explain.' },
  { name: 'Write and publish', from: 11, to: 13, d: 'Write the paper, choose a journal and answer the reviewers.', milestone: 'An accepted paper.' },
  { name: 'Share', from: 14, to: 14, d: 'Present, publish openly where you can and tell the people who took part.', milestone: 'Your findings in front of the people who need them.' },
];

// ---------- 5. Timeline planner weights (idea: the Stellenbosch roadmap's research timeline) ----------
// Rough relative effort for each step, in weeks for a typical one-year student project. A starting point only.
export const timelineWeights = {
  journey: { 'research-question': 3, 'literature-review': 4, 'study-design': 2, protocol: 4, ethics: 6, sampling: 2, 'data-collection-tools': 3, 'data-gathering': 8, 'data-analysis': 4, interpretation: 2, writing: 6, 'journal-submission': 2, 'peer-review': 6, dissemination: 2 },
  'systematic-review': { question: 2, protocol: 3, search: 3, screening: 6, extraction: 4, 'risk-of-bias': 3, synthesis: 4, certainty: 2, reporting: 5 },
};

// ---------- 6. Templates (idea: the Stellenbosch roadmap's proposal, budget and response-to-reviewers templates) ----------
// Plain text so they paste anywhere. [Square brackets] mark what to fill in.
export const templates = [
  {
    id: 'supervisor-email', name: 'First email to a possible supervisor', steps: ['journey/research-question'],
    when: 'You have an idea and want someone experienced to guide you.',
    tips: ['Keep it under 150 words.', 'Show you have read one or two of their papers.', 'Ask for a short meeting, not a commitment.'],
    text: `Subject: [Your year] student interested in research on [topic]

Dear Dr [Name],

I am a [year] student at [school]. I am interested in [topic], and I read your paper on [paper topic, year], which made me curious about [one specific point].

I would like to do a small project on [your question in one line]. I have [what you have done: a short literature search / a rough plan], and I can give about [hours] hours a week until [month].

Would you have 15 minutes in the next two weeks to talk about whether this could work and whether you could supervise it?

Thank you for your time.

[Your name]
[Phone or student email]`,
  },
  {
    id: 'authorship-agreement', name: 'Authorship and roles agreement', steps: ['journey/protocol', 'journey/dissemination'],
    when: 'At the first team meeting, before any work starts.',
    tips: ['Agree the order now and revisit it if roles change.', 'Use the CRediT role names so contributions are clear.'],
    text: `Project: [title]
Date agreed: [date]

Name | Role (CRediT) | Main tasks | Planned author position
[Name] | Conceptualization, Methodology | [tasks] | First
[Name] | Data curation, Investigation | [tasks] | [position]
[Name] | Formal analysis | [tasks] | [position]
[Name] | Supervision, Writing – review and editing | [tasks] | Last

Everyone listed must meet the ICMJE authorship criteria. Others who help are named in the acknowledgements.
We will review this agreement at [milestone, e.g. end of data collection].`,
  },
  {
    id: 'budget', name: 'Simple study budget', steps: ['journey/protocol'],
    when: 'Writing the protocol or applying for a small grant.',
    tips: ['Write "0" for items you get free, so reviewers see you thought about them.', 'Ask your institution which items are allowed.'],
    text: `Item | Unit cost | Quantity | Total | Notes
Survey or data capture software | [ ] | [ ] | [ ] | [free institutional licence?]
Printing and consent forms | [ ] | [ ] | [ ] |
Participant reimbursement | [ ] | [ ] | [ ] | [check ethics rules]
Translation of questionnaire | [ ] | [ ] | [ ] |
Statistical software | [ ] | [ ] | [ ] |
Article processing charge | [ ] | 1 | [ ] | [waiver available?]
Conference registration | [ ] | [ ] | [ ] |
Total | | | [ ] |`,
  },
  {
    id: 'cover-letter', name: 'Cover letter to a journal', steps: ['journey/journal-submission'],
    when: 'Submitting the manuscript.',
    tips: ['Five short paragraphs at most.', 'Say why this journal\'s readers will care.'],
    text: `Dear Editor,

Please consider our manuscript, "[title]", for publication as a [article type] in [journal].

We [what you did in one sentence: design, setting, participants]. We found that [main finding with its key number].

This matters to your readers because [one or two sentences].

The study was approved by [committee] (approval number [number]). The manuscript has not been published and is not under consideration elsewhere. All authors approved the submission. We report [funding] and [conflicts of interest].

Yours sincerely,
[Corresponding author, affiliation, email]`,
  },
  {
    id: 'response-to-reviewers', name: 'Response to reviewers', steps: ['journey/peer-review'],
    when: 'Revising after peer review.',
    tips: ['Answer every comment, even small ones.', 'Quote the changed text and say where it is.', 'Stay polite when you disagree, and give your reason.'],
    text: `Dear Editor,

Thank you for the opportunity to revise our manuscript "[title]". We thank the reviewers for their helpful comments. Our responses are below, and changes are highlighted in the revised manuscript.

Reviewer 1
Comment 1.1: [paste the comment]
Response: [Thank them. Say what you changed.]
Change: [Section, page and line], now reads: "[new text]".

Comment 1.2: [paste the comment]
Response: [If you disagree: thank them, explain why, cite evidence, and say whether you added anything.]

Reviewer 2
Comment 2.1: ...

Yours sincerely,
[Corresponding author]`,
  },
  {
    id: 'plain-summary', name: 'Plain-language summary for participants', steps: ['journey/dissemination'],
    when: 'Sharing results with the people who took part.',
    tips: ['Aim for words a 12-year-old would understand.', 'One page.'],
    text: `What we studied
[One or two sentences.]

Who took part
[How many people, and who.]

What we found
[Two or three findings in everyday words, with simple numbers such as "about half".]

What this means
[What could change, and what we still do not know.]

Thank you
Thank you for taking part. If you have questions, contact [name, email].`,
  },
];

// ---------- 7. Practice: read a paper (idea: Duke TRECC's learning objective of spotting the question, outcome, hypothesis and design) ----------
// Both abstracts are made up for practice. They are not real studies.
export const practice = [
  {
    id: 'abstract-1', title: 'Abstract 1: text reminders and clinic attendance',
    abstract: 'Background: Missed follow-up appointments are common in our diabetes clinic. Objective: To test whether text-message reminders increase attendance. Methods: Adults with type 2 diabetes booked for follow-up at one clinic were randomly allocated by computer to receive a text reminder two days before the visit or usual care (no reminder). The primary outcome was attendance at the booked visit. We hypothesised that reminders would increase attendance. Results: Of 400 patients, 200 were allocated to each group. Attendance was 82% with reminders and 70% with usual care (risk ratio 1.17, 95% CI 1.05 to 1.31). Conclusion: Text reminders increased attendance.',
    questions: [
      { q: 'What is the research question?', options: ['How common is diabetes in the clinic?', 'Do text reminders, compared with no reminder, increase attendance in adults with type 2 diabetes?', 'Why do patients miss appointments?', 'Is HbA1c linked to attendance?'], a: 1, why: 'It names the population, intervention, comparison and outcome: a PICO question.' },
      { q: 'What is the primary outcome?', options: ['HbA1c', 'Attendance at the booked visit', 'Number of texts sent', 'Patient satisfaction'], a: 1, why: 'The methods say so directly. Everything else would be secondary.' },
      { q: 'What is the hypothesis?', options: ['Reminders would increase attendance', 'Reminders would reduce HbA1c', 'There is no hypothesis', 'Attendance would be 82%'], a: 0, why: 'The authors stated it before the results. 82% is a result, not a hypothesis.' },
      { q: 'What is the study design?', options: ['Cohort study', 'Cross-sectional study', 'Randomized controlled trial', 'Case-control study'], a: 2, why: 'The researchers assigned the reminders and did it at random.' },
    ],
  },
  {
    id: 'abstract-2', title: 'Abstract 2: night shifts and back pain in nurses',
    abstract: 'Background: Back pain is a leading cause of sick leave among nurses. Objective: To estimate the prevalence of back pain in the past month among hospital nurses and to examine its association with night-shift work. Methods: All nurses at two hospitals were invited to complete an anonymous questionnaire on one occasion, covering shift patterns, workload and back pain in the past month. Results: 512 of 700 nurses responded (73%). Back pain in the past month was reported by 54% (95% CI 50 to 58). Nurses working three or more night shifts a month were more likely to report it (adjusted odds ratio 1.6, 95% CI 1.1 to 2.3). Conclusion: Back pain is common, and night-shift work is associated with it.',
    questions: [
      { q: 'What is the primary research question?', options: ['Does a back-care programme reduce pain?', 'How common is back pain in the past month among hospital nurses?', 'Do nurses take more sick leave than doctors?', 'What causes night-shift work?'], a: 1, why: 'The first objective is a prevalence estimate. The night-shift link is the second aim.' },
      { q: 'What is the exposure for the second aim?', options: ['Back pain', 'Night-shift work', 'Response rate', 'Hospital size'], a: 1, why: 'Night-shift work is what may be linked to the outcome, back pain.' },
      { q: 'What is the study design?', options: ['Cohort study', 'Cross-sectional study', 'Case series', 'Randomized trial'], a: 1, why: 'Everything was measured once, at the same time, in one group.' },
      { q: 'Which conclusion fits this design?', options: ['Night shifts cause back pain', 'Night shifts are associated with back pain', 'Stopping night shifts will cure back pain', 'Back pain causes night-shift work'], a: 1, why: 'Measuring both at once cannot show which came first, so "associated with" is the honest wording.' },
    ],
  },
];

// ---------- The four sites these ideas came from ----------
export const similarSites = [
  {
    name: 'Study Design 101', by: 'Himmelfarb Health Sciences Library, George Washington University', url: 'https://guides.himmelfarb.gwu.edu/studydesign101',
    license: 'CC BY-NC 4.0 (stated on the site)',
    unique: 'A page per study design, an evidence pyramid that links the designs, two self-test questions per design, a formulas page and a guide to finding each study type.',
    built: 'An evidence pyramid on the study designs page with each design placed on it, two self-test questions on every design page, a 2×2 table calculator, and a PubMed filter on every design page.',
    reused: 'Ideas only. Its licence would allow non-commercial reuse with credit, but every question, filter and word here is written for this site.',
  },
  {
    name: 'Global Health Training Centre e-learning', by: 'The Global Health Network', url: 'https://globalhealthtrainingcentre.tghn.org/elearning/',
    license: 'All rights reserved (no open licence stated)',
    unique: 'Free courses split into modules with time estimates, quizzes with a pass mark, and a certificate when you pass.',
    built: 'A reading time on every step, a pass mark on the self-tests and the practice page, and a My progress page that shows steps done and tests passed in one place.',
    reused: 'Ideas only. No content reused. This site does not issue certificates, because nobody here checks who took the test.',
  },
  {
    name: 'Undergraduate research roadmap', by: 'Faculty of Medicine and Health Sciences, Stellenbosch University', url: 'https://www.su.ac.za/en/faculties/medicine/research/undergraduate-roadmap-research',
    license: 'All rights reserved',
    unique: 'Five phases from exploring an idea to sharing results, a research timeline, and templates for proposals, budgets and replies to reviewers.',
    built: 'Five phases on the research journey with a milestone for each, a timeline planner tool, and a templates page with six fill-in templates.',
    reused: 'Ideas only. No content reused. Its local rules, forms and funding are specific to that university, so they are left out.',
  },
  {
    name: 'Study design module, TRECC', by: 'Duke University', url: 'https://sites.duke.edu/trecc/study-design',
    license: 'All rights reserved',
    unique: 'Learning to spot the research question, primary outcome, hypothesis and design in a published article, and moving from a question to a hypothesis.',
    built: 'A practice page with two made-up abstracts to read and answer, and hypotheses added to the PICO question builder.',
    reused: 'Ideas only. No content reused. Its interviews and full course need a Duke login, so they are linked, not copied.',
  },
];
