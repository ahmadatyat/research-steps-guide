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

## Checks

## Different from the order, and why

## Risk

## Decisions I took

## Questions for HQ

## Assessment
