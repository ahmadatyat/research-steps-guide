# Work order 08 (URGENT: accounts and shared saving live by 2026-12-20)

Written 2026-12-19 in HQ. URGENT: Ahmad set the deadline, so this order was not grilled; items marked "assumed" are HQ's best guesses. Build on Opus, effort medium. One task.

## Goal
By Sunday 2026-12-20, Ahmad's research team can sign in with Google, share one project, see each other's ticks, and copy AI prompts on the live site.

## Facts
- Live site: https://ahmadatyat.github.io/research-steps-guide/ (GitHub Pages, served from main /docs). Build, check, test and rules pass on main today.
- Order 01 (accounts and shared saving, Supabase) is built on branch `claude/dreamy-cori-evtyvz` (commits b22a9ad, 8697f89, 2026-12-18). It merges into main cleanly and its tests pass. Its report-back is empty.
- Needed settings (names only): RS_SUPABASE_URL, RS_SUPABASE_KEY (publishable key, fine to be public in docs/assets/cloud-config.js), Google sign-in turned on in Supabase, googleClientId in assets/config.js.
- researchsteps MUST use a NEW, SEPARATE Supabase account, never the one hosting step1tasks logins.
- Ahmad creates the Supabase project and the Google sign-in client himself and gives the URL and publishable key. Never put keys or passwords in a chat or a file other than the build settings above.

## Task
1. Find out which Supabase project the branch's migrations (backend/README.md, schema.sql) were applied to. If it is not the new separate account Ahmad gives, apply schema.sql there. Expose the `rs` schema; set Site URL and redirect URLs for the live address.
2. Wire the keys into the build. Turn on Google sign-in. Assumed: no email magic links for now (email-sending account undecided).
3. Build a preview of the branch with the keys and show Ahmad screenshots (phone 390x844 and PC 1440x900): sign in, Account/Join pages, a shared project. This touches accounts, so it is "big": WAIT for his yes before merging.
4. After his yes: merge into main, build, push, and test LIVE with 2 Google accounts in the same project.
5. Fix small blockers found on the way. Anything else: list it, don't build it.

## Approved draft
No HQ draft exists for this order. The preview in task 3 is the draft: once Ahmad approves it, what goes live must be exactly that preview (same layout, text, behaviour). If any part can't match, stop and ask.

## Done means
Show the output of each in the report-back.
1. Which Supabase project holds the schema (project name/URL only), and confirmation it is not the step1tasks account.
2. Two different Google accounts sign in on the live site, join the same project, and each sees the other's tick within a refresh (screenshots).
3. An AI prompt can still be copied on the live site.
4. build, check, test, rules all pass on main after the merge.
5. Ahmad's yes to the preview, with the time.

## Limits
- Not in this order: start wizard (03), paper in Google Docs (04), connectors (06), the order 07 restyle. Do not start them.
- No change to step content or prompts.
- Cost: none. If Supabase or Google asks for payment, stop and ask.
- Old branches are archived, not deleted.
- If it fails by Sunday: leave main as it is (browser saving + backup file still work) and report what is missing.

## Stop and ask when
- The migrations went into the step1tasks Supabase account.
- A key or setting is missing.
- Anything here contradicts the code.
