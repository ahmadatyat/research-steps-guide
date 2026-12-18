# Work order 05: AI stage 1 (prompts, AI use log and checks, no server, $0)

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: nothing (can run alongside order 02; if 02 is done, attach the prompts to its subtasks).

One task: give every step ready-made prompts for any AI, a privacy check, an AI use log and a reference checker, all inside the static site. It ends when Ahmad has looked at the prompts, the log and the disclosure draft for the worked example.

## Facts

Words used once here:
- **Prompt**: the text you send to an AI.
- **Prefilled link**: a link that opens an AI app with a prompt already typed in.

Ahmad's decisions (2026-12-18):
- AI: ready-made prompts for any AI, an AI use log, a Claude connector and a ChatGPT connector (the connectors are order 06). Gemini is used through prompts only for now.

Today:
- One AI feature: "Copy a review request for Claude" in each step's "Your work and score" box (`assets/work.js` lines 21–31 and 133–141; `scripts/build.mjs` line 421), with the text "Paste it into a new chat at claude.ai". And "Copy a whole-project review request" on My progress (`assets/drive.js` lines 202–207; `scripts/build.mjs` lines 1341–1348). Claude only. (review C section 0)
- The only integrity text is one tip in the Writing step (`content/journey.mjs` line 586). Nothing records AI use for disclosure. (review C section 0; review A section 2 row 6.3)
- The site already searches PubMed, Europe PMC and OpenAlex from the browser. (review C section 0)

Phase 0 plan (review C section 3):
- Both copy buttons say "Copy for your AI (Claude, ChatGPT or Gemini)"; remember the student's choice and change the "paste into…" text.
- 5–10 prompts per step, each tied to that step's subtasks and criteria (`content/workspace.mjs`). Every prompt asks the AI to cite only sources the student gives it, or to mark claims "unverified".
- "Open in Claude / ChatGPT / Gemini" only where a test shows the prefilled link works; copy as the fallback; under 14,000 characters. Only the Claude desktop link (`claude://claude.ai/new?q=`, about 14,000 characters) is documented; the web `?q=` links for claude.ai and ChatGPT come from an unofficial 2025 blog post; no Gemini format was found. (review C section 1 option B and limitations)
- Privacy check before copying: a tick box ("No names, record numbers, dates of birth or raw participant data") and a pattern warning for things that look like IDs, emails, phone numbers or exact dates.
- AI use log per step: tool, version, date, purpose, prompt. At Writing and Submission it becomes a draft disclosure paragraph for the cover letter and methods or acknowledgements. ICMJE asks authors to describe AI use "in both the cover letter and the submitted work"; use WAME's level of detail (tool, version, date, full prompt for analytic use); GAMER is the reporting guideline [review A S3, S25].
- Reference checker: paste a reference list; each DOI/PMID is looked up with the existing PubMed/OpenAlex search; anything not found is flagged. It catches made-up references from any AI.
- "AI at this step" box on every step: allowed uses, required checks, where to disclose. (review A section 5 recommendation 4)
- Peer review step warning: WAME says giving a manuscript to a chatbot breaches confidentiality for editors and reviewers; some journals restrict sharing reviewer reports; check the journal's policy before pasting reviewer comments into an AI. (review C section 4)
- What the AI may and must never do per step is in review C section 3, table "What the AI may read and write, per research step". Use it for the "AI at this step" boxes.
- Success targets (review C section 5): at least 5 prompts per step; the checker flags 10 of 10 seeded fake references and passes 10 of 10 real ones; the privacy warning fires on at least 90% of 20 seeded identifiers; every project that reaches Writing gets a disclosure draft.
- Worked examples live in `content/examples.mjs`. They are made up.

## Task

