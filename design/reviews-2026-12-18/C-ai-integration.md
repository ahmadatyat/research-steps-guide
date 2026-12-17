# Audit C: AI integration for researchsteps

Date: 2026-12-18. Read-only review of `ahmadatyat/research-steps-guide` (latest commit 9359fc3, 16 Dec 2026) plus web research.
Nothing in the repo was changed. Every plan and price below comes from the linked page as read on 14 to 18 Dec 2026. These change often, so check them again before building.
Anything marked **(inferred)** is my judgement, not a sourced fact.

## Words used in this report (each explained once)

- **AI assistant**: Claude, ChatGPT or Gemini, the chat apps students already use.
- **API**: a way for one program to talk to another. An **API key** is a password for that, and whoever holds it is billed for the use.
- **Server / endpoint**: a program that runs all the time on the internet at a fixed web address. GitHub Pages can't run one. It only serves fixed files.
- **Database**: a shared online store of data (here, **Supabase**). It's needed so a team's work lives in one place instead of in each person's browser.
- **Row level security (RLS)**: database rules that only let each person read the rows of their own team.
- **Edge Function**: a small server program that Supabase hosts for you, so you don't have to run a server yourself.
- **MCP (Model Context Protocol)**: an open standard that lets an AI assistant connect to an outside service. The service lists **tools** (actions such as "get my project" or "save feedback"), and the AI can call them while it chats. A **remote MCP server** is one on the internet. Claude calls it a **custom connector**, ChatGPT calls it an **app/plugin**, and Gemini calls it a **custom app**.
- **OAuth**: the standard "Sign in with … and allow access" screen. The student signs in to researchsteps and approves, and the AI gets an **access token** (a time-limited pass) that only opens that student's own data. This is a different thing from the AI's billing **tokens** (pieces of text, about ¾ of a word), which are used to price AI APIs.
- **Prompt**: the text you send to an AI. A **prompt pack** is a set of ready-made prompts.
- **Deep link / prefilled link**: a link that opens an AI app with a prompt already typed in.
- **Prompt injection**: hidden instructions inside a document or web page that trick an AI into doing something the user didn't ask for.

---

## 0. What the site has today (from the code)

| Area | What exists | Where |
|---|---|---|
| AI feature | A "Copy a review request for Claude" button in every step's "Your work and score" box. It puts the step's criteria, the student's own scores, their work and an optional file link into one message, with the status text "Paste it into a new chat at claude.ai." | `assets/work.js` lines 21–31 and 133–141; `scripts/build.mjs` line 421 |
| AI feature | "Copy a whole-project review request" on My progress. It asks: "which step I am really at", "the biggest risk or gap", and "my next three actions". | `assets/drive.js` lines 202–207; `scripts/build.mjs` lines 1341–1348 |
| Connector | Not built. The site's own help text says: "Not yet… It needs a small online server." | `scripts/build.mjs` line 1348; `PLANS.md` §3 |
| Plan in PLANS.md §3 | A remote MCP server that reads `researchsteps-data.json` from each user's Google Drive, with tools `get_progress`, `get_step_work` and `save_feedback`. | `PLANS.md` |
| Data | Everything is kept in the browser (localStorage keys `rs.plan`, `rs.work`, `rs.where`, `rs.topic`). Google Drive save is built but switched off (`googleClientId: ''`). | `assets/work.js` line 2; `assets/config.js` |
| Teams database | `backend/supabase/schema.sql` has teams, members, invites, steps, step_people, tasks, task_people, reviews, comments and activity, all with RLS. It isn't switched on. The backend README says a person's own written work per step **stays in the browser** even after Supabase is on. | `backend/README.md` |
| Integrity text | The Writing step has a tip: "If you use AI writing tools, check the journal's policy, disclose the use as required, and verify every fact and reference yourself. AI tools cannot be authors." | `content/journey.mjs` line 586 |
| Real literature search | It searches PubMed, Europe PMC and OpenAlex from the browser and exports RIS/CSV. This matters for AI because it can check that a reference is real. | `README.md` |

