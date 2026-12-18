# Work order 02: New step structure and content

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: nothing (can run alongside order 01; this order is content only).

One task: rebuild the research journey as one site, in the right order, with each step as one short list of subtasks. It ends when Ahmad has looked at the new step list and two rebuilt step pages on phone and PC.

## Facts

Ahmad's decisions (2026-12-18):
- One merged site: no Beginner/Pro. Light and dark themes with a switch. Phone and PC matter most; iPad is low. No sidebar: top pill bar on PC, floating bottom bar on phone.
- Assumed (Ahmad may change): the group can move on while waiting for approval, but Ethics, Registration and Submission stay locked until the step before is approved. (assumed)

Beginner/Pro:
- Every page exists twice (`/` and `/pro/`), 170 pages in all (85 + 85). It doubles test time and splits a group across two versions. Recommended: one version with "show more detail" folds. (review B section 1 and gap M5)

New step order (review A section 5, recommendation 1):
- 00 Team and authorship → 01 Question → 02 Literature → 03 Design and guideline → 04 Sample → 05 Variables and tools (draft) → 06 Analysis and data plans (SAP and DMP) → 07 Protocol → 08 Ethics and permissions → 09 Registration and pilot → 10 Data gathering → 11 Analysis → 12 Interpretation → 13 Choose journal → 14 Write → 15 Submit → 16 Peer review → 17 Share.
- Update `fit.mjs`, `workspace.mjs` (`must` rules), `borrowed.mjs` (phases and timeline weights, `borrowed.mjs:135`) and fold the `pro.mjs` content in. (review A section 3 gap 1 and section 5)
- Why: today Ethics (05) comes before Sampling (06) and Tools (07), but the Ethics plan says "Submit the protocol, the data collection forms and the consent form together" and the protocol rubric asks for a justified sample size. (review A section 4; review B gap M3)
- Step 00 holds the authorship agreement and the supervisor email (`borrowed.mjs:154`, `borrowed.mjs:173`), today shown too late at step 04 and step 14. ICMJE says authorship should ideally be decided when planning the work. (review A section 3 gap 2; S3)
- Journal choice moves before Writing: the Writing step says "Pick a target journal before writing" (`journey.mjs:570`) but journal choice is step 12 today (`journey.mjs:612`). (review A section 3 gap 8)
- Every step names one output document: question sheet, evidence table, design note, sample size sheet, data dictionary, SAP, DMP, protocol, approval letter, registration ID, locked dataset, results tables, manuscript, submission pack, response letter, lay summary. (review A section 5 recommendation 2)

