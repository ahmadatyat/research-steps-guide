# Work order 01: Accounts and shared saving

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: nothing.

One task: switch on sign-in and shared online saving, so a group works in one project instead of passing files around. It ends when Ahmad has looked at the working sign-in, join-by-link and shared project on the branch (not live).

## Facts

Words used once here:
- **Supabase**: an online database service with sign-in built in.
- **RLS (row level security)**: database rules that let each person read and change only the rows of their own project.
- **Branch**: a separate copy of the code where work is done before it goes live.

Ahmad's decisions (2026-12-18):
- One merged site (no Beginner/Pro). Accounts and shared online saving with Supabase. His own research team tests first. Phone and PC matter most; iPad is low.
- Supabase must be a **separate Supabase account** from the one that hosts the step1tasks logins. A separate project inside the same account is not enough. Claude Code must never use, read or change the step1tasks Supabase account or any of its projects.
- Creating the new Supabase account is Ahmad's job. Claude Code gives him exact, numbered steps and waits. The project address and keys go in environment settings (settings stored outside the code), never in a file in the repo.

Assumed (Ahmad may change these):
- A project can start without a supervisor, but a supervisor must be added before the Ethics step. (assumed)
- One person may use the site alone. (assumed)
- The Library stays open without an account. (assumed)

What exists today:
- `backend/supabase/schema.sql` has tables for teams, members, invites, steps, step_people, tasks, task_people, reviews, comments and activity, all with RLS. Each change goes through one database function that checks the role (leader, member, supervisor) with the same rules as `assets/team.js`. Not switched on. (`backend/README.md`; review C section 0)
- `backend/supabase/test/` tests those rules locally with Postgres (`sh supabase/test/run.sh`), including that outsiders read nothing. (`backend/README.md`)
- `assets/team-supabase.js` makes the team page use the database instead of the browser. (`backend/README.md`)
- The backend README says a person's own written work per step stays in the browser even after Supabase is on. That must change: work has to move into the database. (`backend/README.md`; review C section 3, Phase 2)
- Today all work is saved only in each browser: `rs.work` (one box per step, no project key), `rs.plan`, `rs.tool.pico`, `rs.tool.ss`, `rs.lit.saved`, `rs.where`, `rs.topic`. A student in two projects on one browser shares the same boxes. (review B section 1 and gap M4; review C section 0)
- Sharing today: the leader makes an invite code that holds the whole team as text; people send team files back by hand and the leader merges them. Invite codes grow from 1,886 to 34,812 characters (60 messages, 20 tasks). (review B section 1, `assets/team.js` lines 330 and 352)
- Review B's simulation against the real code: any member can pick "Dr Lina (supervisor)" in the "You are" list (`assets/team.js` line 464) and approve their own step. When two people change the same step in two copies, the merge keeps the newer copy and the other change is silently lost. (review B section 1, gaps H2 and H3)
- Review B recommends Google sign-in as simplest for students, a "project" object that owns all step work, tool results and tasks, and a privacy page. (review B section 5, recommendations 1 and 2)
- Remove once accounts exist: invite codes holding the whole team, team files and merge, the "You are" picker. (review B section 3, "Remove or merge")
- Supabase Free: 50,000 monthly users, 500 MB, 500,000 function calls; it pauses after 1 week of no activity. Supabase Pro is $25/month. (review C section 1, option F)
- Google Drive publishing also needs a privacy policy page (`PLANS.md` §1 step 9), so one page serves both. (review C section 4)
- Success targets come from review B section 5: only a supervisor can approve (0 approvals by others); 0 lost edits when 2 people edit the same step; a member joins by link in under 2 minutes.

## Task

1. Make a branch for this order. All work stays on it.
2. Give Ahmad exact, numbered steps to create the **new, separate** Supabase account and project, switch on Google sign-in there, and put the project address and public key in environment settings. Wait for him to say it is done.
3. Starting from `backend/supabase/schema.sql` and `assets/team-supabase.js`, add a **project** object that owns all step work, tool results (`rs.work`, `rs.plan`, `rs.tool.*`, `rs.lit.saved`) and tasks.
4. Make the roles real: leader, member, supervisor, enforced by RLS in the database, not by the page.
5. Join by link: the leader shares a link; the person signs in and is in the project.
6. One-time import: when a person signs in for the first time, offer to move the data already in their browser into a project. Nothing is deleted from the browser until the import is confirmed.
7. Remove the invite codes that hold the whole team, the team files and merge, and the "You are" picker. Log each removal so it can be restored.
8. Add a privacy policy page in plain words.
9. Rebuild `docs/` on the branch. Do not merge to `main` or publish until Ahmad says yes.

## Done means

1. Automated test: only a supervisor account can approve a step. Approvals by leaders, members and outsiders: 0 succeed. Show the test output.
2. Automated test: two people edit the same step at the same time; 0 edits are lost. Show the test output.
3. Automated test: an outsider (signed in, not in the project) reads 0 rows from every table. Show the test output.
4. A member joins by link in under 2 minutes (timed). Show the time.
5. Written proof that nothing touched the step1tasks Supabase account: the project address used is listed (no keys), and it is in the new account.
6. Screenshots on phone and PC of sign-in, join by link and the project screen, compared with `design/preview-v2/`, with every difference listed.
7. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- Supabase must be a **separate Supabase account** from the one that hosts the step1tasks logins. A separate project inside the same account is not enough. Claude Code must never use, read or change the step1tasks Supabase account or any of its projects.
- Creating the new Supabase account is Ahmad's job. Claude Code gives him exact, numbered steps and waits. The project address and keys go in environment settings (settings stored outside the code), never in a file in the repo.
- **Critical:** build on a branch. Nothing goes live until Ahmad says yes.
- Do not change how the steps' content works; that is order 02.

## Stop and ask when

- The only Supabase access available is the step1tasks account or one of its projects: **stop** and tell Ahmad. Do not use it, even to look.
- The new Supabase account is not set up yet: give Ahmad the steps and wait.
- A change would delete a person's browser data before they confirmed the import.
- A choice would cost money (for example Supabase Pro).
- An assumed decision above turns out to matter for the build and is unclear.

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