In short: AI help today means one Claude-only, copy-and-paste text per step, plus one for the whole project. Nothing connects live, nothing comes back into the site, ChatGPT and Gemini aren't mentioned, and nothing records AI use for disclosure.

---

## 1. Options table

Plan facts come from the sources in the "Evidence" section under this table. "Free-plan users?" means the student's AI subscription, not ours.

| # | Option | Works with Claude / ChatGPT / Gemini? | Free-plan users? | What we must build | Rough cost to us | Difficulty |
|---|---|---|---|---|---|---|
| A | **AI-neutral copy-paste prompt pack** (upgrade of today's button): per-step prompts that work in any AI | Yes / Yes / Yes | Yes, all three | Rewrite the two existing messages so they don't name Claude only; add 5–10 prompts per step tied to that step's subtasks; add "AI use log" and privacy check (see §3) | $0 | Easy (static site only) |
| B | **"Open in Claude / ChatGPT / Gemini" prefilled links** | Claude desktop app: documented (`claude://claude.ai/new?q=`, about 14,000 characters). claude.ai web and ChatGPT `?q=`: only an unofficial 2025 blog post, so test first. Gemini: no documented format found | Yes where the link works | Buttons next to A, with a fallback to copy | $0 | Easy, but fragile because the links are undocumented |
| C | **Shared Google Drive project Doc** (built, off) that the AI reads through its own Google Drive connection | Claude: yes (PLANS.md §2 relies on Claude's Drive connector). ChatGPT/Gemini Drive access: **not verified in this audit** | Depends on each AI's Drive connector plan | Owner switches Drive on (PLANS.md §1: Google Cloud project, publish site, privacy policy page) | $0 | Low to medium (setup, no new code) |
| D | **"researchsteps coach" instruction pack** for a Gemini Gem / Claude Project / ChatGPT plugin skill: fixed instructions + the step guides as files; no live link to the site | Gemini Gems: free for all users and shareable by link. Claude Projects / ChatGPT plugin skills: not verified per plan | Gems: yes | Write one instruction text + export step content as a file | $0 | Easy |
| E | **Custom GPT with Actions** | ChatGPT only | n/a | n/a | n/a | **Don't build.** OpenAI is retiring custom GPTs. Enterprise creation ends 25 Sep 2026, GPTs stop 11 Dec 2026, all plans are affected, and "custom actions don't transfer" |
| F | **researchsteps remote MCP connector with OAuth** (PLANS.md §3, upgraded) | **Claude**: yes, on Free, Pro, Max, Team and Enterprise (Free gets **one** custom connector). **ChatGPT**: web only. OpenAI's own pages disagree: developer docs (as quoted by two 2026 guides) say Plus, Pro, Business, Enterprise and Edu, but the help centre says "Business and Enterprise/Edu". Free and Go aren't listed. **Gemini app**: yes, but only if you're "18 or over and in the US", use a personal (not school) Google account, have History on and use English. Add it on the web, and it then works on mobile too. **Gemini CLI** (a command-line tool for programmers): yes, with automatic OAuth | Claude Free: yes (one connector). ChatGPT Free: no. Gemini: no plan stated, but US-only | Accounts (Supabase Auth), shared database (schema exists), Supabase's OAuth 2.1 server, a consent page, an MCP server as a Supabase Edge Function, moving personal step work into the database, tests | $0 on Supabase Free (50,000 monthly users, 500 MB, 500,000 function calls; **pauses after 1 week of no activity**); $25/month Supabase Pro to avoid pausing | **High** (needs a programmer or an Opus build agent, plus a security review) |
| G | **In-site AI** (the site calls an AI API with **our** key) | Works for everyone, even students with no AI account; the model is our choice | Yes, because we pay | Server function to hide the key, sign-in, per-user limits, budget cap, privacy notice | Claude Haiku 5.5: $0.10 in / $0.50 out per million tokens, so **about $0.0014 per step review** (6,000 in + 1,500 out tokens, inferred size). Claude Sonnet 5.5: $2 / $10, about **$0.027 per review**. 100 students × 50 reviews/month: about $7 (Haiku) or $135 (Sonnet) per month (inferred). The Gemini API has a free tier, but free-tier content is "used to improve our products", so it's unsuitable for research data | Medium to high |
| H | **Bring-your-own API key** typed into the site | All three | No (needs a paid API account) | Key storage in the browser | $0 to us | Medium. **Not recommended**, because few students have API keys and keys in browsers leak (inferred) |

### Evidence for the table

- Claude custom connectors (remote MCP): "available on Claude, Cowork, and Claude Desktop for users on Free, Pro, Max, Ultra, Team, and Enterprise plans… Free users are limited to one custom connector". Sign-in can be OAuth (including automatic registration), API key or none. Remote connections run "across every Claude client, including … the mobile apps". https://support.claude.com/en/articles/11175166
- ChatGPT, help centre ("Connecting custom MCP servers in ChatGPT"): "available for ChatGPT Business and Enterprise/Edu customers on ChatGPT web"; FAQ on mobile: "No - web only"; supports write actions; deep research is read-only. https://help-lb.openai.com/en/articles/12584461
- ChatGPT, developer docs: "ChatGPT supports both read and write tools from your server"; OAuth through Client ID Metadata Documents or Dynamic Client Registration; flow: Plugins → "Add custom MCP server". https://developers.openai.com/api/docs/guides/developer-mode
- ChatGPT plan conflict, as reported by third-party guides: developer mode "Available to Pro, Plus, Business, Enterprise, and Education accounts on the web" (quoting the developer docs) against the help centre's Business/Enterprise/Edu. https://tokenrip.com/blog/add-mcp-to-chatgpt (22 Oct 2026); https://hjarni.com/blog/how-to-use-mcp-with-chatgpt (8 May 2026)
- Custom GPT retirement: https://help.openai.com/en/articles/20001519 ; GPT Actions: https://help.openai.com/articles/9442513
- Gemini app custom apps ("Connect & manage custom apps for Gemini Apps"): US, 18+, personal account, History on, English only, added at gemini.google.com and also usable on mobile; "Gemini requires manual confirmation for write actions"; "Google does not control, monitor, or secure third-party MCP servers". https://support.google.com/gemini/answer/17209137
- Gemini CLI: "supports OAuth 2.0 authentication for remote MCP servers", with automatic discovery and dynamic client registration. https://www.geminicli.com/docs/tools/mcp-server
- Gemini Gems, sharing by link: https://support.google.com/gemini/answer/16504957 ; free for all users: Tom's Guide, "Google Gemini Gems now available to all users without a subscription" https://www.tomsguide.com/ai/google-gemini-gems-now-available-to-all-users-without-a-subscription
- Claude deep links: `claude://claude.ai/new?q=…`, "truncated to roughly 14,000 characters". https://support.claude.com/en/articles/14729294 . Web `?q=` for Claude/ChatGPT (unofficial, 2025): https://www.vincentschmalbach.com/claude-chatgpt-bookmarklets/
- MCP authorization standard (OAuth 2.1, protected-resource metadata, PKCE, tokens bound to the server): https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization
- Supabase as the OAuth server for MCP ("MCP authentication has no separate charge"; dynamic registration is optional and switched on in the dashboard): https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication
- MCP server on Supabase Edge Functions (Streamable HTTP; each tool call "runs as that user under your Row Level Security (RLS) policies"; stateless): https://supabase.com/docs/guides/getting-started/byo-mcp
- Supabase prices and limits: https://supabase.com/pricing
- Claude API prices: https://platform.claude.com/docs/en/about-claude/pricing ; Gemini API prices and free-tier data use: https://ai.google.dev/gemini-api/docs/pricing

---

## 2. Difference: current AI features vs recommended

| Topic | Today | Recommended | Gap |
|---|---|---|---|
| Which AIs | Claude only (wording, status text, help section "Use your Claude subscription") | Claude, ChatGPT and Gemini named equally; the student picks theirs once | Wording only, so a quick fix |
| How the AI sees the work | Student copies and pastes one step or the whole project | Phase 0: better copy-paste. Phase 3: the AI reads the live project through a connector, with no pasting | No server, accounts or shared data yet |
| What the AI helps with | One review prompt per step plus one whole-project prompt | Prompts for each **subtask** of every step (e.g. Question: FINER check, PICO, gap statement; Literature: search string, screening; Analysis: plan check), across the 14 journey steps and 9 systematic-review steps | Content work, no code |
| Writing back | Nothing comes back; the student retypes | AI feedback lands in a **suggestions inbox** on the step, and a person accepts or rejects it | Needs database plus connector |
| Integrity | One tip on the Writing step | Per-step **AI use log** (tool, version, date, what for, prompt), which feeds a ready-made **AI disclosure statement** at Writing/Submission; a reference checker against PubMed/OpenAlex; "AI can't sign off" built in | Missing entirely |
| Privacy | None about AI | Warning before any copy or connection: no patient names, IDs, dates of birth or raw participant data; a reminder to turn off model training in the student's AI settings | Missing |
| Team roles | Supervisor review and sign-off exist (in the browser) | The AI may comment but **never** approve, sign off, change roles or move leader-gated tasks | Must be enforced in the database and server |
| Students with no AI subscription | Nothing (they can still copy text into a free AI) | Free-plan path: prompt pack + Claude Free's one connector + Gemini Gem; optional in-site AI with a budget cap later | Partly a policy decision |
| Plan in PLANS.md §3 | Server reads a JSON file in each user's Google Drive | Server reads the **Supabase** database that teams already plan to use (inferred to be simpler: one data store, RLS already written, Supabase gives OAuth and hosting together) | Needs an update to PLANS.md |

---

## 3. Recommended path in phases (quick win first)

All phase choices are **(inferred)** from the evidence above.

### Phase 0: no server, about 1–3 days of build (quick win)
1. Make both copy buttons AI-neutral: "Copy for your AI (Claude, ChatGPT or Gemini)". Remember the student's choice and change the "paste into…" text to match.
2. Add a per-step **prompt pack**: 5–10 prompts per step, each tied to that step's subtasks and criteria from `content/workspace.mjs`. Every prompt should ask the AI to cite only sources the student gives it, or to mark claims as "unverified".
3. Add "Open in Claude / ChatGPT / Gemini" buttons only where a test shows the prefilled link works, with copy as the fallback. Stay under 14,000 characters.
4. Add a **privacy check** before copying: a short tick box ("No names, record numbers, dates of birth or raw participant data") and a simple pattern warning for things that look like IDs, emails, phone numbers or exact dates.
5. Add an **AI use log** to each step's work box (tool, version, date, purpose, prompt), stored with the step's work. At Writing and Journal submission, turn it into a draft disclosure paragraph for the cover letter and methods/acknowledgements, since ICMJE asks authors to describe AI use "in both the cover letter and the submitted work". Use the WAME level of detail: tool, version, date, and the full prompt for analytic use.
6. Add a **reference checker**: paste the reference list, and the site looks up each DOI/PMID with the PubMed/OpenAlex search it already has, flagging any reference it can't find. This catches made-up references from any AI.
7. Add a "Gemini Gem / Claude Project starter" text (option D) that students can paste into their own AI to make a "researchsteps coach".

### Phase 1: switch on Google Drive (already built, owner setup about 20 minutes per PLANS.md §1)
The project Doc in each student's Drive can then be read by AIs that have a Drive connection (Claude confirmed in PLANS.md; ChatGPT/Gemini not checked here). It's read-only, and there's no new server.

### Phase 2: accounts and a shared database (prerequisite for any connector)
Switch on Supabase Auth and `schema.sql`. Add a `step_work` table so each person's work, scores, plans and AI log move to the database. Today the backend README keeps these in the browser, and a connector can't reach a browser.

### Phase 3: read-only researchsteps MCP connector
- Host it as a Supabase Edge Function at `https://<project>.supabase.co/functions/v1/mcp`, with Supabase Auth as the OAuth 2.1 server, dynamic client registration on, and a consent page on the site that lists exactly what the AI can see.
- Test with Claude Free (one connector), Claude Pro, Gemini CLI, ChatGPT developer mode on Plus/Business, and the Gemini app (needs a US tester).
- Read-only first, so a mistake can't damage anyone's work.

### Phase 4: write tools into a suggestions inbox
Every AI write is stored as a **suggestion** with author = "AI (Claude / ChatGPT / Gemini, via connector)" and a time stamp. A person accepts or rejects it, and each accepted AI suggestion is added to the AI use log automatically.

### Phase 5 (optional): in-site AI for students with no AI account
Use Claude Haiku 5.5 behind a server function, with a hard monthly budget cap and a per-user daily limit. Don't use the free Gemini API tier for project content, because that content is used to improve Google's products.

### What the AI may read and write, per research step (inferred design)

"Read" always means the student's own team only, enforced by RLS. "Write" always means the **suggestions inbox**; nothing is overwritten.

| Step | AI may read | AI may write (as suggestions) | AI must never |
|---|---|---|---|
| 1 Find the gap and frame the question | Topic, idea notes, PICO/FINER fields, criteria | Refined question options, PICO breakdown, FINER critique, search terms | Mark the question final |
| 2 Search and review the literature | Search strings, saved records (title/abstract/DOI) | Search-string improvements, screening suggestions with reasons, gap summary **citing only saved records** | Add references that aren't in the saved records or not found by the reference checker |
| 3 Choose the study design | Question, design-finder answers | Design pros and cons, matching reporting guideline | Change the team's chosen design |
| 4 Write and register the protocol | Protocol draft, design, guideline items | Missing-item list against SPIRIT/PRISMA-P etc., wording edits | Register or submit anything |
| 5 Ethics and consent | Ethics checklist, consent draft (no participant data) | Plain-language consent wording, checklist gaps | Mark ethics as approved |
| 6 Sampling and sample size | Sampling plan, calculator inputs and outputs | Assumption checks, explanation | Replace the calculator's result |
| 7 Data collection tools | Questionnaire/CRF drafts | Item wording, missing variables, piloting tips | — |
| 8 Gather and manage data | Data management plan, progress counts | Data-quality checklists | **Read or receive any participant-level data** |
| 9 Analyse the data | Analysis plan, variable list, **aggregate** outputs (tables) | Plan checks, code suggestions, interpretation questions | Read raw datasets |
| 10 Interpret the results | Results tables (aggregate), limitations draft | Over-claiming flags, limitation prompts | — |
| 11 Write the manuscript | Draft sections, reporting checklist, AI log | Edits, checklist gaps, draft AI-disclosure paragraph | Be named as author; remove the AI log |
| 12 Choose a journal and submit | Abstract, journal shortlist | Fit notes, cover-letter draft including AI disclosure | Submit |
| 13 Respond to peer review | Reviewer comments the team pastes, response draft | Point-by-point response draft | — (check the journal's confidentiality rules first) |
| 14 Share and credit | Final paper, contributor list | Plain-language summary, CRediT role draft | Decide authorship |
| Team-wide | Tasks, roles, step status, comments | Task proposals, comments | Approve, sign off, change roles, move tasks that need the leader, delete anything |

### Tools the researchsteps MCP server should offer (inferred design)

Read tools (Phase 3):
- `list_my_projects`: the teams/projects this user belongs to, with their role.
- `get_project_overview(project)`: design, pathway, current step, step states, deadlines, open tasks.
- `get_step_guide(step, design)`: the site's own guide for that step, adapted to the design (from `content/` and `fit.mjs`), including subtasks, criteria and pitfalls. Public content, so it's safe.
- `get_step_work(project, step)`: the team's work, self-scores, plan ticks and AI use log for that step.
- `get_tasks(project)` and `get_reviews_and_comments(project, step)`.
- `get_reporting_checklist(design)`: CONSORT/STROBE/PRISMA etc., from `guidelines.mjs`.
- `search_literature(query)` and `verify_reference(doi_or_pmid)`: reuse the site's PubMed/Europe PMC/OpenAlex code so the AI works from real records.

Write tools (Phase 4; each goes to the suggestions inbox and is logged):
- `add_step_feedback(project, step, criterion_scores, fixes)`
- `suggest_step_work(project, step, text)`
- `propose_tasks(project, tasks)`
- `add_comment(project, step, text)`
- `save_literature_records(project, records)` (only records that `verify_reference` confirmed)
- `log_ai_use(project, step, tool, model, purpose, prompt_summary)`, which every write tool also calls automatically.

Not offered on purpose: approve, sign off, change members or roles, delete, upload or read participant data.

---

## 4. Gaps and risks, ranked

| Rank | Risk / gap | Why it matters | What reduces it |
|---|---|---|---|
| **High** | **Patient and participant data reaching consumer AI.** ChatGPT trains on conversations unless "Improve the model for everyone" is off; Claude Free/Pro/Max use chats for training unless "Help Improve our AI models" is off; free Gemini API content is used to improve Google products; the Gemini app warns custom apps may share chat data. | Breaks ethics approval and data-protection law; can't be undone | Phase 0 privacy check; a connector that never offers participant-level data; aggregate-only analysis tools; written data rules on the Ethics step; a "turn off training" guide per AI |
| **High** | **No accounts or shared database (dependency).** | A connector is impossible until Phase 2 is done; work kept in each browser can't be reached | Do Phase 2 first and move `rs.work` into the database |
| **High** | **Academic integrity.** AI can't be an author, its use must be disclosed, and authors are responsible for accuracy and citations (ICMJE, WAME). Made-up references are a known AI failure. | A paper can be rejected or retracted | AI use log, auto disclosure draft, reference checker, AI writes only as suggestions, AI can never sign off |
| **High** | **Uneven access by plan and country.** ChatGPT Free can't add custom MCP; ChatGPT plan rules are unclear (OpenAI's pages disagree); the Gemini app's custom apps are US-only, 18+ and personal accounts; Claude Free allows one connector. | Many students on free plans or outside the US get no live connector | Keep Phase 0 (works everywhere) as the main path; connector as an extra; optional Phase 5 |
| **Medium** | **Prompt injection and unsafe writes.** A pasted paper or web page could tell the AI to overwrite or delete work. | Silent damage to a team's project | No delete or approve tools; suggestions inbox; per-tool scopes; Gemini and ChatGPT already ask before write actions |
| **Medium** | **Security of the sign-in setup.** The MCP standard requires OAuth 2.1, PKCE (a check that stops stolen sign-in codes being reused) and tokens that only work on this server. | A mistake could expose other teams' data | Use Supabase's built-in OAuth server rather than custom code; keep the existing RLS tests and add outsider-read tests for the MCP server |
| **Medium** | **Platform churn.** Custom GPTs went from main feature to retired in 2026; ChatGPT has renamed connectors → apps → plugins. | Work on one vendor's format can be lost | Build on MCP (the open standard that all three now accept); keep the connector small |
| **Medium** | **Maintenance load on a non-programmer owner.** | A live server needs updates and monitoring | Supabase hosting (no own server); every build by an Opus agent after approval; Phase 0 alone already gives most of the value |
| **Medium** | **Supabase Free pauses after 1 week of no activity.** | The connector stops during holidays | A scheduled ping, or Supabase Pro at $25/month once there are real users |
| **Medium** | **Peer-review confidentiality.** WAME says supplying a manuscript to a chatbot breaches confidentiality *for editors and reviewers*. Some journals also restrict sharing reviewer reports. | Students might break a journal's rules at step 13 | A short warning on the Peer review step: check the journal's policy before pasting reviewer comments into an AI |
| **Low** | Cost of in-site AI (Phase 5) | Small with Haiku (about $7 a month at 5,000 reviews, inferred), but abuse could raise it | Budget cap and per-user limits |
| **Low** | Prefilled "Open in…" links are undocumented for the web and may break; 14,000-character limit | Buttons stop working | Always keep copy as the fallback; test monthly |
| **Low** | Google Drive "publish app" needs a privacy policy page | Delays Phase 1 | Write the privacy policy once; it's also needed for the connector |

---

## 5. Actionable recommendations, limitations, success criteria

### Recommendations, in priority order (inferred)
1. **Approve Phase 0 now.** It's static-only, costs nothing, works with all three AIs and every free plan, and fixes the biggest integrity and privacy gaps (AI use log, disclosure draft, reference checker, privacy check).
2. **Update PLANS.md §3** to base the connector on Supabase (Auth + database + Edge Function) instead of a Drive JSON file, and add the suggestions-inbox rule and the never-allowed tools list above.
3. **Make Phase 2 (accounts and database) the gate** for any connector work, and include moving personal step work into the database. The backend README currently says this stays in the browser.
4. **Build the connector read-only first** (Phase 3) and test it with the real tools students have (Claude Free and Pro, ChatGPT Plus, Gemini CLI). Treat ChatGPT and the Gemini app as "works for some students", not as promised features.
5. **Don't build a custom GPT** (it's being retired) or bring-your-own API keys.
6. **Decide later whether to pay for in-site AI** (Phase 5), only if pilot students without AI subscriptions are left behind.

### Measurable success criteria
- Phase 0: 100% of the 14 journey steps and 9 review steps have AI-neutral prompts (at least 5 per step). In a pilot of at least 5 students, at least 80% get a step review from their own AI in under 3 minutes, and at least one student succeeds with each of Claude, ChatGPT and Gemini. Every project that reaches Writing produces an AI disclosure draft. The reference checker flags 100% of a seeded test list of 10 fake references and passes 10 real ones.
- Privacy: in a test with 20 seeded identifiers (names, MRNs, emails, phone numbers, dates of birth), the warning fires on at least 90%. No participant-level data tool exists on the connector (checked by test).
- Phase 3: a non-technical tester adds the connector in Claude Free and Gemini CLI in under 5 minutes. Outsider reads return 0 rows in automated tests across every tool. 95% of tool calls answer in under 2 seconds.
- Phase 4: 0 AI writes skip the suggestions inbox (automated test). 100% of AI writes appear in the AI use log with tool, model and date. The AI can't approve, sign off or delete (automated test).
- Cost: Phase 0 to 4 stay at $0 hosting until active users or pausing justify Supabase Pro ($25/month). Phase 5 stays under the agreed monthly cap.

### Limitations
- I didn't connect any live connector. All plan facts come from vendor help pages and docs read 14 to 18 Dec 2026, and some pages had no date.
- ChatGPT's plan eligibility for custom MCP is **unresolved**: OpenAI's help centre (Business/Enterprise/Edu) and its developer docs as quoted by two 2026 guides (adds Plus and Pro) disagree. Test with a real Plus account before promising anything.
- The Gemini app page names no plan tiers, only US, 18+, personal account and English.
- The web prefilled-prompt links for claude.ai and ChatGPT come from an unofficial 2025 blog post; only the Claude desktop deep link is documented.
- I didn't check whether ChatGPT and Gemini can read a Google Drive Doc on free plans.
- Cost estimates assume about 6,000 input and 1,500 output tokens per review (inferred) and today's list prices.
- This isn't legal advice. The data-protection law of the students' country and each ethics committee's rules weren't reviewed and should be checked before any connector handles real project data.
