# researchsteps.

A step-by-step guide to doing medical research: one page per step, with insights and tips, plus guides for each common study design.

## Build

```
npm install     # once: the tests need jsdom (the site itself has no dependencies)
npm run build   # writes the site into docs/
npm run check   # checks every internal link and anchor
npm test        # behavior tests in jsdom (subtasks, design finder, tools, teams)
npm run rules   # step rules: one output and 6 to 10 subtasks per step, no step needs a later step's output, no outdated names
```

Needs Node 18 or newer. `check` and `test` read the built `docs/`, so build first.

## Where things live

- `content/` holds all the text. `journey.mjs` has the 18 research steps, numbered 00 to 17: team, question, literature, design, sample, variables and tools, analysis and data plans, protocol, ethics, registration and pilot, data gathering, analysis, interpretation, journal, writing, submission, peer review, sharing. `systematic-review.mjs` has the 9 review steps.
- Every step is one list of 6 to 10 subtasks. Each subtask has a tick, a box for the work and an owner. A step is done when every subtask is ticked; that is the only meaning of "done" on the site. Each step also names the one document it makes (its output). The subtasks and outputs are in `kit-journey-a.mjs` (steps 00 to 08), `kit-journey-b.mjs` (steps 09 to 17) and `kit-review.mjs`, joined in `workspace.mjs`.
- Teaching text (why, insights, tips, mistakes, notes by design, references) sits in closed folds under the list. `detail.mjs` holds the "More detail" fold: the decisions to settle at each step and the reporting-checklist items it feeds.
- There is one version of the site. What used to be the Pro version is in the "More detail" folds.
- `designs.mjs` and `designs-extra.mjs` (study designs), `glossary.mjs`, `guidelines.mjs`, `refs.mjs`, `site.mjs`; `examples.mjs` holds the two worked examples (made up, for teaching).
- `guides.mjs` holds one made-up project for every study design, each in a different field (the Guides section). `guides-out.mjs` is generated: run `node scripts/gen-guides.mjs .` after changing a guide's tool inputs, and `npm test` re-runs every tool to check it.
- The literature search (`tools/literature-search/`, also on the literature review step and the review pages) asks PubMed (NCBI E-utilities), Europe PMC and OpenAlex straight from the browser when Search is pressed, merges duplicates, and exports saved records as RIS or CSV. Google Scholar, ClinicalTrials.gov, the Cochrane Library and Epistemonikos have no open search service, so they get buttons that open the same search there. It is the only part of the site that sends anything: the search words, to those services.
- Teams (`team/`, plus a box on every step page) let a group run one study together with three roles: leader, member and supervisor. There are no accounts yet: a team lives in the browser and is shared by invite code or team file, which merge. `backend/` holds the Supabase plan for later (see `backend/README.md`).
- `fit.mjs` says how each step fits each study design: it applies as written, changes (for a review, sampling becomes "Set the eligibility criteria"), is skipped, or is optional. Reviews follow the systematic review pathway. Pick a design on any step page and the step bar, step cards, Where am I?, Progress and time estimates follow it.
- `assets/` holds the styles, scripts, font and icon. The look follows `design/preview-v2/`: light and dark themes with a switch, a pill bar at the top on a computer and a floating bar at the bottom on a phone. `work.js` runs the subtask list and the Where am I? page; `drive.js` the backup file and Google Drive saving (see PLANS.md to switch Drive on); `terms.js` adds hover definitions.
- `scripts/build.mjs` turns the content into pages in `docs/`.
- Work is saved in the browser under `rs.sub` (ticks, text and owner for each subtask). Notes written in the old work box are still shown on each step.

## Hosting

GitHub Pages, from the `main` branch and the `/docs` folder.
