# researchsteps.

A step-by-step guide to doing medical research: one page per step, with insights and tips, plus guides for each common study design.

## Build

```
npm run build   # writes the site into docs/
npm run check   # checks every internal link and anchor
npm install && npm test   # behavior tests in jsdom (checklists, design finder, search)
```

No dependencies. Needs Node 18 or newer.

## Where things live

- `content/` holds all the text: `journey.mjs` (14 research steps), `systematic-review.mjs` (9 review steps), `designs.mjs` and `designs-extra.mjs` (study designs), `glossary.mjs`, `guidelines.mjs`, `refs.mjs`, `site.mjs`.
- `pro.mjs` holds the Pro version's decisions and reporting-checklist items for each step; `examples.mjs` holds the two worked examples (made up, for teaching).
- `guides.mjs` holds one made-up project for every study design, each in a different field (the Guides section). `guides-out.mjs` is generated: run `node scripts/gen-guides.mjs .` with jsdom installed after changing a guide's tool inputs, and `npm test` re-runs every tool to check it.
- Every explanation sits behind a question toggle ("Why does this step matter?", "How do I use this tool?") next to what it explains; the working parts (plans, checklists, tools) stay open.
- The literature search (`tools/literature-search/`, also on the literature review step and the review pages) asks PubMed (NCBI E-utilities), Europe PMC and OpenAlex straight from the browser when Search is pressed, merges duplicates, and exports saved records as RIS or CSV. Google Scholar, ClinicalTrials.gov, the Cochrane Library and Epistemonikos have no open search service, so they get buttons that open the same search there. It is the only part of the site that sends anything: the search words, to those services.
- Teams (`team/`, plus a box on every step page) let a group run one study together with three roles: a leader who adds people, splits the work and approves task moves, members who do the work, and a supervisor (the doctor or expert) who reviews each step, asks for changes, approves and signs off. Each step and each task has its own people with a part (responsible, helper, checker, advisor), and the task board has Not started, In progress, Stuck and Done, with leader approval when a task needs it. There are no accounts yet: a team lives in the browser and is shared by invite code or team file, which merge. `backend/` holds the Supabase plan for later (see `backend/README.md`).
- `fit.mjs` says how each step fits each study design: it applies as written, changes (for a review, sampling becomes "Set the eligibility criteria"), is skipped, or is optional. Reviews follow the systematic review pathway. Pick a design on any step page and the step bar, tiles, Where am I?, My progress and time estimates follow it.
- `assets/` holds the styles, scripts and icon. `terms.js` adds hover definitions in the Beginner version.

## Two versions

The build writes the Beginner version at the root and the Pro version under `pro/`, from the same content. Every page has a switch to the same page in the other version; the choice is remembered in the browser. Pro adds a fast track (decisions and reporting items) to every step, opens references, and adds allocation ratio and cluster design effect to the sample size calculator. Beginner opens common mistakes and the reason for each step, adds three-step guides above each tool and hover definitions for glossary terms.
- `scripts/build.mjs` turns the content into pages in `docs/`.
- `content/workspace.mjs` holds each step's numbered plan, typical weeks, where-am-I question, scoring criteria and prerequisites. `assets/work.js` runs the plan, the scored work box and the Where am I? page; `assets/drive.js` the backup file and Google Drive saving (see PLANS.md to switch Drive on).

## Hosting

GitHub Pages, from the `main` branch and the `/docs` folder.
