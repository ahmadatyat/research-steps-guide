# Work order 03: Start wizard, project home, step page, approvals and reminders

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: 01 and 02 (both reported done).

One task: turn the site from a library into a workspace where a group types an idea and gets a project. It ends when Ahmad has looked at the home page, wizard, project home, step page and supervisor approval on phone and PC.

## Facts

Ahmad's decisions (2026-12-18):
- One merged site. Light and dark themes with a switch. Accounts and shared online saving (Supabase, from order 01). His own research team tests first. Phone and PC matter most; iPad is low.
- No sidebar: top pill bar on PC (labels at 1280 px and up, icons with tooltips from 761 to 1279 px), floating bottom bar on phone at 760 px and below (Home, Steps, Calendar, Paper, More). (`design/preview-v2/talmo-inventory.md`, navigation decision and rows 13, 15, 23, 24)
- Supabase must be a **separate Supabase account** from the one that hosts the step1tasks logins. A separate project inside the same account is not enough. Claude Code must never use, read or change the step1tasks Supabase account or any of its projects.
- Creating the new Supabase account is Ahmad's job. Claude Code gives him exact, numbered steps and waits. The project address and keys go in environment settings (settings stored outside the code), never in a file in the repo.

Assumed (Ahmad may change these):
- A project can start without a supervisor, but a supervisor must be added before the Ethics step. (assumed)
- One person may use the site alone. (assumed)
- The group can move on while waiting for approval, but Ethics, Registration and Submission stay locked until the step before is approved. (assumed)
- The Library stays open without an account. (assumed)

Today:
- The home page (`scripts/build.mjs` `homePage()` line 998) has about 1,300 words and 111 links. No screen asks "What is your idea?" or "Start a project". Team is in the menu but not on the home page. (review B section 1, gap H4)
- My progress (`progressPage()` line 1311), Where am I? and the Team Steps tab overlap. (review B gap L2)
- The task board has four columns, four "parts" per person per task (responsible, helper, checker, advisor) and leader approval of moves. Over-built for 3-5 students. Keep owner, due date, status. (review B gap L1)
- No notifications: no email, push or calendar entry; the code has no `mailto`, share sheet or `.ics` export. (review B section 1, gap H6)
- The supervisor must open a file on the Team page, pick their name and review: high friction for busy doctors. (review B section 2)

The new structure (review B section 4):
- Home: one question box "What is your idea or question?" plus "Start a project" and "Join with a link"; a short "How it works" (3 cards) and a link to Learn.
- Wizard (3-4 screens, under 10 minutes): type the idea → 3-5 quick questions that suggest a design from the existing design chooser data → PICO in plain words (FINER check) → name the project and invite by link. The project gets the steps trimmed by design with `content/fit.mjs`.
- Project home: the step path, each step's status, owner and due date, "waiting for review", my next 3 things to do, recent activity. One column on a phone.
- Step workspace: the step goal in one line, 6-10 subtasks (from order 02) with input box, owner and tick, then "Send to supervisor"; learning content in folds.
- Supervisor: a short list of "steps waiting for you", one tap to open, Approve or Ask for changes with a note; opens from an email link.
- Emails on: assigned, review waiting, sent back, due in 2 days. A calendar file for due dates. (review B section 5 recommendation 6)

Look:
- Layout follows `design/preview-v2/` (live preview https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1). Preview mapping: Studio → Project home; Tasks → step page subtask board (To do / Doing / For review / Approved); stage stepper Not started → In progress → With supervisor → Approved; notification bell for approvals and deadlines; toast with Undo after approvals. (`talmo-inventory.md` rows 1, 4, 20, 102, 110)
- The preview is a mock-up: nothing is saved and no email is sent. (`talmo-inventory.md` line 208)

Success targets (review B section 5): a new group reaches an agreed question on a phone in under 10 minutes; a supervisor approves from an email in under 3 taps; 100% of assignments and review requests email within 5 minutes; fewer than 30 links on the home page.

## Task

1. Home: one "What's your idea or question?" box, "Start a project", "Join with a link". Fewer than 30 links.
2. Wizard: idea → PICO/FINER → design through the existing design chooser and `fit.mjs` → name the project → invite.
3. Project home: next task, who does what, approvals waiting, progress. Merge My progress, Where am I? and Team Steps into it.
4. Step workspace page built on order 02's subtask lists.
5. Supervisor Approve / Send back with a note, opening from an email link.
6. Email reminders: assigned, review waiting, sent back, due in 2 days. Calendar file (.ics) for due dates.
7. Simplify tasks to owner, due date and status. Remove the four "parts" and leader approval of task moves (log removals).
8. Apply the assumed locking rules above.
9. Build on a branch and rebuild `docs/`. Show Ahmad the draft before anything goes live.

## Done means

1. A new group reaches an agreed question on a phone in under 10 minutes (timed, Ahmad's team). Reported NOT RUN until Ahmad's team does it.
2. A supervisor approves from the email in 3 taps or fewer. Show the taps.
3. 100% of assignments and review requests send an email within 5 minutes. Show the log.
4. The home page has fewer than 30 links. Show the count.
5. `npm run check` shows 0 problems and the tests pass. Show the output.
6. Screenshots on phone and PC, light and dark, of home, wizard, project home, step page and supervisor view, compared with `design/preview-v2/`, with every difference listed.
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
- New pages and accounts: a big change. Draft on a branch, shown to Ahmad before publishing.
- Keep the Learn library open and unchanged in substance.
- Emails go only to people in the project.

## Stop and ask when

- The only Supabase access available is the step1tasks account or one of its projects: **stop** and tell Ahmad. Do not use it, even to look.
- Orders 01 or 02 are not reported done.
- Sending email needs a paid service or a new account (Ahmad decides and creates it).
- An assumed decision above blocks the build.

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
