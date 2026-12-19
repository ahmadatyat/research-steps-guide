# Work order 07: v2 look + simpler workflow

Written 2026-12-19 in HQ. Build in the research-steps-guide repo. Waits for: the answers in Phase 0.

One order in 9 phases. Goal: the real site looks and moves exactly like preview v2, and every feature (accounts, wizard, steps, approvals, paper, calendar, emails, AI) works inside that look with far fewer taps, words and choices. It ends when Ahmad has approved every new screen and his research team has tested the site. Phase 9 (connectors) starts only after that test.

**Orders 00–06 are not replaced. They stay active as they are.** This order adds the v2 look and the simpler workflow on top of them, and takes over the "later order 07" (full Talmo motion) that orders 00–06 mention. Where this order and an earlier order disagree, stop and ask Ahmad which one applies; do not pick one yourself.

## Facts

Words used once here:
- **Supabase**: an online database with sign-in built in.
- **RLS (row level security)**: database rules that let each person read and change only their own project's rows.
- **Magic link**: a sign-in link sent by email. No password.
- **Gate**: a step that only the supervisor can approve.
- **Branch**: a separate copy of the code where work is done before it goes live.
- **Stub**: a stand-in that pretends to send (for example, writes the email to a log) until the real service exists.
- **IMRaD**: the usual order of a paper: Introduction, Methods, Results, Discussion.

What is in the repo (checked by HQ on 2026-12-19, main at commit `88f335e`):
- `main` is one commit, `88f335e`, with no shared history with the other branches. Its code equals branch `claude/quirky-mayer-20eh7j` (orders 00, 02 and 05 built) plus two rule edits (`CLAUDE.md`, `work-orders/README.md`). The report-backs of 00, 02 and 05 still say "branch, not merged". So 00, 02 and 05 are on `main`. Whether GitHub Pages serves them right now: not checked (HQ could not reach the site).
- Branch `claude/dreamy-cori-evtyvz` has order 01 **partly built**: `assets/cloud.js`, `assets/account.js`, `content/privacy.mjs`, a bigger `backend/supabase/schema.sql` (projects, work with revision numbers, join links, leave/delete), database tests (supervisor-only approval, two-session race, outsider reads 0 rows) and screenshots in `design/order-01-screens/`. No report-back. Not on `main`. Its `backend/README.md` says the schema "is applied to the project as migrations". Which Supabase account that was is unknown.
- Orders 03, 04 and 06: not built on any branch.
- Built and kept: 18 journey steps (00–17) and 9 review steps, 239 subtasks, one named output per step, templates, content fixes (order 02); 202 AI prompts, AI-use log, disclosure draft, reference checker, privacy check (order 05, `assets/ai.js`, `assets/ai-text.js`, `assets/refcheck.js`); colours, Urbanist font, light/dark/match-system themes, top pill bar, phone bar, palette (order 00).
- The step order is already right on `main`: 04 Sample → 05 Variables and tools → 06 Analysis and data plans → 07 Protocol → 08 Ethics. Only check it stays so.
- One meaning of "done" already exists: `fraction()` in `assets/main.js`. Keep it as the only place "done" is computed.
- Counts today (HQ, 2026-12-19, by counting tags in the built `docs/`): home page 126 links (an earlier audit said 125); step 01 page 91 buttons and boxes; step 01 page about 3,000 words in the whole page including closed folds (an earlier audit said about 4,400). Phase 0 re-measures with one fixed method.
- Supabase's own email service sends only to the project's team addresses, 2 emails per hour, and is "not meant for production use" (supabase.com/docs/guides/auth/auth-smtp, read 2026-12-19). So magic links to supervisors and all 4 emails need an email-sending account.

Ahmad's standing decisions: one merged site (no Beginner/Pro); light and dark themes; no sidebar and no icon rail; phones and PCs matter most, iPad low; English only; hosted on GitHub Pages; his own research team tests first; the 9-step systematic review path ships in the first version (2026-12-19); Supabase is a **new, separate Supabase account**, not the step1tasks one.

