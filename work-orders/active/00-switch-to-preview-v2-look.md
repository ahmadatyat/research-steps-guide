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

Status: built on the branch `claude/quirky-mayer-20eh7j`, not merged, not live. Waiting for Ahmad to look (Done means 6).

Order 02 was already built on this branch when this order arrived, so the new look sits on top of it. Order 02 had brought in the preview's colours, the Urbanist font, light and dark, and the top and bottom bars. This order finishes the switch on every page.

- **Tokens.** `assets/style.css` now uses the preview's values in light and dark: paper, panel, light, ink, sub and line; the black card `#080808`; the status tints for approved, waiting, doing, sent back and to do; corners of 24 for cards, 16 for tiles, 14 for inputs, 99 for pills and 22 for the phone bar; the `--lift` shadow; and the focus ring. Urbanist is stored in the repo (`assets/fonts`) and preloaded, and is now used for every label too. The old monospace labels are gone; monospace stays only for search strings and copied code.
- **Frame on every page.** The top pill bar (Home, Steps, Library, Team, Progress) has a sliding black highlight. It starts under the item of the page you came from and slides to this page's item. It shows labels at 1280 px and wider, and icons with tooltips from 761 to 1279 px.
- **Tools beside the bar.**
  - A search pill opens a search palette with the preview's dialog: steps, pages, designs and tools, arrow keys, Enter, Esc, and Ctrl K or / to open it.
  - A theme button opens a menu with Light, Dark and Match system. The new theme opens as a circle from the button.
- **Phone, 760 px and narrower.** A floating bottom bar with Home, Steps, Library, Team and More. More opens a bottom sheet with the other pages and the theme switch.
- **Components.** Black card, stat card, segmented switch, chips, tags with the status tints, track bar, ring, avatar, pill tag, toast, popover menu, dialog and palette shell, and bottom sheet.
- **Basic motion.** Cards and tiles come in, page titles rise, tiles and cards lift on hover. Nothing moves when the device asks for reduced motion.
- **Old look removed.**
  - The coloured left and top edge borders on callouts, tool panels and team boxes are gone.
  - The exported PRISMA diagram no longer uses teal.
  - The favicon is the "rs" mark.
  - The rest of the old Beginner and Pro styles are deleted.
- `docs/` is rebuilt.

## Checks

1. Grep for the old teal and the old background in `assets/` and `docs/` (`grep -rn -i "0f766e\|ececef" assets docs`): **0 matches**.

2. `npm run check`: `91 pages checked, 0 problem(s).` `npm test`, last lines of the real output:

```
Step fit checked: pickers, notes, step bar, tiles, Where am I, My progress and design pages.
Literature search checked with mocked answers: filters, merging, safety, saving, RIS and CSV, failures.
Teams checked: roles, who does what on steps and tasks, task board with approval, reviews, sign-off, invite codes, merging and safety.
Teams online checked with a mocked database: loading, moves, who does what, invites and refusals.

All behavior tests passed.
```

The tests now also check:
- the theme menu (Light, Dark, Match system), and that the choice is saved and survives a reload
- the phone bar items
- the More sheet opening and closing
- the palette opening from the pill, from Ctrl K, filtering, and closing with Esc
- that no sidebar or rail exists

3. Screenshots: `design/order-00-screens/`, 48 files. Twelve page types (home, journey overview, a step page, a review step, a design page, a tool page, a guide, glossary, team, progress, search, 404), each on PC (1440 px) and phone (390 px), light and dark. The 404 page was taken through a local server at the site's real path, because it links to `/research-steps-guide/`.

Compared with `design/preview-v2/src` (the preview could not be drawn here, so the comparison is against its source). Differences:
- No bell, no account menu and no "+ New" button. There are no notifications, accounts or projects yet (orders 01 and 03). I hid them rather than showing buttons that do nothing.
- The phone bar has Home, Steps, Library, Team, More, not Home, Steps, Calendar, Paper, More. Calendar and Paper do not exist yet (Paper is order 04, and Calendar is in no order). They are hidden, not shown as "coming soon".
- The top bar has five items, not seven: Calendar and Paper are left out for the same reason.
- Page titles rise as a whole. The preview's letter-by-letter title and its underline mark are not built (order 07).
- The step bar of numbered circles under the top bar is kept from the existing site; the preview has none. Removing it would change how the step pages work.
- Pages keep their own layouts (home hero, tool forms, kanban, glossary letters and so on) in the new tokens and components. Only the step list and the step cards were redesigned, in order 02.
- No drawer, no drag on the timeline, no stage stepper, no charts in the preview style: those belong to features that orders 03 and 07 build.
- The palette searches steps, pages, designs and tools only. The search page is still the place for full-text search, and the palette links to it.

4. No sidebar or icon rail at any width. The PC bar is horizontal at the top, and the phone bar is at the bottom. A test checks this.

5. The theme choice survives a reload: tested (`theme survives a reload and carries to other pages`).

6. Ahmad looks at it: NOT RUN.

## Different from the order, and why

- The order says to run before orders 01 to 06. It arrived after order 02 was built and order 05 had started on this branch, so it was built on top of order 02. Order 05's content files are committed but not yet on any page.
- Bell, account menu, "+ New", Calendar and Paper are hidden, as the order allows. Showing them would mean buttons with nothing behind them.
- The work stayed on the one branch this session may push to: `claude/quirky-mayer-20eh7j`.

## Risk

- The circle reveal uses the browser's view transitions. Browsers without them (older Safari and Firefox) switch the theme at once, without the circle.
- The sliding highlight is placed by measuring the bar after the font loads. If the font is very slow it can sit a few pixels off until the next page.
- Nobody has looked at it on a real phone. Checked in a 390 px browser window only.
- The tools still export their PRISMA and risk-of-bias diagrams on white with black lines, on purpose: they are images for papers, not page parts.

## Decisions I took

- The systematic review pathway marks Steps in the bar. Designs, guides, tools, templates, glossary, examples, practice and reporting guidelines mark Library. Where am I? marks Progress.
- The theme defaults to Match system for a new visitor.
- The font file is in the repo, so no page calls Google Fonts.

## Questions for HQ

1. Should Calendar have its own work order? It is in the preview's navigation but in none of orders 01 to 06.
2. Should the step bar of numbered circles stay on step pages, or go when order 03 adds the project home?

## Assessment

The whole site is in the preview v2 look in light and dark, on phone and PC, with no old colours left and all checks passing. The parts of the preview that need accounts, notifications, Calendar or Paper wait for the orders that build those features.
