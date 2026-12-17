# D · Talmo reference ("Forma 4"): full feature inventory and how it maps to researchsteps

Written 2026-12-18. Read-only audit. No repo was changed.

## Where the reference is
- Repo `ahmadatyat/usmle-group-taks-to-web`, file `docs/design/reference-website-ui-features-and-animations/talmo/forma.html` (8.5 MB, one file).
- The file has four parts: an interactive prototype in an `<iframe srcdoc>`, a zipped source (`Forma4.zip`: `app.js` 2,279 lines, `style.css` 2,540 lines, `README.md`, tests), and three screen recordings (desktop 1440×960 41 s, mobile 390×844 14 s, theme switch 7 s).
- The inventory below comes from reading `app.js`, `style.css` and `README.md` in full, plus frames taken from the desktop and mobile recordings. Paths in the "Where" column are inside `Forma4.zip`.
- Graphify: this repo has no `graphify-out/graph.json`, so the graph rule did not apply. I searched with grep, then read the files it found.
- The reference is "Forma Studio", an architecture firm's studio planner with sample data. It copies the Talmo demo (codeandchill.store/talmo). Same as the repo's order 07 says: take its feel and its numbers, and don't copy its code.

## Counts
- **Features listed: 132** (one row each; row 132 groups the smaller motion effects).
- **Used in preview v2: 129.** Of these, 6 are partial (marked "partial").
- **No fit: 3 rows** (#65, #108, #112). Another 12 details inside used rows were swapped for research versions (fees, weather, disciplines and so on). All 15 are listed with reasons at the end.
- "Used" means the feature is built into the preview at https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1 and works when clicked. It does not mean it is built in the real site.

## Navigation decision (owner, 2026-12-18)
- No sidebar, and no icon rail either (the owner counts that as a sidebar).
- The reference's own navigation is a **top pill bar**: labels at 1280 px and up, icons only with tooltips from 761 to 1279 px, and a floating bottom bar at 760 px and below. That is the same pattern as option A, so there was no second top-bar pattern to compare. The preview uses it on every PC screen.
- Phone keeps the reference's floating bottom bar (4 items plus More).

## Inventory

Columns: **#** · **Feature** · **Where in reference** · **What it does** · **researchsteps mapping** (screen / feature, or "no fit" with reason) · **In v2?**

### A. Pages and screens (11 top-level views)
| # | Feature | Where | What it does | researchsteps mapping | In v2? |
|---|---|---|---|---|---|
| 1 | Studio (dashboard) | app.js `studio()` | Stats row, today's schedule lanes, "Next up" black card, portfolio progress, live projects, latest drawing | **Project home** | yes |
| 2 | Planner | `planner()` | Week timeline: people × hours, draggable sessions, links between sessions, day switch, filters, side cards | **Calendar › Timeline** tab: steps × weeks, drag a step, dependent steps follow | yes |
| 3 | Calendar | `calendar()` | Month grid with event chips, filter, Today card, black "Deadlines ahead" card | **Calendar** (deadlines, meetings, supervisor reviews, data days) | yes |
| 4 | Tasks (kanban) | `taskView()` | Four stage columns, drag cards, board/list toggle, filters | **Step page** subtask board (To do / Doing / For review / Approved) | yes |
| 5 | Projects | `projectView()` | Card grid with progress ring, stage dots, fee bar, filter, sort | **Steps** grid: 18 step cards with ring, subtask dots, "time used" bar | yes |
| 6 | Files (tab of Projects) | `files()` | File table, list/previews toggle, project and type filters | **Steps › Files** tab (step files + the Google Doc) | yes |
| 7 | Team | `team()` | People cards with mini stats, filter, person drawer | **Team › Members** | yes |
| 8 | Capacity (tab of Team) | `capacity()` | Stats + hours-per-day heat table | **Team › Workload** | yes |
| 9 | Reports | `reports()` | Metric switch, period switch, count-up stats, line chart, bar chart, table, CSV | **Progress** | yes |
| 10 | Settings | `settings()` | Tabs: Profile, Studio, Notifications, Appearance, Data | **Settings**: Profile, Project, Notifications, Appearance, AI connections, Data | yes |
| 11 | Help | `help()` | Tabs: Guides (searchable FAQ), Contact (draft), What's new | **Help** | yes |
| 12 | Sub-tabs under a page (Team/Capacity, Projects/Files) | `render()` `tabs` | Underlined local tabs; parent nav item stays active | Steps/Files, Calendar/Timeline, Team/Workload, Settings tabs, Help tabs | yes |

### B. Navigation and frame
| # | Feature | Where | What it does | researchsteps mapping | In v2? |
|---|---|---|---|---|---|
| 13 | Top pill nav bar with icons + labels | `render()` header; css `nav` | Seven items in a light pill with a lift shadow | Top bar on every PC screen: Home, Steps, Calendar, Paper, Team, Library, Progress | yes |
| 14 | Sliding active highlight in nav | `slideSelection()`, css `.sliding`, `glide` 0.38s `cubic-bezier(.22,1,.36,1)` | The black pill slides and stretches from the old item to the new one | Same, on the top bar and phone bar | yes |
| 15 | Icons-only nav 761–1279 px with hover tooltip | css `@media (min-width:761px) and (max-width:1279px)` | Labels hide; `aria-label` shown as a dark tooltip | Same rule in the preview (labels at 1280 px and up) | yes |
| 16 | Count badge on a nav item | css `nav a[aria-label="Tasks"]:after` | Shows "5" open tasks | "Steps" shows my open subtasks | yes |
| 17 | Brand block (mark + name + subtitle) | header `.brand` | Logo circle, name, studio name; goes home | "rs" mark, researchsteps, project name | yes |
| 18 | Search pill "Search… ⌘K" | header `.tools .search` | Opens the command palette | Same | yes |
| 19 | Theme button (moon/sun) | header `.theme` | Toggles light/dark with circle reveal | Same (PC and phone header) | yes |
| 20 | Notification bell with count | header `.bell`, `sup` | Opens notifications menu | Same: approvals, AI log entries, deadlines | yes |
| 21 | Account avatar menu | header `.account`, `popup(…,2)` | Theme choices, Profile, Settings, Help, Shortcuts | Same | yes |
| 22 | "+ New" create button | header `.create`, `popup(…,0)` | Menu of five create actions | New subtask, Add event, Upload/link file, Invite teammate, Log AI use | yes |
| 23 | Phone floating bottom bar | css `@media (max-width:760px) nav` | Fixed 10 px from edges, 22 px corners, 5 items | Home, Steps, Calendar, Paper, More | yes |
| 24 | Phone "More" | css `.more`, `show('Pages',…)` | Opens the hidden pages | More opens a bottom sheet: Team, Library, Progress, Settings, Help, theme | yes |
| 25 | Phone burger opens search | css `.burger`, `find()` | Burger = palette | Same | yes |
| 26 | Phone "+" icon-only create | css `.create:before` | "+ New" collapses to a round "+" | Same | yes |
| 27 | Page title with subtitle and actions row | `render()` `.title` | h1, one line of context, page actions on the right | Every screen | yes |
| 28 | Page-specific primary action | `actionButton()` | Context button per page ("Book a session", "Invite", "Upload") | "+ New subtask", "+ Add event", "+ Invite", "Export CSV" | yes |
| 29 | Hash routing + reset of filters on page change | `route()` | Each page resets filters and scroll | Internal screen switch resets search and filters | yes |
| 30 | Max width 1480 px, 2vw side padding | css `body` | Page frame | Same | yes |

### C. Components
| # | Feature | Where | What it does | researchsteps mapping | In v2? |
|---|---|---|---|---|---|
| 31 | Stat cards row, first card black | `stats()`, css `.stat`, `.black` | Four 124 px cards: label, big number, note | Home, Progress, Workload | yes |
| 32 | "↑ 6%" trend badge | css `.up` | Green pill vs previous period | Same | yes |
| 33 | Card (24 px corners, inset edge + two shadows) | css `article`, `--lift` | Base surface | Every card | yes |
| 34 | Black feature card | css `.black` | Inverted card for the most important item | Next subtask, Deadlines ahead, current step, Google Doc bar, authorship | yes |
| 35 | Segmented switch | `toggle()`, css `.switch` | Pill group with one "on" item | Everyone/Mine, Board/List, metric, weeks, AI choice, filters | yes |
| 36 | Inked filter chips | css `:is(Projects,Team) .switch .on` | Black selected chip | Phase filter, team filter, library filter | yes |
| 37 | Tiles (list buttons) | css `.tile` | 16 px rounded rows in cards and menus | Everywhere | yes |
| 38 | "Upcoming" rows in black cards | css `.upcoming` | Time + item rows | Later this week, Deadlines ahead, steps in progress | yes |
| 39 | Progress track bar | `bar()`, css `.track` | 6 px bar that grows in | Phase bars, time used, workload, words written | yes |
| 40 | Progress ring (conic) with number | css `.meter span` | 58 px ring with % | Step cards | yes |
| 41 | Stage dots ●○ | `projectView()` | Stage n of 6 as dots | Subtasks done as dots | yes |
| 42 | Pill tag "● Architecture" | css `[data-find] .pill` | Category tag | Phase tag on step cards, role tag on people | yes |
| 43 | Project code "FM – 200" | `projectView()` | Small ID label | "STEP 05", subtask IDs "05.4" | yes |
| 44 | Fee-used box with note | css `.fee` | "Fee used 97% · 2% ahead of the fee" | "Time used 65% · 15% ahead of the work" | yes |
| 45 | Avatar (initials) and overlapping stack | `avatar()`, css `.avatar + .avatar` | Initial circles, negative overlap | Owners and helpers | yes |
| 46 | Avatar colour variants by row | css `.schedule tr:nth-child(…) .avatar` | Black, grey, light | Same three tones | yes |
| 47 | Whole-card cover button | css `.cover` | Invisible button over the card opens details | Step cards, people cards | yes |
| 48 | "View project ↗" pill | `projectView()` | Opens drawer | "Open step ↗" | yes |
| 49 | Mini stats row | css `.mini` | Three small figures in a person card | Steps, open subtasks, hours | yes |
| 50 | Urgent tag | css `.urgent` | Red tag on a task tile | "Urgent" (due in 2 days) and "Sent back" | yes |
| 51 | Kanban column with "＋" | `taskView()` | Column header with count and add | Same | yes |
| 52 | Task tile (project, title, avatar, due, ID) | `taskTile()` | Card in a column | Subtask tile | yes |
| 53 | Phone stage tabs (one column at a time) | css `.stageTabs`, `.column.inactive` | Switch columns on phone | Same on the phone step page | yes |
| 54 | Board/List mode | `taskView()` `mode` | Four columns or one stacked list | Same | yes |
| 55 | Everyone/Mine filter | `owner` toggle | Show only my work | Same (home, board, timeline) | yes |
| 56 | Project filter select | `choices()` | Filter by project | Subtask picker in the AI panel; step and kind filters on Files | yes |
| 57 | Sort select | `projectView()` `sortBy` | Due soonest / Name / Progress | Due soonest / Step number / Progress | yes |
| 58 | Page search box filtering cards | `search()`, `filterItems()` | Live text filter | Steps, files, subtasks, people, library, help | yes |
| 59 | Schedule lanes (people × time) | `schedule()`, `lane()` | Session pills placed by time | Home "This week" (people × days) and Timeline (steps × weeks) | yes |
| 60 | Session pill with round icon, done state | css `.schedule .lane i`, `.done` | Circle icon ✓ or ↗, grey when done | Same, plus amber "waiting" | yes |
| 61 | Time ticks header | css `.ticks` | 08:00 … 19:00 | Days (home), week starts (timeline) | yes |
| 62 | "Now" line with time label | css `.lane:after`, `tr:nth-child(2) .lane:before` | Vertical line + "10:24" pill | "Today" line + pill | yes |
| 63 | Dependency arrows between sessions | `drawLinks()`, `links` | Elbow arrows from one session to the next | Step dependencies (05/06 → 07 → 08 → 09 → 10) | yes |
| 64 | Timeline legend | `schedule()` | Booked · Planned · Done · Follows | Approved · Waiting · In progress · Planned · Follows | yes |
| 65 | Day switcher Mon–Fri | `planner()` day toggle | Pick a day | No fit: research steps run in weeks, not days. Replaced by week columns | no fit |
| 66 | Timeline/Agenda toggle | `planner()` `mode` | Bars or a list | Same | yes |
| 67 | "Day in numbers" card with tiles | `planner()` | Hours booked + 4 tiles | "This week in numbers" | yes |
| 68 | "Still has room" bars | `planner()` | Free hours per person | "Who has room" | yes |
| 69 | Discipline filter on planner | `discipline` | Filter rows by discipline | "All steps / Mine" | yes |
| 70 | Month calendar grid | `calendar()`, css `.days` | 7 columns, leading blanks, chips per day | Same | yes |
| 71 | Month navigation ‹ Today › | `changeMonth()` | Change month | Same | yes |
| 72 | Event kind filter | `kind` toggle | All / Site / Client / Deadline / Studio | All / Deadline / Meeting / Supervisor / Data | yes |
| 73 | Deadline chips inked | css `small.deadline` | Black chip for deadlines | Same | yes |
| 74 | Selected day outline | css `.days button.selected` | 2 px outline | Same, plus a filled "today" number | yes |
| 75 | Phone calendar dots | css `@media 760 .days small` | Chips become 5 px dots | Same | yes |
| 76 | Today card with events | `calendar()` | Events of the selected day | Same, with an empty state | yes |
| 77 | Weather pill on title | `render()` `.weather` | "☀ 9° · Clear" | Repurposed as a deadline countdown pill ("Step 05 due in 10 days") | partial |
| 78 | "Latest drawing" card with blueprint | `studio()`, css `.plan` | Black card, grid thumbnail | "Latest in Google Docs" card with a page thumbnail | yes |
| 79 | Portfolio progress by type | `studio()` | Total % + bar per type | "Progress by phase" | yes |
| 80 | "Live projects" list | `studio()` | Projects with % | "Steps in progress" | yes |
| 81 | "Next up / Later today" black card | `studio()` | Next session, Open, later list | "Your next subtask / Later this week" | yes |
| 82 | Line chart with area fill | `reports()` svg | Weekly trend | Same | yes |
| 83 | Dashed comparison line | `reports()` dashed path | Billable hours | Dashed "plan" line | yes |
| 84 | Y scale and date labels | `enhance()` `.scale`, `.dates` | Axis labels | Same | yes |
| 85 | Crosshair + tooltip on line chart | `bindCharts()` | Pointer shows week and value | Same | yes |
| 86 | Bar chart, last bar dark, hover dark | `reports()`, css `.bar` | Weekly bars | Same | yes |
| 87 | Bar keyboard navigation | `bindCharts()` arrows | ← → moves between bars, Esc hides | Same | yes |
| 88 | "By week" read-out line | `#read` | Text updates on hover | Same | yes |
| 89 | Metric switch (4 metrics) | `metrics` | Hours, billable, on time, fees | Subtasks done, On time, Hours logged, Words written | yes |
| 90 | Period switch 6/12 weeks | `weeks` | Change range | Same | yes |
| 91 | Fee burn table | `reports()` table | Progress vs fee used per project | "Time used vs work done, by step" | yes |
| 92 | Capacity heat table | `capacity()` | Hours per person per day, full days inverted | Workload table | yes |
| 93 | File table with icon, project, changed by, time, size | `files()` | List | Same, with Google Doc row | yes |
| 94 | File previews grid | `files()` mode | Thumbnails | Same | yes |
| 95 | Phone table as stacked rows | css `@media 760 [data-page=Files] tr` | Table turns into rows | Same for files, progress, workload | yes |
| 96 | Command palette (search) | `find()`, css `.palette` | Sections (Projects, Go to, People, Tasks, Files), arrow keys, Enter, Esc, "No matches found" | Steps, Go to, People, Subtasks, Files | yes |
| 97 | Palette height animates on filter | `find()` 180ms | Height changes smoothly | Not built (list just changes) | partial |
| 98 | Pop-up menus anchored to the button | `popup()`, css `dialog.pop` | New, Notifications, Account | Same | yes |
| 99 | Menu arrow-key navigation | `popup()` keydown | ↑ ↓ between items | Same | yes |
| 100 | "Mark all read" | notifications menu | Clears the count | Same | yes |
| 101 | Right drawer for details | `show(…,true)`, `detail()` | 480 px panel: stats tiles, stage stepper, bar, team, tasks | Step drawer and person drawer | yes |
| 102 | Stage stepper ✓ ◉ ○ | `detail()` `.stages` | Where the project stands | Not started → In progress → With Dr Lina → Approved | yes |
| 103 | Drawer stat tiles | css `.project-stats` | Progress, Fee, Due | Progress, Subtasks, Due | yes |
| 104 | Phone bottom sheet with grip | css `.grip`, `show()` drawer on 760 | Drawer becomes a sheet | Same | yes |
| 105 | Drag sheet down to close (>84 px) | `show()` pointer handlers | Closes past 84 px, springs back otherwise | Same | yes |
| 106 | Forms in dialogs | `createItem()`, `edit()` | Create/edit with selects | Edit subtask, Add event, Invite, Upload, Log AI use | yes |
| 107 | Form validation messages | `createItem()` | "End time must follow start time", "Already booked" | End time check, required names | yes |
| 108 | Booking clash check | `createItem()` i=0 | Refuses overlapping session | No fit: groups don't book quarter-hour slots. Event time check kept | no fit |
| 109 | Session info dialog with ← 15 min / 15 min → | `sessionInfo()` | Nudge without dragging (phone) | "← 1 week / 1 week →" on a timeline step | yes |
| 110 | Toast with Undo | `toast()` | Bottom pill, 5 s, Undo | Same, after moves, approvals, sends to Doc, logs | yes |
| 111 | Export CSV (busy spinner) | `download()`, `aria-busy` | Downloads CSV, spinner on button | Export steps, timeline, progress, all data (preview shows the spinner and a toast) | partial |
| 112 | CSV formula-injection guard | `exportWeek()` | Escapes `=+@-` | Carry into the real export | no fit (no real file in a preview) |
| 113 | Settings tabs (underline) with 2-column form, Discard / Save | `settings()` | Profile and studio forms | Profile and Project forms | yes |
| 114 | Notification preference checkboxes | `settings()` mode 2 | Mentions, Deadlines, Every upload, Morning digest | Same plus "Supervisor replies" | yes |
| 115 | Appearance: Light / Dark / Match system ✓ | `settings()` mode 3 | Theme choice | Same | yes |
| 116 | Compact tables | `db.compact` | Tighter table rows | Same | yes |
| 117 | Data: export + reset local demo | `settings()` mode 4 | Exports and "Reset local demo" | Exports kept. Reset: no fit, data is online; replaced by "Leave this project" with a confirm | partial |
| 118 | Help FAQ accordions with category label, ⌄ | `help()` | Searchable guides | Same, researchsteps questions | yes |
| 119 | Support draft textarea | `help()` mode 1 | Local draft | "Ask for help": Send to supervisor / Save draft | yes |
| 120 | What's new tab | `help()` mode 2 | Release note | researchsteps 2 note | yes |
| 121 | Keyboard shortcuts dialog | `shortcuts()` | List | Same | yes |
| 122 | Shortcuts: ⌘K, /, N, ?, Esc, G then letter | `onkeydown`, `addEventListener('keydown')` | Global keys | Same keys, handled on the app (no global listener, by the canvas rules) | partial |
| 123 | Invite drafts listed on Team | `enhance()` | "Invitation draft · name" | "Invites" card | yes |
| 124 | Empty states | palette "No matches found" | Nothing found | Every search, empty columns, empty days | yes |
| 125 | Upload file input (metadata only) | `createItem()` i=2 | File picker | File picker + Google Drive link | yes |

### D. Motion (with timings)
| # | Feature | Where | What it does | researchsteps mapping | In v2? |
|---|---|---|---|---|---|
| 126 | Page exit | `route()` | Old content fades, title up 6 px, rest down 9 px, 150 ms ease-in | Same | yes |
| 127 | Title letters rise | css `.mask span` `letterIn` 0.72 s, 18 ms per letter, from +0.96em and 4.8° | Same | yes |
| 128 | Title highlight bar grows | css `h1:after` `grow` 0.55 s | Same | yes |
| 129 | Cards enter one by one | css `article` `enter` 0.46 s, 35 ms apart, from +13 px | Same | yes |
| 130 | Stat cards stagger on arrival | css `.arriving .stat` 0.42 s, 76 ms + 71 ms × i | Same | yes |
| 131 | Numbers count up | `countTo()` 710 ms, ease-out quart | Home, Progress, Workload; from old value to new on metric change | yes |
| 132 | Other motion, grouped | css + `restoreUI()` | Track bars grow 0.85 s; bars rise 0.65 s with 25 ms stagger; bar heights tween 0.48 s with 12 ms stagger; chart line draws in 1 s; line and area morph 0.51 s between metrics; FLIP items slide 340 ms, new items fade 260 ms; hover lift −2 px, press 0.96, 0.22 s; dialog spring in 0.36 s, out 0.175 s; menu spring in 0.38 s (scale .91 → 1.011 → 1), out 0.12 s; drawer in 0.52 s with overshoot, out 0.3 s; phone sheet in 0.38 s, out 0.24 s, drag exit 205 ms, spring back 270 ms; backdrop fade 0.18 s with 2 px blur; tooltip 0.14 s; theme circle reveal 450 ms `cubic-bezier(.65,0,.35,1)` from the control, with a masked fallback; busy spinner 0.7 s; reduced motion turns all of it off | All built, except FLIP slide when a card changes column (cards fade in instead) and the curve morph when the week count changes (it jumps). Fallback reveal is a colour circle, not a masked copy | partial |

### E. Look
| Item | Reference value | Preview v2 |
|---|---|---|
| Font | Urbanist 400–700 (bundled); h1 `clamp(28px,2.6vw,48px)` 600, −0.025em; h2 16 px 650; body 500 14/1.4; buttons 600 13.5 px; small 600 12 px; stat 22 px tabular numbers | Same (Google Fonts Urbanist) |
| Light colours | paper #e5e5e2, panel #f2f2f2, light #fafafa, ink #0a0a0a, sub #575655, line #d8d6d4 | Same |
| Dark colours | paper #0d0d0d, panel #161616, row #1f1f1f, text #e0e0e0, secondary #a4a4a4, line #ffffff26; good #7fc79b, bad #f08a80, warn #e0b05c, info #9db8de | Same, plus status tints built from these |
| Black card | #080808 (dark #050505) | Same |
| Corners | cards 24, tiles 16, inputs 14, pills 99, phone bar 22, menus 17, drawer 24, sheet 24 top | Same |
| Shadow | `--lift`: inset 1 px 7.5% + 1 px + 16/32 px −22 px 30% | Same |
| Spacing | gap 16 (10 on phone), card padding 16–20, page padding 14 px 2vw | Same |
| Icons | 16 px line icons, stroke 1.6, round caps | Same style, new research icons. No ECG line anywhere |
| Status colours | Only "up" green and "urgent" red | Added approved / waiting / doing / sent back / to do tints (needed for supervisor approval) |
| Focus ring | 2 px ink, 3 px offset | Same |

### No-fit and swapped details (15) with reasons
1. Day switcher Mon–Fri (#65): research work runs in weeks.
2. Booking clash check on 15-minute slots (#108): groups don't book time slots; meetings use the event form.
3. CSV formula guard (#112): the preview writes no files; keep it for the real export.
4. "Reset local demo" (#117): data is online and shared, so a local reset makes no sense.
5. Weather (#77): no use for researchers; the slot became a deadline countdown.
6. Fees in £ and "billable share": no money in a student project; replaced by time used and words written.
7. Client / site visit event kinds: replaced by Supervisor and Data.
8. DWG drawing files: replaced by Google Doc, Word, Excel, PDF.
9. Studio "Full week" hours and hourly rate fields: no fit; hours a week for research kept on Invite.
10. Architecture disciplines (Architecture / Interiors / Landscape): replaced by research phases.
11. Vendor purchase badge: left out by the reference too.
12. "Save locally" wording on forms: everything saves online for the team.
13. Local storage of tasks and preferences: replaced by accounts and shared online saving (Supabase).
14. Weekly "Fee earned" stat card on the dashboard: replaced by "AI uses logged".
15. Masked page-copy fallback for the theme reveal: the canvas runs in browsers with View Transitions; the fallback is a simple colour circle.

## Limitations
- The motion timings come from the reference's own README and CSS. They are fitted from recordings, not exact vendor values.
- The preview is a clickable mock-up with sample data. Nothing is saved, no email is sent, and the Claude, ChatGPT and Google Docs connections are simulated.
- ChatGPT connector eligibility is unclear: OpenAI's help centre names Business/Enterprise/Edu, while its developer docs (as quoted by two 2026 guides) add Plus and Pro (audit C). The preview says "Needs ChatGPT paid plan", as the owner asked.
- In the test viewer, pointer clicks below about 680 px of the window did not reach the page. Those buttons were tested by firing their click handler from a script instead (see the report).
