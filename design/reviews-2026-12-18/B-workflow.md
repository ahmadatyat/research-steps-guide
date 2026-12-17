# Audit B: product and group workflow (researchsteps)

Reviewer angle: can a group of medical students go from only an idea to a submitted paper, together, on phone and PC?
Repo: `ahmadatyat/research-steps-guide`, commit `9359fc3`. Read-only review: nothing in the repo was changed.
Date: 18 Dec 2026.

**How this was checked**
- Read the page generator (`scripts/build.mjs`), the content files and every script in `assets/`.
- Built the site into a temporary folder: 170 pages (85 Beginner + 85 Pro). Ran the test suite: all behavior tests pass, **but only when given a full folder path** (see gap M7).
- Ran my own jsdom simulation of a 3-person team (leader Sara, member Omar, supervisor Dr Lina) through the real `assets/team.js` code: start team, invite, join, submit, approve, merge two copies.
- Compared with tools students already use, using their public docs (links in section 2).
- There was no real phone or browser rendering, so layout on small screens is judged from the CSS only.

Everything marked **(inferred)** is my judgement from the code and tests, not a measured user result.

---

## 1. How a student group moves through the site today

**First screen (home page, `scripts/build.mjs` `homePage()` line 998).** The home page has about 1,300 words and **111 links**. In order: a hero with a Beginner/Pro choice and two buttons ("Start the research journey", "Choose a study design"), 3 feature cards, worked examples, 6 "learn by doing" tiles, 14 journey step tiles, 9 systematic-review tiles, 17 design tiles, an FAQ and a final button. The top menu has 7 sections, plus Search, a "Start step 01" pill and the Beginner/Pro switch (`build.mjs` lines 152-162). **Team is in the menu but nowhere on the home page.** No screen asks "What is your idea?" or "Start a project". **(inferred)** A group with only an idea sees a library, not a starting point.

**Step 1 (`/journey/research-question/`).** This is a 47 KB page with about 2,400 words and **16 sections**: at a glance, your plan, what to do, a real-team example, PICO tool, plan again (embedded), template, your work and score, mistakes, why, insights, tips, by design, checklist, references (`stepPage()` line 428). The step has four separate lists of things to do or tick:
- "What to do": 6 actions (`content/journey.mjs`)
- "Your plan": 6 tickable actions (`content/workspace.mjs`)
- "Your work and score": 5 self-scored criteria
- "Before you move on": 4 checklist ticks

That is 21 items for one step, and they overlap (for example, "agree the question with your supervisor" appears in three of them). There are 47 form controls on the page.

**Doing the work.** Each step has one free-text box ("What you have done"), one link box and the self-score (`workSection()` line 410, `assets/work.js`). It saves on every keystroke to this browser only (`localStorage` key `rs.work`), with one box per step and **no project name**. A student in two projects on one browser would share the same boxes. **(inferred)** There is no version history (each save overwrites the last), no file upload and no word processor.

**"Done" has four meanings.** A step counts as done when its plan is fully ticked, *or* its checklist is fully ticked, *or* its self-score is 100%, *or* the student answered "Yes" on Where am I? (`assets/main.js` lines 31-46). The step bar at the top shows this personal "done". The team board has its own separate status (Not started → Approved). **(inferred)** One student can see step 1 as "done" on the step bar while the team page shows "Not started", and nothing explains the difference.

**Team (`/team/`, `assets/team.js`).** The leader fills "Start a team" (team name, project line, original study or review, own name, role). Then there are six tabs: Steps, Reviews, Tasks (a kanban board), Discussion, People and Share. The rules for leader, member and supervisor are careful and well tested (`act()`, line 100). There are no accounts, so the team is a JSON object in each person's browser. Sharing works like this:
1. The leader makes an **invite code** per person, which is the whole team encoded as text (line 352). The person pastes it.
2. After working, each person **downloads a team file** and sends it back (WhatsApp or email).
3. The leader opens it and the two copies **merge** (line 330).

The supervisor has to do the same to review anything.

**What my simulation showed (run against the real code):**

