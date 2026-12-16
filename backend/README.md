# Teams online (Supabase on Vercel), for later

Today the team page works with no server: each team lives in the browser, and people pass it around as an
invite code or a team file that merges. This folder holds everything needed to move teams online once sign-in
exists. Nothing here is switched on, and nothing creates accounts.

## What is here

- `supabase/schema.sql`: the tables (teams, members, invites, steps, who does what on each step, tasks and who
  is on them, reviews, comments, activity) with row level security, plus one database function per change.
  People read a team only when they are in it, and no one writes to a table directly: each function checks the
  role first (leader, member, supervisor) with the same rules as `assets/team.js`.
- `supabase/test/`: a local test of those rules (`sh supabase/test/run.sh` on a computer with Postgres). It
  stands in for Supabase's `auth` with a small stub and checks that outsiders read nothing, that members cannot do
  a leader's or supervisor's job, that a task move waits for the leader when it needs approval, and more.
- `../assets/team-supabase.js`: the store that makes the team page use the database instead of the browser.

## Switching it on

1. In Supabase, run `supabase/schema.sql` in the SQL editor. Under Project settings > API, add `rs` to the
   exposed schemas.
2. Add sign-in with Supabase Auth (your part: the site has no sign-up yet, on purpose).
3. On the team page and the step pages, load these before `assets/team.js`:
   ```html
   <script>window.RS_CONFIG = { supabaseUrl: 'https://YOUR-PROJECT.supabase.co', supabaseAnonKey: 'YOUR-ANON-KEY' };</script>
   <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
   <script src="../assets/team-supabase.js"></script>
   ```
   Use the public anon key only, never the service role key. On Vercel, put the two values in environment
   variables and write them into the page at build time.
4. That is all: the page sees the database store, hides the team files and the "You are" picker (sign-in says
   who you are), and invite codes come from the database. They work once, for 14 days.

## What moves and what does not

- Moves: teams, people and roles, who does what, steps, reviews, sign-off, tasks, comments, activity.
- Stays in each browser: a person's own written work per step ("Your work and score"), which is attached to a
  step when it is sent for review, and everything else on the site.
- Teams made before sign-in stay in the browser. A leader can make the team again online and invite people.
