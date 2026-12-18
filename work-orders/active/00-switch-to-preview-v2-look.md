# Work order 00: Switch to the preview v2 look first

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: nothing.

**Run this before orders 01–06.** Orders 01–06 build on the look this order sets.

One task: replace the site's old look with the preview v2 look (inspired by Talmo) on every page, so the new features in orders 01–06 are built in the new look. It ends when Ahmad has looked at the whole site in the new look on phone and PC, light and dark.

## Facts

Words used once here:
- **Token**: one named design value (a colour, a corner size, a spacing) that every page reuses, so the look is changed in one place.
- **Branch**: a separate copy of the code where work is done before it goes live.

Why this order exists:
- Orders 01–06 said "follow the layout of `design/preview-v2/` but do not chase the Talmo polish". The site's style file, `assets/style.css`, is still the old look: grey background `#ececef` with teal `#0f766e`, light only, and a top menu that collapses below 1180 px. So new features were being built in the old look.
- Ahmad wants the new Talmo-inspired look as the base before anything else is built.

Read first:
- `design/preview-v2/README.md`.
- `design/preview-v2/talmo-inventory.md`, section E "Look" and section B "Navigation and frame".
- The preview source in `design/preview-v2/src` (and `gen.py`).
- Live preview: https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1

Copy the exact values from those files:
- Font: Urbanist, with the preview's sizes.
- Light colours: paper `#e5e5e2`, panel `#f2f2f2`, light `#fafafa`, ink `#0a0a0a`, sub `#575655`, line `#d8d6d4`.
- Dark colours: paper `#0d0d0d`, panel `#161616`, row `#1f1f1f`, text `#e0e0e0`, secondary `#a4a4a4`, line `#ffffff26`; good `#7fc79b`, bad `#f08a80`, warn `#e0b05c`, info `#9db8de`.
- Black card: `#080808`.
- Corners: cards 24, tiles 16, inputs 14, pills 99, phone bar 22.
- The `--lift` shadow, the spacing, 16 px line icons with stroke 1.6, the focus ring.
- Status tints: approved, waiting, doing, sent back, to do.

Ahmad's decisions (2026-12-18):
- No sidebar and no icon rail.
- PC: a top pill bar. Labels at 1280 px and wider; icons with tooltips from 761 to 1279 px.
- Phone (760 px and narrower): a floating bottom bar with Home, Steps, Calendar, Paper, More. More opens a bottom sheet.
- Light AND dark themes, with a switch: Light / Dark / Match system.
- Phone and PC matter most; iPad is low.

## Task

1. Replace the old look in `assets/style.css` (and the frame in `scripts/build.mjs`, `layout()`) with the preview v2 design system as reusable tokens and components: cards, black feature card, stat cards, segmented switch, chips, tiles, track bar, ring, avatar, pill tag, toast, drawer / bottom sheet, dialog, command palette shell.
2. New frame on every page: top pill bar with a sliding active highlight, search pill, theme switch, bell, account menu, "+ New"; on phone, the floating bottom bar and the More sheet. Map the current menu items into it: Home, Steps (Research journey), Library (designs, tools, guides, templates, glossary, reporting guidelines), Team, Search. Items that only exist after orders 01–04 (Calendar, Paper, Progress) may show as disabled "coming soon" or be hidden. Build decides and says which in the report.
3. Light and dark themes, with the theme-circle reveal and "Match system".
4. Apply the new look to every existing page, so nothing is left in the old look. Keep each page's content and behaviour as it is. This order changes the look only, not how features work; orders 01–06 change behaviour.
5. Basic motion only: card enter, title rise, hover lift, and reduced-motion respected. Full motion and the remaining Talmo features stay in a later order 07.
6. Rebuild `docs/` with the site build.

## Done means

1. A search (grep) shows 0 uses of the old teal `#0f766e` and the old background `#ececef` in `assets/` and `docs/`. Show the output.
2. `npm run check`: 0 problems. `npm test` passes (or NOT RUN, with the reason). Show the output.
3. Every page type (home, journey overview, a step page, review step, design page, tool page, guide, glossary, team, progress, search, 404) screenshotted on phone (390 px) and PC (1440 px), light and dark, compared with `design/preview-v2/`, with every difference listed.
4. No sidebar or icon rail at any width.
5. The theme choice survives a reload.
6. Ahmad looks at it: NOT RUN until he answers.

## Limits

- Look only: no change to step content, step order, saving or team behaviour.
- This is a big change (a whole-site redesign). Build it on a branch and show it to Ahmad as a draft before it goes to `main` or GitHub Pages.
- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.

## Stop and ask when

- The preview and an existing page's content cannot fit together without changing how the page behaves.
- Any instruction in orders 01–06 conflicts with this look. This order wins on the look; behaviour stays as orders 01–06 say.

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