Step page today:
- Step 1 has 16 sections and four overlapping lists: "What to do" (6, `content/journey.mjs`), "Your plan" (6, `content/workspace.mjs`), "Your work and score" (5 criteria), "Before you move on" (4 ticks): 21 items. "Agree the question with your supervisor" appears in three of them. (review B section 1)
- "Done" has four meanings: plan fully ticked, or checklist fully ticked, or self-score 100%, or "Yes" on Where am I? (`assets/main.js` lines 31-46). The team board has a separate status. (review B section 1 and gap M2)
- Recommended: merge "What to do", "Your plan", "Before you move on" and the rubric into one list of 6-10 subtasks, each with one input box, an owner and a tick. Teaching text ("why", tips, mistakes, by design, references) goes into folds. One meaning of "done". (review B gap M1, M2 and section 4 item 4; this matches Ahmad's earlier wish of about 10 subtasks per step, each with a box)

Templates to add (review A section 5 recommendation 3):
- Statistical analysis plan (SAP) with table shells [Gamble 2017, S21]; data management plan (storage, access, coding key, backup, retention, sharing) [FAIR, S22; S4]; AI-use disclosure statement [GAMER, S25].

Reporting guideline extensions to add to `guidelines.mjs` (review A section 3 gap 6, with references in review A's source list):
- RECORD (routinely collected data, chart reviews) [S32]; CROSS (surveys) [S33]; CHERRIES with its reference (online surveys; today named without a reference at `guidelines.mjs:9`) [S34]; TIDieR (any intervention) [S35].

Outdated or wrong content to fix (review A section 4):
- `guidelines.mjs:13`, `designs.mjs:400`: PROBAST → PROBAST+AI, BMJ 2025;388:e082505 [S29].
- `systematic-review.mjs:242,250`; `guidelines.mjs:6`; `refs.mjs:32`: ROBINS-I (2016) → ROBINS-I version 2 (2025); keep the 2016 paper as background [S30].
- `pro.mjs:1–12`: CONSORT 2010 item numbers → CONSORT 2025 numbering, 2010 as a footnote [S8].
- `workspace.mjs` line 140: "Build the form in a tool you can use offline, such as Google Forms, KoboToolbox or REDCap." Google Forms is not offline. Say: "KoboToolbox or REDCap work offline; use only a platform your institution approves for health data."
- `refs.mjs:40` (`helsinki2024`): text says JAMA 2025 but the link is `pubmed.ncbi.nlm.nih.gov/39616449/`, which showed a different article. Link to JAMA 2025;333(1):71–74, doi 10.1001/jama.2024.21972 [S18]. Review A could not confirm this a second way, so verify before changing.
- `journey.mjs:310`: 10 events per variable. Add one line: for prediction models, use the Riley criteria [S31].

Tests and README:
- `npm test` runs `node scripts/test.mjs docs` and crashes with `Cannot find package 'content'`. It passes only with a full folder path. README says "No dependencies" while the tests need jsdom. (review B gap M7)

Success targets: review A section 5 criteria 1, 3 and 4; review B section 5 criteria 6 and 11.

## Task

1. Merge Beginner and Pro into one site. Pro content goes into "more detail" folds.
2. Put the steps in the new order 00 to 17 and update `fit.mjs`, the `must` rules in `workspace.mjs`, the phases and timeline in `borrowed.mjs`, and fold in `pro.mjs`.
3. Rebuild every step as 6-10 subtasks in one list. Each subtask has one input box, an owner and a tick. Merge "What to do", "Your plan", "Before you move on" and the rubric into that list. Move teaching text into folds.
4. Use one meaning of "done" for a step, everywhere.
5. Give every step one named output.
6. Add the three templates: SAP, data management plan, AI disclosure.
7. Add RECORD, CROSS, CHERRIES (with its reference) and TIDieR.
8. Fix the outdated content listed above.
9. Fix `npm test` so the documented command works, and correct the README.
10. Write a small script that checks the rules below, and rebuild `docs/`.

## Done means

1. The script shows 0 steps whose rules or plan text refer to a later step's output. Show the output.
2. The script shows every step names one output, has at most 10 subtasks and has one list. Show the output.
3. Count of outdated names (PROBAST without +AI, ROBINS-I version 1 as the current tool, CONSORT 2010 numbering as current, Google Forms as offline) = 0. Show the count.
4. `npm test` passes using the command written in the README. Show the output.
5. `npm run check` shows 0 problems. Show the output.
6. Screenshots on phone and PC of the step list and two step pages, in light and dark, compared with `design/preview-v2/`, with every difference listed.
7. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- This order changes how steps work, so it is a big change: show Ahmad a draft before publishing.
- Content only: no sign-in, database or saving changes (that is order 01). Saving keeps working as it does today until order 01 is live.
- Copy facts and references from review A. Do not add new medical claims without a source.

## Stop and ask when

- A step cannot fit in 10 subtasks without dropping something review A calls high priority.
- A fix in review A section 4 cannot be confirmed (for example the Helsinki link).
- Merging Beginner and Pro would lose content that has no place in a fold.
- Order 01 is running at the same time and both orders need to change the same file.

---

# Report-back

(Filled in by Claude Code when the order is finished or stopped. Plain prose. Every check shows its real output; anything not run says NOT RUN.)

## What was built

Status: built on the branch `claude/quirky-mayer-20eh7j`, not merged, not live. Waiting for Ahmad to look at the draft (Done means 7).

The site is now one version. The Pro pages under `/pro/` are gone, and what they held (decisions and reporting items per step, expert notes in the worked examples, unequal groups and clusters in the sample size tool, the extra pyramid notes) sits in closed "More detail" folds.

The research journey has 18 steps in the order asked for, numbered 00 to 17: team, question, literature, design, sample, variables and tools, analysis and data plans, protocol, ethics, registration and pilot, data gathering, analysis, interpretation, journal, writing, submission, peer review, sharing. Four steps are new: 00, 06, 09 and 13. The review pathway keeps its 9 steps.

Every one of the 27 steps is now one list of 7 to 10 subtasks, 239 in all. Each subtask has a tick, one box for the work, an owner box and a "How?" fold with the how-to and, on 155 of them, an example. "What to do", "Your plan", "Before you move on" and the scoring rubric were merged into that list and removed. Teaching text is in closed folds under the list.

"Done" has one meaning: every subtask of the step is ticked. The step bar, the step cards, Where am I?, Progress, the timeline planner and the Drive export all read that one value. Where am I? no longer stores its own answers; its button ticks every subtask of a step that the group finished before using the site.

Every step names one output, shown at the top of its list and on its step card.

Three templates were added: statistical analysis plan with table shells, data management plan, and AI-use disclosure statement. The supervisor email and the authorship agreement moved to step 00.

RECORD, CROSS, CHERRIES (with its reference) and TIDieR are in the guideline table. PROBAST became PROBAST+AI, ROBINS-I became ROBINS-I version 2, the CONSORT item numbers are the 2025 ones, the Google Forms line is fixed, the Riley line is added, and the Helsinki reference now points to the JAMA article by its DOI.

The look follows `design/preview-v2`: its colours, Urbanist font, pill buttons, soft cards and black feature card, a light and dark theme with a switch, a pill bar at the top on a computer (icons only from 761 to 1279 px) and a floating bar at the bottom on a phone. There is a new Library page that leads to the designs, guides, examples, tools, templates and glossary.

`npm test` works as written in the README, the README is corrected, and `npm run rules` is the new rules script (`scripts/rules.mjs`).

## Checks

1. Steps that refer to a later step's output, and 2. one output, one list, at most 10 subtasks, and 3. outdated names. Real output of `npm run rules`:

```
1. Steps that refer to a later step's output
  0 step(s) refer to a later step's output.
2. One output, one list, 6 to 10 subtasks
  ok   journey/team: 9 subtasks, output "Team and authorship agreement"
  ok   journey/research-question: 9 subtasks, output "Question sheet"
  ok   journey/literature-review: 9 subtasks, output "Evidence table"
  ok   journey/study-design: 9 subtasks, output "Design note"
  ok   journey/sampling: 9 subtasks, output "Sample size sheet"
  ok   journey/data-collection-tools: 9 subtasks, output "Data dictionary"
  ok   journey/analysis-plan: 10 subtasks, output "Analysis and data plans"
  ok   journey/protocol: 10 subtasks, output "Protocol"
  ok   journey/ethics: 9 subtasks, output "Approval letter"
  ok   journey/registration-pilot: 9 subtasks, output "Registration and pilot record"
  ok   journey/data-gathering: 10 subtasks, output "Locked dataset"
  ok   journey/data-analysis: 10 subtasks, output "Results tables"
  ok   journey/interpretation: 9 subtasks, output "Key messages"
  ok   journey/choose-journal: 8 subtasks, output "Journal shortlist"
  ok   journey/writing: 10 subtasks, output "Manuscript"
  ok   journey/journal-submission: 8 subtasks, output "Submission pack"
  ok   journey/peer-review: 10 subtasks, output "Response letter"
  ok   journey/dissemination: 9 subtasks, output "Lay summary"
  ok   systematic-review/question: 8 subtasks, output "Review question sheet"
  ok   systematic-review/protocol: 8 subtasks, output "Registered protocol"
  ok   systematic-review/search: 9 subtasks, output "Search record"
  ok   systematic-review/screening: 8 subtasks, output "Flow counts"
  ok   systematic-review/extraction: 8 subtasks, output "Extraction table"
  ok   systematic-review/risk-of-bias: 7 subtasks, output "Risk-of-bias table"
  ok   systematic-review/synthesis: 9 subtasks, output "Synthesis results"
  ok   systematic-review/certainty: 7 subtasks, output "Summary of findings table"
  ok   systematic-review/reporting: 9 subtasks, output "Review manuscript"
  27 of 27 steps name one output, have one list and at most 10 subtasks.
3. Outdated names in content/
  PROBAST without +AI: 0
  ROBINS-I named without version 2: 0
  CONSORT 2010 numbering as current: 0
  Google Forms as an offline tool: 0
  Outdated names in all: 0

All rules hold.
```

4. `npm test`, the command in the README. Last lines of the real output:

```
Search "sensitivity": 17 results, top: Diagnostic accuracy study
Subtask lists checked on 27 step pages (239 subtasks, 155 with an example).
Design guidelines checked on 17 pages.
Tools embedded and working on 21 guide pages.
Tools checked: sample size, PRISMA flow, PICO, risk of bias.
Glossary hover: 8 terms on the sampling step, e.g. sample size calculation, prevalence, effect size, inclusion and exclusion criteria.
Worked examples checked: 2 walkthroughs, 27 steps, tool numbers match the tools.
Similar-site features checked: 2×2 table, timeline, hypotheses, pyramid, self-tests on 17 design pages, PubMed links, phases, templates, practice, progress.
Work features checked: subtask kinds on 27 step pages; subtask ticks, topic search and time left; the review request; where am I: current step, out-of-order warning, time saved, mark a step done; timeline credit for done and partly done steps; project file: backup, restore checks, copy, Claude request, Drive save, update and load (mock Google).
Guides checked: 17 guides, steps match each design, 20 tool runs re-checked against the real tools; kappa, outcome direction, cost-effectiveness and review overlap checked.
Step fit checked: pickers, notes, step bar, tiles, Where am I, My progress and design pages.
Literature search checked with mocked answers: filters, merging, safety, saving, RIS and CSV, failures.
Teams checked: roles, who does what on steps and tasks, task board with approval, reviews, sign-off, invite codes, merging and safety.
Teams online checked with a mocked database: loading, moves, who does what, invites and refusals.

All behavior tests passed.
```

5. `npm run check`: `91 pages checked, 0 problem(s).`

6. Screenshots are in `design/order-02-screens/`: the step list, step 01 and step 05, each on a computer (1366 px) and a phone (390 px), in light and dark, 12 files. I compared them with the preview's source (`design/preview-v2/src`), not with pictures of the preview, because the preview could not be drawn here. Differences from the preview:
- The top bar has Home, Steps, Library, Team and Progress. The preview also has Calendar and Paper; those pages belong to orders 03 and 04. The phone bar has Home, Steps, Library, Team, Progress instead of Home, Steps, Calendar, Paper, More.
- No sliding black pill behind the current nav item, no count badge on Steps, no project name under the brand, no bell, no avatar, no command palette. Search is a link to the search page.
- The step page is the preview's list view only. There is no board with To do, Doing, For review and Approved columns, no drag, no "New subtask" button, no "Open in Google Docs" button, no "Use your AI" panel and no AI-use log (orders 03, 04 and 05).
- "Learn this step" is several closed folds under the list, not one card beside it.
- The step bar of numbered circles under the top bar is kept from the old site. The preview has none.
- Step cards show the step number, phase, title, ring with percent, subtask count, status and output. They do not show owners' avatars, subtask dots, a "time used" bar, a due date, or search, filter and sort.
- The owner is a typed name, not an avatar picker, because there are no accounts yet (order 01).
- No entrance or hover motion beyond a small lift (order 07).
- The home page, team page, progress page, tools and library pages keep their old layout in the new colours.

7. Ahmad tests it with his research team: NOT RUN.

## Different from the order, and why

- The order says to make a branch for the work. This session may push only to `claude/quirky-mayer-20eh7j`, so the work is on that branch.
- Subtasks have an owner box, but the owner is a typed name. Real people as owners need accounts (order 01).
- The team page keeps its own step status (Not started to Approved). That is a review status, not a second meaning of "done", but two words still show for one step until order 03 joins them.
- The risk-of-bias chart tool still draws the 2016 ROBINS-I domains. It now says so and names version 2 as the current tool. I could not read the version 2 domain names from an official source here, so I did not change the chart.
- Step 12 has no output in review A's list. I named it "Key messages".

## Risk

- CONSORT 2025 item numbers and the Helsinki DOI were confirmed by web search results only. The official pages (bmj.com, jamanetwork.com, doi.org) could not be opened from here. One manual look at the official CONSORT 2025 checklist and one click on the DOI would close this.
- Work typed in the old "Your work and score" box is not moved into subtasks. It is shown on the step as "Your earlier notes". Old ticks and scores no longer count, so a returning user sees their steps as not done.
- Old `/pro/...` links now show the "page not found" page.
- Some sentences are plain-word glosses written for this order with no direct quote behind them: the meanings of fabrication, falsification and plagiarism, what a table shell is, what locking a dataset means, and a few procedural tips (for example "read the proofs and check every number"). None is a medical claim. They are listed in the writers' notes in this session.
- The hidden-notes bug: before this order, every "does this step fit my study" note showed at once in a real browser, because one style overrode `hidden`. The tests could not see it. It is fixed with one global rule.
- Nobody has used the new pages on a real phone. They were checked in a 390 px browser window only.

## Decisions I took

- Slugs for the new steps: `team`, `analysis-plan`, `registration-pilot`, `choose-journal`. Old slugs are unchanged, so old links to steps still work.
- Subtask ids are words (`problem`, `finer`), not numbers, and are permanent storage keys.
- Work is saved under one new browser key, `rs.sub`. Saving is otherwise as before.
- The forward-reference check looks at subtask titles, how-to text, box labels and `must` reasons. Teaching folds may still point ahead ("the full search comes in the literature step").
- The Urbanist font is stored in the repo (`assets/fonts`), so pages do not call Google Fonts.
- Patient and public involvement is one optional tip in step 06, as review A ranks it low.
- A Library page was added so the top bar could stay at five items.

## Questions for HQ

1. Should the old work-box text be copied into the first subtask box of each step, or is showing it as "Your earlier notes" enough?
2. Should the risk-of-bias chart be rebuilt for ROBINS-I version 2 domains? It needs the official domain list.
3. Should old `/pro/` addresses send people to the same page in the one site?
4. Is "Key messages" the right output name for step 12?

## Assessment

The content and structure parts of the order are done and every automated check passes. The look matches the preview's tokens and navigation but not its step board, AI panel or motion, which later orders own. The two source checks under Risk and Ahmad's own test are the open items.