| Test | Result |
|---|---|
| Omar joins with his invite code | Works; he is set as Omar |
| Omar picks "Sara (leader)" in the "You are" list and adds a member | **Accepted.** Any person can act as anyone (line 464, "You are" dropdown) |
| Omar picks "Dr Lina (supervisor)" and approves his own step | **Accepted.** The whole review and sign-off chain can be faked by any member |
| Omar starts step 1 while Sara sets its due date in her copy, then merge | **Omar's "In progress" is lost.** The merge keeps the newer copy of the whole step |
| Both write a message, then merge | Both messages kept (messages and reviews merge well) |
| Invite code size, new 3-person team | 1,886 characters |
| Invite code after 60 messages and 20 tasks | **34,812 characters.** Too long to paste comfortably on a phone or send in a chat |

**Reviews.** "Send for review" attaches that person's step text from their own browser (line 662). The supervisor only sees it after the file reaches them and they open it on the Team page. There are **no notifications**: no email, no push, no calendar entry. The code has no `mailto`, share sheet or `.ics` export. Due dates show "past due" only when someone opens the page.

**Saving outside the browser.** My progress (`progressPage()` line 1311) has a backup file download and restore, "copy everything as text", a whole-project review request to paste into Claude, and Google Drive save. **Drive is switched off** (`assets/config.js`: `googleClientId: ''`). The personal backup does quietly include team data (it saves every `rs.*` key, `assets/drive.js` line 19), but the page never says so. It also only restores into one browser, so it is not a way to share. The Drive Google Doc is a list of steps and scores. It is not a paper draft.

**Writing the paper.** Step 11 ("Write the manuscript") is guidance plus templates (a cover letter, a response to reviewers, a plain summary). The protocol, question, sample size and so on are never pulled together into an IMRaD draft. The PICO tool, sample-size tool and literature search each save their own separate keys (`rs.tool.pico`, `rs.tool.ss`, `rs.lit.saved`), not linked to the step or the team.

**Pro and Beginner.** Every page exists twice (`/` and `/pro/`), with a switch in the header and a choice on the home page. Team data is shared between both versions (same storage), but each person in a group may be reading a different version of the same step. **(inferred)**

**Order of steps.** Journey order: question → literature → design → protocol → **ethics (5)** → **sampling (6)** → **data collection tools (7)** → … The ethics plan in `content/workspace.mjs` says to "Submit the protocol, the data collection forms and the consent form together". The protocol scoring also asks for a justified sample size. Both of those come *after* the ethics step. **(inferred)** This is a real ordering contradiction a student will hit.

---

## 2. Difference table: what an ideal group workflow needs vs what the site has

