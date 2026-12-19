# AGENTS.md

Rules for every agent working in this repository (Codex, Claude Code, sub-agents). The same text, word for word, is in CLAUDE.md, which also describes the commands and the architecture.

## Approved drafts are built exactly (global rule, 2026-12-19)
When Ahmad approves a draft in HQ (a preview, sample, mockup, design, page, screen, text or anything else shown to him), the finished result must be that exact draft.
- Same layout, text, wording, colors, fonts, sizes, spacing, images, icons, order of items and behavior (what happens on click, tap, hover or scroll).
- No "improvements", no swaps, no reinterpretation, no extra parts, no dropped parts, no "close enough".
- The approved draft is the spec. The work order points to it (link or file + approval date). If no approved draft is linked, do not guess: stop and ask.
- If any part cannot be built exactly (technical limit, clash with existing code, missing asset, screen size), stop and ask HQ/Ahmad before changing anything. Never decide alone and explain afterwards.
- The report-back compares the built result with the approved draft side by side (screenshots at the same sizes) and lists every difference, even tiny ones. Any difference Ahmad did not approve means the order is NOT done.
- This rule applies to every repo, every work order and every agent (Claude Code, sub-agents, Codex), even if a work order forgets to repeat it.

## Standing rules from work order 09 (2026-12-19)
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

## Tab rules carried over from step1tasks (work order 09)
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

