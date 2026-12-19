# Work order 09, step 1: audit and feature map

Written 2026-12-19 by Claude Code, before building (order 09 asks for the map first).
Compared: the live site on `main` at `2a76608` and preview v2 (`design/preview-v2/src/`, approved 2026-12-18).
Nothing in the live site has been changed by this step.

## A. Commits on main from someone else (order 09, Stop and ask)

Three commits on `main` on 2026-12-19, author "SALTY GAMER" (not HQ, not Claude Code):
`7fab9e1` signed-out v2 navigation, `077d281` four-stage research route, `466e118` v2 task, library and progress screens.
They are live now. Order 09 work starts from them (branch `claude/sharp-faraday-9xh4pv` was brought level with `main`
and its two unmerged commits were reverted, so nothing on it removes the route). Nothing of theirs is overwritten.

## B. The screens

| v2 screen (approved) | Live page today | Look today |
|---|---|---|
| PC 1 Start: idea to project (wizard) | none | – (orders 03/07, not in order 09's page list) |
| PC 2 / 2b Project home (light, dark) | `/` Home | old: big headline, "Your next task", 4-stage route |
| PC 3 Steps (all 18) + Files tab | `/journey/`, `/systematic-review/` | old: next task card + 4-stage route lists |
| PC 4 Step page: board + Use your AI | 27 step pages | mixed: Codex 3-column board inside the old page |
| Step drawer | none | – |
| PC 5 Calendar, PC 5b Timeline (drag) | none (only the Timeline planner tool `/tools/timeline/`) | old tool page |
| PC 6 Team, PC 6b Workload | `/team/` | old |
| PC 7 Paper (Google Docs) | none | – |
| PC 8 Progress | `/progress/` | old with Codex stat cards |
| PC 9 Library | `/library/` | Codex cards, close to v2 but not exact |
| PC 10 Settings (Profile, Project, Notifications, Appearance, AI connections, Data) | none | – |
| PC 11 Help (Guides, Contact, What's new) | `/about/` | old |
| Search palette | palette on every page | v2-like (order 00) |
| Phone frames (Home, Steps, Step, Calendar, Team, Paper, Progress, Library, Settings, More, drawer) | same pages on a phone | old pages with the v2 phone bar |
| Frame: top pill bar, phone bar, search ⌘K, theme, bell, account, + New, title row, page motion | every page | bar and search are v2; **bell, account and + New missing**; Calendar and Paper are greyed-out buttons that do nothing |

Live pages with **no v2 screen at all**: Study designs hub + 17 design pages, 17 Guides, 2 Worked examples (+ hub),
11 Tools (+ hub), Templates, Glossary, Reporting guidelines, Practice, Search results page, Where am I?, About, Credits, 404.
v2's Library shows cards that open some of these, but v2 has no layout for the pages themselves.

## C. Feature map (every working feature today → its spot in v2)

"ASK" = no spot in v2. Order 09 rule 3: it keeps working where it is today until Ahmad answers.

### Frame (every page)
| Feature today | v2 spot |
|---|---|
| Top pill bar, 7 items, sliding highlight | v2 top bar (same) |
| Phone bar Home, Steps, Calendar, Paper, More + More sheet | v2 phone bar + More sheet (same) |
| Search palette (Ctrl/⌘ K, `/`) | v2 search (same) |
| Theme: Light / Dark / Match system menu, circle reveal | v2 theme button. v2 is a one-tap toggle; "Match system" lives in v2 Settings › Appearance (Light, Dark, Match system) |
| Footer with links to every guide page | ASK: v2 has no footer. Proposed: the same links live in Library cards |
| Glossary hover definitions | inside page text (no change) |
| Bell, account menu, + New | v2 header. Wired to: bell = due and overdue steps from the Calendar; account = your project, Settings, save/load; + New = the v2 menu (see question 6) |
| Old numbered step bar | Already removed from main by Codex commit `7fab9e1` without asking. Its job in v2: Steps page (all steps with rings), the step drawer, the Timeline. ASK before it stays removed (question 2) |

### Home (`/`)
| Feature today | v2 spot |
|---|---|
| "Your next task" black card, opens the subtask | v2 black "Your next subtask" card |
| Four-stage research route (Define / Plan / Do / Write) with status and bars | **ASK (question 1).** Not in v2. Closest: v2 "Progress by phase" card (site has 5 phases) |
| Systematic review route switch | v2 Steps tabs (Original study / Systematic review) |
| Browse the Library link | v2 top bar Library |
| See a worked example fold | v2 Library cards |
| Pathway chosen from design or last visit | feeds every v2 Home card |

### Steps overview (`/journey/`, `/systematic-review/`)
| Feature today | v2 spot |
|---|---|
| Step tiles with ring, status, output | v2 step cards (ring, dots, status) |
| Stage groups of the route | ASK (question 1) |
| Study design picker + "trimmed for" | v2 Steps title line ("trimmed for a cross-sectional survey"); picker = v2 Settings › Project › Study design |
| Steps that skip/change for the design | v2 step cards (state pill) |
| Progress bar + Reset progress | v2 Settings › Data (reset) |
| Links to Where am I? and Timeline planner | v2 Calendar › Timeline |
| "How do I use this route?" notes | v2 Help › Guides |

### Step page (27 pages)
| Feature today | v2 spot |
|---|---|
| Subtask list, tick, box for the work, owner | v2 board tiles + subtask sheet (drawer on PC, bottom sheet on phone) |
| To do / Doing / Done (Codex) | v2 board. v2 has 4 columns (To do, Doing, For review, Approved); order 07 said 3 without accounts. ASK (question 4) |
| "This step makes" (the step's one output) | ASK: not in v2. Proposed: title line under the step name |
| How? fold, example, search links with your topic | inside the subtask sheet |
| Owner | subtask sheet (avatar on the tile) |
| Time left for the step | v2 title line ("due Mon 28 Dec") once the Calendar has dates |
| Step done banner | toast + Steps card state |
| Notes from the old work box | inside the subtask sheet of the first subtask |
| Step actions: review request for Claude, print, clear | ASK: no spot. Proposed: Use your AI aside (review request), browser print, Settings › Data (clear) |
| Study design fit note | v2 "Learn this step" › "Notes for your design" (v2 shows "Notes for surveys (CROSS)") |
| Teaching folds: why, insights, tips, mistakes, by design, more detail, references, templates, worked example | v2 "Learn this step" card rows |
| Facts (who, typical time, platforms) | ASK: no spot. Proposed: first row of "Learn this step" |
| Tools embedded on 23 step pages (sample size, PICO, PRISMA, search, ...) | ASK: no spot on the v2 step page. Proposed: a "Tools for this step" row in "Learn this step" |
| Use your AI: prompts, AI choice, copy, privacy check, AI-use log | v2 "Use your AI" aside (same parts) |
| AI rules (may / must check / never), where to disclose | ASK: not in v2 aside. Proposed: one fold in the aside |
| Disclosure draft (writing, submission, reporting steps) | v2 Paper › AI-use disclosure |
| Team box on the step | v2 drawer "Team" part |
| Prev / Next step and "skip for your design" (route, Codex) | ASK (question 1). v2 has "← All steps" only |

### Team (`/team/`)
| Feature today | v2 spot |
|---|---|
| Start, join, switch, forget a team | v2 Team title (Copy invite link, + Invite); join = order 07 N7 |
| Members with roles leader / member / supervisor | v2 Team member cards |
| Invite codes, team files, merge | v2 Invites card. Order 07 removes codes/files once accounts exist (order 08) |
| Who does what on each step and task (Responsible, Helper, Checker, Advisor) | ASK: v2 cards show role and credit only |
| Task board with leader approval | v2 step board |
| Reviews, changes asked, supervisor sign-off | v2 "For review" / "Approved" columns and the supervisor gate (orders 07/08: needs accounts) |
| Comments | v2 Team discussion |
| Activity log | ASK: no spot |
| Workload | v2 Team › Workload. **No data**: the site does not record hours (question 3) |

### Progress (`/progress/`)
| Feature today | v2 spot |
|---|---|
| Steps done, tasks done, self-tests passed | v2 Progress stats |
| Per-step list | v2 "Time used vs work done, by step" table |
| Weekly charts | v2 line and bar charts. **No data yet**: ticks have no dates today (question 3) |
| Project file: Google Drive save/load, backup file, restore, copy all | v2 Settings › Data |
| Whole-project review request for an AI | v2 Settings › AI connections |
| Self-tests and practice list | ASK: no spot. Proposed: v2 Library "Yours" filter |

### Library (`/library/`)
| Feature today | v2 spot |
|---|---|
| Search, category switch, "for your design" black card, cards | v2 Library (same parts; exact markup to do) |
| Every reference page (designs, guides, tools, templates, guidelines, glossary, practice, search, about, credits) | ASK (question 5): v2 has the cards that open them, not the pages |

### Other pages
| Feature today | v2 spot |
|---|---|
| Where am I? | v2 Steps (rings) + Progress table; ASK before removing the page |
| Timeline planner tool | v2 Calendar › Timeline (the drag timeline uses the same plan) |
| About | v2 Help |

## D. What v2 shows that the site has no data for (order 09, Stop and ask)

Order 09 says "real data from Supabase". Order 08 (accounts, Supabase) is not done: it needs the new Supabase
project and the Google sign-in client that only Ahmad can create. Until then the site only has this browser's data.

| v2 shows | Data today |
|---|---|
| Signed-in person, avatar, "Signed in as" | none (no accounts) |
| Supervisor approvals, "Waiting for Dr Lina", approved counts | none (approval needs accounts, orders 07/08) |
| Google Doc sync, word counts from the Doc, "Send to the Doc" | none (only Drive backup files; order 04/07 Phase 5) |
| Due dates per step and subtask, Today line, deadlines | only if a plan exists in the Timeline planner (start and end dates) |
| Owners per subtask | yes (owner name typed in each subtask) |
| Team members and roles | yes, if a team was made on the Team page (browser only) |
| Hours planned, free hours, workload heat map | none |
| Notifications | none (could be built from due dates) |
| Team discussion | yes (team comments, browser only) |
| Files tab (uploads) | none (order 07 decision 13 hides it) |
| AI connectors (Claude, ChatGPT) | none (order 06, Phase 9) |
| Progress over time (weekly trend) | none until ticks start recording a date |

## E. Questions for Ahmad (each blocks the part named)

1. **Four-stage route** (Home, Steps overview, Prev/Next on step pages): not in v2. Keep it as it is, fold it into
   v2's "Progress by phase", or remove it?
2. **Old numbered step bar**: Codex already removed it on `main`. Leave it removed (its job is in v2 Steps, drawer and
   Timeline), or bring it back?
3. **Data before accounts**: build each v2 page now with this browser's data (and keep the parts with no data, listed
   in D, empty until order 08), or wait for order 08's Supabase project? Order 08 needs from you: the new Supabase
   project URL and publishable key, and the Google sign-in client.
4. **Board columns**: v2 has 4 (To do, Doing, For review, Approved). Without supervisor accounts, "For review" and
   "Approved" cannot be real yet. Build 4 now (review columns empty until accounts) or 3 (To do, Doing, Done) as order 07 said?
5. **Reference pages with no v2 layout** (designs, guides, tools, templates, guidelines, glossary, practice, search,
   about, credits, 404): keep their content as is inside the v2 frame and v2 title row, or leave them in the old look
   for now?
6. **+ New menu**: v2 items are New subtask, Add event, Upload or link a file, Invite a teammate, Log AI use.
   "New subtask" (your own subtasks) and "Upload a file" do not exist in the site. Build them, or leave those two out?
7. **Features with no spot** (marked ASK in C): accept the proposed spots, or say where each goes.
8. Order 09 mentions "Ponytail on". I do not know what this is; it changes nothing here unless you tell me.

## F. Build order once answered (order 09 step 3)

Frame → Project home → Steps (+ board, drawer) → Calendar (+ Timeline drag) → Paper → Team (+ Workload) → Progress →
Library → Settings (+ AI connections) → Help → systematic review screens. One commit per page, screenshots
1440×960, 1180×820, 390×844 in light and dark, v2 side by side, every difference listed. On a branch; a preview link
for Ahmad before anything is merged.

## G. Ahmad's answers (2026-12-19, in the Claude Code session)

1. Four-stage route: **fold it into v2's phases.** v2's "Progress by phase" card and the Steps phase filter take over; the route lists go.
3. Data: **build now with this browser's data.** Parts with no data (section D) stay empty until order 08.
4. Board: **4 columns as v2** (To do, Doing, For review, Approved). Review and approval fill once supervisor accounts exist; until then Done means ticked.
5. Reference pages: **v2 frame and v2 title row, content kept.**

Not answered yet, so the proposals in this map are used until Ahmad says otherwise (each listed again in the report):
2. Old step bar stays removed (its job: v2 Steps, drawer, Timeline).
6. "+ New" shows only items that work: Add event, Invite a teammate, Log AI use, plus My next subtask. "New subtask" and "Upload or link a file" are left out until asked.
7. Features marked ASK go to the proposed spots in section C.
8. "Ponytail": unknown, no change.
