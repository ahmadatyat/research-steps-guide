// "AI at this step" boxes and ready-made prompts for journey steps 09 to 17
// (registration and pilot, to sharing). Work order 05.
//   may, check, never: short lines for the box. disclose: where AI use from this step is disclosed.
//   prompts: id is unique in the step. sub is the id of the subtask the prompt helps with
//     (from kit-journey-b.mjs), or null for a whole-step prompt. t is the button label. p is the prompt.
// Plain text only: no markdown and no links. The site adds the student's own text for the subtask
// under each prompt, plus a standard closing line about sources and participant data.
// No prompt asks for names, record numbers, dates of birth or raw participant-level data.

const SOURCES = 'Use only the sources I give you. If you state something that is not in them, mark it as unverified.';

export const aiJourneyB = {
  // ------------------------------------------------------------------ 09
  'journey/registration-pilot': {
    may: [
      'Check your registration text for missing fields before you enter it yourself.',
      'Summarise pilot notes that hold no participant data.',
      'Suggest clearer wording for items that confused people in the pilot.',
      'Draft the one-page record for your supervisor.',
    ],
    check: [
      'That the registration text matches your approved protocol, word for word where it matters.',
      'That every change to the tools is one you and your supervisor agree with.',
      'Whether a change needs an amendment. Your supervisor and the committee decide that, not an AI.',
    ],
    never: [
      'AI must never register or submit anything for you.',
      'Never give it pilot answers from single people, names or contact details.',
    ],
    disclose: 'If AI helped with wording at this step, say so in the cover letter and the acknowledgements; if it helped shape the data collection tools, describe that in the methods.',
    prompts: [
      { id: 'registration-need', sub: 'registration-need', t: 'Prepare my registration question', p: 'I am a medical student planning a study. At this step I must find out whether my design has to be registered. My design and my notes are below. Do not decide for me. Write three short questions I should ask my supervisor so that I leave the meeting with a clear answer on whether to register and where. Then list what I should bring to that meeting. Use plain language. ' + SOURCES },
      { id: 'registration-fields', sub: 'register', t: 'Check my registration text', p: 'I am a medical student about to register my study myself. My draft registration text is below, with the question, the primary outcome and the main methods taken from my protocol. Check it for gaps. Give me a table with three columns: field, what I wrote, what is missing or unclear. Do not rewrite the question or the outcome, and do not add details that are not in my text. Use plain language. I will enter the final text in the registry myself.' },
      { id: 'pilot-plan', sub: 'run-pilot', t: 'Plan my pilot session', p: 'I am a medical student about to pilot my data collection tools on 5 to 10 people. My plan is below. Write a one-page observer sheet I can fill in during each pilot session. It should have places to note the time taken, each item that was misunderstood and each technical problem. The sheet must not ask for names or anything that could identify a person. Use plain language and keep it short enough to fill in while I watch.' },
      { id: 'pilot-summary', sub: 'pilot-findings', t: 'Summarise my pilot notes', p: 'I am a medical student who has just piloted my study tools. My own notes on what went wrong are below. They hold no names and no answers from single people. Group the problems into a table with three columns: problem, which item or procedure it affects, how often I noted it. Then list the three problems I should fix first and say why. Use plain language. Use only my notes. If you add anything that is not in them, mark it as unverified.' },
      { id: 'item-wording', sub: 'revise-tools', t: 'Suggest clearer item wording', p: 'I am a medical student fixing the items that confused people in my pilot. The items and my notes on what confused people are below. For each item give two clearer wordings in plain language and one line on what each wording changes. Keep the meaning of the item the same. If an item comes from a published scale, do not reword it. Tell me to check the rules of the scale instead. I will choose the final wording with my supervisor.' },
      { id: 'change-log', sub: 'revise-tools', t: 'Tidy my list of changes', p: 'I am a medical student recording the changes I made to my study tools after the pilot. My rough list is below. Turn it into a table with four columns: item or procedure, old version, new version, reason. Do not add changes that are not in my list. Leave a cell empty and mark it if I did not give the reason. Use plain language.' },
      { id: 'amendment-questions', sub: 'amendment', t: 'List my possible amendments', p: 'I am a medical student who changed some study tools after a pilot. My list of changes is below. I must ask my supervisor whether any of them needs an amendment to the ethics committee before I use it. Do not decide this for me. Sort my changes into a list I can show my supervisor, and for each one write one question that will help us decide together. Use plain language.' },
      { id: 'record-page', sub: 'supervisor-record', t: 'Draft my one-page record', p: 'I am a medical student finishing the registration and pilot step. My notes are below. Draft a one-page record for my supervisor with four headings: registration number or why none is needed, what the pilot showed, what we changed, date the tools were locked as version 1. Use only what is in my notes. Where a heading has no information, write "missing" so I can fill it in. Use plain language.' },
    ],
  },

  // ------------------------------------------------------------------ 10
  'journey/data-gathering': {
    may: [
      'Draft the written procedure and training plan for data collectors.',
      'Build checklists for the weekly data check from your variable list.',
      'Lay out the recruitment log and the cleaning log as empty templates.',
    ],
    check: [
      'That every checklist matches your protocol and your data management plan.',
      'That anything you paste holds only plans, variable names and counts.',
      'The data themselves. Only your team looks at them.',
    ],
    never: [
      'AI must never read or receive any participant-level data, not even with names removed.',
      'Never paste a row of the dataset, a consent form that was filled in or the key that links codes to people.',
    ],
    disclose: 'If AI helped with data collection procedures or checks, describe that in the methods and mention it in the cover letter.',
    prompts: [
      { id: 'collector-procedure', sub: 'train-collectors', t: 'Draft the data collection procedure', p: 'I am a medical student about to start data collection. I need one short written procedure so that everyone records data the same way. The steps from my protocol are below. Turn them into a numbered procedure of one page, in plain language, in the order a data collector does them. Do not add steps that are not in my text. At the end, list any step where my text is unclear, so I can fix it with my supervisor.' },
      { id: 'training-session', sub: 'train-collectors', t: 'Plan a training session', p: 'I am a medical student who must train the people collecting data for my study. My written procedure is below. Plan a one-hour training session as a table with three columns: minutes, activity, what each person should be able to do afterwards. Include practice on made-up example cases that I will write myself. Do not invent patient details. Use plain language.' },
      { id: 'recruitment-log', sub: 'recruitment-log', t: 'Lay out my recruitment log', p: 'I am a medical student starting recruitment. I need a recruitment log that counts people approached, eligible, consented, refused and completed, with reasons. My eligibility criteria are below. Design an empty log as a table with named columns that I can copy into a spreadsheet. It must hold counts and reason codes only, with no names and nothing that could identify a person. Add a short list of reason codes for not eligible and for refused. Use plain language.' },
      { id: 'weekly-checks', sub: 'weekly-check', t: 'Build my weekly check list', p: 'I am a medical student collecting data. Each week I check for out-of-range values, impossible combinations and missing fields. My variable list is below, with names, types and allowed values only, and no data. Write a weekly checklist as a table with three columns: variable, what to check, what to do if it fails. Do not ask me for the data. I will run the checks myself. Use plain language.' },
      { id: 'deviation-log', sub: 'weekly-check', t: 'Lay out a deviation log', p: 'I am a medical student collecting data. I must log every departure from the protocol. Design an empty protocol deviation log as a table with named columns that I can copy into a spreadsheet. It should record the date, what happened, which part of the protocol it concerns, what was done about it and who was told. It must not hold names or record numbers of participants. Use plain language and keep it to one page.' },
      { id: 'storage-check', sub: 'store-securely', t: 'Check my storage notes', p: 'I am a medical student storing study data. My data management plan and my notes on where the data, the key and the backups are kept are below. They describe storage only and hold no data. Compare the notes with the plan. Give me a table with three columns: what the plan says, what my notes say, match or gap. Use only the two texts I give you and do not add rules from elsewhere. Use plain language.' },
      { id: 'cleaning-log', sub: 'clean-copy', t: 'Lay out my cleaning log', p: 'I am a medical student about to clean a copy of my dataset. I must record every change so that someone else could repeat it. My variable list is below, with names and types only, and no data. Design an empty cleaning log as a table with named columns, and list the checks I should run in order: ranges, duplicates, missing values. Do not ask to see the data. I will do the cleaning myself. Use plain language.' },
      { id: 'lock-message', sub: 'supervisor-lock', t: 'Draft my message about locking', p: 'I am a medical student who has finished cleaning and locked the dataset. I need to tell my supervisor and agree that the analysis can start. My final recruitment counts and a summary of my cleaning log are below. They are totals only. Draft a short message of under 150 words that gives the counts, says what was cleaned and asks for a clear yes to start the analysis. Use only my numbers. Use plain language.' },
    ],
  },

  // ------------------------------------------------------------------ 11
  'journey/data-analysis': {
    may: [
      'Check your analysis against the statistical analysis plan.',
      'Suggest code for the planned analysis from the plan and the variable list.',
      'Read aggregate tables and ask you questions about them.',
      'Help you word results and changes from the plan.',
    ],
    check: [
      'Run every analysis yourself and check each number against your own output.',
      'That any suggested code does what your plan says before you trust its result.',
      'That nothing you paste is the dataset or a row of it. Tables of totals only.',
    ],
    never: [
      'AI must never read the raw or locked dataset.',
      'It must never choose a new analysis because the result looks better.',
      'It must never be the source of a number in your tables.',
    ],
    disclose: 'AI used in the analysis is described in the methods with the tool, version, date and full prompt, and is also mentioned in the cover letter.',
    prompts: [
      { id: 'plan-steps', sub: 'open-plan', t: 'Turn my plan into steps', p: 'I am a medical student about to analyse my locked dataset. My statistical analysis plan is below. Turn it into a numbered list of analysis steps in the order I should run them, with the planned analyses first. For each step name the variables and the table it fills. Do not add analyses that are not in the plan. If the plan is unclear at any point, list that as a question for my supervisor. Use plain language.' },
      { id: 'table-one-shell', sub: 'table-one', t: 'Check my Table 1 shell', p: 'I am a medical student describing my sample in Table 1. My empty table shell and my variable list are below. They hold no data. Check the shell. Give me a list of rows that are missing, rows where the summary does not suit the type of variable, and labels that a reader may not understand. Do not fill in any numbers. I will fill the table from my own output. Use plain language.' },
      { id: 'assumption-list', sub: 'distributions', t: 'List the checks to run', p: 'I am a medical student about to check distributions and assumptions before my planned tests. My statistical analysis plan and variable list are below, with no data. For each planned analysis, list what I should look at first, such as histograms and outliers, and what the plan says to do if a check fails. If the plan does not say, write "ask supervisor". Do not change the plan. Give the answer as a table with three columns. Use plain language.' },
      { id: 'analysis-code', sub: 'primary-analysis', t: 'Suggest code for my plan', p: 'I am a medical student running my primary analysis exactly as planned. My statistical analysis plan and my variable names and types are below, with no data. Suggest code in [my statistics program] for the primary analysis only, with a short comment above each line that says what it does in plain language. Do not ask for the dataset and do not change the planned test. I will run the code myself and check the output with my supervisor.' },
      { id: 'confounder-check', sub: 'adjust-confounders', t: 'Check my confounder list', p: 'I am a medical student running an adjusted analysis. The confounders were chosen in advance in my statistical analysis plan. The plan and the list of variables I am about to put in the model are below, with no data. Compare the two. Give me a table with three columns: variable, in the plan or not, comment. Do not suggest new variables based on results. Use plain language. ' + SOURCES },
      { id: 'result-sentences', sub: 'effect-sizes', t: 'Word my main results', p: 'I am a medical student reporting my main results. My results tables are below. They hold totals and estimates only, with no rows about single people. For each main result write one sentence that gives the effect size, its 95% confidence interval and the p-value, copied exactly from my tables. Do not calculate new numbers and do not interpret the results. If a table has no confidence interval, tell me which one. Use plain language.' },
      { id: 'exploratory-labels', sub: 'exploratory', t: 'Find my unplanned analyses', p: 'I am a medical student checking which of my analyses were planned. My statistical analysis plan and a list of the analyses I ran are below. Compare them. Give me a table with three columns: analysis, in the plan or not, how to label it. Every analysis that is not in the plan should be labelled exploratory. Then write one plain sentence I can use to say that exploratory results can only suggest new hypotheses.' },
      { id: 'deviation-wording', sub: 'deviations', t: 'Word my changes from plan', p: 'I am a medical student recording where my analysis differed from the statistical analysis plan. My notes on what changed and why are below. Write each change as two plain sentences: what the plan said, then what I did and the reason. Use only my notes. If I gave no reason for a change, write "reason missing" and do not invent one. Give the answer as a numbered list.' },
      { id: 'steps-record', sub: 'repeatable', t: 'Explain my code in steps', p: 'I am a medical student saving a record of my analysis so that someone else could repeat it. My analysis code is below. It holds no data. Write a numbered list in plain language of what the code does, step by step, and point out any step that is not explained by a comment. Do not change the code. Tell me if any line appears to contain data values that I should remove before sharing it.' },
      { id: 'supervisor-questions', sub: 'supervisor-results', t: 'Prepare for my supervisor meeting', p: 'I am a medical student about to show my results tables to my supervisor before I interpret anything. The filled tables are below. They hold totals and estimates only. Do not interpret the results. Write five questions my supervisor is likely to ask about how the numbers were produced, and list anything in the tables that looks inconsistent, such as totals that do not add up. Use plain language.' },
    ],
  },

  // ------------------------------------------------------------------ 12
  'journey/interpretation': {
    may: [
      'Flag wording that claims more than your results show.',
      'Ask you questions about chance, bias and confounding.',
      'Suggest limitations you may have missed, for you to judge.',
    ],
    check: [
      'That every number in your key messages matches your results tables.',
      'That each suggested limitation really applies to your study.',
      'Every paper you compare with. Open it and read it yourself.',
    ],
    never: [
      'AI must never decide what your results mean. You and your supervisor do.',
      'It must never add a study or a reference you did not give it.',
    ],
    disclose: 'If AI helped you word the interpretation, say so in the cover letter and the acknowledgements.',
    prompts: [
      { id: 'main-sentence', sub: 'main-finding', t: 'Check my main finding sentence', p: 'I am a medical student stating my main finding in one sentence. My sentence and the results table it comes from are below. The table holds totals and estimates only. Check that the sentence gives the number and its 95% confidence interval, that both match the table exactly, and that it does not only say "significant". Give me a short list of problems, then two clearer versions that use the same numbers. Use plain language.' },
      { id: 'chance-questions', sub: 'chance', t: 'Question the role of chance', p: 'I am a medical student judging whether chance could explain my result. My results tables and my list of the tests I ran are below. They hold totals and estimates only. Do not give me a verdict. Ask me five plain questions about how wide the confidence intervals are and how many tests I ran, and after each question say which part of my tables it refers to. I will answer them with my supervisor.' },
      { id: 'bias-table', sub: 'bias', t: 'Lay out a bias table', p: 'I am a medical student considering whether bias could explain my result. A short description of my design, how people were selected, how things were measured and how many were lost is below. Give me a table with four columns: type of bias, how it could have happened in my study, likely direction, what I should check. Fill only the first two columns as suggestions and leave the direction for me to judge. Use plain language. Mark anything not taken from my text as unverified.' },
      { id: 'confounder-questions', sub: 'confounding', t: 'List possible unmeasured confounders', p: 'I am a medical student thinking about confounding. My exposure, my outcome and the variables I measured are below. Suggest up to six factors that could be linked to both the exposure and the outcome and that I did not measure. For each one give one line on why it may matter. These are ideas for me to check with my supervisor and the literature, so mark each one as unverified. Use plain language.' },
      { id: 'compare-studies', sub: 'compare-studies', t: 'Compare with three studies', p: 'I am a medical student comparing my result with the three closest studies. My main finding and the abstracts of the three studies are below. Give me a table with five columns: study, design, main result, agrees or disagrees with mine, plausible reasons for the difference. ' + SOURCES + ' Do not add other studies. Use plain language. I will read the full papers myself.' },
      { id: 'limitations-gaps', sub: 'limitations', t: 'Find gaps in my limitations', p: 'I am a medical student writing honest limitations. My draft limitations and a short description of my methods are below. Check the draft covers bias, confounding, chance and who the results apply to. List any of these that is missing. For each limitation I wrote, tell me whether I said how it may have affected the results. Do not write the paragraph for me. Use plain language and give the answer as a list.' },
      { id: 'overclaim', sub: 'meaning', t: 'Flag any over-claiming', p: 'I am a medical student writing what my results mean. My design, my main finding and my draft text are below. Flag every phrase that goes beyond the data, such as words that say one thing causes another when the design is not a trial. Give me a table with three columns: my phrase, why it claims too much, a more careful wording. Do not add new claims. Use plain language.' },
      { id: 'key-messages', sub: 'supervisor-messages', t: 'Draft my key messages page', p: 'I am a medical student preparing to talk my key messages through with my supervisor. My notes from this step are below. Put them on one page with four headings: main finding with its number and confidence interval, what else could explain it, limitations, what it means. Use only my notes and my numbers. Write "missing" under any heading I have not covered. Then list three points I should ask my supervisor to agree. Use plain language.' },
    ],
  },

  // ------------------------------------------------------------------ 13
  'journey/choose-journal': {
    may: [
      'Write fit notes from your abstract and the scope each journal states.',
      'Lay out your journal comparison as a table.',
      'Pull the key points out of author instructions you paste.',
    ],
    check: [
      'Indexing, membership and fees on the official sites yourself. An AI can be wrong or out of date.',
      'Each journal against the Think. Check. Submit. checklist, by hand.',
      'That your supervisor and co-authors agree with the choice.',
    ],
    never: [
      'AI must never be the only check that a journal is trustworthy.',
      'It must never choose the journal or submit anything for you.',
    ],
    disclose: 'If AI helped you compare journals or word your notes, say so in the cover letter and the acknowledgements.',
    prompts: [
      { id: 'journal-counts', sub: 'similar-papers', t: 'Count journals in my references', p: 'I am a medical student choosing a journal. I want to see which journals published the papers most like mine. My reference list is below. Count how many times each journal appears and give me a table with two columns: journal, number of my references. List only journals that are in my references and do not suggest others. If a journal name is unclear or shortened, mark it so I can check it. Use plain language.' },
      { id: 'scope-fit', sub: 'scope', t: 'Write fit notes on scope', p: 'I am a medical student checking which journals fit my paper. My abstract is below, with the scope text I copied from each journal\'s own website. For each journal write a fit note of two or three plain sentences: what matches, what does not, and whether it lists my type of study. ' + SOURCES + ' Do not comment on whether a journal is trustworthy. I check that myself.' },
      { id: 'trust-table', sub: 'trust', t: 'Lay out my trust checks', p: 'I am a medical student checking that each journal on my list is trustworthy. I will do every check myself on the official sites. Make me an empty table to fill in, with one row for each journal below and these columns: indexed in a database such as MEDLINE, member of COPE, listed in DOAJ if open access, peer review process described, where I checked, date checked. Do not fill in any answers from memory. Use plain language.' },
      { id: 'warning-signs', sub: 'predatory', t: 'Sort my notes on doubts', p: 'I am a medical student ruling out predatory journals. My own notes on each journal are below, including any invitation emails I received and the results of my trust checks. Sort the notes into a table with three columns: journal, warning signs in my notes, checks I still have to do. Do not tell me a journal is safe. Use only my notes, and mark anything you add as unverified. Use plain language.' },
      { id: 'waiver-email', sub: 'fees', t: 'Draft a fee question email', p: 'I am a medical student checking publication fees. I need to ask my institution\'s library whether it has an agreement or a waiver for the journals on my list. The journals and the fees I found on their websites are below. Draft a polite email of under 120 words that lists the journals and asks about agreements and waivers. Do not state any fee that is not in my notes. Use plain language.' },
      { id: 'compare-shortlist', sub: 'shortlist', t: 'Compare my three journals', p: 'I am a medical student writing a shortlist of three journals in order of choice. My notes on scope, indexing, fees and main author instructions for each journal are below. Put them in one table so I can compare the journals side by side, and list the points where my notes are missing. Then give two or three questions that would help my co-authors and me agree the order. Do not rank the journals for me. Use only my notes. Use plain language.' },
      { id: 'instructions-summary', sub: 'instructions', t: 'Summarise the author instructions', p: 'I am a medical student about to write for my first-choice journal. The instructions for authors that I copied from the journal\'s website are below. Pull out these points as a list: word limit, structure, abstract format, reference style, reporting checklist asked for, preprint policy. Quote the exact words for each point. If the text does not cover a point, write "not found" and do not guess. Use plain language.' },
      { id: 'agree-message', sub: 'agree-journal', t: 'Draft a message to co-authors', p: 'I am a medical student who needs every co-author and my supervisor to agree the journal shortlist in writing. My shortlist of three journals and my reasons are below. Draft a short message of under 150 words that gives the three journals in order, one line of reason for each, the fee for each, and asks everyone to reply with yes or with a change by a date I will add. Use only my notes. Use plain language.' },
    ],
  },

  // ------------------------------------------------------------------ 14
  'journey/writing': {
    may: [
      'Edit your own draft for clarity, order and length.',
      'Check a section against the reporting checklist and list the gaps.',
      'Tidy the wording of your AI disclosure paragraph from your AI use log.',
    ],
    check: [
      'Every number against your tables. The authors are responsible for accuracy.',
      'Every reference. Open each cited paper and confirm it says what you claim.',
      'That the text still says what you mean after any edit.',
    ],
    never: [
      'AI cannot be an author and must never be named as one.',
      'It must never add a reference, a number or a result that you did not give it.',
      'Never delete or shorten your AI use log to make the disclosure look smaller.',
    ],
    disclose: 'Writing help from AI is disclosed in the acknowledgements and the cover letter; AI used for data collection, analysis or figures is described in the methods.',
    prompts: [
      { id: 'checklist-gaps', sub: 'open-checklist', t: 'Check a section against checklist', p: 'I am a medical student writing my manuscript with a reporting checklist open. The checklist items for one section and my draft of that section are below. Give me a table with three columns: checklist item, where my draft covers it, what is missing. Quote my words where an item is covered. Do not write the missing text for me. Use only the checklist I give you. Use plain language.' },
      { id: 'table-titles', sub: 'tables-figures', t: 'Check my tables and figures', p: 'I am a medical student making the tables and figures before I write the text. My list of tables and figures with their titles, column headings and footnotes is below. It holds no rows about single people. Check that each one can be understood without the text. List unclear titles, undefined abbreviations and missing units. Suggest a clearer title for each one that needs it. Do not change any numbers. Use plain language.' },
      { id: 'methods-tense', sub: 'methods', t: 'Turn protocol into methods', p: 'I am a medical student writing the methods by adapting my protocol. The protocol text and my notes on what was actually done are below. Rewrite the text in the past tense as a methods section, keeping my headings. Where my notes say something was done differently from the protocol, use my notes and mark the place. Do not add any method that is not in my text. Use plain language.' },
      { id: 'results-check', sub: 'results', t: 'Check my results section', p: 'I am a medical student writing the results around my tables. My draft results section and my tables are below. The tables hold totals and estimates only. Check three things and list what you find: numbers in the text that do not match the tables, sentences that interpret the results, and results given in a different order from the methods. Do not rewrite the section and do not calculate new numbers. Use plain language.' },
      { id: 'discussion-order', sub: 'discussion', t: 'Check my discussion order', p: 'I am a medical student writing the discussion from my key messages. My draft and my key messages are below. Check the draft follows this order: main finding, comparison with other studies, possible explanations, strengths and limitations, implications, conclusion. Tell me which parts are missing or out of order, and flag any sentence that claims more than my key messages. ' + SOURCES + ' Use plain language.' },
      { id: 'intro-funnel', sub: 'introduction', t: 'Check my introduction funnel', p: 'I am a medical student writing the introduction as a funnel: what is known, what is unknown, the gap, and my aim. My draft and the notes from the papers I cite are below. Label each paragraph with the part of the funnel it covers and tell me what is missing or repeated. Flag every statement that has no source in my notes. ' + SOURCES + ' Do not add references. Use plain language.' },
      { id: 'abstract-title', sub: 'abstract-title', t: 'Check my abstract and title', p: 'I am a medical student writing the abstract and title last. My abstract, my title, my results tables and the journal\'s abstract format and word limit are below. List every number in the abstract and say whether it matches the tables. Tell me if the title names the study design and if the abstract fits the format and the limit. Then offer three title options that include the design. Do not change any numbers. Use plain language.' },
      { id: 'reference-claims', sub: 'numbers-references', t: 'List claims I must verify', p: 'I am a medical student checking every reference in my draft. My draft and my reference list are below. Make a table with three columns: sentence that cites a source, reference cited, what I must confirm when I open that paper. Do not tell me a claim is correct, because you cannot read the papers. Do not add or replace references. Flag any reference that is cited but not in my list. Use plain language.' },
      { id: 'plain-edit', sub: null, t: 'Edit a paragraph for clarity', p: 'I am a medical student editing my manuscript. One paragraph of my own draft is below. Edit it for clear, plain scientific English. Keep every number, every citation marker and the meaning exactly as they are. Shorten long sentences. After the edited paragraph, list each change you made and why, so I can check that nothing changed in meaning. Do not add facts or references.' },
      { id: 'ai-disclosure', sub: null, t: 'Tidy my AI disclosure paragraph', p: 'I am a medical student writing my manuscript. My AI use log is below, with the tool, version, date, purpose and prompt for each use. Turn it into a short draft disclosure in plain language, in two parts: writing help for the acknowledgements, and any use in data collection, analysis or figures for the methods. Tidy the wording only. Do not add a use that is not in the log and do not leave any out. State that the authors are responsible for the content. An AI tool is not an author.' },
    ],
  },

  // ------------------------------------------------------------------ 15
  'journey/journal-submission': {
    may: [
      'Check your manuscript against the journal instructions you paste.',
      'Draft the cover letter from your own notes, including the AI disclosure.',
      'Tidy the wording of the AI disclosure from your AI use log.',
    ],
    check: [
      'That the AI disclosure matches your AI use log and appears in both the cover letter and the manuscript.',
      'Every declaration against the real document, such as the approval letter.',
      'That every author has approved the final version in writing.',
    ],
    never: [
      'AI must never submit anything or approve the paper for an author.',
      'It must never be listed as an author.',
      'It must never invent an approval number, a funder or a statement.',
    ],
    disclose: 'Describe AI use in both the cover letter and the submitted work: writing help in the acknowledgements, and AI used for data collection, analysis or figures in the methods.',
    prompts: [
      { id: 'format-check', sub: 'format', t: 'Check format against instructions', p: 'I am a medical student formatting my manuscript for submission. The journal\'s instructions for authors and an outline of my manuscript are below, with section headings, word counts, number of tables and figures, and reference style. Give me a table with three columns: instruction, what my manuscript has, match or does not match. Use only the instructions I give you. If the instructions do not cover something, say so and do not guess. Use plain language.' },
      { id: 'declarations-list', sub: 'declarations', t: 'Find my missing declarations', p: 'I am a medical student gathering the declarations for submission. My draft declarations are below. Check them against this list: ethics approval number, consent, funding, conflicts of interest, data sharing statement, author contributions with CRediT role names, and each author\'s ORCID iD. Tell me which are missing or incomplete. Do not invent any number, name or statement. Where something is missing, write what I need to find and who is likely to have it. Use plain language.' },
      { id: 'ai-disclosure', sub: 'ai-disclosure', t: 'Tidy my AI disclosure paragraph', p: 'I am a medical student preparing my submission. My AI use log is below, with the tool, version, date, purpose and prompt for each use. Write two short drafts in plain language from it: one disclosure sentence or two for the cover letter, and one paragraph for the manuscript, with writing help placed in the acknowledgements and any use in data collection, analysis or figures placed in the methods. Tidy the wording only. Do not add a use that is not in the log and do not leave any out. Do not list an AI tool as an author.' },
      { id: 'final-check-list', sub: 'final-checks', t: 'Make my final check sheet', p: 'I am a medical student running the final checks before submission. My abstract and my results tables are below. The tables hold totals and estimates only. List every number that appears in the abstract and say whether the same number is in the tables. Then give me a short tick sheet for the checks I must do by hand: each reference read and not retracted, and a similarity check if my institution offers one. Use plain language.' },
      { id: 'preprint-policy', sub: 'preprint', t: 'Summarise the preprint policy', p: 'I am a medical student deciding whether to post a preprint. The preprint policy that I copied from my target journal\'s website is below. Summarise in plain language what it allows, what it asks me to tell the journal, and anything it forbids. Quote the exact words for each point. If the text does not answer a point, write "not found" and do not guess. Then list two questions to ask my supervisor before we decide.' },
      { id: 'cover-letter', sub: 'cover-letter', t: 'Draft my cover letter', p: 'I am a medical student writing a short cover letter for my submission. My notes are below: what we studied, the main finding, why it suits this journal, the required statements and my AI disclosure sentence. Draft a cover letter of under 250 words in plain, polite language. Use only my notes. Keep the AI disclosure sentence as I wrote it. Do not praise the paper beyond what my notes say, and do not add statements I did not give you.' },
      { id: 'approval-message', sub: 'all-authors-approve', t: 'Draft my approval request', p: 'I am a medical student who needs a written OK from every author before I submit. The journal name and the list of files in my submission pack are below. Draft a short message of under 120 words that asks each author to read the final version and reply in writing that they approve the manuscript and the journal, by a date I will add. Use plain language and do not add anything that is not in my notes.' },
    ],
  },

  // ------------------------------------------------------------------ 16
  'journey/peer-review': {
    may: [
      'Sort reviewer comments into a numbered table, if the journal allows you to paste them.',
      'Help you word a polite point-by-point reply from your own answers.',
      'Check the tone of replies you wrote.',
    ],
    check: [
      'Check the journal\'s policy before you paste reviewer comments or the manuscript into an AI. Some journals restrict sharing reviewer reports.',
      'That every reply is true and that the change it describes is really in the manuscript.',
      'That no comment was skipped and that every author approves the response letter.',
    ],
    never: [
      'Never paste reviewer comments or the decision letter into an AI if the journal does not allow it.',
      'AI must never decide whether to accept or refuse a comment. The authors do.',
      'It must never invent evidence or a reference to support a reply.',
    ],
    disclose: 'If AI helped you word the response or the revision, say so in the cover letter for the revised version and in the acknowledgements.',
    prompts: [
      { id: 'policy-check', sub: 'read-wait', t: 'Check the journal\'s AI policy', p: 'I am a medical student who has received reviewer comments. Before I use an AI on them, I must check the journal\'s policy on sharing reviewer reports and on AI tools. The policy text that I copied from the journal\'s website is below. I have not pasted any reviewer comments. Tell me in plain language what the text says about sharing reviewer comments with an AI tool. Quote the exact words. If the text does not answer this, say "not found" and tell me to ask the editorial office.' },
      { id: 'comment-table', sub: 'comment-table', t: 'Sort comments into a table', p: 'I am a medical student replying to peer review. I have checked the journal\'s policy and I paste the reviewer comments below only if the journal allows it. If it does not, I paste my own short notes on each comment in their place. Put every comment in a table with four columns: number, reviewer, comment in short, type of request. Do not skip or merge any comment. Leave the planned response for my team to fill in. Use plain language.' },
      { id: 'revise-reply', sub: 'revise', t: 'Word a reply about changes', p: 'I am a medical student replying to a reviewer comment that I accept. Below are my own summary of the comment, the changed text and its page and line. I paste the reviewer\'s exact words only if the journal allows it. Draft a short, polite reply that thanks the reviewer, says what we changed, quotes the changed text and gives its location. Use only what I give you and do not describe changes we did not make. Use plain language.' },
      { id: 'disagree-reply', sub: 'disagree', t: 'Word a polite disagreement', p: 'I am a medical student replying to a reviewer comment that my co-authors and I do not accept. Below are my own summary of the comment, our reasoning and the source we cite. I paste the reviewer\'s exact words only if the journal allows it. Draft a polite reply of under 150 words that thanks the reviewer, explains our reasoning and cites our source. ' + SOURCES + ' Do not add references. Use plain language.' },
      { id: 'tone-check', sub: null, t: 'Check the tone of replies', p: 'I am a medical student finishing my response letter. My own draft replies are below. I have left the reviewer comments out unless the journal allows me to share them. Read each reply and flag any that sounds defensive, vague or impolite. Give me a table with three columns: reply number, problem, a calmer wording. Keep the meaning and every fact the same. Do not add new arguments or references. Use plain language.' },
      { id: 'consistency-list', sub: 'consistency', t: 'List what to recheck', p: 'I am a medical student checking consistency after revising my manuscript. My list of the changes we made, with their locations, is below. I have not pasted the manuscript or the reviewer comments. For each change, list the other places I should recheck by hand so that the numbers, the abstract and the conclusions still match. Give the answer as a table with two columns: change, places to recheck. Use plain language.' },
      { id: 'authors-message', sub: 'co-authors-approve', t: 'Draft my message to authors', p: 'I am a medical student sending the revised manuscript and the response letter to all authors for approval before I resubmit. My notes on the main changes and the editor\'s deadline are below. I have not pasted the reviewer comments. Draft a short message of under 150 words that lists the main changes, names the files attached and asks each author to approve in writing by a date I will add. Use only my notes. Use plain language.' },
      { id: 'next-journal', sub: 'if-rejected', t: 'Plan the move to next journal', p: 'I am a medical student whose paper was rejected. I am moving to the next journal on my shortlist. Below are my own notes on what the comments asked for and the instructions for authors that I copied from the next journal. I paste the reviewer comments only if the first journal allows it. Give me a list of what to improve in the paper and a list of what to reformat for the new journal. Use only what I give you. Use plain language.' },
      { id: 'proof-check', sub: 'after-acceptance', t: 'Make a proof checking sheet', p: 'I am a medical student whose paper was accepted. I must check the proofs carefully. Make me a one-page checking sheet in plain language that I can tick by hand while reading the proofs. It should cover every author name and affiliation, every number in the abstract, text, tables and figures, the references, the declarations and the AI disclosure. Add a line for the licence form and a line for the fee or waiver. Do not ask me to paste the proofs.' },
    ],
  },

  // ------------------------------------------------------------------ 17
  'journey/dissemination': {
    may: [
      'Draft a plain-language summary from your final paper.',
      'Draft the contributions statement from the roles your team recorded.',
      'Help you outline a talk or a poster from the paper.',
    ],
    check: [
      'That the summary says nothing the paper does not say, and that every number matches.',
      'The contributions statement against your authorship agreement, with every author.',
      'The journal\'s policy before you post the accepted paper anywhere.',
    ],
    never: [
      'AI must never decide authorship or author order.',
      'Never give it participant-level data, even when you are preparing data for an archive.',
    ],
    disclose: 'If AI helped write the lay summary or other shared material, say so on that material; AI help with the paper itself is disclosed in its acknowledgements or methods and in the cover letter.',
    prompts: [
      { id: 'credit-draft', sub: 'contributions', t: 'Draft the contributions statement', p: 'I am a medical student recording who did what on our paper. My team\'s list of authors and the work each one did is below. The list was agreed by the team. Draft a contributions statement that uses the CRediT role names and gives each author only the roles that match the work in my list. Do not add or remove an author and do not change the order. Mark any role you are unsure about. Use plain language. We will check it against our authorship agreement.' },
      { id: 'lay-summary', sub: 'lay-summary', t: 'Draft a plain-language summary', p: 'I am a medical student writing a one-page summary of our study for the people who took part. The abstract and the conclusion of our final paper are below. Write a summary of under 300 words in plain language that a person with no medical training can read, with four short headings: why we did the study, what we did, what we found, what it means. Use only what is in my text and keep every number the same. Do not promise benefits the paper does not show.' },
      { id: 'summary-check', sub: 'lay-summary', t: 'Check my summary against paper', p: 'I am a medical student checking my plain-language summary before I send it to participants. My summary and the abstract of our final paper are below. Compare them. List every statement in the summary that is not in the abstract or that is stronger than the abstract, and every number that does not match. Then list any words a person with no medical training may not understand, with a simpler word for each. Use plain language.' },
      { id: 'talk-outline', sub: 'present', t: 'Outline a ten-minute talk', p: 'I am a medical student presenting our study at a meeting. The abstract of our paper and my key messages are below. Outline a ten-minute talk as a table with three columns: slide number, slide title, the one point the slide makes. Keep it to ten slides at most and include a slide on limitations. Use only what is in my text and keep every number the same. Use plain language.' },
      { id: 'sharing-policy', sub: 'share-paper', t: 'Summarise the sharing policy', p: 'I am a medical student who wants to share our accepted paper. The sharing or self-archiving policy that I copied from the journal\'s website is below. Summarise in plain language which version I may share, where, and from what date. Quote the exact words for each point. If the text does not answer a point, write "not found" and do not guess. Use only the text I give you.' },
      { id: 'archive-readme', sub: 'archive', t: 'Draft a note for archive', p: 'I am a medical student archiving our data and code as our data management plan says. My notes on the files are below: file names, what each file holds, variable names and meanings, and who may have access. They hold no data. Draft a short description file in plain language that explains the files to someone who was not on the team. Use only my notes and do not ask to see the data. List anything a future reader would still need to know.' },
      { id: 'correction-letter', sub: 'correction', t: 'Draft a correction request', p: 'I am a medical student who has found an error in our published paper. I have told my supervisor and co-authors. My notes are below: where the error is, what the paper says, what it should say, and whether the conclusions change. Draft a short, factual letter to the editor that asks for a correction. Use only my notes and do not soften or explain away the error. Use plain language. My supervisor will read it before it is sent.' },
      { id: 'thanks-next', sub: 'thank-next', t: 'Draft thanks and next questions', p: 'I am a medical student closing our study. My list of the people who helped, what each one did and the limitations from our paper are below. Draft a short thank-you message of under 100 words that I can adapt for each person. Then turn the limitations into a list of up to five questions a follow-up study could ask, each in one plain sentence. Use only what is in my text and mark anything else as unverified.' },
    ],
  },
};
