# Work order 09 (v2 exact UI, page by page, with the step1tasks tab rules)

Written 2026-12-19 in HQ. Marked INSTANT by Ahmad: pushed without review.
Build in the research-steps-guide repo. Opus for everything (lead,
builders, sub-agents). Ponytail on; design skill: frontend-design (or
impeccable / apple-design). Deadline from Ahmad: functional by 2026-12-20.
Does not replace orders 00 to 08; they stay active. Order 08 (URGENT
accounts live by 2026-12-20) goes first; this order must not block it.
Where this order and orders 00/07 disagree about the look, this order wins.

## Why this order exists
Ahmad approved the preview v2 (Talmo look) as the look of researchsteps.
The site did not ship it. What HQ found in the repo on 2026-12-19:
- Order 00 (on main) applied v2 colours, fonts, top bar, phone bar and
  search, but its report says "Pages keep their own layouts", it kept the
  step bar, and it HID the bell, the account menu and "+ New".
- Order 07 has no report-back; branch `claude/sharp-faraday-9xh4pv`
  (v2 Home, Steps, step page) is not merged.
- Three commits on 2026-12-19 straight on main (author "SALTY GAMER"):
  signed-out v2 navigation, a four-stage research route, v2 task /
  library / progress screens.
So the v2 look sits on top of the old pages instead of the workflow
living inside v2. This order fixes that. From now on, the v2 preview IS the UI, and the
site's working features are moved inside it, page by page.

## Approved draft
- Draft: preview v2, https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1,
  approved by Ahmad 2026-12-18. Source in the repo:
  `design/preview-v2/src/` (app.html, app.css, app.js). Inventory of its
  132 features: `design/preview-v2/talmo-inventory.md`.
- The v2 source was written for Ahmad and may be used as the base for
  the real components (its CSS values, structure, motion code). The
  Talmo reference's own code may not (rule 4 below).
- The `design/preview-v2/out/*.dc.html` frames need a missing
  `support.js`; compare against `src/app.html` opened in a browser.

When Ahmad approves a draft in HQ (a preview, sample, mockup, design, page, screen, text or anything else shown to him), the finished result must be that exact draft.
- Same layout, text, wording, colors, fonts, sizes, spacing, images, icons, order of items and behavior (what happens on click, tap, hover or scroll).
- No "improvements", no swaps, no reinterpretation, no extra parts, no dropped parts, no "close enough".
- The approved draft is the spec. The work order points to it (link or file + approval date). If no approved draft is linked, do not guess: stop and ask.
- If any part cannot be built exactly (technical limit, clash with existing code, missing asset, screen size), stop and ask HQ/Ahmad before changing anything. Never decide alone and explain afterwards.
- The report-back compares the built result with the approved draft side by side (screenshots at the same sizes) and lists every difference, even tiny ones. Any difference Ahmad did not approve means the order is NOT done.
- This rule applies to every repo, every work order and every agent (Claude Code, sub-agents, Codex), even if a work order forgets to repeat it.

## New standing rules (add to CLAUDE.md, and create AGENTS.md with the same text, word for word; CLAUDE.md already has the exact-draft rule at lines 5–12, keep it)
1. **The approved draft is the UI.** The rule above, in full.
2. **Wrap, don't redesign.** When the look comes from an approved draft
   (now: preview v2) and the working site has features, logic or data the
   draft does not show, put that working code INSIDE the draft's
   components and screens. Never keep the old UI around a feature because
   "it was easier", and never change the draft's look to fit old code.
   Change the code, not the look.
3. **No place in the draft = stop and ask.** If a working feature has no
   spot in the draft, do not invent a screen. List it in the report with
   where you think it belongs, and ask. Until Ahmad answers, the feature
   keeps working where it is today; it is never removed.
4. **Reference sites are look, not code.** For the Talmo reference
   (`forma.html` in the step1tasks repo) and any future reference: take its look, motion and
   numbers exactly as the approved draft uses them; do not paste its
   code; rebuild in the site's own components.
5. **Report "shipped" only when live.** A page counts as shipped in the
   v2 look only when the real page (not a preview, not a branch nobody
   merged) shows it with its real data and working buttons. Say plainly
   which pages are still in the old look.

## Tab rules carried over from step1tasks (add to CLAUDE.md too)
From the step1tasks tab redesign (2026-12-18), adapted for researchsteps:
1. One page per task. A page task changes the page content only; the top
   pill bar, the phone floating bar and the header buttons belong to the
   frame and are not touched by a page task.