Decisions for this order (Fable, 2026-12-19, with Ahmad's answers). Items marked (assumed) are Fable's pick where Ahmad said "idk"; he may change them.
1. Start in 3 screens: idea → question (PICO in plain words) → 3 quick design questions plus "When do you want to submit?". Then the project is created with the right steps for that design (`content/fit.mjs`) and opens on the first subtask. Invite and authorship are Step 00 subtasks, not wizard screens.
2. Home starts with one black "Your next subtask" card with one button, then "Waiting for you", the step path and one progress ring. All of v2 Home's parts stay below it (Ahmad said no to removing Workload, Progress and the drag timeline).
3. Tap a subtask → a subtask sheet: one box (text, link or tool), "Ask my AI", "Mark done". Statuses: To do / Doing / Done. No approve or send back on single subtasks. Phone: one list grouped by status, no sideways board. PC: the v2 board.
4. Supervisor approval at 4 gates only: Question, Protocol, Manuscript, Submission (assumed). All other steps are done when every subtask is ticked.
5. One-tap supervisor page: email link → the step's output → Approve / Ask for changes (with a note). Sign-in by magic link. Only the supervisor's account can approve, enforced by RLS on the server, not by hiding buttons.
6. Join by link: open link → sign in with Google → in the project. Remove invite codes, team files and merge, and the "You are" picker.
7. The paper fills itself: finished subtasks appear under their paper section (IMRaD, the project's reporting guideline). One "Send ready work to the Doc" button. One Google Doc per project. No duplicates on a second send. Only the `drive.file` Google permission.
8. Dates set themselves from the submit date; every step gets a due date. Calendar month view, deadline list and v2's drag timeline all stay.
9. Keep the Progress page, Workload and the drag timeline. Top bar keeps v2's 7 items: Home, Steps, Calendar, Paper, Team, Library, Progress. Phone bar as v2: Home, Steps, Calendar, Paper, More (More: Team, Library, Progress, Settings, Help, theme).
10. Subtasks are the tasks: owner, due date, status. "+ New" keeps v2's menu: New subtask, Add event, Upload or link a file, Invite a teammate, Log AI use.
11. Four emails only: assigned, review waiting, sent back, due in 2 days. One on/off switch each.
12. "Ask my AI" is one tap: copies the step prompt with the student's own text and fills the AI-use log. The privacy warning stays on every copy.
13. Hide for now (not shown; code may stay (inferred)): Files tab extras beyond step files and the Doc; palette sections beyond steps and pages; keyboard shortcuts dialog; CSV exports; Help › Contact and What's new; person drawer stats.
14. Drop order 00's numbered step bar under the top bar and every "polish later" rule. Each step's teaching sections move into v2's "Learn this step" card.

What this order keeps from orders 01, 03, 04 and 06: from 01 everything (separate Supabase account, project object, RLS roles, one-time import of browser data with nothing deleted until confirmed, outsider tests, approval tests, privacy page) plus magic link for supervisors; from 03 the idea box, the emails and a calendar file (.ics); from 04 one Doc per project, the reporting checklist, no duplicates, the narrow permission; from 06 (Phase 9) suggestions only, the AI never approves, signs off, changes roles or deletes, and a ChatGPT connector labelled "needs a paid ChatGPT plan".

## Approved draft

- Draft: preview v2, https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1, source `design/preview-v2/src` (`app.html`, `app.css`, `app.js`, rebuilt by `gen.py`). Approved by Ahmad on 2026-12-18 as the look.
- Feature list: `design/preview-v2/talmo-inventory.md` (132 features; motion in rows 126–132; look in section E).

When Ahmad approves a draft in HQ (a preview, sample, mockup, design, page, screen, text or anything else shown to him), the finished result must be that exact draft.
- Same layout, text, wording, colors, fonts, sizes, spacing, images, icons, order of items and behavior (what happens on click, tap, hover or scroll).
- No "improvements", no swaps, no reinterpretation, no extra parts, no dropped parts, no "close enough".
- The approved draft is the spec. The work order points to it (link or file + approval date). If no approved draft is linked, do not guess: stop and ask.
- If any part cannot be built exactly (technical limit, clash with existing code, missing asset, screen size), stop and ask HQ/Ahmad before changing anything. Never decide alone and explain afterwards.
- The report-back compares the built result with the approved draft side by side (screenshots at the same sizes) and lists every difference, even tiny ones. Any difference Ahmad did not approve means the order is NOT done.
- This rule applies to every repo, every work order and every agent (Claude Code, sub-agents, Codex), even if a work order forgets to repeat it.

How it applies here (Ahmad chose on 2026-12-19 to skip a v3 preview):
- **Every screen that exists in v2 is built exactly as v2: look and motion.** All v2 motion is kept, including what order 00 left out (letter-by-letter title, title bar, staggered cards and stats, count-up numbers, chart draw-in, springs for dialog, menu, drawer and sheet, sheet drag, theme circle reveal). v2's sample data (Sara, "Sleep and exam scores") is replaced by the real project's data.
- **New or changed screens have no approved draft.** Build them only from v2's existing components, colours, fonts and motion, as described below. Show each to Ahmad as a draft (screenshots at 390 and 1440 px, light and dark, plus a preview link that is not the live site). Nothing goes live without his yes.

New or changed screens (each needs Ahmad's yes):
- **N1 Signed-out home.** v2 has none. Page title (v2 title with letter rise), one-line subtitle, one card with the idea box (v2 wizard textarea and "Stuck? Try:" chips), one black primary button "Start a project", one pill "Join with a link". Below: 3 v2 tiles "How it works" and one link to Library. At most 12 links.
- **N2 Start wizard.** v2's wizard frame (card + segmented switch + black "Your project so far" card + "About N min left" pill) with 3 screens instead of 5: "Step 1 of 3 · Your idea", "Step 2 of 3 · Shape it into a question (PICO)" with the FINER tags, "Step 3 of 3 · Likely study design" with v2's three switch rows plus a date input "When do you want to submit?". Then v2's "Your project is ready" text, changed to name the first subtask, with one button "Open my first subtask". v2's invite and authorship screens move into Step 00.
- **N3 Home.** First row: v2 black card "Your next subtask" (title, step, due date, one "Open" button), then a v2 card "Waiting for you" (gate steps and subtasks assigned to me), then the step path (v2 step chips with status tints) and one v2 ring. Below, unchanged: v2's stats row, "This week", "Later this week", "Progress by phase", "Steps in progress", "Latest in Google Docs".
- **N4 Subtask sheet.** v2's dialog on PC and v2's bottom sheet on phone: subtask title, owner avatar, due date, status switch (To do / Doing / Done), one box, "Ask my AI", "Mark done". Teaching text for the subtask in one closed "How?" fold.
- **N5 Step page.** PC: v2 board with 3 columns (To do, Doing, Done) instead of 4, no per-subtask Approve / Send back, no "Sara's view / Dr Lina's view" switch. At gate steps, a v2 card at the top: "Waiting for supervisor" / "Approved" / "Changes asked" with the note. Phone: one list grouped by status, no sideways board. "Learn this step" card holds every teaching fold. "Use your AI" aside moves into the subtask sheet (Phase 8).
- **N6 Supervisor page.** One v2 card: step name, the step's output (read only), black "Approve" and pill "Ask for changes" (opens a note box and "Send"). Toast with Undo after Approve, as v2.
- **N7 Join page.** One v2 card: project name, who invited you, "Sign in with Google". After sign-in, open the project home.
- **N8 Paper page.** v2's Paper (Sections, Reporting checklist, AI-use disclosure) with each section listing its finished subtasks, and one black button "Send ready work to the Doc".
- **N9 Settings › Notifications.** v2's tab with exactly 4 switches. Plus the 4 email texts.
- **N10 Privacy page.** Plain words, v2 card and type styles.
- **N11 (Phase 9) Connector consent page and suggestions inbox.**
- **Hidden parts** (decision 13) and the removed numbered step bar.

## Task

Make one new branch for this order. All work stays on it. Leave old branches as they are (archive them with a tag such as `archive/<branch name>`; never delete). Rebuild `docs/` with `npm run build` after every source change and commit it on the branch. After each phase: write an interim report-back, send drafts of any new screen, then go on. Nothing merges to `main` until Ahmad says yes.

**Phase 0. Before you start (report, then wait for answers).**
1. Report which code GitHub Pages serves now (`main` with 00, 02, 05, or something else).
2. Find out which Supabase account the order-01 branch (`claude/dreamy-cori-evtyvz`) used. If it was the step1tasks account or is unknown, stop and tell Ahmad; do not open it.
3. Measure today's counts for Done means 1–3 on a 390 px phone, with the method written down.
4. List the Ahmad setup items (below) he must do and in which phase each is needed.

**Phase 1. Accounts and shared saving (Supabase).**
Start from the order-01 branch code only if Phase 0 shows it used the new, separate account; otherwise reuse its code but apply nothing until the new account exists. One project object owns all step work, tool results, the AI-use log and tasks. Roles leader, member, supervisor, enforced by RLS. Google sign-in for students; magic link for supervisors. One-time import of browser data (nothing deleted until confirmed). Remove invite codes, team files and merge, the "You are" picker; log each removal so it can be restored. Privacy page (N10). Edits by two people at once are never lost (revision numbers, as on the order-01 branch).
Phase checks: outsider reads 0 rows from every table; only the supervisor can approve; 2-person race loses 0 edits; proof the project address used (no keys) is in the new account.

**Phase 2. Look and navigation on every page.**
Every v2 screen exactly as v2, with all v2 motion (inventory rows 126–132) and reduced motion turning all of it off. Top bar: 7 items. Phone bar: Home, Steps, Calendar, Paper, More. Bell, account menu and "+ New" shown and working. Remove order 00's numbered step bar. Apply decision 13 (hidden parts).
Phase checks: side-by-side screenshots of every v2 screen at 390 and 1440 px, light and dark; 0 sideways scroll on every phone screen; motion list ticked one by one.

**Phase 3. Start wizard, home, join.** Build N1, N2, N3, N7. The wizard uses the existing design chooser data, `fit.mjs` and the PICO tool. The submit date sets every step's due date (weights from `content/borrowed.mjs`).
Phase checks: idea → open project in 3 screens; Home → subtask done in ≤3 taps; join in ≤3 taps.

**Phase 4. Steps, subtasks and approvals.** Build N4, N5, N6. Statuses To do / Doing / Done. Gates (assumed): journey Question (01), Protocol (07), Manuscript (14 Write), Submission (15); review path Question, Protocol, Reporting (it has no submission step, assumed). One rule for done, computed only in `fraction()`: every subtask ticked and, at a gate, approved by the supervisor. When the last subtask of a gate is ticked, the step shows "Waiting for supervisor" and the review email goes out. Nothing is locked; later steps can start while a gate waits (assumed; this drops the old lock on Ethics, Registration and Submission). Remove the four "parts" per task and leader approval of task moves (log removals). Move teaching sections into "Learn this step".
Phase checks: non-supervisor approvals 0 succeed (automated); supervisor approves from the email in ≤2 taps; step page counts (Done means 2, 3).

**Phase 5. Paper in Google Docs.** Build N8. One Doc per project in IMRaD order with the sections of the project's reporting guideline. Finished subtasks appear under their section. "Send ready work to the Doc" places everything ready; a second send updates in place, never duplicates. Only `drive.file`. Writing into the Doc's sections likely also needs the Google Docs API (inferred).
Phase checks: worked example → count of finished subtasks vs placed (100%); resend → 0 duplicates (show before and after).

**Phase 6. Calendar, team, progress.** v2 Calendar (month view, "Deadlines ahead", Timeline tab with drag), Team (Members, Workload, invites, authorship agreement, discussion), Progress, all on real data. Dragging a step on the timeline moves its due date. A calendar file (.ics) of due dates.
Phase checks: every step has a due date; a drag changes the saved date; the .ics opens in Google Calendar.

**Phase 7. Emails.** The 4 emails and N9. Only to people in the project. Until Ahmad's email account exists, use a stub that writes each email to a log.
Phase checks: each of the 4 emails fires once per event (stub log or real inbox); each switch turns its email off; 100% of assignments and review requests sent within 5 minutes.

**Phase 8. AI prompts placement.** Move order 05's "Use your AI" into the subtask sheet as "Ask my AI": one tap copies the step's prompt with the student's own text through `RS_AI.copy` and fills the AI-use log. The privacy warning (`privacyHtml()`) sits next to the button on every copy. The pattern check still asks for a second press when it finds something. The privacy tick box is ticked once per person per project and remembered (assumed). Keep the 202 prompts, the log, the disclosure draft and the reference checker.
Phase checks: 1 tap to copy a prompt with my work, log filled; privacy warning visible on 100% of copy buttons.

**Phase 9. Connectors (Claude, ChatGPT). Only after Ahmad's team test.** MCP server as a Supabase Edge Function in the new account, Supabase as the OAuth server, consent page and suggestions inbox (N11). Read tools first, then write tools that only create suggestions a person accepts or rejects, each logged. No tool approves, signs off, changes roles, deletes, or reads participant data. ChatGPT connector exists with the label "needs a paid ChatGPT plan". Update `PLANS.md` §3.
Phase checks: outsider reads 0 rows through every tool; 0 AI writes skip the inbox (both automated); a non-technical tester adds the connector in Claude Free in under 5 minutes (NOT RUN until done).

### Ahmad's setup (Stop and ask: Ahmad's setup)
Builders give him exact numbered steps, then wait. Keys and addresses go in environment settings, never in a file.
- **A. New Supabase account** (free plan), signed up separately from the step1tasks one. Needed: Phase 1.
- **B. Google Cloud project** (free): OAuth consent screen, Google sign-in client for Supabase, Google Drive API (and Docs API (inferred)), `drive.file` only, his team as test users. Needed: Phase 1 (Google sign-in) and Phase 5.
- **C. Email-sending account** (free plan; Ahmad has not chosen one): connected to Supabase as its email sender and used for the 4 emails. Needed: Phase 1 (magic links) and Phase 7. If it needs a web domain he does not own, stop and ask.

## Done means

Show the real output of each in the report-back. Counts on a 390 px phone; report the real number.
1. Links on the signed-out home: today 125 → **≤12**, with 1 idea box and ≤2 buttons above the fold.
2. Buttons and boxes showing when a step opens: today 91 → **≤12**.
3. Words showing when a step opens: today about 4,400 (see Facts) → **≤400**; the rest in "Learn this step".
4. Screens from idea to open project: **3**; **≤5 minutes**, timed by Ahmad's team.
5. Taps from Home to a subtask marked done: **≤3** plus typing.
6. Joining a project: **≤3 taps, under 1 minute**.
7. Supervisor approves from the email: **≤2 taps, no password**.
8. Approvals by a non-supervisor (automated test): **0 succeed**.
9. Taps to get an AI prompt with my work: **1**, log filled.
10. Send ready work to the Doc: **1 tap, 100% placed, 0 duplicates** on resend.
11. Top bar items: **7** (as v2). Meanings of "done": **1**.
12. Sideways scroll on any phone screen: **0**.
13. Edits lost when 2 people edit at once (automated): **0**.
14. Every v2 motion effect present (inventory rows 126–132, ticked one by one); reduced motion turns all of it off.
15. Side-by-side screenshots of every screen vs v2 at 390 and 1440 px, light and dark, every difference listed. Unapproved difference = not done.
16. Every new or changed screen (N1–N11, hidden parts) approved by Ahmad: list each with the date of his yes.
17. `npm run build`, `npm run check` (0 problems), `npm test`, `npm run rules` and `sh backend/supabase/test/run.sh` pass. Show the last lines.
18. Ahmad's team test: NOT RUN until he answers.

## Limits

- Cost: none, except the free accounts Ahmad creates himself. Any paid plan (Supabase Pro, paid email, paid ChatGPT): stop and ask.
- Nothing is published or merged to `main` without Ahmad's yes. This is a big change.
- Work on a branch. Old branches are archived, never deleted.
- Never use, read or change the step1tasks Supabase account or its projects, even to look.
- Claude Code must never edit, move or delete anything in `work-orders/`, except filling in the Report-back section at the end of this file (as `work-orders/README.md` allows).
- Ask Ahmad once per thing. Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- No password, key or token in any file or chat. No real patient or participant data, including test data.
- Do not invent a third look. Never an ECG line ending in a tick, anywhere.
- Keep the repo's test rules (`CLAUDE.md`): colours only from tokens, no inline styles, no `alert()`/`confirm()`, one `h1` per page, every input labelled.
- Do not change step content (subtasks, outputs, prompts) beyond moving it where this order says. Subtask ids are permanent.
- Learning library stays open without an account.

## Stop and ask when

- Any v2 part cannot be built exactly (for example the demo-only "Sara's view / Dr Lina's view" switch, or v2's AI connections tab before Phase 9).
- Any account setup only Ahmad can do (A, B, C above) is not done.
- Anything here contradicts the code.
- Phase 0: GitHub Pages serves something other than `main`, or the order-01 branch used an unknown or step1tasks Supabase account.
- A gate step or a reporting-guideline section has no matching subtask.
- A step would delete a person's browser data before they confirm the import.
- An (assumed) decision turns out to matter and is unclear.
- This order and an earlier order (00–06) disagree.

---

# Report-back: v2 look + simpler workflow
Order: 07-v2-look-simpler-workflow.md     Status: done / interim (Phase N)

(Filled in by Claude Code. Plain prose. Every check shows its real output; anything not run says NOT RUN.)

## Phase 0 answers
[Which code GitHub Pages serves. Which Supabase account the order-01 branch used. Today's counts and the method.]

## What was built
[Per phase, in plain words: what it means for a student and a supervisor.]

## Checks
1. [check]: [the real output]
2. [check]: NOT RUN, because [reason]

## Side by side with v2
[Every screen at 390 and 1440 px, light and dark, with every difference listed.]

## New screens and Ahmad's answers
[N1–N11 and hidden parts: preview link, date shown, his answer.]

## Ahmad's setup
[A, B, C: done / waiting. Anything stubbed.]

## Removed (can be restored)
[Each removal and where it is logged.]

## Different from the order, and why

## Risk
[Can this be undone? What else could it affect?]

## Decisions I took

## Questions for HQ

## Assessment
