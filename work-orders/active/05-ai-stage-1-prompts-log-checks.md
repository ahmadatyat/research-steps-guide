# Work order 05: AI stage 1 (prompts, AI use log and checks, no server, $0)

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: nothing (can run alongside order 02; if 02 is done, attach the prompts to its subtasks).

One task: give every step ready-made prompts for any AI, a privacy check, an AI use log and a reference checker, all inside the static site. It ends when Ahmad has looked at the prompts, the log and the disclosure draft for the worked example.

## Facts

Words used once here:
- **Prompt**: the text you send to an AI.
- **Prefilled link**: a link that opens an AI app with a prompt already typed in.

Ahmad's decisions (2026-12-18):
- AI: ready-made prompts for any AI, an AI use log, a Claude connector and a ChatGPT connector (the connectors are order 06). Gemini is used through prompts only for now.

Today:
- One AI feature: "Copy a review request for Claude" in each step's "Your work and score" box (`assets/work.js` lines 21–31 and 133–141; `scripts/build.mjs` line 421), with the text "Paste it into a new chat at claude.ai". And "Copy a whole-project review request" on My progress (`assets/drive.js` lines 202–207; `scripts/build.mjs` lines 1341–1348). Claude only. (review C section 0)
- The only integrity text is one tip in the Writing step (`content/journey.mjs` line 586). Nothing records AI use for disclosure. (review C section 0; review A section 2 row 6.3)
- The site already searches PubMed, Europe PMC and OpenAlex from the browser. (review C section 0)

Phase 0 plan (review C section 3):
- Both copy buttons say "Copy for your AI (Claude, ChatGPT or Gemini)"; remember the student's choice and change the "paste into…" text.
- 5–10 prompts per step, each tied to that step's subtasks and criteria (`content/workspace.mjs`). Every prompt asks the AI to cite only sources the student gives it, or to mark claims "unverified".
- "Open in Claude / ChatGPT / Gemini" only where a test shows the prefilled link works; copy as the fallback; under 14,000 characters. Only the Claude desktop link (`claude://claude.ai/new?q=`, about 14,000 characters) is documented; the web `?q=` links for claude.ai and ChatGPT come from an unofficial 2025 blog post; no Gemini format was found. (review C section 1 option B and limitations)
- Privacy check before copying: a tick box ("No names, record numbers, dates of birth or raw participant data") and a pattern warning for things that look like IDs, emails, phone numbers or exact dates.
- AI use log per step: tool, version, date, purpose, prompt. At Writing and Submission it becomes a draft disclosure paragraph for the cover letter and methods or acknowledgements. ICMJE asks authors to describe AI use "in both the cover letter and the submitted work"; use WAME's level of detail (tool, version, date, full prompt for analytic use); GAMER is the reporting guideline [review A S3, S25].
- Reference checker: paste a reference list; each DOI/PMID is looked up with the existing PubMed/OpenAlex search; anything not found is flagged. It catches made-up references from any AI.
- "AI at this step" box on every step: allowed uses, required checks, where to disclose. (review A section 5 recommendation 4)
- Peer review step warning: WAME says giving a manuscript to a chatbot breaches confidentiality for editors and reviewers; some journals restrict sharing reviewer reports; check the journal's policy before pasting reviewer comments into an AI. (review C section 4)
- What the AI may and must never do per step is in review C section 3, table "What the AI may read and write, per research step". Use it for the "AI at this step" boxes.
- Success targets (review C section 5): at least 5 prompts per step; the checker flags 10 of 10 seeded fake references and passes 10 of 10 real ones; the privacy warning fires on at least 90% of 20 seeded identifiers; every project that reaches Writing gets a disclosure draft.
- Worked examples live in `content/examples.mjs`. They are made up.

## Task

1. Make the copy buttons AI-neutral (Claude, ChatGPT, Gemini) and remember the choice.
2. Write 5–10 prompts per step, tied to the subtasks (order 02's subtasks if 02 is done).
3. Test the prefilled links live. Add "Open in Claude / ChatGPT" buttons only where they work; copy is the fallback; keep each prompt under 14,000 characters.
4. Add the privacy tick and the pattern warning before any copy.
5. Add the AI use log per step and the draft disclosure paragraph at Writing and Submission (ICMJE, WAME, GAMER).
6. Add the reference checker using the existing PubMed/OpenAlex search.
7. Add the "AI at this step" box to every step and the peer-review confidentiality warning.
8. Rebuild `docs/`.

## Done means

1. Every step has at least 5 prompts. Show the count per step.
2. The reference checker flags 10 of 10 seeded fake references and passes 10 of 10 real ones. Show the output.
3. The privacy warning fires on at least 90% of 20 seeded identifiers (made-up ones only). Show the output.
4. A disclosure draft is produced for the worked example. Show it.
5. The live test of each prefilled link, with the result (works / does not work). Any link not tested is NOT RUN and gets no button.
6. Screenshots on phone and PC of a step's prompts, the log and the checker, compared with `design/preview-v2/`, with every difference listed.
7. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- No server, no API key, no cost. Everything runs in the static site.
- Seeded identifiers and test data are made up. Never real patient or participant data.
- The site never sends a student's work to an AI by itself; the student copies or opens it.

## Stop and ask when

- Something in this order would need a server, an API key or money.
- Order 02 is running at the same time and both need to change the same file.
- The PubMed/OpenAlex search cannot be reached for the checker test.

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