2. Each page starts with one clear "what to do now" card (in v2: the black
   "Your next subtask" card). One main action visible without scrolling.
3. Search, where a page has it, sits at the top of the page's main view,
   never inside an opened item.
4. Wide screens (1180px and up): a side list with the chosen item open
   beside it. Tall screens (iPad portrait, phone): tiles. Opening a step,
   subtask or person uses v2's drawer on PC and the bottom sheet with grip
   on phone (drag down past 84px to close).
5. Shared pieces stay the same on every page: progress bar, ring, stage
   dots, state pills, the black main button, toasts with Undo.
6. Taps over typing; every tap target 44px or more; nothing depends on
   hover.
7. Keep every feature the page has today unless an order says it goes.
   Specifically kept (Ahmad): Workload, Progress reports, the drag
   timeline, all v2 motion, the systematic review path.
8. Light and dark themes both. Phones and PCs first; iPad lower priority.

## Task
0. Save the reference files in the repo (no site change):
   - Add a README to `design/preview-v2/` with the approval date, the
     artifact link and the rules of this order.
   - `design/step1tasks-tab-drafts-2026-12-18/`: copy of
     `docs/design/tab-drafts-2026-12-18/` from repo
     ahmadatyat/usmle-group-taks-to-web (all six folders + README), marked
     "pattern reference only: step1tasks content, do not build these pages
     here". Their frames also need the missing `support.js`; note it.
   - Add the rules above to CLAUDE.md and AGENTS.md.
1. Audit: list every page/screen of the live site and every v2 screen.
   Map each working feature to its v2 spot, or "no spot" (ask). Put the
   map in the report before building.
2. Frame first: the v2 top pill bar, phone bar, header (search ⌘K, theme,
   bell, account, + New), page title row, page exit/enter motion. The
   bell, account menu and "+ New" that order 00 hid are part of v2: build
   them, wired to real actions.
   - The old step bar: v2 has no step bar. Do not keep it silently; show
     where its job lives in v2 (Steps page, step drawer, timeline) in the
     feature map, and ask before removing it.
   - The four-stage research route (commit 077d281) is not in v2. Branch
     `claude/sharp-faraday-9xh4pv` proposes removing it. Do NOT remove it
     or merge that branch: list it as "no spot in v2" and ask Ahmad.
3. Then page by page, in this order (each its own commit, each checked
   before the next): Project home, Steps (+ step page board), Calendar
   (+ Timeline with drag), Paper (Google Docs), Team (+ Workload),
   Progress, Library, Settings (incl. AI connections), Help, then the
   systematic review path screens.
4. Each page: real data from Supabase, real buttons, v2 look and motion
   exactly.

## Done means
Show the output of each in the report-back, per page.
1. Side-by-side screenshots, v2 preview vs built page, at 1440x960,
   1180x820 and 390x844, light and dark; every difference listed. Any
   unapproved difference = not done.
2. The feature map from step 1: every old feature, where it now lives, or
   "asked". Zero features lost.
3. A click-through of the main flow on the built site: create a project,
   open a step, add a subtask, move it on the board, drag it on the
   timeline, send work to the Google Doc. Show it works with real data.
4. Search the rendered pages for the old UI's class names/components:
   show none are left on finished pages.
5. CLAUDE.md and AGENTS.md diff showing the new rules.
6. Ahmad's team test: NOT RUN until he answers.

## Limits
- Look: only v2. No new colours, fonts or layouts beyond the draft.
- No change to how saving, accounts (separate Supabase account from
  step1tasks), Google Docs or AI connections work, unless needed to wrap
  them; new tables/columns or anything touching accounts = stop and ask.
- Do not copy step1tasks page content into researchsteps; the tab drafts
  are pattern reference only.
- Cost: none.
- A redesign of whole pages is "big": work on a branch, show Ahmad a
  preview link before merging or publishing.
- Do not edit any work order file. Old branches are archived, not deleted.
- If it fails: the live site stays as it is on main.

## Stop and ask when
- A working feature has no spot in v2.
- v2 shows something the site has no data for.
- The draft and the code disagree, or anything here contradicts the code.
- Building a part exactly is not possible.
- Accounts, Supabase schema or the email-sending account are touched.
- Commits appear on main from someone else while you work (as on
  2026-12-19): rebase onto them, never overwrite them, and list them.

## End of session
Finish with the usual assessment: what was done, how it went, problems,
suggestions for a better workflow. Report in caveman style.