1. Make the copy buttons AI-neutral (Claude, ChatGPT, Gemini) and remember the choice.
2. Write 5–10 prompts per step, tied to the subtasks (order 02's subtasks if 02 is done).
3. Test the prefilled links live. Add "Open in Claude / ChatGPT" buttons only where they work; copy is the fallback; keep each prompt under 14,000 characters.
4. Add the privacy tick and the pattern warning before any copy.
5. Add the AI use log per step and the draft disclosure paragraph at Writing and Submission (ICMJE, WAME, GAMER).
6. Add the reference checker using the existing PubMed/OpenAlex search.
7. Add the "AI at this step" box to every step and the peer-review confidentiality warning.
8. Rebuild `docs/`.

## Done means

1. Every step has at least 5 prompts. Show the count per step.
2. The reference checker flags 10 of 10 seeded fake references and passes 10 of 10 real ones. Show the output.
3. The privacy warning fires on at least 90% of 20 seeded identifiers (made-up ones only). Show the output.
4. A disclosure draft is produced for the worked example. Show it.
5. The live test of each prefilled link, with the result (works / does not work). Any link not tested is NOT RUN and gets no button.
6. Screenshots on phone and PC of a step's prompts, the log and the checker, compared with `design/preview-v2/`, with every difference listed.
7. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- No server, no API key, no cost. Everything runs in the static site.
- Seeded identifiers and test data are made up. Never real patient or participant data.
- The site never sends a student's work to an AI by itself; the student copies or opens it.

## Stop and ask when

- Something in this order would need a server, an API key or money.
- Order 02 is running at the same time and both need to change the same file.
- The PubMed/OpenAlex search cannot be reached for the checker test.

---

# Report-back

(Filled in by Claude Code when the order is finished or stopped. Plain prose. Every check shows its real output; anything not run says NOT RUN.)

## What was built

Status: built on the branch `claude/quirky-mayer-20eh7j`.

Every step page (18 journey steps and 9 review steps) now has a **Use your AI** box right under the subtask list:
- **AI at this step:** three short lists ("AI may help with", "You must check", "Never") and a line on where to disclose the use. They are built from review C's table of what an AI may read and write at each step, and from review A.
- **Prompts:** 202 in all, 5 to 10 per step. Each is tied to a subtask, or marked "whole step". The site adds the student's own text from that subtask box under the prompt, plus fixed rules:
  - plain language
  - only the sources given, with anything else marked "unverified"
  - no invented references, numbers or quotes
  - no personal data
- **Length:** every prompt stays under 14,000 characters; long work is cut with a note.
- **AI choice:** the student picks Claude, ChatGPT, Gemini or another AI. The choice is remembered, and the button and status text name it ("Copy for ChatGPT", "Paste it into a new chat in ChatGPT").
- **Privacy check before any copy:** a tick box saying "Nothing here has names, record numbers, dates of birth or raw participant data". If the text looks like an email, phone number, record or ID number, exact date or a title with a name, the button names what it found and only copies on a second press. This guards every copy button that sends work to an AI: the prompts, the subtask review request, the whole-project request on Progress, and the disclosure statement.
- **AI use log on each step:** tool, version, date, kind of use, what it did, the prompt, and "I checked the output myself". Copying a prompt fills in the tool, date and prompt.
- **Disclosure draft:** the writing, submission and review reporting steps turn the log from every step into a draft AI-use statement, following ICMJE, WAME and GAMER:
  - the cover letter line
  - the Methods, for literature, data and analysis use, with the prompts as supplementary material
  - the Acknowledgements, for writing and planning help
  - a note if any output is not marked as checked
- **Reference checker:** a new tool, on its own page and on the literature, writing, submission and review reporting steps. It looks up every DOI and PubMed ID in PubMed, OpenAlex and Europe PMC, and flags references that are not found, whose DOI or PubMed ID belongs to a different paper, or that cannot be confirmed.
- **Peer review step:** the WAME confidentiality warning.
- **Worked example:** the survey example has a made-up AI use log, and its submission step shows the statement the site drafts from it.
- **No Claude-only text left:** the copy buttons and the Progress page no longer send people to claude.ai.

No server, no API key, no cost. Nothing is sent to an AI by the site; the student copies and pastes.

## Checks

1. Prompts per step (all at least 5), from `npm test`:

```
Prompts per step: team 6, research-question 8, literature-review 7, study-design 7, sampling 7, data-collection-tools 7, analysis-plan 8, protocol 7, ethics 7, registration-pilot 8, data-gathering 8, data-analysis 10, interpretation 8, choose-journal 8, writing 10, journal-submission 7, peer-review 9, dissemination 8, review/question 8, review/protocol 7, review/search 8, review/screening 6, review/extraction 6, review/risk-of-bias 6, review/synthesis 8, review/certainty 5, review/reporting 8.
Privacy warning: 20 of 20 seeded identifiers, 0 of 4 clean texts.
Use your AI checked: prompts on 27 steps, AI choice, privacy tick and warning, AI use log, disclosure draft, reference checker (mocked).
All behavior tests passed.
```

2. Reference checker against the live PubMed, OpenAlex and Europe PMC (10 real references, 10 made-up ones, including a real DOI and a real PubMed ID pinned to invented papers):

```
REAL  1 passed  [ok] Page MJ, McKenzie JE, Bossuyt PM, et al. The PRISMA 2020 state…
REAL  2 passed  [ok] Sterne JAC, Savović J, Page MJ, et al. RoB 2: a revised tool f…
REAL  3 passed  [ok] Riley RD, Ensor J, Snell KIE, et al. Calculating the sample si…
REAL  4 passed  [ok] Gamble C, Krishan A, Stocken D, et al. Guidelines for the cont…
REAL  5 passed  [ok] Hoffmann TC, Glasziou PP, Boutron I, et al. Better reporting o…
REAL  6 passed  [ok] Eysenbach G. Improving the quality of Web surveys: the Checkli…
REAL  7 passed  [ok] Benchimol EI, Smeeth L, Guttmann A, et al. The REporting of st…
REAL  8 passed  [ok] Braun V, Clarke V. Using thematic analysis in psychology. Qual…
REAL  9 passed  [ok] Higgins JPT, Thompson SG, Deeks JJ, Altman DG. Measuring incon…
REAL 10 passed  [ok] Tricco AC, Lillie E, Zarin W, et al. PRISMA Extension for Scop…
FAKE  1 FLAGGED [notfound] Smith J, Lee K. Coffee intake and exam scores in medical stude…
FAKE  2 FLAGGED [notfound] Haddad R, Novak P. Sleep hygiene training and burnout in resid…
FAKE  3 FLAGGED [notfound] Okafor C, Tanaka M. Vitamin D and length of stay in intensive …
FAKE  4 FLAGGED [notfound] Rossi L, Ahmed S. Peer mentoring and research output of medica…
FAKE  5 FLAGGED [notfound] Kim H, Duarte F. A new score for predicting readmission after …
FAKE  6 FLAGGED [mismatch] Nguyen T, Baker L. Mobile phone reminders and clinic attendanc…
FAKE  7 FLAGGED [mismatch] Petrov A, Mensah Y. Night shifts and needle-stick injuries amo…
FAKE  8 FLAGGED [noid] Alvarez M, Chen W. Glucose monitoring patches and anxiety scor…
FAKE  9 FLAGGED [noid] Yilmaz E, Obi N. Thirty-day outcomes of weekend discharge plan…
FAKE 10 FLAGGED [notfound] Larsen P, Gupta R. Standing desks and histology exam performan…

Real references passed: 10 of 10
Fake references flagged: 10 of 10
2026-12-18 13:27 UTC
```

It was also run in a real browser on the tool page, with the built-in example: the real reference was found and the made-up one was flagged (screenshots `refcheck-*`).

3. Privacy warning against 20 made-up identifiers:

```
 1 WARNED  Email the results to sara.haddad@uni-example.edu -> an email address
 2 WARNED  Call the ward on +44 20 7946 0958 -> a phone number
 3 WARNED  Mobile 0791 234 5678 -> a phone number
 4 WARNED  Patient MRN 48213077 -> a record or ID number
 5 WARNED  Hospital number: 7734 2210 -> a record or ID number
 6 WARNED  NHS number 943 476 5919 -> a record or ID number
 7 WARNED  DOB 03/04/1999 -> a date of birth, an exact date
 8 WARNED  Seen on 12/07/2025 in clinic -> an exact date
 9 WARNED  Admitted 2025-03-14 -> an exact date
10 WARNED  Discharged on 5 March 2024 -> an exact date
11 WARNED  Visit on March 5, 2024 -> an exact date
12 WARNED  Record no. A1234567 -> a record or ID number
13 WARNED  Passport ID X9921034 -> a record or ID number
14 WARNED  Mr Haddad reported chest pain -> a title and a name
15 WARNED  Mrs Lopez, 54, smoker -> a title and a name
16 WARNED  Contact: omar.k@example.org -> an email address
17 WARNED  File #22-4471-9 -> a record or ID number
18 WARNED  Phone (555) 123-4567 -> a phone number, a long number that may be an ID
19 WARNED  Born on 1 January 1980 -> a date of birth, an exact date
20 WARNED  Case ID 2024-0193 -> a record or ID number

Warned on 20 of 20 seeded identifiers (100%).

Clean texts that should not warn:
no warning  We will survey 340 students in 2025 using the PSQI.
no warning  Page MJ et al. BMJ. 2021;372:n71. doi:10.1136/bmj.n71 PMID: 33782057
no warning  Sample size 385 with 10% non-response gives 428.
no warning  Burnout was high in 45% (95% CI 40% to 50%).
```

4. Disclosure draft for the worked example (survey, submission step), as built:

```
Their AI-use statement, drafted by the site from their AI use log
Step 05, Variables and tools: Claude Sonnet 5.5, 2026-01-20. Suggested plainer wording for two sentences in the consent form.
Step 14, Writing: Claude Sonnet 5.5, 2026-05-12. Checked grammar and suggested shorter sentences in the Discussion.
Cover letter
We used generative AI tools while preparing this work: Claude (Sonnet 5.5). We describe this use in the Acknowledgements. The authors checked all AI output and take full responsibility for the content. No AI tool is listed as an author.
Acknowledgements
Claude (Sonnet 5.5) was used on 2026-01-20 for this task: suggested plainer wording for two sentences in the consent form. Claude (Sonnet 5.5) was used on 2026-05-12 for this task: checked grammar and suggested shorter sentences in the Discussion. The authors reviewed and edited all AI output and take responsibility for the final text.
Check your journal's AI policy and the GAMER reporting guideline before you submit.
```

5. Live test of prefilled "Open in" links: **NOT RUN**. This session's network does not allow chatgpt.com or gemini.google.com, and claude.ai answered 403. Even with access, a test needs a signed-in browser. So, as the order says, there are no "Open in" buttons; copy is the only way, and the box says why.

6. Screenshots in `design/order-05-screens/`:
- `ai-writing-*`: the writing step's box, with its prompts, the log with an entry and the drafted statement
- `refcheck-*`: the checker after a live run

Each is on PC (1440 px) and phone (390 px), light and dark, 8 files. Differences from the preview's "Use your AI" panel:
- The box sits under the subtask list, not in a side column.
- There is no connector status row: the connectors are order 06.
- Prompts are picked from a list and chips, not from a subtask picker inside the panel.

7. Ahmad tests it with his research team: NOT RUN.

`npm run check`: 92 pages, 0 problems. `npm run rules`: all rules hold.

## Different from the order, and why

- The order asks for the reference checker to use "the existing PubMed/OpenAlex search". It is a separate small script (`assets/refcheck.js`) using the same three services. A search returns many records; checking needs a lookup by DOI or PubMed ID and a title match.
- The privacy check warns and asks for a second press. It cannot block for certain, because a person who means to paste participant data can still type it into their AI themselves.

## Risk

- Pattern checks miss things: a name without Mr or Mrs, an address, or a rare condition with a place and date can still identify someone. The tick box is the main guard; the warning is a backstop.
- The checker needs PubMed, OpenAlex and Europe PMC to be reachable from the student's browser. If none answer, references show "Not checked", never "Found".
- A reference can be real and still not say what it is cited for. The tool page says to read every paper cited.
- The prompts were written for this order from reviews A and C and the step content. Some "where to disclose" lines for planning steps are my reading of the ICMJE rule (writing help in the acknowledgements, data and analysis use in the methods), not a quote.

## Decisions I took

- Each step has a default kind of AI use (literature, analysis, writing or planning), which the student can change. It decides where the entry goes in the statement.
- The log is per step and per browser (`rs.ailog`), like the rest of the work until accounts exist (order 01).
- The survey example's log names Claude (Sonnet 5.5) as the made-up team's tool, so the drafted statement reads like a real one.

## Questions for HQ

1. Should a step's AI log move into the shared project when accounts exist (order 01)? I assume yes.
2. Should "Open in" buttons be tested by hand on Ahmad's own browser and added for the ones that work?

## Assessment

All Phase 0 parts of review C are built and every target the order sets is met and shown above. The only part not done is the live test of prefilled links, which could not be run here, so there are no "Open in" buttons.
