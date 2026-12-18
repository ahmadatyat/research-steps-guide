export const site = {
  name: 'researchsteps.',
  wordmark: 'researchsteps',
  tagline: 'A clear guide to doing medical research',
  description: 'A clear, step-by-step guide to doing medical research: one page per step, with insights, tips, common mistakes and notes for every study design.',
  heroLede: 'A free guide that walks you from the first idea to a published paper. One page per step, each with one list of subtasks and a box for the work, plus tips, common mistakes and notes for every study design.',
  footerLine: 'A clear guide to medical research, one step at a time.',
  basePath: '/research-steps-guide/',
  disclaimer: 'researchsteps. is an independent educational guide. It does not replace your institution\'s ethics committee, your supervisor, a statistician or the official text of any reporting guideline. Reporting guidelines and tools named here belong to their authors.',

  designChooser: [
    { q: 'How common is a condition, behaviour or knowledge level right now?', a: '[Cross-sectional study](@design:cross-sectional) (including knowledge, attitude and practice surveys)' },
    { q: 'Does an exposure lead to an outcome over time?', a: '[Cohort study](@design:cohort), prospective or retrospective' },
    { q: 'What exposures are linked to a rare disease?', a: '[Case-control study](@design:case-control)' },
    { q: 'Does a treatment or intervention work better than another?', a: '[Randomized controlled trial](@design:rct); if you cannot randomize, a [quasi-experimental study](@design:quasi-experimental)' },
    { q: 'What does all the existing evidence say about a focused question?', a: '[Systematic review and meta-analysis](@design:systematic-review)' },
    { q: 'What has been studied on a broad topic, and where are the gaps?', a: '[Scoping review](@design:scoping-review)' },
    { q: 'How accurate is a test compared with the reference standard?', a: '[Diagnostic accuracy study](@design:diagnostic-accuracy)' },
    { q: 'Can we predict who will develop an outcome?', a: '[Prediction model study](@design:prediction-model)' },
    { q: 'What happened in one unusual patient, or a small group?', a: '[Case report](@design:case-report) or [case series](@design:case-series)' },
    { q: 'How do patients or staff experience something, and why?', a: '[Qualitative study](@design:qualitative)' },
    { q: 'Is our department meeting a known standard of care?', a: '[Clinical audit or quality improvement project](@design:clinical-audit)' },
    { q: 'Many systematic reviews already exist. What do they say together?', a: '[Umbrella review](@design:umbrella-review)' },
    { q: 'Do countries, regions or years with more of an exposure have more of a disease?', a: '[Ecological study](@design:ecological)' },
    { q: 'How much does something happen, and why?', a: '[Mixed methods study](@design:mixed-methods)' },
    { q: 'Is a new treatment or program worth its extra cost?', a: '[Health economic evaluation](@design:economic-evaluation)' },
  ],

  guidelineTips: [
    'Open the checklist **before** you collect data, not after you write. Many items (like how you handled missing data) cannot be fixed later.',
    'Most journals ask you to upload the completed checklist with page numbers. Keep a copy beside your draft and fill it in as you write.',
    'Reporting guidelines say what to **report**, not how to **do** the study. Use the design guides on this site and a methods textbook for the doing.',
    'Appraisal tools judge the **conduct** of a study. Read the tool for your design early, because reviewers will use it on your paper.',
    'Extensions exist for many special cases (cluster trials, pilot trials, abstracts, AI, harms). Search the EQUATOR Network before you start writing.',
  ],

  homeFaq: [
    { q: 'I have never done research. Where do I start?', a: 'Start at [step 00, setting up the team](@journey:team), then go to [step 01, the research question](@journey:research-question). Most first projects that fail do so because the question was too broad or not answerable with the time and data available.' },
    { q: 'Which study type should a medical student start with?', a: 'Common first projects are [cross-sectional surveys](@design:cross-sectional), [retrospective chart reviews](@design:cohort), [case reports](@design:case-report), [clinical audits](@design:clinical-audit) and [systematic reviews](@design:systematic-review). Pick the one your question and your supervisor\'s access to data allow, not the one that sounds most impressive.' },
    { q: 'Do I need ethics approval for a survey or chart review?', a: 'Usually yes. Most institutions require review by their ethics committee (IRB) for any research on people or their data, even when it is low risk. Only the committee can decide that a project is exempt. See the [ethics step](@journey:ethics).' },
    { q: 'Does a systematic review need ethics approval?', a: 'Usually not, because it uses published data. It does need a registered protocol, for example on PROSPERO. See the [systematic review pathway](@sr).' },
    { q: 'Is this guide enough to do a study alone?', a: 'No. It is a map. You still need a supervisor, your institution\'s rules and, for most analytic studies, advice from a statistician before you collect data.' },
  ],

  about: {
    title: 'A clear map for medical research.',
    paras: [
      'researchsteps. was built for medical students, research teams, residents, researchers and the doctors who supervise them. It explains each step of a research project on its own page, so a team can share a link to exactly the step they are on.',
      'The content follows widely used sources: the EQUATOR Network reporting guidelines (such as CONSORT, STROBE, PRISMA, STARD, COREQ and CARE), the Cochrane Handbook for Systematic Reviews of Interventions, the ICMJE Recommendations and the Declaration of Helsinki. Each page lists the references it draws on.',
      'Where a page gives a rule of thumb, it says so. Rules of thumb are starting points for a conversation with your supervisor or statistician, not fixed rules.',
    ],
    structure: [
      '**Subtasks**: one list of 6 to 10 things to do, in order. Each has a box for the work, an owner and a tick. The step is done when every subtask is ticked.',
      '**This step makes**: the one document you hold at the end of the step.',
      '**Why this step matters**: what goes wrong when the step is skipped.',
      '**Insights**, **tips** and **common mistakes**: practical advice from how research usually goes.',
      '**By study design**: what changes for your design.',
      '**More detail**: the decisions to settle and the reporting items the step feeds.',
      '**References**: sources to read next.',
    ],
    limits: [
      'It is not a statistics course. It tells you which questions to ask and when to ask for help.',
      'It does not replace your ethics committee, local law or your journal\'s instructions, which always win.',
      'Guidelines are updated. Check the official site of each guideline for its latest version before you submit.',
      'Your checklist ticks, your chosen study design and the last step you opened are saved only in your own browser. Nothing is sent anywhere, and clearing your browser data removes them.',
    ],
  },
};
