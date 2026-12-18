// "AI at this step" boxes and ready-made prompts for the nine steps of the systematic review pathway.
// Work order 05. Keyed by step, like kit-review.mjs. Plain text only: no markdown and no links.
// may, check, never: what AI may help with, what the student checks, what AI must never do or be given.
//   Built from review C section 3 (rows for question, literature, protocol, analysis and writing) and from
//   what the review pathway already says: two reviewers work independently and the reviewers make the judgements.
// disclose: where AI use from this step is disclosed.
// prompts: id is unique in the step. sub is a subtask id from kit-review.mjs, or null for a whole-step prompt.
//   t is the button label. p is the prompt. The site adds the student's own text and a standard closing line.

const SRC = "Use only the sources I give you. If you state something that is not in them, mark it as unverified.";

export const aiReview = {
  // ---------------------------------------------------------------- 01
  "systematic-review/question": {
    may: [
      "Suggest clearer wordings of your review question and break it into PICOS.",
      "Point out eligibility criteria that two people could read in different ways.",
      "Suggest search words for finding existing reviews.",
      "Help you word why a new review is needed, from the reviews you found yourself.",
    ],
    check: [
      "Search PubMed, the Cochrane Library and PROSPERO yourself. An AI cannot tell you that no review exists.",
      "Look up every review the AI names. If you cannot find it, it does not count.",
      "Agree the final question with your supervisor.",
    ],
    never: [
      "AI must never mark the question as final. You and your supervisor do that.",
      "AI must never add a review or study that you did not find yourself.",
    ],
    disclose: "If AI helped to word the question or criteria, say so in the cover letter and in the acknowledgements of the review.",
    prompts: [
      { id: "review-search-words", sub: "existing-reviews", t: "Suggest words to find reviews",
        p: "I am a medical student starting a systematic review. This step is to settle the review question. My task now is to look for existing systematic reviews on my topic. My work is below. Give me a list of search words and synonyms I could try in PubMed and the Cochrane Library, grouped by concept. Do not name or describe any existing review, because I will search for them myself. Use plain language and keep the list short." },
      { id: "compare-reviews", sub: "need", t: "Compare the reviews I found",
        p: "I am a medical student starting a systematic review. My task is to write why a new review is needed. The existing reviews I found are below, with their year and what they covered. Make a table with these columns: review, year, population, what it compared, outcomes, what it left out. Then list up to three things a new review could add. " + SRC + " Use plain language." },
      { id: "need-wording", sub: "need", t: "Tighten my reason for the review",
        p: "I am a medical student starting a systematic review. I have written why a new review is needed. My work is below. Tell me in plain language whether the reason is clear and specific. List any sentence that claims more than my notes support. Then give me two shorter versions of the paragraph, each under 80 words. Do not add facts, numbers or references that are not in my text." },
      { id: "scope-check", sub: "scoping-search", t: "Judge if my scope fits",
        p: "I am a medical student starting a systematic review. I ran a quick scoping search and wrote down roughly how many studies may be eligible. My work is below. Tell me in plain language whether the question looks too broad, too narrow or about right for a student review, based only on my numbers. Then give me three ways to narrow it and three ways to widen it, as two short lists. Do not guess how many studies exist." },
      { id: "picos", sub: "picos", t: "Break my question into PICOS",
        p: "I am a medical student starting a systematic review. My task is to write the review question with PICOS: population, intervention or exposure, comparison, outcomes and study designs. My work is below. Make a table with these columns: PICOS part, what I wrote, what is unclear, a clearer wording. Then give me three versions of the full question in one sentence each. Use plain language. Do not choose the final question for me." },
      { id: "criteria-gaps", sub: "criteria", t: "Find gaps in my criteria",
        p: "I am a medical student starting a systematic review. My task is to write the inclusion and exclusion criteria. My PICOS and my criteria are below. List every rule that two reviewers could read in different ways, and say why. List anything in my PICOS that has no rule yet. For each limit on language or date, tell me if I gave a reason. Give the answer as three short lists in plain language. Do not rewrite my question." },
      { id: "criteria-disagreements", sub: "criteria-test", t: "Fix rules we disagreed on",
        p: "I am a medical student starting a systematic review. A colleague and I tested our eligibility criteria on five abstracts. The rules we disagreed on are below, with what each of us decided. For each disagreement, suggest one clearer wording of the rule and one example of a study it would include and one it would exclude. Give the answer as a table with these columns: rule, why we disagreed, clearer wording, examples. Use plain language." },
      { id: "supervisor-questions", sub: "supervisor", t: "Prepare questions for my supervisor",
        p: "I am a medical student starting a systematic review. I am about to check my review question and eligibility criteria with my supervisor. My work is below. Write a list of up to eight short questions I should ask, starting with the decisions I seem least sure about. Add two questions for a librarian and two for a clinician about which outcomes matter to patients. Use plain language." },
    ],
  },
  // ---------------------------------------------------------------- 02
  "systematic-review/protocol": {
    may: [
      "List the PRISMA-P items that are missing from your protocol draft.",
      "Suggest clearer wording for a section you have written.",
      "Point out where the synthesis plan is too vague to follow.",
      "Check that your planned dates are in a sensible order.",
    ],
    check: [
      "Check the missing-item list against the PRISMA-P checklist yourself.",
      "Make sure every method in the protocol is one your team chose and can carry out.",
      "Agree the protocol with your supervisor before you register.",
    ],
    never: [
      "AI must never register or submit anything. You fill in the registration yourself.",
      "AI must never choose your methods for you.",
    ],
    disclose: "If AI helped to write or check the protocol, say so in the cover letter and in the acknowledgements of the review.",
    prompts: [
      { id: "missing-items", sub: "outline", t: "List missing PRISMA-P items",
        p: "I am a medical student writing the protocol for a systematic review. My task is to write it under the PRISMA-P headings. My draft is below, and I will paste the PRISMA-P checklist under it. Make a table with these columns: checklist item, found in my draft (yes, partly or no), what is missing. " + SRC + " Use plain language. Do not write the missing parts for me." },
      { id: "methods-clear", sub: "methods", t: "Check my methods are specific",
        p: "I am a medical student writing the protocol for a systematic review. My task is to name the databases, the screening method and the risk-of-bias tool in advance. My work is below. List each method that is not specific enough for another team to repeat, and say what detail is missing. Give the answer as a short list in plain language. Do not choose a database or tool for me. If I have left a choice open, tell me to decide it with my supervisor." },
      { id: "synthesis-plan", sub: "synthesis-plan", t: "Test my synthesis plan",
        p: "I am a medical student writing the protocol for a systematic review. My task is to fix the outcomes and the synthesis plan. My work is below. Check that I have named the primary outcome, the effect measure, the model, and when I would or would not pool results. Give the answer as a table with these columns: part of the plan, what I wrote, what is unclear. Then write three questions I should ask a statistician. Use plain language." },
      { id: "subgroups", sub: "heterogeneity", t: "Check my subgroup reasons",
        p: "I am a medical student writing the protocol for a systematic review. My task is to plan the subgroup and sensitivity analyses in advance. My work is below. For each planned analysis, tell me if I gave a reason and if the reason is clear. Tell me if the list looks too long for a student review. Give the answer as a table with these columns: analysis, my reason, is it clear, comment. Use plain language. Do not add new analyses." },
      { id: "timeline", sub: "timeline", t: "Check my review dates",
        p: "I am a medical student planning the dates for a systematic review. My planned dates for each stage are below. Check that the stages are in a workable order and point out any stage that has no time set aside. Give the answer as a list of problems, each with one suggested fix. Use plain language. Do not tell me how long a stage should take unless my own notes say so." },
      { id: "supervisor-summary", sub: "supervisor", t: "Summarise the protocol for my supervisor",
        p: "I am a medical student writing the protocol for a systematic review. I am about to agree it with my supervisor before I register it. My draft is below. Write a one-page summary in plain language with these headings: question, eligibility, sources, selection, extraction, risk of bias, synthesis. Under it, list the decisions that still look open. Use only what is in my draft and mark anything you had to guess as unverified." },
      { id: "registration-check", sub: "register", t: "Check my registration text",
        p: "I am a medical student about to register a systematic review protocol. I will fill in and submit the registration form myself. My registration text is below, with the field names from the form. List every field that is empty, unclear or does not match the rest of my text. Give the answer as a table with these columns: field, problem, what to check. Use plain language. Do not write new methods for me." },
    ],
  },
  // ---------------------------------------------------------------- 03
  "systematic-review/search": {
    may: [
      "Suggest synonyms, spellings and abbreviations for each concept block.",
      "Check your search string for errors in brackets, AND and OR.",
      "Draft a version of your search for a second database, for you to test.",
      "Suggest places to look for grey literature and trial registries.",
    ],
    check: [
      "Look up every suggested MeSH or Emtree term in the database yourself. AI can make up terms.",
      "Run each search yourself and record the real number of results.",
      "Test the search against the studies you already know.",
    ],
    never: [
      "AI must never add references that are not in your saved records or not found by the reference checker.",
      "AI must never replace the database search. A list of studies from an AI is not a search.",
    ],
    disclose: "If AI helped to build or translate the search, describe it in the methods and in the cover letter, because the search is part of data collection.",
    prompts: [
      { id: "concepts", sub: "concepts", t: "Split my question into concepts",
        p: "I am a medical student building the search for a systematic review. My task is to split the review question into concept blocks. My question is below. Give me a table with these columns: concept block, which part of the question it covers, should it be in the search (yes or no), why. Use plain language. Do not write the search string yet." },
      { id: "synonyms", sub: "terms", t: "Suggest synonyms for each concept",
        p: "I am a medical student building the search for a systematic review. My task is to find index terms and free-text synonyms for each concept block. My concept blocks and the terms I have so far are below. For each block, list more free-text synonyms, spellings and abbreviations. List possible index terms in a separate column and mark every one as unverified, because I will look each one up in the database myself. Give the answer as a table in plain language." },
      { id: "string-errors", sub: "string", t: "Check my search string",
        p: "I am a medical student building the PubMed search for a systematic review. My search string is below. Check it for errors: brackets that do not match, AND and OR in the wrong place, phrases without quotation marks, and truncation that may pull in unrelated words. Give the answer as a numbered list, one problem per line, each with the corrected piece of the string. Use plain language. Do not tell me how many results it will find." },
      { id: "missed-studies", sub: "test-set", t: "Find why studies were missed",
        p: "I am a medical student testing the search for a systematic review. My search missed some studies that I already know are eligible. My search string is below, with the title and abstract of each missed study. For each study, tell me which words in its title or abstract my search does not cover, and suggest one change to the string. " + SRC + " Give the answer as a table in plain language." },
      { id: "peer-check-note", sub: "peer-check", t: "Write a note for the librarian",
        p: "I am a medical student building the search for a systematic review. I am about to ask a librarian or a second person to check my search. My question, concept blocks and search string are below. Write a short message, under 150 words, that explains what the review is about and what I want checked. Under it, list the parts of the search I should point out as least certain. Use plain language." },
      { id: "translate", sub: "translate", t: "Draft the search for another database",
        p: "I am a medical student running the search for a systematic review. My task is to translate my PubMed search for a second database, which I name below with my final PubMed string. Write a draft version for that database, line by line. Next to each line, say what you changed and why. Mark every index term and every field code as unverified, because I will check each one in the database before I run it. Use plain language." },
      { id: "other-sources", sub: "other-sources", t: "List other places to search",
        p: "I am a medical student running the search for a systematic review. My task is to search grey literature and trial registries. My question and the sources I plan to use are below. Give me a checklist of types of source I may have left out, such as registries, conference abstracts, theses and reference lists. For each type, add one line on what to record when I search it. Use plain language. Do not name any study." },
      { id: "search-record", sub: "strings-saved", t: "Check my search record",
        p: "I am a medical student running the search for a systematic review. My task is to save each search exactly as run. My search record is below. For each source, tell me if the full string, the date and the number of results are all there. Give the answer as a table with these columns: source, string saved, date saved, results saved, what is missing. Use plain language. Do not change any of my numbers." },
    ],
  },
  // ---------------------------------------------------------------- 04
  "systematic-review/screening": {
    may: [
      "Help you write and tighten the one-page screening guide.",
      "Suggest clearer wording for a rule after you and the second reviewer disagreed.",
      "Check that your flow counts add up.",
    ],
    check: [
      "Two people screen every record independently. You make each decision yourself.",
      "Read the full text yourself before you exclude it and record the reason.",
      "Copy the counts from your screening tool, not from an AI.",
    ],
    never: [
      "AI must never replace the second reviewer.",
      "AI must never make the final include or exclude decision.",
      "AI must never settle a disagreement between reviewers. That is for discussion or a third reviewer.",
    ],
    disclose: "If AI was used in any part of screening, describe it in the methods and in the cover letter, because screening is part of data collection.",
    prompts: [
      { id: "guide-draft", sub: "guide", t: "Draft my screening guide",
        p: "I am a medical student about to screen records for a systematic review. My task is to write a one-page screening guide. My eligibility criteria are below. Turn them into a short guide with these parts: include if, exclude if, when unsure. Under each rule, leave a line marked example needed, so that I can add real examples from my own records. Use plain language and do not add rules that are not in my criteria." },
      { id: "guide-unclear", sub: "guide", t: "Find unclear rules in my guide",
        p: "I am a medical student about to screen records for a systematic review. My one-page screening guide is below. List every rule that two reviewers could apply in different ways, and say why. For each one, suggest a clearer wording. Give the answer as a table with these columns: rule, why it is unclear, clearer wording. Use plain language. Do not change what my criteria mean." },
      { id: "test-round-fixes", sub: "test-round", t: "Fix rules after the test round",
        p: "I am a medical student screening records for a systematic review. A second reviewer and I screened the same test set and compared our decisions. The types of record we disagreed on are below, with the rule involved. We have already agreed each decision ourselves. For each type, suggest how to reword the rule in our screening guide so that the same disagreement does not happen again. Give the answer as a table in plain language. Do not decide whether any record is included." },
      { id: "exclusion-reasons", sub: "full-texts", t: "Tidy my exclusion reasons",
        p: "I am a medical student screening full texts for a systematic review. The reviewers have already made every decision. The reasons we used for excluding full texts are below. Group reasons that mean the same thing and suggest one short, standard wording for each group. Give the answer as a table with these columns: our wording, standard wording. Use plain language. Do not judge whether any study should be included or excluded." },
      { id: "counts-check", sub: "counts", t: "Check my counts add up",
        p: "I am a medical student screening records for a systematic review. The counts from my screening tool are below: records identified, removed, screened, excluded, full texts assessed, excluded with reasons, and included. Check the arithmetic step by step and show each sum. List every place where the numbers do not add up. Use plain language. Do not change or guess any number. If a count is missing, say which one." },
      { id: "flow-check", sub: "flow", t: "Check my flow diagram numbers",
        p: "I am a medical student finishing the screening for a systematic review. I have typed out the boxes of my flow diagram below, with the number in each box. Check that every box sums correctly from the box before it, and that the exclusion reasons add up to the number of full texts excluded. Give the answer as a list of checks, each marked correct or not correct. Use plain language and do not invent any number." },
    ],
  },
  // ---------------------------------------------------------------- 05
  "systematic-review/extraction": {
    may: [
      "Check your extraction form against the protocol and list missing columns.",
      "Help you word an email to study authors about missing data.",
      "Help you set out the log of differences between the two extractors.",
    ],
    check: [
      "Two people extract independently, or a second person checks every entry.",
      "Check every number against the page or table of the paper yourself.",
      "Resolve differences by discussion or a third reviewer, not by asking an AI.",
    ],
    never: [
      "AI must never replace the second extractor.",
      "AI must never fill in a number that you have not checked against the paper.",
    ],
    disclose: "If AI was used in any part of data extraction, describe it in the methods and in the cover letter, because extraction is data collection.",
    prompts: [
      { id: "form-gaps", sub: "form", t: "Check my form against the protocol",
        p: "I am a medical student extracting data for a systematic review. My task is to build the extraction form from my protocol. The outcomes and methods from my protocol are below, with the column names of my form. List anything in the protocol that has no column, and any column that the protocol does not need. Give the answer as two short lists in plain language. " + SRC },
      { id: "pooling-columns", sub: "numbers", t: "Check my columns for pooling",
        p: "I am a medical student extracting data for a systematic review. My task is to add columns for the numbers I need for pooling. My outcomes, the effect measure from my protocol and my column names are below. Tell me which outcomes have no columns for their numbers yet. Give the answer as a table with these columns: outcome, type of outcome, columns I have, columns that seem missing. Use plain language. Mark anything you are unsure of as a question for my statistician." },
      { id: "form-test-fixes", sub: "form-test", t: "Improve the form after testing",
        p: "I am a medical student extracting data for a systematic review. Two of us tried the extraction form on a few studies and compared. The problems we found are below. For each problem, suggest one change to the form or one line of instruction for extractors. Give the answer as a table with these columns: problem, suggested change. Use plain language. Do not extract any data yourself." },
      { id: "duplicate-reports", sub: "duplicate-reports", t: "Plan my duplicate report check",
        p: "I am a medical student extracting data for a systematic review. My task is to look for duplicate reports of the same study. The columns of my extraction table are below. Give me a short checklist of what to compare across reports, using only columns I have, and suggest how to record that two reports are linked. Use plain language. I will do the comparing myself, so do not ask for my extracted data." },
      { id: "author-email", sub: "authors", t: "Draft an email to authors",
        p: "I am a medical student extracting data for a systematic review. My task is to email the authors of a study for missing data. Below I describe the review in one line and list exactly which numbers are missing and for which outcome. Write a polite email under 150 words that asks for those numbers and nothing else. Leave [author name] and [study title] for me to fill in. Use plain language. Do not guess the missing values." },
      { id: "differences-log", sub: "compare", t: "Set out my differences log",
        p: "I am a medical student extracting data for a systematic review. Two of us extracted independently and are now comparing. Suggest a simple layout for a log of differences, as a table with named columns, so that we can record each difference, what each extractor entered, what we decided and why. Then list three common reasons for differences that I should note, based only on the notes below. Use plain language. We will resolve every difference ourselves." },
    ],
  },
  // ---------------------------------------------------------------- 06
  "systematic-review/risk-of-bias": {
    may: [
      "Explain in plain words a part of the tool guidance that you paste in.",
      "Check that your support sentences are clear and match your judgements.",
      "Help you word how risk of bias will be used in the synthesis.",
    ],
    check: [
      "Two assessors judge each study independently, using the tool guidance.",
      "Check every quote against the paper yourself.",
      "Resolve disagreements by discussion or a third reviewer.",
    ],
    never: [
      "AI must never make the risk-of-bias judgement. The reviewers do.",
      "AI must never replace the second assessor.",
    ],
    disclose: "If AI was used in any part of the risk-of-bias assessment, describe it in the methods and in the cover letter.",
    prompts: [
      { id: "tool-question", sub: "tool", t: "Prepare my tool choice question",
        p: "I am a medical student assessing risk of bias for a systematic review. My task is to pick the tool for each study design. The designs of my included studies and the tools I plan to use are below. Do not choose for me. Make a table with these columns: study design, tool I named, anything I should confirm. Then write three short questions I can ask my supervisor about the choice. Use plain language." },
      { id: "explain-guidance", sub: "guidance", t: "Explain the tool guidance",
        p: "I am a medical student assessing risk of bias for a systematic review. My task is to read the guidance document of the tool. I have pasted one section of the guidance below. Explain it in plain language, one signalling question at a time, in a table with these columns: question, what it is asking, what I would look for in a paper. " + SRC + " Do not judge any study." },
      { id: "support-check", sub: "support", t: "Check my support sentences",
        p: "I am a medical student assessing risk of bias for a systematic review. The reviewers have made every judgement. My task is to write one sentence of support for each domain judgement. My judgements and sentences are below. For each one, tell me if the sentence clearly gives a reason, and if the reason fits the judgement. Give the answer as a table with these columns: domain, judgement, is the support clear, comment. Use plain language. Do not change any judgement." },
      { id: "disagreement-notes", sub: "resolve", t: "Tidy our disagreement notes",
        p: "I am a medical student assessing risk of bias for a systematic review. Two assessors rated each study and we have resolved our disagreements ourselves. Our notes are below. Turn them into a tidy table with these columns: study, domain, first rating, second rating, final rating, reason. Use only what is in my notes and leave a cell empty if the notes do not say. Use plain language. Do not suggest a different rating." },
      { id: "table-consistency", sub: "chart", t: "Check my table is consistent",
        p: "I am a medical student assessing risk of bias for a systematic review. My risk-of-bias table is below, with a judgement for each domain and an overall judgement for each study. List any study where a domain has no judgement, and any row where the wording of a judgement differs from the other rows. Give the answer as a short list in plain language. Do not tell me what any judgement should be." },
      { id: "use-in-synthesis", sub: "use", t: "Word my plan for using it",
        p: "I am a medical student assessing risk of bias for a systematic review. My task is to plan how risk of bias will feed the synthesis. My protocol text on this and my notes are below. Tell me if the plan is specific enough for someone else to follow. Then give me two clearer wordings of my plan, each under 60 words. Use plain language. Do not add an analysis that is not in my protocol." },
    ],
  },
  // ---------------------------------------------------------------- 07
  "systematic-review/synthesis": {
    may: [
      "Check that your analysis follows the plan in your protocol.",
      "Suggest analysis code for you to run and check yourself.",
      "Ask you questions about what your pooled tables and plots show.",
      "Help you set out a narrative synthesis from your own tables.",
    ],
    check: [
      "Run the analysis yourself in your own software and check the output against the extraction table.",
      "Check every number in the text against your own output.",
      "Go through the results with your supervisor, and a statistician if you can.",
    ],
    never: [
      "AI must never be the tool that calculates your pooled results.",
      "AI must never decide whether to pool. That follows your protocol and your team.",
      "Never give an AI participant-level data. Give it the plan and summary tables only.",
    ],
    disclose: "If AI helped with the analysis, the code or a figure, describe it in the methods with the tool, version, date and the full prompt, and in the cover letter.",
    prompts: [
      { id: "pool-reasons", sub: "pool-decision", t: "Test my reasons for pooling",
        p: "I am a medical student doing the synthesis for a systematic review. My task is to decide whether pooling makes sense and write why. My table of study characteristics and my written reason are below. List the differences between studies in population, intervention, comparator, outcome and design that my reason does not mention. Give the answer as a table with these columns: feature, differences I see in your table, mentioned in your reason. Use plain language. Do not make the decision for me." },
      { id: "plan-match", sub: "measure-model", t: "Check analysis against my protocol",
        p: "I am a medical student doing the synthesis for a systematic review. My task is to use the effect measure and model fixed in the protocol. The synthesis plan from my protocol is below, with what I am now doing. List every point where the two differ. Give the answer as a table with these columns: protocol says, I am doing, same or different. Use plain language. Do not recommend a different measure or model." },
      { id: "code", sub: "pool", t: "Suggest code for my analysis",
        p: "I am a medical student doing the meta-analysis for a systematic review. I will run the analysis myself in the software I name below. The synthesis plan from my protocol and the column names of my data are below. Write code that follows the plan and draws a forest plot, with a plain language comment above each line saying what it does. Do not ask for my data and do not report any results. List what I should check in the output." },
      { id: "heterogeneity", sub: "heterogeneity", t: "Question my heterogeneity notes",
        p: "I am a medical student doing the synthesis for a systematic review. My task is to look at heterogeneity and explore its causes. My summary results and my written description are below. Ask me up to six questions about what the results show and whether my description matches the numbers I gave. Then list any sentence where I explain the heterogeneity with a cause that was not planned in my protocol. Use plain language. Do not write the interpretation for me." },
      { id: "sensitivity", sub: "sensitivity", t: "Check my sensitivity analyses",
        p: "I am a medical student doing the synthesis for a systematic review. My task is to run the planned sensitivity analyses. The list from my protocol is below, with the summary results I have so far. Tell me which planned analyses I have not reported yet and which reported ones were not planned. Give the answer as a table with these columns: analysis, planned, reported. Use plain language and do not interpret the results." },
      { id: "narrative", sub: "narrative", t: "Set out my narrative synthesis",
        p: "I am a medical student doing the synthesis for a systematic review. I cannot pool the results, so my task is to write a structured narrative synthesis. My table of study results is below. Suggest how to group the studies and give me an outline with a heading for each group. Under each heading, list the studies from my table and the direction of effect that my table reports. " + SRC + " Use plain language." },
      { id: "changes", sub: "changes", t: "List changes from my protocol",
        p: "I am a medical student doing the synthesis for a systematic review. My task is to list every change from the protocol. The synthesis section of my protocol is below, with a description of what I did. Make a table with these columns: what the protocol said, what was done, my reason. Leave the reason cell empty where I have not given one, so that I can fill it in. Use plain language. Do not invent a reason." },
      { id: "supervisor-pack", sub: "supervisor", t: "Prepare for my results meeting",
        p: "I am a medical student doing the synthesis for a systematic review. I am about to go through the results with my supervisor. My summary results and notes are below. Write a one-page summary in plain language with these headings: what was pooled, main result, heterogeneity, sensitivity analyses, changes from the protocol. Then list five questions I should ask. Use only my numbers and mark anything you are unsure of as unverified." },
    ],
  },
  // ---------------------------------------------------------------- 08
  "systematic-review/certainty": {
    may: [
      "Check that every downgrade has a written reason.",
      "Suggest clearer wording for a footnote you have written.",
      "Flag conclusions that sound firmer than the certainty you rated.",
    ],
    check: [
      "The reviewers rate the certainty of each outcome themselves.",
      "A second reviewer checks each rating.",
      "Check every number in the table against your own results.",
    ],
    never: [
      "AI must never make the GRADE judgement or choose a certainty level.",
      "AI must never replace the second reviewer who checks the ratings.",
    ],
    disclose: "If AI helped to word the footnotes or conclusions, say so in the cover letter and the acknowledgements. If it took any part in the ratings, describe that in the methods.",
    prompts: [
      { id: "missing-reasons", sub: "rate-down", t: "Find outcomes with missing notes",
        p: "I am a medical student rating the certainty of evidence for a systematic review. The reviewers make every rating. My task is to consider the five reasons to rate down for each outcome: risk of bias, inconsistency, indirectness, imprecision and publication bias. My notes are below. Make a table with one row per outcome and one column per reason. Write noted or not noted in each cell. Use plain language. Do not suggest a rating." },
      { id: "footnotes", sub: "reasons", t: "Tighten my downgrade reasons",
        p: "I am a medical student rating the certainty of evidence for a systematic review. The reviewers have made every rating. My task is to write a reason for every downgrade, which will become a footnote. My reasons are below. For each one, tell me if a reader could see why we rated down, and give a shorter wording under 30 words. Give the answer as a table in plain language. Do not add or remove a downgrade and do not add facts." },
      { id: "second-check-pack", sub: "second-check", t: "Prepare ratings for the second reviewer",
        p: "I am a medical student rating the certainty of evidence for a systematic review. A second reviewer is about to check each rating. My ratings and reasons are below. Set them out as a table with these columns: outcome, starting level, each downgrade with its reason, final level, second reviewer agrees, notes. Leave the last two columns empty. Use only what I wrote. Use plain language and do not comment on whether a rating is right." },
      { id: "table-check", sub: "table", t: "Check my findings table",
        p: "I am a medical student making the summary of findings table for a systematic review. My table is below. Check that every main outcome has a row, and that each row has the number of studies and participants, the effect, the absolute effects, the certainty and a footnote for each downgrade. Give the answer as a list of what is missing, row by row. Use plain language. Do not change any number or rating." },
      { id: "conclusion-wording", sub: "wording", t: "Match wording to certainty",
        p: "I am a medical student rating the certainty of evidence for a systematic review. My task is to use the certainty level in every conclusion. My conclusions are below, each with the certainty level the reviewers gave. List every conclusion that sounds firmer than its level. For each, give me two softer wordings. Give the answer as a table with these columns: conclusion, certainty, problem, two wordings. Use plain language. Do not change the certainty level or the result." },
    ],
  },
  // ---------------------------------------------------------------- 09
  "systematic-review/reporting": {
    may: [
      "Edit the wording of sections you have written.",
      "List the PRISMA 2020 items that are missing from your draft.",
      "Check that the counts in the text match your flow diagram.",
      "Draft the paragraph that discloses your AI use, from your AI use log.",
    ],
    check: [
      "Check every reference yourself. The authors are responsible for accuracy and for every reference.",
      "Check every number in the text against your own tables and figures.",
      "Read every edit before you accept it.",
    ],
    never: [
      "AI must never be named as an author.",
      "AI must never add references that are not in your saved records or not found by the reference checker.",
      "AI must never remove or shorten your AI use log.",
    ],
    disclose: "Describe AI use in both the cover letter and the review itself: writing help in the acknowledgements, and AI used for searching, screening, extraction, analysis or figures in the methods.",
    prompts: [
      { id: "edit-section", sub: "sections", t: "Edit one section of my draft",
        p: "I am a medical student writing up a systematic review. My task is to write each section of the review. One section of my draft is below. Edit it for clear, plain language and shorter sentences. Then list each change you made and why. Do not add any fact, number or reference that is not in my text, and do not change the meaning of a result. If a sentence needs a reference that I have not given, mark it as unverified." },
      { id: "counts-in-text", sub: "flow", t: "Check counts against the diagram",
        p: "I am a medical student writing up a systematic review. My task is to check the flow diagram against the text. The numbers from my flow diagram are below, with the paragraphs of my draft that mention counts. Make a table with these columns: count, number in the diagram, number in the text, match or not. Use plain language. Do not correct any number yourself. I will check each mismatch against my screening log." },
      { id: "deviations", sub: "deviations", t: "Word my protocol deviations",
        p: "I am a medical student writing up a systematic review. My task is to report every deviation from the protocol. My list of changes is below, with when each happened and why. Write one or two plain sentences for each change, in the order they happened. Do not add a change or a reason that is not in my list. If a change has no reason, write reason needed next to it." },
      { id: "conclusions", sub: "conclusions", t: "Flag overstated conclusions",
        p: "I am a medical student writing up a systematic review. My task is to check that the conclusions match the certainty of the evidence. My conclusions and my summary of findings table are below. List every sentence that claims more than the table supports. For each, give a softer wording. Give the answer as a table with these columns: sentence, problem, softer wording. " + SRC + " Use plain language." },
      { id: "supplements", sub: "supplements", t: "List my supplementary files",
        p: "I am a medical student writing up a systematic review. My task is to prepare the supplementary files. The files I have so far are below, with the places in my draft that refer to a supplement. List every supplement the text mentions that is not in my file list, and every file that the text never mentions. Give the answer as two short lists in plain language. Suggest a clear file name for each one." },
      { id: "prisma-gaps", sub: "checklist-filled", t: "Find missing PRISMA items",
        p: "I am a medical student writing up a systematic review. My task is to fill the PRISMA 2020 checklist. My draft is below, and I will paste the checklist under it. Make a table with these columns: checklist item, found in my draft (yes, partly or no), where, what is missing. " + SRC + " Use plain language. Do not write the missing text for me." },
      { id: "ai-disclosure", sub: null, t: "Draft my AI use statement",
        p: "I am a medical student writing up a systematic review. My AI use log is below, with the tool, version, date, purpose and prompt for each use. Draft three short pieces in plain language: a sentence for the cover letter, a sentence for the acknowledgements about writing help, and a paragraph for the methods about any use in searching, screening, extraction, analysis or figures. Use only what is in my log. Do not leave any use out and do not name the AI as an author." },
      { id: "cover-letter", sub: "submit", t: "Draft my cover letter",
        p: "I am a medical student about to submit a systematic review to a journal. I will submit it myself. My abstract is below, with the journal name and its stated scope. Draft a cover letter under 250 words in plain language that says what the review asked, what it found and why it fits the journal. Leave a marked place for my statement on AI use. " + SRC },
    ],
  },
};
