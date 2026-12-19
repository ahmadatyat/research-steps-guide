# Design preview v2

Approved design preview v2 for the researchsteps overhaul, made in HQ on 18 Dec 2026.

- **Approved by Ahmad on 2026-12-18** as the look of researchsteps.
- Artifact: https://claude.ai/artifact/71cyA77UTrkVvPUvMJMkD1
- Source: `src/app.html`, `src/app.css`, `src/app.js`. Rebuild with: `python3 gen.py`
- `talmo-inventory.md` lists all 132 Talmo features and where each maps.
- The `out/*.dc.html` frames need a `support.js` that is not in this export; compare against `src/app.html` opened in a browser, or the live artifact.

Build the real site to match it; reuse its styles, components and motion rather than redesigning. Connectors, Google Docs and saving are simulated here.

## Rules (work order 09, 2026-12-19)

The v2 preview IS the UI. The site's working features are moved inside it, page by page.

1. **The approved draft is the UI.** The finished result must be this exact draft: same layout, text, wording, colours, fonts, sizes, spacing, images, icons, order of items and behaviour. No improvements, swaps, reinterpretation, extra parts or dropped parts. If any part cannot be built exactly, stop and ask HQ/Ahmad before changing anything.
2. **Wrap, don't redesign.** Features, logic or data the draft does not show go INSIDE the draft's components and screens. Change the code, not the look.
3. **No place in the draft = stop and ask.** A feature with no spot in the draft is listed with where it might belong, and Ahmad is asked. Until he answers, it keeps working where it is today; it is never removed.
4. **Reference sites are look, not code.** Take the look, motion and numbers exactly as this draft uses them; do not paste a reference site's code (for example the Talmo reference, `forma.html` in the step1tasks repo).
5. **Report "shipped" only when live.** A page counts as shipped only when the real page shows it with real data and working buttons.

The v2 source was written for Ahmad and may be used as the base for the real components (its CSS values, structure, motion code). The Talmo reference's own code may not.
