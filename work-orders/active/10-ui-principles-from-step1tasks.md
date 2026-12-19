# Work order 10 (UI principles carried over from step1tasks)

Written 2026-12-20 in HQ. Pushed at Ahmad's request. Build in the
research-steps-guide repo. Opus for everything (lead, builders,
sub-agents), effort medium. Ponytail on. Does not replace orders 00 to
09; they stay active. Order 08 (accounts live) and order 09 (v2 exact UI)
come first; this order must not block or redo them.

## Why this order exists
Ahmad spent many rounds in HQ deciding how the step1tasks website should
feel. Those choices are the house style for every site he runs. He wants
them written down inside this repo so every agent building researchsteps
understands them and follows them: how minimal the pages are, how simple
the navigation is, and how clear the next thing to do always is.

Approved examples (step1tasks, approved by Ahmad 2026-12-18 and
2026-12-19; for reading, not copying): the step1tasks repo
`ahmadatyat/usmle-group-taks-to-web`, folders
`docs/design/tab-drafts-2026-12-18/` (Home, Library, Calendar, Team,
Questions and Flashcards, FA Book) and its README rules. Order 09 here
already copies some of these.

## The principles (Ahmad's choices, with the reason for each)

### 1. One clear next action
- Every screen has ONE main action, shown as the only dark button, and it
  is visible without scrolling on phone and PC. Why: tired users should
  never wonder what to do.
- The site decides what comes next, not the user. Home shows today's work
  as one card with a "Now" block inside it (a box in a box) and the one
  button. Under it: "After this: ...". Why: no decisions = no drop-off.
- Every sequence has a clear end ("Done for today", "Stage finished")
  that cannot be missed. Why: users told Ahmad they couldn't tell when
  they were done.
- Pass test: hand the device to a new user, say nothing. Within 10
  seconds they tap the right first thing, without scrolling or asking.

### 2. Minimal pages
- Cut anything that repeats or competes with the main action. Ahmad
  removed whole boxes (separate flashcard and question boxes, the big
  numbers block, extra paths) to keep one focus.
- Secondary things are quiet: lighter cards, small links, placed below.
- No feature names, numbers or banners for their own sake. Nothing that
  feels like an ad. No promises of results.
- Info pages (help, Q&A, stories, legal, version) are grouped in one
  "Help & about" section at the bottom of Settings, the way Spotify,
  iPhone Settings and Linear do it, not scattered.
- Nothing half-finished is ever shown.

### 3. Simple navigation
- The frame (top bar, menus) is the same on every page and is never
  changed by a page's work. A page order changes page content only.
- Few top-level places, each named in plain words.
- Search sits at the top of a page's main view, never inside an opened
  item.
- Wide screens: a side list with the chosen item open beside it. Tall
  screens: tiles. Opening an item uses a bottom sheet that drags or
  flicks down to close. (researchsteps: phones and PCs first; no sidebar,
  as already decided. Use these patterns inside pages.)

### 4. Easy input
- Taps over typing. Choices are preset chips with "Custom" last, never
  bare number fields.
- Every setting or choice shows its default and a one-line "why".
- Every change says where it saved ("Saved to your account") and offers
  Undo. Saving goes to the account, not the browser. Errors are honest,
  keep what the user entered, and offer "Try again".

### 5. One look, everywhere
- Same pieces on every page: titles in a serif display face with a clean
  sans for text, calm surfaces, one dark main button, a small round tick
  (26px in a 44px tap area), a thin progress bar under each item, the
  same row details.
- Every target 44px or more. Nothing depends on hover.
- Motion that feels premium and calm: titles rising letter by letter,
  numbers counting up, cards fading in one by one, bars drawing
  themselves. Everything still under reduced motion. Never an ECG line
  ending in a tick.
- Premium, minimal, calm, serious, and still easy. Colours stay restrained
  until Ahmad decides them.

### 6. How work gets done
- Previews are made and approved in HQ. Approved drafts are built exactly
  (root CLAUDE.md rule). Anything that can't be built exactly: stop and
  ask.
- Wording is plain. (step1tasks avoids the word "step" because it means
  something else there; that word rule does NOT apply to researchsteps,
  where "step" is the product's own word.)

## Task
1. Save the principles above as `design/ui-principles.md`, word for word,
   with a short intro line saying they come from Ahmad's step1tasks
   decisions (2026-12-18/19) and apply to every researchsteps page.
2. Add one short section to the root `CLAUDE.md` (and `AGENTS.md` if it
   exists) saying: every UI change follows `design/ui-principles.md`; a
   change that breaks a principle needs Ahmad's OK first.
3. Audit the current live pages against the principles. Put the audit in
   this order's report-back as a table: page, principle broken, what the
   user sees, suggested fix. Do NOT fix pages in this order; fixes come
   as new HQ orders.

## Done means
Show the output of each in the report-back.
1. `design/ui-principles.md` exists and matches the text above (show a
   diff or the file).
2. The CLAUDE.md section exists (show it).
3. The audit table covers every page of the live site, with a screenshot
   per page at phone (390x844) and PC (1440x900).

## Limits
- Docs and audit only. No page, style, data or account changes.
- Cost: none. Not live (docs only, so it may be merged to main).
- If it fails: nothing else changes.

## Stop and ask when
- A principle clashes with an approved researchsteps decision (preview v2,
  no sidebar, orders 00 to 09). Write the clash in the report; do not
  pick a side.
- Anything here contradicts what you find in the repo.

## Report-back
(filled in by Claude Code)