Sources for "real tools" column: Covidence conflict handling ([covidence.org](https://www.covidence.org/how-to-resolve-conflicts-during-screening/)); Rayyan invites, roles and blind mode ([Northwestern guide](https://libguides.galter.northwestern.edu/rayyan/collaborate)); Zotero cite-while-you-write and group libraries ([zotero.org](https://www.zotero.org/support/word_processor_plugin_usage)); Overleaf real-time editing ([docs](https://docs.overleaf.com/collaborating/collaborating-in-overleaf)) and free-plan limits ([docs](https://docs.overleaf.com/getting-started/free-and-premium-plans/premium-features)); Elicit screening and extraction with quotes ([blog](https://elicit.com/blog/systematic-review)); SciSpace chat with PDF ([Arizona guide](https://libguides.library.arizona.edu/ai-researchers/scispace)); Notion thesis tracker ([template](https://www.notion.com/templates/literature-review-and-thesis-tracker)); Trello checklist assignees, due dates and notifications ([Atlassian](https://support.atlassian.com/trello/docs/how-to-use-advanced-checklists-to-set-due-dates)).

| What the ideal group workflow needs | What real tools do | What the site has now | Gap |
|---|---|---|---|
| One obvious start: "type your idea, we turn it into a project" | Notion templates come pre-filled with sample data | Library home with 111 links; Step 1 page with 16 sections | **No start wizard. High** |
| One shared project everyone sees live, on any device | Overleaf saves "every few seconds" and pushes edits to others; Rayyan invites by email | Each person's browser holds a copy; files and codes pass by hand and merge | **No real shared space. High** |
| Real identity: only the supervisor can approve | Rayyan roles: Collaborator, Viewer, Translator | Anyone picks any name, including the supervisor (simulation above) | **Approvals cannot be trusted. High** |
| Nothing lost when two people edit | Overleaf merges edits at the same time | Step edits: newer copy wins and the other change is lost | **Silent data loss. High** |
| Notifications: "you were assigned", "review waiting", "due tomorrow" | Trello notifies on assign, due date change and upcoming or past due, by email and in-app | None | **High** |
| Work saved per project, with history | Overleaf history (24 h on free plan); Google Docs version history | One text box per step per browser, overwritten, no project key | **High** |
| Step outputs flow into a paper draft (IMRaD) | Overleaf or Google Docs is where the paper is written | Templates for letters only; outputs never assembled | **High** |
| References managed as a group | Zotero group libraries plus Word plugin builds the bibliography | Literature search saves records in the browser and exports RIS or CSV (good) | Medium: hand off to Zotero rather than rebuild |
| Two-person blind screening with conflict resolution (reviews) | Covidence: independent votes, conflicts resolved by the two reviewers or a third; Rayyan blind mode | Guidance pages plus PRISMA flow and risk-of-bias tools; no screening tool | Medium: link out to Rayyan or Covidence, track counts here |
| AI help inside the workflow | Elicit suggests criteria and extracts data "with supporting quotes"; SciSpace chat with PDF | "Copy a review request for Claude" per step and per project (works, simple); MCP connector planned only (`PLANS.md` §3) | Medium now, High later |
| Simple task board with owners and dates | Trello cards, checklists, assignees, due dates | Kanban with 4 columns, 4 "parts" per person (responsible, helper, checker, advisor), leader approval of moves | Over-built for students; Low/Medium |
| Supervisor review with minimal effort | Supervisors get a link and comment | Supervisor must install nothing, but must open a file on the Team page, pick their name, review | **High friction for busy doctors** |
| One clear meaning of "done" | One status per item | Four ways a step can be "done" plus a separate team status | **Confusing. Medium** |
| Phone-friendly working | Trello and Rayyan have mobile apps | Responsive CSS (breakpoint 760 px); kanban scrolls sideways at 80 % width per column; long step pages | Medium (not visually tested) |
| Learning content when needed | n/a | Very rich: 14 + 9 steps, 17 designs, 17 guides, glossary, templates, tools | **Strength**, but it buries the workflow |

---

## 3. Gaps ranked, with reasons

### High
- **H1. No real shared project (browser-only data).** Every group feature depends on people passing files by hand. Codes grow to tens of thousands of characters. Teams are lost if a browser is cleared. A phone and a PC of the same person do not match. **(inferred)** This single fact breaks most of the group goal. The Supabase plan (`backend/`) is already written and tested, but it is not wired up and has no sign-in.
- **H2. No identity, so the review chain means nothing.** The "You are" picker lets any member approve as the supervisor (proved in simulation). The supervisor sign-off is the site's main quality promise.
- **H3. Silent loss on merge.** Two edits to the same step in two copies: one is dropped without a warning.
- **H4. No "idea → project" start.** The site is organised as a textbook, not a workspace. A group cannot type "we want to study vitamin D in ICU" and get a project with step 1 open. The design chooser and the PICO tool exist but are separate pages.
- **H5. Work does not add up to a paper.** Outputs (question, PICO, search, sample size, protocol text) stay in separate boxes and tools. There is no protocol or manuscript document that grows step by step, and no export to Google Docs or Word in IMRaD order.
- **H6. No notifications or reminders.** Assignments, due dates and "waiting for review" are invisible until someone opens the page.

### Medium
- **M1. Too much on each step page.** 16 sections and 4 overlapping to-do lists (21 items on step 1). Merge "What to do", "Your plan" and "Before you move on" into one list of about 6-10 subtasks, each with its own input box. This matches the owner's stated wish (from memory: "each step broken into subtasks, about 10, each with a box for the work").
- **M2. Four meanings of "done".** Pick one: in a team, the team status; alone, the subtask ticks.
- **M3. Step order contradiction.** Ethics (step 5) comes before sample size (6) and data collection forms (7), but ethics asks for both. Move sampling and forms into or before the protocol.
- **M4. Personal work is not tied to a project.** Storage keys are per step, not per project or team. A student in two teams on one device mixes them up.
- **M5. Beginner/Pro split.** It doubles every page (and test time) and splits a group across two versions. Better as one version with "show more detail" folds, or a per-person setting that only changes which folds are open.
- **M6. Google Drive is built but switched off,** and it saves a progress report, not the work as a document.
- **M7. `npm test` fails as written.** `package.json` runs `node scripts/test.mjs docs`, which crashes with `Cannot find package 'content'`. It passes only with a full path (`node scripts/test.mjs /full/path/docs`). README also says "No dependencies" while tests need jsdom. Low effort to fix, but it hides regressions.
- **M8. Systematic-review screening.** No screening tool. Do not build one: send RIS to Rayyan (free) or Covidence and record the counts back for the PRISMA flow.

### Low
- **L1. Task board over-built.** Four "parts" per person per task, plus leader approval of moves, is project-manager software for a 3-5 person student group. Keep: owner, due date, status. Drop: helper, checker and advisor parts, and approval of moves (keep supervisor approval of steps only).
- **L2. Duplicate progress pages.** My progress, Where am I? and the Team Steps tab overlap.
- **L3. Kanban on phone.** Four side-scrolling columns. A single list grouped by status is easier on a phone. **(inferred)**

### Remove or merge (suggested)
- **Merge:** "What to do" + "Your plan" + "Before you move on" + rubric → one subtask list with input boxes.
- **Merge:** My progress + Where am I? + Team Steps → one Project dashboard.
- **Merge:** Beginner and Pro → one site with depth folds.
- **Remove:** invite codes that hold the whole team, team files and merge, once accounts exist. Also remove the "You are" picker, and "parts" and move approval on tasks.
- **Keep, but move under Learn:** designs, guides, worked examples, glossary, reporting guidelines, practice and templates. These are the site's strength.

---

## 4. Suggested simpler structure

Two halves: **Workspace** (doing the project, signed in) and **Learn** (the existing library, open to all).

1. **Home**: one question box: "What is your idea or question?" plus "Start a project" and "Join with a link". Below it, a short "How it works" (3 cards) and a link to Learn.
2. **Start wizard (3-4 screens, under 10 minutes):**
   1. Type the idea.
   2. Answer 3-5 quick questions (patients or papers? one point in time or follow-up? data you can access?). These suggest a design using the existing design chooser data.
   3. Fill a PICO in plain words.
   4. Name the project and invite people by link. The result is a project with the right steps already trimmed by design (reuses `content/fit.mjs`).
3. **Project dashboard (one per project):** the step path for this design, each step's status, who owns it and its due date, "waiting for review", the next 3 things to do for *me*, and recent activity. On a phone this is a single column.
4. **Step workspace:** the step goal in one line, then **6-10 subtasks**. Each subtask has an input box (text, a link, or a tool such as PICO or sample size), an owner and a tick. Then "Send to supervisor". Learning content ("why", tips, mistakes, by design, references) sits in a side drawer or "Learn more" folds. An **AI help** button per subtask copies or sends a prompt with the step's criteria.
5. **Paper:** a living protocol and manuscript built from subtask answers, in IMRaD order and following the right reporting guideline. Export to Google Docs or Word, with a checklist of reporting items and where each is filled.
6. **Team:** people and roles (leader, member, supervisor), invite links, a simple task list (owner, due date, status), and comments on any step or subtask.
7. **Supervisor view:** a short list of "steps waiting for you", one tap to open the work, and Approve or Ask for changes with a note. It opens from an email link.
8. **Learn (existing library):** research journey and review pathway explained, study designs, guides, worked examples, tools, templates, reporting guidelines and glossary. It is unchanged in substance, but becomes the reference the workspace links into.
9. **Settings and connections:** Google Drive or Docs export, AI connections (copy prompt now; a Claude, ChatGPT or Gemini connector later), and data export or delete.

---

## 5. Recommendations, limitations, success criteria

### Actionable recommendations (in priority order)
1. **Decide the backend first (owner decision).** Turn on accounts and a shared database. `backend/supabase/schema.sql` and `assets/team-supabase.js` already match the team rules and have tests. Sign-in (Google sign-in is simplest for students) fixes H1, H2 and H3 together. Needs: a Supabase project, an auth choice and a privacy page. **Priority 1.**
2. **Add a "project" object.** All step work, tool results and tasks belong to one project ID and are saved online. Move `rs.work`, `rs.plan`, `rs.tool.*` and `rs.lit.saved` under it. **Priority 1.**
3. **Build the start wizard** from existing parts: design chooser, `fit.mjs` and the PICO tool. **Priority 1.**
4. **Rebuild the step page** as subtasks with input boxes and owners. Merge the 4 lists. Move teaching text into folds. **Priority 2.**
5. **Fix the step order:** sample size and data collection forms come before or inside the protocol, and ethics comes after. **Priority 2.**
6. **Notifications:** email on assigned, review waiting, changes asked and due in 2 days (Supabase can send these). Add a calendar file for due dates. **Priority 2.**
7. **Paper builder and export:** assemble the protocol and IMRaD draft from subtask answers and export to Google Docs or Word. Turn on Drive. **Priority 2.**
8. **Simplify teams:** drop "parts" and approval of task moves, and use one status meaning. **Priority 3.**
9. **Merge Beginner/Pro** into one version with depth folds. **Priority 3.**
10. **Hand off, don't rebuild:** RIS export to Zotero, Rayyan or Covidence for references and screening. Paste PRISMA counts back. **Priority 3.**
11. **Fix `npm test`** (use a full path in `package.json`) and correct the README. **Priority 3, quick.**

### Limitations of this audit
- No real users were observed; all usability judgements are **(inferred)** from code, page counts and a scripted simulation.
- Phone layout was judged from the CSS (breakpoints at 760, 960 and 1180 px), not rendered on a device.
- The Supabase backend was read, not run (needs Postgres). Its tests were not executed here.
- The competitor facts come from the vendors' or libraries' own pages, fetched on 17-18 Dec 2026. Prices and plans change.
- Medical-methods correctness of the content is outside this angle (other auditors cover it). The step-order point is flagged because it breaks the workflow.

### Measurable success criteria
| # | Criterion | Target | How to measure |
|---|---|---|---|
| 1 | New group creates a project from an idea and finishes step 1 (agreed question) | **under 10 minutes on a phone**, first try, no help | 5 student groups, timed test |
| 2 | Leader invites 3 people, who join | under 2 minutes each, by a link (no pasted codes or files) | Timed test |
| 3 | Only the supervisor account can approve a step | 0 successful approvals by non-supervisors | Automated test plus database rules test |
| 4 | No lost edits | 0 lost changes when 2 people edit the same step at the same time | Automated concurrency test |
| 5 | Supervisor reviews a step from an email | under 3 taps to Approve or Ask for changes | Test with 2 supervisors |
| 6 | Step page simplicity | at most 10 subtasks and 1 to-do list per step; at most 6 sections open by default | Count in build test |
| 7 | Home page focus | one primary action above the fold; fewer than 30 links on the home page | Count in build test |
| 8 | Paper export | the protocol and IMRaD draft export to Google Docs or Word with every filled subtask in the right section | Export test with a worked example |
| 9 | Retention | 60 % of groups that start step 1 reach step 4 (protocol) within 6 weeks | Analytics after launch |
| 10 | Notifications | 100 % of assignments and review requests send an email within 5 minutes | Log check |
| 11 | Test suite | `npm test` passes with the documented command | CI run |
