// "AI at this step" boxes and ready-made prompts for the first nine research steps
// (work order 05). Plain text only: no markdown and no links in any field.
// `sub` is the id of a subtask in kit-journey-a.mjs, or null for a whole-step prompt.

export const aiJourneyA = {
  'journey/team': {
    may: [
      'Draft a roles table from the tasks and role names your group gives it.',
      'Draft an agenda for your first team meeting.',
      'Shorten and tidy your first email to a possible supervisor.',
      'List what is missing from your draft agreement.',
    ],
    check: [
      'The group, not the AI, agrees every role and the author order.',
      'Read the four authorship criteria yourselves, from the source.',
      'Your supervisor agrees the final agreement.',
    ],
    never: [
      'AI must never decide who is an author or the author order.',
      'AI cannot be an author and cannot be listed in your agreement as one.',
      'Do not give AI the names or contacts of your members. Use Student A, Student B.',
    ],
    disclose: 'If AI helped you write any text from this step that ends up in the paper, describe that help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'supervisor-email', sub: 'supervisor', t: 'Shorten my supervisor email', p: "I am a medical student starting a research project. This step is forming the team, and my task is a first email to a possible supervisor. Shorten my draft to under 150 words. Keep it polite and clear, and keep the request for a short meeting, not a commitment. Do not add facts about the supervisor or their papers that I did not write. Give me the new email, then a list of what you changed. Use plain language. I have replaced real names with labels. My work is below." },
      { id: 'roles-table', sub: 'roles', t: 'Draft a roles table', p: "I am a medical student starting a group research project. This step is forming the team, and my task is to agree who does what. From my notes, draft a table with these columns: member (Student A, Student B and so on), role, main tasks. Use only the roles and tasks I give you. If a task has no owner, list it under the table as unassigned. Do not say who should be an author. Our group will decide that. Use plain language. My work is below, with labels in place of names." },
      { id: 'criteria-questions', sub: 'criteria', t: 'Write questions on authorship criteria', p: "I am a medical student in a research group. This step is forming the team, and my task is to read the authorship criteria together. I will paste the criteria text I am reading under this prompt. Explain each criterion in one plain sentence, then write five questions our group should discuss before work starts. Use only the text I give you. If you state something that is not in it, mark it as unverified. Do not judge whether any member meets the criteria. My work is below." },
      { id: 'agreement-gaps', sub: 'agreement', t: 'Check my agreement for gaps', p: "I am a medical student in a research group. This step is forming the team, and my task is the written authorship agreement. Read my draft and give me a list of what is missing or unclear. Check that every member has a role, main tasks and a planned position, and that there is a date to review it. Do not suggest who should be an author and do not change the author order. Those are our decisions. Use plain language and short points. My work is below, with labels in place of names." },
      { id: 'folder-log', sub: 'records', t: 'Suggest a folder and log layout', p: "I am a medical student starting a group research project. This step is forming the team, and my task is to set up one shared folder and a decisions log. Suggest a simple folder layout as a list, one rule for naming files with dates and versions, and a decisions log as a table with these columns: date, decision, reason, who agreed. Keep it small enough for a student group. Use plain language. My notes on where we keep files are below." },
      { id: 'meeting-agenda', sub: null, t: 'Draft a first meeting agenda', p: "I am a medical student starting a group research project with a supervisor. This step is forming the team. Draft an agenda for our first team meeting of 45 minutes. It should cover: who can give how many hours, roles and main tasks, the authorship criteria, the planned author order, the integrity basics, where files are kept, and the date we review the agreement. Give me a table with these columns: item, minutes, what we must decide. Do not suggest answers to the decisions. Use plain language." },
    ],
  },

  'journey/research-question': {
    may: [
      'Offer narrower versions of your topic and of your question.',
      'Break your question into its parts and point out a missing part.',
      'Critique your question against FINER and suggest search terms.',
    ],
    check: [
      'Check every claim about what is already known in a real paper you have read.',
      'Judge feasibility yourself: your time, your data access and your skills.',
      'Your supervisor agrees the question in writing.',
    ],
    never: [
      'AI must never mark the question as final. You and your supervisor do that.',
      'Do not accept a paper or a registry record that AI names until you have found it yourself.',
    ],
    disclose: 'If AI helped you word the question or other text that ends up in the paper, describe that help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'narrow', sub: 'problem', t: 'Narrow my topic', p: "I am a medical student choosing a research question. This step is finding the gap and framing the question, and my task is to pick one real problem. From the problem I describe, give me three narrower versions that a student group could study in a few months. For each one, write one line on who would be studied, what would be measured and where the data might come from. Do not state what is already known unless I gave you the source. Use plain language. My work is below." },
      { id: 'reviews-summary', sub: 'reviews', t: 'Summarise the reviews I found', p: "I am a medical student choosing a research question. This step is framing the question, and my task is a quick look at one or two recent reviews. I will paste the titles and abstracts under this prompt. Give me a table with these columns: review, what it says is known, what it says is not known. Then write two lines on what this means for my question. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Use plain language. My work is below." },
      { id: 'registry-terms', sub: 'registries', t: 'Suggest registry search terms', p: "I am a medical student choosing a research question. This step is framing the question, and my task is to check a trial registry for ongoing studies like mine. From my problem, give me a list of search words for the population, the exposure or intervention and the outcome, with common other spellings. Then write one sentence I can complete on what is new about my study. Do not name any study or registry record. I will run the search myself. Use plain language. My work is below." },
      { id: 'frame', sub: 'frame', t: 'Break my question into parts', p: "I am a medical student framing a research question. My task is to name each part of the question with a structure such as PICO or PECO. Read my draft and give me a table with these columns: part, what I wrote, what is unclear or missing. Then give me three clearer versions of the whole question in one sentence each. Do not pick one for me and do not call any version final. Use plain language. My work is below." },
      { id: 'finer', sub: 'finer', t: 'Critique my question with FINER', p: "I am a medical student framing a research question. My task is to test the question against FINER: feasible, interesting, novel, ethical, relevant. For each letter, write one line on the weakest point of my question and one question I should answer to fix it. Be strict about feasibility for a student group. Do not state that the question is novel or not novel. I will check that in the literature. Give me a table with these columns: letter, weak point, question to answer. Use plain language. My work is below." },
      { id: 'primary', sub: 'primary', t: 'Tighten my primary question', p: "I am a medical student framing a research question. My task is to write one primary question in one sentence, with one primary outcome and its time point, and a few secondary questions. Read my draft. Tell me if the primary question holds more than one outcome. Then give me three options for the primary question, and a list of which of my other outcomes should move to secondary questions. Do not add outcomes I did not write. Use plain language. My work is below." },
      { id: 'objectives', sub: 'objectives', t: 'Turn my question into objectives', p: "I am a medical student framing a research question. My task is to turn the question into objectives and, if the question is analytic, a hypothesis. From my question, draft one primary objective and up to three secondary objectives, each starting with To estimate or To compare. Tell me in one line whether the question looks descriptive or analytic and why. If it is analytic, draft one hypothesis. Keep my population, outcome and time point exactly as I wrote them. Use plain language. My work is below." },
      { id: 'supervisor-message', sub: 'agree', t: 'Draft a message to my supervisor', p: "I am a medical student and I need my supervisor to agree my research question in writing. Draft a short message of under 120 words. It should give the one-sentence primary question, say where the data will come from, and ask whether this is feasible with our data and time. Leave a line for me to add my own details. Use only what I wrote. Use plain, polite language. My work is below." },
    ],
  },

  'journey/literature-review': {
    may: [
      'Suggest synonyms and improvements for your search string.',
      'Suggest screening decisions with a reason for each, from titles and abstracts you paste.',
      'Draft evidence table rows and a gap summary that cite only the records you saved.',
    ],
    check: [
      'Find every paper yourself and read its methods before it goes in your table.',
      'Check each suggested subject heading in the database before you use it.',
      'Check every reference by its DOI or PubMed number.',
    ],
    never: [
      'AI must never add a reference that is not in your saved records.',
      'Do not use a reference that the reference checker cannot find.',
      'AI must not make the final screening decision. You do.',
    ],
    disclose: 'If AI helped you search, screen or summarise papers, describe that in the methods, and name any writing help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'synonyms', sub: 'blocks', t: 'List synonyms for each block', p: "I am a medical student searching the literature for my research question. My task is to split the question into two or three concept blocks and list synonyms for each. From my blocks, give me a table with these columns: block, my words, other words and spellings to try. Include older terms and both British and American spellings. Do not add a new block. Use plain language. My work is below." },
      { id: 'mesh', sub: 'mesh', t: 'Suggest subject headings to check', p: "I am a medical student searching the literature. My task is to find the MeSH term for each concept block of my question. For each block, suggest up to three MeSH terms that might fit. Mark every one as unverified, because I will look each one up in the MeSH database before I use it. Give me a table with these columns: block, possible term, why it might fit. Use plain language. My work is below." },
      { id: 'search-string', sub: 'pubmed', t: 'Improve my search string', p: "I am a medical student searching the literature. My task is to run my search in PubMed and save the full string. Read my search string and give me a list of problems: missing synonyms, wrong use of AND and OR, brackets that do not close, and blocks that are too narrow or too wide. Then give me one improved string and say what each change does. Do not guess how many results it will give. I will run it myself. Use plain language. My work is below." },
      { id: 'screen', sub: null, t: 'Suggest screening decisions with reasons', p: "I am a medical student reviewing the literature for my research question. I will paste my question and a list of titles and abstracts under this prompt. For each record, suggest include, exclude or unsure, with a one-line reason tied to my question. Give me a table with these columns: record, suggestion, reason. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Do not add any paper to the list. Use plain language. I make the final decision." },
      { id: 'methods-notes', sub: 'appraise', t: 'Pull out methods from a paper', p: "I am a medical student reviewing the literature. My task is to read the methods of the key papers, not only the abstract. I will paste the methods section of one paper under this prompt. Give me a list with these headings: population, sample size, how the outcome was measured, tools and definitions used, limitations the authors state. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Use plain language. I will check each point against the paper." },
      { id: 'table-rows', sub: 'table', t: 'Draft evidence table rows', p: "I am a medical student reviewing the literature. My task is to fill an evidence table with one row per study. I will paste the abstracts of papers I have saved under this prompt. Draft one row for each, in a table with these columns: study, design, population, main result, limitation. Write not stated where the abstract does not say. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Do not add any study. Use plain language." },
      { id: 'gap', sub: 'gap', t: 'Draft the gap paragraph', p: "I am a medical student reviewing the literature. My task is to write the gap in two or three sentences: what is known, what is not known, and what this study will do. I will paste my evidence table under this prompt. Draft the gap paragraph, and after each claim put the study from my table that supports it. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Give me two versions. Use plain language. My work is below." },
    ],
  },

  'journey/study-design': {
    may: [
      'List the pros and cons of the designs you are considering.',
      'Point out biases your plan has not covered.',
      'Suggest which reporting guideline matches your design, for you to check.',
    ],
    check: [
      'Check the name of your design against the design guide on this site.',
      'Check the reporting guideline and any extension at its source.',
      'Your supervisor agrees that the design can answer the question.',
    ],
    never: [
      'AI must never change the design your team chose.',
      'AI must not be the one who decides the design. It gives options and you choose.',
    ],
    disclose: 'If AI helped you write the design note or other text that ends up in the paper, describe that help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'question-type', sub: 'question-type', t: 'Classify my question', p: "I am a medical student choosing a study design. My task is to decide if my research question is descriptive or analytic. Read my question and tell me which it looks like, in one line, with the words in my question that led you there. Then give me one version of the question that would be descriptive and one that would be analytic, so I can see the difference. Do not choose a design for me. Use plain language. My work is below." },
      { id: 'pros-cons', sub: 'feasibility', t: 'List pros and cons of designs', p: "I am a medical student choosing a study design for my research question. My task is to check that the design is feasible for a student group. For the design I name, and for up to two other designs that could answer the same question, give me a table with these columns: design, what it can show, what it cannot show, what it needs from us in time and access. Do not pick one. My team chooses the design. Use plain language. My work is below." },
      { id: 'design-name', sub: 'guide', t: 'Check the name of my design', p: "I am a medical student choosing a study design. My task is to check that I name my design correctly. I will describe below what we will do: who we study, when we measure the exposure and the outcome, and whether we assign anything. Tell me which design name matches that description and why, in three lines. If my description fits more than one name, list the questions I must answer to tell them apart. Use plain language. I will check the name against my design guide. My work is below." },
      { id: 'bias-plan', sub: 'biases', t: 'Review my bias plan', p: "I am a medical student choosing a study design. My task is to list the three biggest biases of my design and how I will reduce each one. Read my list. Give me a table with these columns: bias, my plan, what my plan does not cover. Then name up to two other biases I should look up for this design and mark them as unverified, because I will check them in my design guide. Do not rewrite my plan. Use plain language. My work is below." },
      { id: 'guideline-match', sub: 'guideline', t: 'Suggest a reporting guideline', p: "I am a medical student choosing a study design. My task is to find the reporting guideline for my design and any extension that fits. From my design and data source, suggest which guideline and which extension might apply, with one line on why. Mark each one as unverified, because I will check the name and the current version at the source before I use it. Give me a short list. Use plain language. My work is below." },
      { id: 'note-check', sub: 'note', t: 'Check my design note', p: "I am a medical student choosing a study design. My task is to write the design note in one paragraph. It should name the design, say why it fits the question, name the main bias and how I will limit it, and end with the reporting guideline. Read my paragraph and give me a list of which of those four parts are missing or unclear. Then give me one tidier version that keeps my design and my meaning. Do not change the design. Use plain language. My work is below." },
      { id: 'supervisor-questions', sub: 'agree', t: 'Draft questions for my supervisor', p: "I am a medical student choosing a study design. My task is to check the design with my supervisor, and with a statistician if I can reach one. From my design note, write five short questions I should ask them. The first must ask whether this design can answer my question. The others should cover the weakest points you see in my note. Give me a numbered list. Use plain language. My work is below." },
    ],
  },

  'journey/sampling': {
    may: [
      'Check the assumptions behind your sample size inputs.',
      'Explain in plain words what the calculator did and what each input means.',
      'Point out unclear eligibility criteria and tidy your write-up.',
    ],
    check: [
      'Every input comes from a study you have read, with its source written down.',
      'The number comes from the sample size tool, not from the AI.',
      'A statistician or your supervisor checks the calculation.',
    ],
    never: [
      'AI must never replace the result of the calculator.',
      'AI must not supply an expected proportion or effect size. That comes from a previous study.',
    ],
    disclose: 'If AI helped you check or write up the sample size, describe that in the methods, and name any writing help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'populations', sub: 'populations', t: 'Check my population definitions', p: "I am a medical student planning the sampling for my study. My task is to define the target population, the study population and the sampling frame. Read my three definitions. Give me a table with these columns: definition, what is clear, what is unclear. Then write one line on how the people I can reach may differ from the people I want to make claims about. Do not change who I plan to study. Use plain language. My work is below." },
      { id: 'eligibility', sub: 'eligibility', t: 'Check my eligibility criteria', p: "I am a medical student planning the sampling for my study. My task is to write inclusion and exclusion criteria that are clear, measurable and justified. Read my criteria. Give me a table with these columns: criterion, can it be measured, is a reason given, what to fix. Flag any exclusion that seems to be there only to make recruitment easier. Do not add new criteria. Use plain language. My work is below." },
      { id: 'method-name', sub: 'method', t: 'Check my sampling method name', p: "I am a medical student planning the sampling for my study. My task is to choose the sampling method and name it correctly. I describe below how we will pick participants. Tell me which sampling method name matches what I describe and whether it is a probability or a non-probability method, in three lines. If my name and my description do not match, say so. Then list what this method limits about who my results apply to. Use plain language. My work is below." },
      { id: 'assumptions', sub: 'inputs', t: 'Check my sample size assumptions', p: "I am a medical student planning the sample size for my study. My task is to find the expected proportion or effect size from a previous study and write the source of every input. Read my inputs and their sources. Give me a table with these columns: input, source I gave, question to ask about it. Ask whether the earlier study matches my population and setting. Do not give me any number of your own. Use plain language. Use only the sources I give you. If you state something that is not in them, mark it as unverified. My work is below." },
      { id: 'explain-result', sub: 'calculate', t: 'Explain my calculator result', p: "I am a medical student planning the sample size for my study. I used a sample size calculator and my task is to understand the result. I will paste the inputs I used and the number the tool gave. Explain in plain language what each input means and what would make the number larger or smaller. Give me a short list. Do not recalculate and do not give a different number. If something looks odd, say what I should ask a statistician. My work is below." },
      { id: 'write-up', sub: 'write-up', t: 'Tidy my calculation write-up', p: "I am a medical student planning the sample size for my study. My task is to write the calculation so someone else can repeat it. Read my draft. First list anything a reader would need that is missing: the formula or software, each input, the source of each input, and the allowance for non-response. Then give me one tidy version in two or three sentences. Keep every number exactly as I wrote it. Use plain language. My work is below." },
      { id: 'statistician-questions', sub: 'statistician', t: 'List questions for a statistician', p: "I am a medical student planning the sample size for my study. My task is to have the calculation checked by a statistician or my supervisor. From my sample size sheet, write a one-paragraph summary they can read in one minute, then six short questions I should ask them. Include a question on whether the calculation matches my primary outcome and my planned main analysis. Keep every number exactly as I wrote it. Use plain language. My work is below." },
    ],
  },

  'journey/data-collection-tools': {
    may: [
      'Suggest clearer wording for your questions and form items.',
      'Point out variables your question needs that are missing from your list.',
      'Give tips for testing the draft form on a teammate.',
    ],
    check: [
      'Check any tool that AI calls validated at its published source, with its licence.',
      'Match every item to a variable and every variable to an objective yourself.',
      'Your supervisor sees the data dictionary and the draft form.',
    ],
    never: [
      'Never give AI a filled-in form or any answer from a real person.',
      'AI must not reword a validated tool. Your team and your supervisor decide any change to its items.',
    ],
    disclose: 'If AI helped you build or word a data collection tool, describe that in the methods, and name any writing help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'missing-variables', sub: 'variables', t: 'Find missing variables', p: "I am a medical student building the data collection tools for my study. My task is to list every variable my question needs. I will paste my objectives and my variable list under this prompt. Give me a table with these columns: objective, variables I have for it, what may be missing. Then list any variable that has no definition, no unit or no time of measurement. Do not add variables that no objective needs. Use plain language. My work is below." },
      { id: 'outcome-definition', sub: 'variables', t: 'Sharpen my primary outcome definition', p: "I am a medical student building the data collection tools for my study. My task is to define the primary outcome exactly. Read my definition. List every word in it that two data collectors could read in different ways. For each one, write the question I must answer to make it exact: how it is measured, when, by whom and in what units. Give me a table with these columns: unclear word, question to answer. Do not invent a definition for me. Use plain language. My work is below." },
      { id: 'question-wording', sub: 'questions', t: 'Review my question wording', p: "I am a medical student writing questions for a study form. My task is to write questions that hold one idea each, are not leading and have balanced response scales. Read my draft questions. Give me a table with these columns: question, problem, suggested wording. Flag leading questions, questions that ask two things at once and unbalanced answer choices. If a question comes from a published tool, do not reword it, only tell me. Use plain language. My draft holds no answers from real people. My work is below." },
      { id: 'dictionary-check', sub: 'dictionary', t: 'Check my data dictionary', p: "I am a medical student building the data collection tools for my study. My task is to write the data dictionary: each variable, its type, its code and its allowed values. Read my dictionary. Give me a list of problems: variables with no type, codes that overlap, allowed values that leave a gap, and no rule for missing or unclear entries. Then show the fixed rows in a table with these columns: variable, type, codes, allowed values, missing rule. Use plain language. My work is below." },
      { id: 'ranges-skips', sub: 'build', t: 'Suggest checks for my form', p: "I am a medical student building a draft data collection form. My task is to add required fields, valid ranges and skip logic. I will paste my list of items and their answer types under this prompt. Give me a table with these columns: item, should it be required, range or format check to consider, skip rule to consider. Mark any range you suggest as unverified, because I will set the real limits with my supervisor. Use plain language. The list holds no participant data. My work is below." },
      { id: 'item-match', sub: 'trim', t: 'Match items to variables', p: "I am a medical student building the data collection tools for my study. My task is to match every item on the form to a variable and delete the rest. I will paste my form items and my variable list under this prompt. Give me a table with these columns: item, variable it feeds, which analysis could use it. Then list the items that match no variable and the variables that no item collects. Do not delete anything. I decide what goes. Use plain language. My work is below." },
      { id: 'teammate-test', sub: 'colleague', t: 'Plan my test with a teammate', p: "I am a medical student building a draft data collection form. My task is to test the draft on a teammate and time it before it goes anywhere else. Write a one-page plan for that test: what to tell the teammate, what to watch for while they think aloud, and a short table to record problems with these columns: item, what confused them, fix, new version number. Keep it to a 20-minute session. Use plain language. This test is on a teammate only, not on participants." },
    ],
  },

  'journey/analysis-plan': {
    may: [
      'Check your analysis plan for gaps and for parts that do not match each other.',
      'Draft empty table shells from your variable list.',
      'Write questions to take to a statistician.',
      'Point out gaps in your data management plan.',
    ],
    check: [
      'A statistician or your supervisor confirms the test for the primary outcome.',
      'The plan matches your question sheet, your sample size sheet and your data dictionary.',
      'Both plans are checked and dated before any data exist.',
    ],
    never: [
      'Never give AI raw data, now or later. It works on the plan and the variable list only.',
      'AI must not choose your confounders or subgroups. You choose them in advance from the literature.',
    ],
    disclose: 'If AI helped with the analysis plan, describe that in the methods with the tool, version, date and the full prompt, and name any writing help in the cover letter and in the acknowledgements.',
    prompts: [
      { id: 'primary-check', sub: 'primary-analysis', t: 'Check my primary analysis', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. My task is to fix the primary outcome, its time point and its exact analysis. Read what I wrote. Give me a list of what is missing or unclear: the outcome type, the groups compared, the time point, the test and what will be reported. Then write three questions I should ask a statistician about my choice of test. Do not choose the test for me. Use plain language. My work is below." },
      { id: 'table-one', sub: 'describe', t: 'Draft my Table 1 shell', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. My task is to plan how I will describe the sample. From my variable list, draft an empty Table 1 with these columns: characteristic, how it will be summarised, all participants. Add one column per group if I named groups. Leave every cell for numbers empty. Use only the variables I give you. Use plain language. My work is below." },
      { id: 'secondary-review', sub: 'secondary', t: 'Review my secondary analyses', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. My task is to list the secondary analyses, the confounders and the planned subgroups. Read my list. Give me a table with these columns: analysis, outcome, variables used, is the reason for it written. Count how many tests I plan. Flag any confounder or subgroup that has no reason given. Do not add confounders or subgroups. I choose them from the literature. Use plain language. My work is below." },
      { id: 'missing-rule', sub: 'missing', t: 'Check my missing data rule', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. My task is to say how I will handle missing data and to name the software. Read my rule. List the questions it leaves open: which variables it covers, how missing values will be counted and reported, and what happens to a participant with a missing primary outcome. Give me a numbered list of questions to settle with a statistician. Do not choose a method for me. Use plain language. My work is below." },
      { id: 'shells', sub: 'shells', t: 'Draft empty table shells', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. My task is to draft the empty tables. From my primary and secondary analyses, draft one table shell for each, with a title, column headings and row labels, and every cell for numbers left empty. Use only the outcomes, groups and variables I give you. Under each shell, write one line naming the analysis in my plan that fills it. Use plain language. My work is below." },
      { id: 'plan-match', sub: null, t: 'Compare my plan with earlier steps', p: "I am a medical student writing the statistical analysis plan for my study, before any data exist. I will paste my primary question, my sample size write-up and my primary analysis under this prompt. Check that all three name the same outcome, the same groups and the same time point, and that the main analysis is the one the sample size was calculated for. Give me a table with these columns: item, question sheet, sample size sheet, analysis plan, match or not. Change nothing. Use plain language." },
      { id: 'data-plan-gaps', sub: 'storage', t: 'Check my data plan for gaps', p: "I am a medical student writing the data management plan for my study, before any data exist. My task is to write where the data will live and who can access them. Read my draft plan. Give me a list of what is missing under these headings: storage, access, coding key, backup, retention, sharing. Write each gap as a question I must answer. Do not name a storage product. My institution decides what is approved. Use plain language. The plan holds no participant data. My work is below." },
      { id: 'statistician-questions', sub: 'agree', t: 'List questions for a statistician', p: "I am a medical student and both my plans, the statistical analysis plan and the data management plan, need checking before any data exist. From my plans, write a half-page summary a statistician can read in two minutes, then eight short questions I should ask. Start with the question on the primary analysis. Keep every outcome, test and number exactly as I wrote it. Give me the summary, then a numbered list. Use plain language. My work is below." },
    ],
  },

  'journey/protocol': {
    may: [
      'List items missing from your protocol against the guideline items you paste.',
      'Edit your wording so it is shorter and clearer.',
      'Check that the question, objectives and numbers are the same in every section.',
    ],
    check: [
      'Every reference in the background is one you have read and checked.',
      'The objectives, sample size and analysis are identical to your earlier sheets.',
      'Your supervisor signs off the full protocol.',
    ],
    never: [
      'AI must never register or submit anything.',
      'AI must not change your methods. It may only point out gaps and tidy wording.',
      'AI must never add a reference you did not give it.',
    ],
    disclose: 'If AI helped you write or edit the protocol, describe that help in the cover letter and in the acknowledgements when the paper is written.',
    prompts: [
      { id: 'outline-check', sub: 'outline', t: 'Check my outline against the template', p: "I am a medical student writing the protocol for my study. My task is to set up the outline from my institution's template or from a reporting guideline. I will paste the headings of that template and my own outline under this prompt. Give me a table with these columns: template heading, where it is in my outline, missing or not. Then list my headings that the template does not have. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Use plain language." },
      { id: 'background-edit', sub: 'background', t: 'Edit my background section', p: "I am a medical student writing the protocol for my study. My task is the background and justification: what is known, what is not, and why this study is needed. Edit my draft so it is shorter and clearer, in plain language. Keep every reference where I put it. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Do not add any claim or reference. Give me the edited text, then a list of sentences that have no reference. My work is below." },
      { id: 'objectives-match', sub: 'objectives', t: 'Check my objectives match', p: "I am a medical student writing the protocol for my study. My task is to paste the question, objectives and hypotheses and keep them identical across all documents. I will paste the version from my question sheet and the version in my protocol under this prompt. Compare them word by word. Give me a table with these columns: item, question sheet wording, protocol wording, same or different. Do not rewrite either version. Use plain language." },
      { id: 'methods-check', sub: 'methods-design', t: 'Check my methods section', p: "I am a medical student writing the protocol for my study. My task is the section on design, setting, participants and sample size. Read my draft. Give me a list of what a reader would still need in order to repeat the study: where and when, who is eligible, how they are chosen, and the inputs and result of the sample size calculation. Then suggest clearer wording for unclear sentences, in a table with these columns: my sentence, clearer version. Do not change any method or number. Use plain language. My work is below." },
      { id: 'plans-summary', sub: 'methods-analysis', t: 'Summarise my analysis and data plans', p: "I am a medical student writing the protocol for my study. My task is to add a summary of the statistical analysis plan and the data management plan. I will paste both plans under this prompt. Draft two short paragraphs for the protocol. The first covers the primary outcome, the main analysis and how missing data are handled. The second covers storage, access and retention. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Use plain language." },
      { id: 'timeline-check', sub: 'timeline-budget', t: 'Check my timeline and budget', p: "I am a medical student writing the protocol for my study. My task is to add a dated timeline and a budget. Read my timeline and budget. Give me a list of steps that have no date or no owner, steps whose dates overlap in a way that cannot work, and costs that the methods imply but the budget does not list. Write each one as a question. Do not invent dates or prices. Use plain language. My work is below." },
      { id: 'missing-items', sub: 'complete', t: 'List missing protocol items', p: "I am a medical student writing the protocol for my study. My task is to check that the protocol is complete before I version and date it. I will paste the list of items from the guideline or template I follow, and then my protocol. Give me a table with these columns: item, found in my protocol or not, where, what to add. Use only the sources I give you. If you state something that is not in them, mark it as unverified. Do not write the missing sections for me. Use plain language." },
    ],
  },

  'journey/ethics': {
    may: [
      'Rewrite your consent wording in plainer language.',
      'Point out gaps in your information sheet and in your checklist.',
      'Help you draft questions for the research office and replies to the committee.',
    ],
    check: [
      'The consent documents still say what your protocol says after any rewording.',
      'The data protection answers use the same words as your data management plan.',
      'Only the committee decides the type of review and gives approval.',
    ],
    never: [
      'AI must never mark ethics as approved or say your study is exempt.',
      'Never give AI anything about a real participant. The consent draft holds no participant data.',
      'AI must not submit anything to the committee.',
    ],
    disclose: 'If AI helped you write the consent documents or the application, describe that help in the cover letter and in the acknowledgements when the paper is written.',
    prompts: [
      { id: 'office-questions', sub: 'requirements', t: 'Draft questions for the research office', p: "I am a medical student preparing an ethics application for my study. My task is to ask the research office what the committee needs. Draft a short, polite message of under 120 words that asks for the ethics forms, the consent templates, the meeting dates and the submission deadline, and asks which type of review may apply. Add one line describing my study from the notes I give. Do not say which type of review applies. Only the committee decides that. Use plain language. My work is below." },
      { id: 'consent-plain', sub: 'consent', t: 'Rewrite my consent in plain language', p: "I am a medical student preparing an ethics application. My task is the participant information sheet and consent form. Rewrite my draft in plain language with short sentences that an adult with no medical training can follow. Keep every fact, risk and promise exactly as I wrote it. Do not add or remove any. Give me the new text, then a table with these columns: my sentence, new sentence, why changed. My draft holds no participant data. My work is below." },
      { id: 'consent-gaps', sub: 'consent', t: 'Check my consent sheet for gaps', p: "I am a medical student preparing an ethics application. My task is the participant information sheet and consent form. Check whether my draft covers each of these: purpose, what is involved, risks, benefits, that taking part is voluntary, the right to withdraw, confidentiality and contacts. Give me a table with these columns: part, covered or not, where, what is unclear. Do not write the missing parts for me. I will write them from my protocol. Use plain language. My work is below." },
      { id: 'pressure-check', sub: 'vulnerable', t: 'Check my plan against pressure', p: "I am a medical student preparing an ethics application. My task is to say how I will protect vulnerable groups from pressure to take part. Read my plan and the groups I say apply. For each group, give me one line on where a person could still feel pressure under my plan, written as a question the committee might ask. Give me a table with these columns: group, my protection, question the committee might ask. Do not say whether my plan is acceptable. Use plain language. My work is below." },
      { id: 'data-answers', sub: 'data-protection', t: 'Compare my answers with my plan', p: "I am a medical student preparing an ethics application. My task is to copy the data protection answers from my data management plan. I will paste the plan and my form answers under this prompt. Compare them on four points: who can see identifiable data, where it is kept, how it is coded and when it is destroyed. Give me a table with these columns: point, what the plan says, what the form says, same or different. Use only the sources I give you. Change nothing. Use plain language." },
      { id: 'committee-reply', sub: 'letter', t: 'Draft a reply to the committee', p: "I am a medical student and the ethics committee has sent questions about my application. My task is to answer them quickly and clearly. I will paste their questions and my notes for each answer under this prompt. Draft a point-by-point reply as a table with these columns: committee question, our answer, where the document was changed. Use only the sources I give you. If my notes do not answer a question, write needs an answer. Do not promise anything I did not write. Use plain, polite language." },
      { id: 'change-log', sub: 'amendments', t: 'Lay out a change log', p: "I am a medical student and my study is going to the ethics committee. My task is to start a log of changes to the protocol and agree how we amend it. Lay out a simple change log as an empty table with these columns: date, what changed, reason, protocol version, date sent to the committee, date approved. Then write a three-line rule for my team on what to do before any change is applied. Use plain language." },
    ],
  },
};
