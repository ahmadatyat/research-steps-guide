# Work order 04: The paper in Google Docs

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: 03 (reported done).

One task: let a group send its step work into one shared Google Doc that grows into the paper. It ends when Ahmad has looked at the project's Google Doc and the paper page with the worked example.

## Facts

Ahmad's decisions (2026-12-18):
- The paper is written in Google Docs. His own research team tests first. Phone and PC matter most; iPad is low.

Words used once here:
- **IMRaD**: the usual order of a paper: Introduction, Methods, Results and Discussion.
- **Reporting guideline**: a checklist of what a paper of a given design must report (for example STROBE, CONSORT 2025, PRISMA 2020), listed in `content/guidelines.mjs`.

Today:
- Google Drive saving is built but switched off: `assets/drive.js`, and `assets/config.js` has `googleClientId: ''`. (review B gap M6; review C section 0)
- The Drive Google Doc it makes today is a list of steps and scores, not a paper draft. (review B section 1)
- Outputs (question, PICO, search, sample size, protocol text) stay in separate boxes and tools; they are never assembled into an IMRaD draft. (review B gap H5)
- Drive uses only the `drive.file` permission, so the site sees only the files it made. No server. (`PLANS.md` §1)
- Switching Drive on is Ahmad's Google Cloud setup, about 20 minutes, in `PLANS.md` §1 steps 1-9: create a Google Cloud project, enable the Google Drive API, set the OAuth consent screen (External), add only the `drive.file` scope, add test users while in Testing, create a Web application OAuth client ID with the site origin, put the client ID in `assets/config.js` as `googleClientId` (public by design, not a secret), and press Publish app, which needs a privacy policy page. (`PLANS.md` §1)
- The privacy policy page comes from order 01.
- Review B section 4 item 5: a living protocol and manuscript built from subtask answers, in IMRaD order, following the right reporting guideline, with a checklist of reporting items and where each is filled.
- Preview: Paper is a top-bar item on PC and a bottom-bar item on phone; "Latest in Google Docs" card; Steps › Files tab with the Google Doc row; toast with Undo after sends to Doc. (`design/preview-v2/talmo-inventory.md` rows 13, 23, 78, 93, 110). The preview only simulates Google Docs. (`talmo-inventory.md` line 208)
- Worked examples live in `content/examples.mjs` (`survey` and `review`). They are made up, not real data.
- Success target (review B section 5 criterion 8): the draft exports to Google Docs with every filled subtask in the right section, tested with a worked example.

## Task

1. Give Ahmad exact steps for the Google Cloud setup (from `PLANS.md` §1) and wait. Then switch on Google Drive with his client ID.
2. Make one shared Google Doc per project, laid out in IMRaD order with the sections of the project's reporting guideline.
3. Add "Send to Doc" for each section. It pushes the filled subtask work into the right place in the Doc. Sending again updates that part; it does not add a second copy.
4. Add a paper page: each section's status, and the reporting guideline checklist showing where each item is filled.
5. Rebuild `docs/`.

## Done means

1. The worked example exports into a Google Doc in the correct order, with every filled subtask in the right section. Show the Doc's outline and a count of subtasks filled vs placed.
2. Sending the same section again does not duplicate text. Show the before and after.
3. Screenshots on phone and PC of the paper page, compared with `design/preview-v2/`, with every difference listed.
4. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- Only the `drive.file` permission. No wider Google access.
- The Google Cloud project, consent screen and publishing are Ahmad's to create and press. Claude Code gives the steps and waits.
- A new page: a big change. Show Ahmad the draft before publishing.

## Stop and ask when

- The Google Cloud setup is not done yet: give Ahmad the steps and wait.
- The setup would need a wider permission than `drive.file`, a paid plan or a Google security review.
- Order 03 is not reported done.
- A section of the reporting guideline has no matching subtask from order 02.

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
