# Work order 06: Claude and ChatGPT connectors

Written 2026-12-18 in HQ. Build in the research-steps-guide repo. Waits for: 01 (reported done), and 02 for the step content.

One task: build a researchsteps connector that lets a student's own Claude or ChatGPT read their project and leave suggestions a person accepts or rejects. It ends when Ahmad has looked at the connector added in Claude Free, the consent page and the suggestions inbox, on a branch (not live).

## Facts

Words used once here:
- **MCP (Model Context Protocol)**: an open standard that lets an AI assistant connect to an outside service. The service lists **tools** (actions such as "get my project") the AI can call. Claude calls it a custom connector; ChatGPT calls it an app or plugin.
- **Edge Function**: a small server program that Supabase hosts, so there is no own server to run.
- **OAuth**: the "Sign in and allow access" screen. The AI gets a time-limited pass that opens only that student's own data.

Ahmad's decisions (2026-12-18):
- AI: a Claude connector and a ChatGPT connector, the ChatGPT one labelled "needs a paid ChatGPT plan". Gemini through prompts only for now.
- Supabase must be a **separate Supabase account** from the one that hosts the step1tasks logins. A separate project inside the same account is not enough. Claude Code must never use, read or change the step1tasks Supabase account or any of its projects.
- Creating the new Supabase account is Ahmad's job. Claude Code gives him exact, numbered steps and waits. The project address and keys go in environment settings (settings stored outside the code), never in a file in the repo.

Plan (review C section 3, Phases 3 and 4):
- A remote MCP server as a Supabase Edge Function at `https://<project>.supabase.co/functions/v1/mcp`, with Supabase Auth as the OAuth 2.1 server, dynamic client registration on, and a consent page on the site that lists exactly what the AI can see.
- Each tool call runs as that user under RLS (database rules that only let each person read their own project's rows). (review C evidence: supabase.com/docs/guides/getting-started/byo-mcp)
- MCP authorization needs OAuth 2.1, PKCE and tokens that only work on this server; use Supabase's built-in OAuth server rather than custom code. (review C section 4)
- Read tools first: `list_my_projects`, `get_project_overview`, `get_step_guide`, `get_step_work`, `get_tasks`, `get_reviews_and_comments`, `get_reporting_checklist`, `search_literature`, `verify_reference` (reuse the site's PubMed / Europe PMC / OpenAlex code). (review C section 3, "Tools the researchsteps MCP server should offer")
- Then write tools. Every AI write is stored as a **suggestion** in an inbox, with author "AI (Claude / ChatGPT, via connector)" and a time stamp; a person accepts or rejects it; each is logged in the AI use log (from order 05). Review C's write tools: `add_step_feedback`, `suggest_step_work`, `propose_tasks`, `add_comment`, `save_literature_records` (only records `verify_reference` confirmed), `log_ai_use`.
- Never offered: approve, sign off, change members or roles, delete, upload or read participant data. (review C section 3)
- Platform facts, as read 14–18 Dec 2026 (review C section 1):
  - Claude: custom connectors on Free, Pro, Max, Team and Enterprise; Free gets **one** custom connector.
  - ChatGPT: custom MCP is web only. OpenAI's pages disagree on plans: help centre says Business and Enterprise/Edu; developer docs (as quoted by two 2026 guides) add Plus and Pro. Free and Go are not listed. So the label is "needs a paid ChatGPT plan".
  - Custom GPTs are being retired; do not build one. (review C section 1, option E)
- `PLANS.md` §3 today plans a server that reads `researchsteps-data.json` from each user's Google Drive with tools `get_progress`, `get_step_work`, `save_feedback`. Review C recommends basing it on Supabase instead and adding the suggestions-inbox rule and the never-allowed tools list. (review C section 2 and section 5 recommendation 2)
- Supabase Free pauses after 1 week of no activity; Pro is $25/month. (review C section 4)
- Success targets (review C section 5): a non-technical tester adds the connector in Claude Free in under 5 minutes; outsider reads return 0 rows for every tool (automated); 0 AI writes skip the inbox (automated); the AI cannot approve, sign off or delete.

## Task

1. Make a branch for this order. All work stays on it.
2. In the **new, separate** Supabase account from order 01: switch on the OAuth 2.1 server and dynamic client registration (give Ahmad exact steps for anything only he can do, and wait).
3. Build the MCP server as a Supabase Edge Function there, with the read tools listed above.
4. Build the consent page listing what the AI sees.
5. Add the write tools. Each creates only a suggestion in an inbox that a person accepts or rejects, and each is logged in the AI use log.
6. Make sure no tool can approve, sign off, change roles, delete, or read participant data.
7. Show the ChatGPT connection with the label "needs a paid ChatGPT plan".
8. Update `PLANS.md` §3 to match what was built.
9. Rebuild `docs/`. Do not merge to `main` or publish until Ahmad says yes.

## Done means

1. A non-technical tester adds the connector in Claude Free in under 5 minutes. Show the time. NOT RUN until a tester does it.
2. Automated test: an outsider reads 0 rows through every tool. Show the output.
3. Automated test: 0 AI writes skip the inbox. Show the output.
4. ChatGPT connection tested on a paid ChatGPT account, or reported NOT RUN.
5. Written proof that nothing touched the step1tasks Supabase account: the project address used is listed (no keys), and it is in the new account.
6. Screenshots on phone and PC of the consent page and the suggestions inbox, compared with `design/preview-v2/`, with every difference listed.
7. Ahmad tests it with his research team: NOT RUN until he answers.

## Limits

- Claude Code must never edit, move or delete anything in `work-orders/`. The one exception is filling in the Report-back section at the end of this file, which `work-orders/README.md` (item 6) gives to Claude Code. Nothing else in the folder is touched.
- Ask Ahmad once per thing (to access, edit or remove something). Never ask again for the same thing. Reading is always allowed: files, the repo, websites.
- A big change (a new page, a redesign of a whole page, a change to how steps or tasks work, anything about accounts) is shown to Ahmad as a draft before it is published. Small and medium fixes are published once the checks pass.
- No password, key or token in any file or chat. No real patient or participant data anywhere, including test data.
- New screens follow the layout of `design/preview-v2/`. The full Talmo polish (all 132 features and the motion) is a later order 07, so do not chase it now. Do not invent a third look.
- Never an ECG line ending in a tick, anywhere (icons, logos, pictures, loaders).
- `docs/` is the built GitHub Pages site. After any change to the source, rebuild it with the site build (`npm run build`) and commit the rebuilt `docs/`.
- Supabase must be a **separate Supabase account** from the one that hosts the step1tasks logins. A separate project inside the same account is not enough. Claude Code must never use, read or change the step1tasks Supabase account or any of its projects.
- Creating the new Supabase account is Ahmad's job. Claude Code gives him exact, numbered steps and waits. The project address and keys go in environment settings (settings stored outside the code), never in a file in the repo.
- **Critical (accounts and data):** build on a branch. Nothing goes live until Ahmad says yes.
- No tool that approves, signs off, changes roles, deletes, or reads participant-level data.

## Stop and ask when

- The only Supabase access available is the step1tasks account or one of its projects: **stop** and tell Ahmad. Do not use it, even to look.
- Order 01 is not reported done.
- A step needs a paid plan (Supabase Pro, a paid ChatGPT account) or a new account: Ahmad decides and creates it.
- A tool would need to read participant data to work.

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
