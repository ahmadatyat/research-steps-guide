# researchsteps.

A step-by-step guide to doing medical research: one page per step, with insights and tips, plus guides for each common study design.

## Build

```
npm run build   # writes the site into docs/
npm run check   # checks every internal link and anchor
```

No dependencies. Needs Node 18 or newer.

## Where things live

- `content/` holds all the text: `journey.mjs` (14 research steps), `systematic-review.mjs` (9 review steps), `designs.mjs` (study designs), `guidelines.mjs`, `refs.mjs`, `site.mjs`.
- `assets/` holds the styles, script and icon.
- `scripts/build.mjs` turns the content into pages in `docs/`.

## Hosting

GitHub Pages, from the `main` branch and the `/docs` folder.
