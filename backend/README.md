# Accounts and shared saving (Supabase)

Work order 01. The site stays a static site on GitHub Pages; sign-in and saving go straight from the browser to
a Supabase project, and the database itself enforces who may read and change what.

This must be a **separate Supabase account** from the one that hosts step1tasks. Never use, read or change the
step1tasks account or its projects.

## What is here

- `supabase/schema.sql`: everything in the database, in schema `rs`. A team is one project.
  - Tables: teams, members, invites, steps, step_people, tasks, task_people, reviews, comments, activity,
    **work** (all step work and tool results of a project) and **links** (join links).
  - Row level security on every table: people read a project only when they are in it. Nobody writes a table
    directly; every change is one function that checks the role first (leader, member, supervisor), with the
    same rules as `assets/team.js`.
  - `save_work` saves one piece of work with a revision number. A save made on top of an old revision is
    refused and gets the newer value back, so the page merges both and saves again: no edit is lost.
  - Join links (`create_link`, `link_info`, `join_link`, `stop_links`): a member link works for 30 people, a
    supervisor link once, both for 14 days.
  - `leave_team`, `delete_team`, `delete_me` (delete my account), `my_projects`.
- `supabase/test/`: local tests (`sh backend/supabase/test/run.sh`, needs a local Postgres). They print the
  three checks of order 01: only a supervisor can approve; two sessions saving one step at the same time lose
  nothing (a real race in two database sessions); an outsider reads 0 rows from every table.
- Browser side: `assets/cloud.js` (sign-in, the active project, sync and merging), `assets/account.js` (the
  Account and Join pages), `assets/team-supabase.js` (the team page on the database),
  `assets/vendor/supabase.js` (supabase-js, MIT).

## Switching it on

1. The schema is applied to the project as migrations (`rs_teams_base`, `rs_teams_functions`,
   `rs_order01_projects_work_links`, `rs_delete_me`). After a change to `schema.sql`, apply the same change as a
   new migration and check the function checksum matches a local build of the file.
2. In Supabase: Project settings > Data API > Exposed schemas: add `rs`.
3. In Supabase: Authentication > Sign In / Providers > Google: on, with a Google OAuth client ID and secret.
   Authentication > URL Configuration: Site URL and redirect URLs for the site's address.
4. Build with the project address and the **publishable** key from the environment, never from a file:
   `RS_SUPABASE_URL=https://<project>.supabase.co RS_SUPABASE_KEY=sb_publishable_... npm run build`.
   The build refuses a secret or service key. Without the two values the site is built with accounts off.

## What moves and what does not

- Moves online, per project: the subtasks of every step (`rs.sub`), the topic, the AI use log, the chosen
  design, the PICO search, saved literature records and every tool's inputs (`rs.tool.*`); plus the team,
  steps, reviews, tasks, comments and activity.
- Stays with the person, in the browser: theme, self-test scores, where they were in the site.
- Work from before sign-in can be put into a new project once (Account page). A copy always stays in the
  browser as "Just this browser"; nothing is deleted.
