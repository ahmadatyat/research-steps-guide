-- researchsteps. teams on Supabase (Postgres 15+).
-- Run once in the Supabase SQL editor, or as a migration. It needs Supabase Auth (auth.users, auth.uid()),
-- which you switch on when you add sign-in. Nothing here creates accounts or a sign-up page.
--
-- How it is protected
-- * Every table has row level security on. People can read a team only when they are in it.
-- * Nobody writes to the tables directly. Every change goes through one function below, which checks the
--   person's role first: the same rules as assets/team.js, so the page and the database always agree.
-- * Roles: leader (runs the team), member (does the work), supervisor (reviews and signs off).
--   On each step or task a person also has a part: responsible, helper, checker or advisor.

create extension if not exists pgcrypto;

create schema if not exists rs;
grant usage on schema rs to authenticated;

-- ---------------------------------------------------------------- tables
create table rs.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 80),
  project text not null default '' check (length(project) <= 200),
  pathway text not null default 'journey' check (pathway in ('journey', 'systematic-review')),
  design text not null default '' check (design ~ '^[a-z0-9-]{0,60}$'),
  signoff_by uuid,
  signoff_note text check (length(signoff_note) <= 1000),
  signoff_at timestamptz,
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table rs.members (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references rs.teams (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,   -- empty until the person accepts their invite
  name text not null check (length(btrim(name)) between 1 and 80),
  role text not null check (role in ('leader', 'member', 'supervisor')),
  title text not null default '' check (length(title) <= 80),
  removed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (team_id, user_id)
);
create index on rs.members (user_id) where not removed;
create index on rs.members (team_id);

create table rs.invites (
  code text primary key default encode(gen_random_bytes(18), 'hex'),
  team_id uuid not null references rs.teams (id) on delete cascade,
  member_id uuid not null references rs.members (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '14 days',
  used_at timestamptz
);
create index on rs.invites (member_id);

create table rs.steps (
  team_id uuid not null references rs.teams (id) on delete cascade,
  step_key text not null check (step_key ~ '^(journey|systematic-review)/[a-z0-9-]{1,60}$'),
  status text not null default 'todo' check (status in ('todo', 'doing', 'review', 'changes', 'approved', 'done')),
  due date,
  work_text text check (length(work_text) <= 6000),
  work_link text check (work_link ~* '^https?://\S+$' and length(work_link) <= 500),
  work_note text check (length(work_note) <= 600),
  work_by uuid references rs.members (id) on delete set null,
  work_at timestamptz,
  updated_by uuid references rs.members (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (team_id, step_key)
);

create table rs.step_people (
  team_id uuid not null,
  step_key text not null,
  member_id uuid not null references rs.members (id) on delete cascade,
  part text not null check (part in ('responsible', 'helper', 'checker', 'advisor')),
  job text not null default '' check (length(job) <= 120),
  primary key (team_id, step_key, member_id),
  foreign key (team_id, step_key) references rs.steps (team_id, step_key) on delete cascade
);
create index on rs.step_people (member_id);

create table rs.tasks (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references rs.teams (id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 200),
  due date,
  status text not null default 'todo' check (status in ('todo', 'doing', 'stuck', 'done')),
  needs_approval boolean not null default false,
  pending_to text check (pending_to in ('todo', 'doing', 'stuck', 'done')),
  pending_by uuid references rs.members (id) on delete set null,
  pending_at timestamptz,
  removed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on rs.tasks (team_id);

create table rs.task_people (
  task_id uuid not null references rs.tasks (id) on delete cascade,
  member_id uuid not null references rs.members (id) on delete cascade,
  part text not null check (part in ('responsible', 'helper', 'checker', 'advisor')),
  job text not null default '' check (length(job) <= 120),
  primary key (task_id, member_id)
);
create index on rs.task_people (member_id);

create table rs.reviews (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references rs.teams (id) on delete cascade,
  step_key text not null,
  by_member uuid references rs.members (id) on delete set null,
  decision text not null check (decision in ('approved', 'changes')),
  note text not null default '' check (length(note) <= 2000),
  score int check (score between 0 and 100),
  created_at timestamptz not null default now()
);
create index on rs.reviews (team_id);

create table rs.comments (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references rs.teams (id) on delete cascade,
  step_key text not null default '',
  by_member uuid references rs.members (id) on delete set null,
  body text not null check (length(btrim(body)) between 1 and 2000),
  expert boolean not null default false,
  created_at timestamptz not null default now()
);
create index on rs.comments (team_id);

create table rs.activity (
  id bigint generated always as identity primary key,
  team_id uuid not null references rs.teams (id) on delete cascade,
  by_member uuid references rs.members (id) on delete set null,
  body text not null check (length(body) <= 300),
  created_at timestamptz not null default now()
);
create index on rs.activity (team_id, created_at desc);

-- ---------------------------------------------------------------- who am I in a team
-- security definer so the policies below can call it without looping through row level security.
create function rs.my_member(p_team uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select m.id from rs.members m where m.team_id = p_team and m.user_id = (select auth.uid()) and not m.removed limit 1
$$;
create function rs.my_role(p_team uuid) returns text
language sql stable security definer set search_path = '' as $$
  select m.role from rs.members m where m.team_id = p_team and m.user_id = (select auth.uid()) and not m.removed limit 1
$$;

-- ---------------------------------------------------------------- reading: members of a team only
alter table rs.teams enable row level security;
alter table rs.members enable row level security;
alter table rs.invites enable row level security;
alter table rs.steps enable row level security;
alter table rs.step_people enable row level security;
alter table rs.tasks enable row level security;
alter table rs.task_people enable row level security;
alter table rs.reviews enable row level security;
alter table rs.comments enable row level security;
alter table rs.activity enable row level security;

create policy "team members read" on rs.teams for select to authenticated using (rs.my_member(id) is not null);
create policy "team members read" on rs.members for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.steps for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.step_people for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.tasks for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.task_people for select to authenticated
  using (exists (select 1 from rs.tasks t where t.id = task_id and rs.my_member(t.team_id) is not null));
create policy "team members read" on rs.reviews for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.comments for select to authenticated using (rs.my_member(team_id) is not null);
create policy "team members read" on rs.activity for select to authenticated using (rs.my_member(team_id) is not null);
-- invites: no policy, so no one reads them directly; join_team() checks the code.

grant select on all tables in schema rs to authenticated;
revoke insert, update, delete on all tables in schema rs from authenticated, anon;

-- ---------------------------------------------------------------- helpers for the functions
create function rs._log(p_team uuid, p_by uuid, p_body text) returns void
language sql security definer set search_path = '' as $$
  insert into rs.activity (team_id, by_member, body) values (p_team, p_by, left(p_body, 300));
  update rs.teams set updated_at = now() where id = p_team;
$$;

create function rs._me(p_team uuid) returns rs.members
language plpgsql stable security definer set search_path = '' as $$
declare m rs.members;
begin
  select * into m from rs.members where team_id = p_team and user_id = (select auth.uid()) and not removed;
  if m.id is null then raise exception 'You are not in this team.' using errcode = '42501'; end if;
  return m;
end $$;

create function rs._step(p_team uuid, p_key text) returns rs.steps
language plpgsql security definer set search_path = '' as $$
declare s rs.steps;
begin
  insert into rs.steps (team_id, step_key) values (p_team, p_key) on conflict do nothing;
  select * into s from rs.steps where team_id = p_team and step_key = p_key for update;
  return s;
end $$;

create function rs._has_supervisor(p_team uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from rs.members where team_id = p_team and role = 'supervisor' and not removed)
$$;

-- people is a JSON object {member id: {"role": part, "job": text}}, the same shape the page uses.
create function rs._people(p_team uuid, p_people jsonb) returns table (member_id uuid, part text, job text)
language sql stable security definer set search_path = '' as $$
  select m.id, e.value->>'role', left(btrim(coalesce(e.value->>'job', '')), 120)
  from jsonb_each(coalesce(p_people, '{}'::jsonb)) e
  join rs.members m on m.id::text = e.key and m.team_id = p_team and not m.removed
  where e.value->>'role' in ('responsible', 'helper', 'checker', 'advisor')
$$;

-- ---------------------------------------------------------------- the team and its people
create function rs.create_team(p_name text, p_project text, p_pathway text, p_my_name text, p_my_role text default 'leader', p_my_title text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare t uuid; m uuid;
begin
  if (select auth.uid()) is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if p_my_role not in ('leader', 'supervisor') then raise exception 'Start a team as its leader or supervisor.'; end if;
  insert into rs.teams (name, project, pathway) values (btrim(p_name), coalesce(btrim(p_project), ''), coalesce(nullif(p_pathway, ''), 'journey')) returning id into t;
  insert into rs.members (team_id, user_id, name, role, title) values (t, (select auth.uid()), btrim(p_my_name), p_my_role, coalesce(btrim(p_my_title), '')) returning id into m;
  perform rs._log(t, m, 'started the team');
  return jsonb_build_object('team', t, 'me', m);
end $$;

create function rs.add_member(p_team uuid, p_name text, p_role text, p_title text default '') returns uuid
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); m uuid;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can add members.' using errcode = '42501'; end if;
  insert into rs.members (team_id, name, role, title) values (p_team, btrim(p_name), p_role, coalesce(btrim(p_title), '')) returning id into m;
  perform rs._log(p_team, me.id, 'added ' || btrim(p_name) || ' as ' || p_role);
  return m;
end $$;

create function rs.set_role(p_team uuid, p_member uuid, p_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); them rs.members;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can change roles.' using errcode = '42501'; end if;
  select * into them from rs.members where id = p_member and team_id = p_team and not removed for update;
  if them.id is null then raise exception 'Unknown member.'; end if;
  if them.role = 'leader' and p_role <> 'leader' and (select count(*) from rs.members where team_id = p_team and role = 'leader' and not removed) < 2 then
    raise exception 'A team needs at least one leader. Make someone else leader first.';
  end if;
  update rs.members set role = p_role, updated_at = now() where id = p_member;
  perform rs._log(p_team, me.id, 'made ' || them.name || ' ' || p_role);
end $$;

create function rs.remove_member(p_team uuid, p_member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); them rs.members;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can remove members.' using errcode = '42501'; end if;
  select * into them from rs.members where id = p_member and team_id = p_team and not removed for update;
  if them.id is null then raise exception 'Unknown member.'; end if;
  if them.role = 'leader' and (select count(*) from rs.members where team_id = p_team and role = 'leader' and not removed) < 2 then
    raise exception 'A team needs at least one leader.';
  end if;
  update rs.members set removed = true, user_id = null, updated_at = now() where id = p_member;
  delete from rs.step_people where member_id = p_member;
  delete from rs.task_people where member_id = p_member;
  delete from rs.invites where member_id = p_member;
  perform rs._log(p_team, me.id, 'removed ' || them.name);
end $$;

-- An invite code lets one person take one place in the team. It works once and runs out after 14 days.
create function rs.create_invite(p_team uuid, p_member uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); c text;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can invite people.' using errcode = '42501'; end if;
  if not exists (select 1 from rs.members where id = p_member and team_id = p_team and not removed and user_id is null) then
    raise exception 'That place is already taken or does not exist.';
  end if;
  delete from rs.invites where member_id = p_member;
  insert into rs.invites (team_id, member_id) values (p_team, p_member) returning code into c;
  return c;
end $$;

create function rs.join_team(p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare i rs.invites; n text;
begin
  if (select auth.uid()) is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select * into i from rs.invites where code = p_code and used_at is null and expires_at > now() for update;
  if i.code is null then raise exception 'That invite code is not valid any more. Ask your leader for a new one.'; end if;
  if exists (select 1 from rs.members where team_id = i.team_id and user_id = (select auth.uid()) and not removed) then
    raise exception 'You are already in this team.';
  end if;
  update rs.members set user_id = (select auth.uid()), updated_at = now() where id = i.member_id and user_id is null and not removed returning name into n;
  if n is null then raise exception 'That place is already taken.'; end if;
  update rs.invites set used_at = now() where code = i.code;
  perform rs._log(i.team_id, i.member_id, 'joined the team');
  return jsonb_build_object('team', i.team_id, 'me', i.member_id);
end $$;

create function rs.update_team(p_team uuid, p_name text, p_project text, p_design text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can change the team.' using errcode = '42501'; end if;
  update rs.teams set name = coalesce(btrim(p_name), name), project = coalesce(btrim(p_project), project), design = coalesce(p_design, design), updated_at = now() where id = p_team;
  perform rs._log(p_team, me.id, 'changed the team details');
end $$;

-- ---------------------------------------------------------------- steps
create function rs.assign_step(p_team uuid, p_key text, p_people jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can give out steps.' using errcode = '42501'; end if;
  perform rs._step(p_team, p_key);
  delete from rs.step_people where team_id = p_team and step_key = p_key;
  insert into rs.step_people (team_id, step_key, member_id, part, job) select p_team, p_key, p.member_id, p.part, p.job from rs._people(p_team, p_people) p;
  update rs.steps set updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, 'set who works on ' || p_key);
end $$;

create function rs.set_due(p_team uuid, p_key text, p_due date) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can set due dates.' using errcode = '42501'; end if;
  perform rs._step(p_team, p_key);
  update rs.steps set due = p_due, updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, case when p_due is null then 'cleared the due date of ' || p_key else 'set ' || p_key || ' due on ' || p_due end);
end $$;

create function rs._works_on(p_team uuid, p_key text, me rs.members) returns boolean
language sql stable security definer set search_path = '' as $$
  select me.role = 'leader' or exists (select 1 from rs.step_people where team_id = p_team and step_key = p_key and member_id = me.id and part in ('responsible', 'helper'))
$$;

create function rs.start_step(p_team uuid, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); s rs.steps := rs._step(p_team, p_key);
begin
  if not rs._works_on(p_team, p_key, me) then raise exception 'This step is given to someone else.' using errcode = '42501'; end if;
  if s.status in ('approved', 'done') then raise exception 'This step is closed. A supervisor can reopen it.'; end if;
  if s.status = 'review' then raise exception 'This step is waiting for review.'; end if;
  update rs.steps set status = 'doing', updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, 'started ' || p_key);
end $$;

create function rs.submit_step(p_team uuid, p_key text, p_text text default '', p_link text default '', p_note text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); s rs.steps := rs._step(p_team, p_key);
begin
  if not rs._works_on(p_team, p_key, me) then raise exception 'This step is given to someone else.' using errcode = '42501'; end if;
  if not rs._has_supervisor(p_team) then raise exception 'Add a supervisor to the team first, or the leader can mark the step done without review.'; end if;
  if s.status in ('approved', 'done', 'review') then raise exception 'This step is already closed or waiting for review.'; end if;
  update rs.steps set status = 'review', work_text = left(coalesce(p_text, ''), 6000),
    work_link = case when p_link ~* '^https?://\S+$' then left(p_link, 500) end, work_note = left(coalesce(p_note, ''), 600),
    work_by = me.id, work_at = now(), updated_at = now(), updated_by = me.id
  where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, 'sent ' || p_key || ' for review');
end $$;

create function rs.mark_done(p_team uuid, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can close a step without review.' using errcode = '42501'; end if;
  if rs._has_supervisor(p_team) then raise exception 'The team has a supervisor, so steps close by review.'; end if;
  perform rs._step(p_team, p_key);
  update rs.steps set status = 'done', updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, 'marked ' || p_key || ' done');
end $$;

create function rs.review_step(p_team uuid, p_key text, p_decision text, p_note text default '', p_score int default null) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); s rs.steps := rs._step(p_team, p_key);
begin
  if me.role <> 'supervisor' then raise exception 'Only a supervisor can review a step.' using errcode = '42501'; end if;
  if s.status <> 'review' then raise exception 'This step is not waiting for review.'; end if;
  if p_decision not in ('approved', 'changes') then raise exception 'Approve, or ask for changes.'; end if;
  if p_decision = 'changes' and btrim(coalesce(p_note, '')) = '' then raise exception 'Say what needs to change.'; end if;
  insert into rs.reviews (team_id, step_key, by_member, decision, note, score) values (p_team, p_key, me.id, p_decision, btrim(coalesce(p_note, '')), p_score);
  update rs.steps set status = p_decision, updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  perform rs._log(p_team, me.id, case p_decision when 'approved' then 'approved ' else 'asked for changes on ' end || p_key);
end $$;

create function rs.reopen_step(p_team uuid, p_key text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); s rs.steps := rs._step(p_team, p_key);
begin
  if me.role <> 'supervisor' then raise exception 'Only a supervisor can reopen a closed step.' using errcode = '42501'; end if;
  if s.status not in ('approved', 'done') then raise exception 'This step is not closed.'; end if;
  update rs.steps set status = 'doing', updated_at = now(), updated_by = me.id where team_id = p_team and step_key = p_key;
  update rs.teams set signoff_by = null, signoff_at = null, signoff_note = null where id = p_team;
  perform rs._log(p_team, me.id, 'reopened ' || p_key);
end $$;

-- p_needed lists the steps the team's design needs (the page knows the design rules and sends them).
create function rs.sign_off(p_team uuid, p_needed text[], p_note text default '') returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); open_count int;
begin
  if me.role <> 'supervisor' then raise exception 'Only a supervisor can sign off the project.' using errcode = '42501'; end if;
  if coalesce(array_length(p_needed, 1), 0) = 0 then raise exception 'Send the steps the project needs.'; end if;
  select count(*) into open_count from unnest(p_needed) k
    where not exists (select 1 from rs.steps s where s.team_id = p_team and s.step_key = k and s.status = 'approved');
  if open_count > 0 then raise exception '% step(s) are not approved yet.', open_count; end if;
  update rs.teams set signoff_by = me.id, signoff_at = now(), signoff_note = left(btrim(coalesce(p_note, '')), 1000), updated_at = now() where id = p_team;
  perform rs._log(p_team, me.id, 'signed off the project');
end $$;

create function rs.add_comment(p_team uuid, p_key text, p_body text, p_expert boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if p_expert and me.role <> 'supervisor' then raise exception 'Only a supervisor can add an expert note.' using errcode = '42501'; end if;
  insert into rs.comments (team_id, step_key, by_member, body, expert) values (p_team, coalesce(p_key, ''), me.id, btrim(p_body), p_expert);
  perform rs._log(p_team, me.id, case when p_expert then 'added an expert note' else 'commented' end);
end $$;

-- ---------------------------------------------------------------- tasks
create function rs.add_task(p_team uuid, p_title text, p_people jsonb, p_due date default null, p_needs_approval boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); t uuid;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can add team tasks.' using errcode = '42501'; end if;
  insert into rs.tasks (team_id, title, due, needs_approval) values (p_team, btrim(p_title), p_due, coalesce(p_needs_approval, false)) returning id into t;
  insert into rs.task_people (task_id, member_id, part, job) select t, p.member_id, p.part, p.job from rs._people(p_team, p_people) p;
  perform rs._log(p_team, me.id, 'added the task "' || btrim(p_title) || '"');
  return t;
end $$;

create function rs._task(p_task uuid) returns rs.tasks
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks;
begin
  select * into t from rs.tasks where id = p_task and not removed for update;
  if t.id is null then raise exception 'Unknown task.'; end if;
  return t;
end $$;

create function rs.set_task_people(p_task uuid, p_people jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks := rs._task(p_task); me rs.members := rs._me(t.team_id);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can change who is on a task.' using errcode = '42501'; end if;
  delete from rs.task_people where task_id = p_task;
  insert into rs.task_people (task_id, member_id, part, job) select p_task, p.member_id, p.part, p.job from rs._people(t.team_id, p_people) p;
  update rs.tasks set updated_at = now() where id = p_task;
  perform rs._log(t.team_id, me.id, 'set who works on the task "' || t.title || '"');
end $$;

create function rs.set_task_approval(p_task uuid, p_needs boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks := rs._task(p_task); me rs.members := rs._me(t.team_id);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can decide which tasks need approval.' using errcode = '42501'; end if;
  update rs.tasks set needs_approval = p_needs, pending_to = case when p_needs then pending_to end, pending_by = case when p_needs then pending_by end, pending_at = case when p_needs then pending_at end, updated_at = now() where id = p_task;
  perform rs._log(t.team_id, me.id, case when p_needs then 'set the task "' || t.title || '" to need approval' else 'let the people on the task "' || t.title || '" move it freely' end);
end $$;

-- A leader moves any task. People on the task move it too; on a task that needs approval, their move waits.
create function rs.move_task(p_task uuid, p_to text) returns text
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks := rs._task(p_task); me rs.members := rs._me(t.team_id);
begin
  if p_to not in ('todo', 'doing', 'stuck', 'done') then raise exception 'Unknown column.'; end if;
  if me.role <> 'leader' and not exists (select 1 from rs.task_people where task_id = p_task and member_id = me.id) then
    raise exception 'Only the people on this task, or a leader, can move it.' using errcode = '42501';
  end if;
  if t.status = p_to then
    update rs.tasks set pending_to = null, pending_by = null, pending_at = null, updated_at = now() where id = p_task;
    return 'unchanged';
  end if;
  if t.needs_approval and me.role <> 'leader' then
    update rs.tasks set pending_to = p_to, pending_by = me.id, pending_at = now(), updated_at = now() where id = p_task;
    perform rs._log(t.team_id, me.id, 'asked to move the task "' || t.title || '" to ' || p_to);
    return 'waiting';
  end if;
  update rs.tasks set status = p_to, pending_to = null, pending_by = null, pending_at = null, updated_at = now() where id = p_task;
  perform rs._log(t.team_id, me.id, 'moved the task "' || t.title || '" to ' || p_to);
  return 'moved';
end $$;

create function rs.decide_task(p_task uuid, p_ok boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks := rs._task(p_task); me rs.members := rs._me(t.team_id);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can approve a move.' using errcode = '42501'; end if;
  if t.pending_to is null then raise exception 'Nothing is waiting on this task.'; end if;
  update rs.tasks set status = case when p_ok then t.pending_to else status end, pending_to = null, pending_by = null, pending_at = null, updated_at = now() where id = p_task;
  perform rs._log(t.team_id, me.id, case when p_ok then 'approved' else 'declined' end || ' moving the task "' || t.title || '" to ' || t.pending_to);
end $$;

create function rs.remove_task(p_task uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare t rs.tasks := rs._task(p_task); me rs.members := rs._me(t.team_id);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can remove tasks.' using errcode = '42501'; end if;
  update rs.tasks set removed = true, updated_at = now() where id = p_task;
  perform rs._log(t.team_id, me.id, 'removed the task "' || t.title || '"');
end $$;

-- ---------------------------------------------------------------- reading a whole team in the page's shape
create function rs.get_team(p_team uuid) returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'v', 1, 'id', t.id, 'name', t.name, 'project', t.project, 'pathway', t.pathway, 'design', t.design,
    'created', t.created_at, 'updated', t.updated_at,
    'me', rs.my_member(t.id),
    'members', coalesce((select jsonb_agg(jsonb_build_object('id', m.id, 'name', m.name, 'role', m.role, 'title', m.title, 'removed', m.removed, 'joined', m.user_id is not null, 'at', m.created_at, 'updated', m.updated_at) order by m.created_at) from rs.members m where m.team_id = t.id), '[]'),
    'steps', coalesce((select jsonb_object_agg(s.step_key, jsonb_build_object('status', s.status, 'due', coalesce(s.due::text, ''), 'updated', s.updated_at, 'by', s.updated_by,
        'work', case when s.work_by is null then null else jsonb_build_object('text', coalesce(s.work_text, ''), 'link', coalesce(s.work_link, ''), 'note', coalesce(s.work_note, ''), 'by', s.work_by, 'at', s.work_at) end,
        'people', coalesce((select jsonb_object_agg(sp.member_id, jsonb_build_object('role', sp.part, 'job', sp.job)) from rs.step_people sp where sp.team_id = s.team_id and sp.step_key = s.step_key), '{}')))
      from rs.steps s where s.team_id = t.id), '{}'),
    'tasks', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'title', k.title, 'due', coalesce(k.due::text, ''), 'status', k.status, 'approve', k.needs_approval,
        'pending', case when k.pending_to is null then null else jsonb_build_object('to', k.pending_to, 'by', k.pending_by, 'at', k.pending_at) end,
        'removed', k.removed, 'at', k.created_at, 'updated', k.updated_at,
        'people', coalesce((select jsonb_object_agg(tp.member_id, jsonb_build_object('role', tp.part, 'job', tp.job)) from rs.task_people tp where tp.task_id = k.id), '{}')) order by k.created_at)
      from rs.tasks k where k.team_id = t.id), '[]'),
    'reviews', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'step', r.step_key, 'by', r.by_member, 'decision', r.decision, 'note', r.note, 'score', r.score, 'at', r.created_at) order by r.created_at) from rs.reviews r where r.team_id = t.id), '[]'),
    'comments', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'step', c.step_key, 'by', c.by_member, 'text', c.body, 'expert', c.expert, 'at', c.created_at) order by c.created_at) from rs.comments c where c.team_id = t.id), '[]'),
    'activity', coalesce((select jsonb_agg(x order by x->>'at') from (select jsonb_build_object('id', a.id::text, 'by', a.by_member, 'text', a.body, 'at', a.created_at) x from rs.activity a where a.team_id = t.id order by a.created_at desc limit 300) z), '[]'),
    'signoff', case when t.signoff_by is null then null else jsonb_build_object('by', t.signoff_by, 'note', coalesce(t.signoff_note, ''), 'at', t.signoff_at) end
  )
  from rs.teams t where t.id = p_team
$$;

create function rs.my_teams() returns table (id uuid, name text)
language sql stable security invoker set search_path = '' as $$
  select t.id, t.name from rs.teams t join rs.members m on m.team_id = t.id and m.user_id = (select auth.uid()) and not m.removed order by t.updated_at desc
$$;

-- Only signed-in people can call the functions; the helpers stay private.
revoke execute on all functions in schema rs from public, anon;
grant execute on function rs.create_team, rs.add_member, rs.set_role, rs.remove_member, rs.create_invite, rs.join_team, rs.update_team,
  rs.assign_step, rs.set_due, rs.start_step, rs.submit_step, rs.mark_done, rs.review_step, rs.reopen_step, rs.sign_off, rs.add_comment,
  rs.add_task, rs.set_task_people, rs.set_task_approval, rs.move_task, rs.decide_task, rs.remove_task, rs.get_team, rs.my_teams,
  rs.my_member, rs.my_role to authenticated;

-- ================================================================ order 01: projects, shared work, join links
-- A team is the project: it owns all step work, tool results and tasks. Work that used to live only in one
-- browser (rs.sub, rs.topic, rs.tool.*, rs.lit.saved, ...) is stored here, one row per piece:
--   'sub/<pathway>/<step>' for one step's subtasks, and the browser key without "rs." for the rest
--   (for example 'topic', 'tool.pico', 'lit.saved').
-- Every row has a revision number. A save names the revision it started from. If someone else saved in
-- between, the save is refused and the current value comes back, so the page merges both and saves again.
-- Nobody's edit is lost by two people saving at once.
create table rs.work (
  team_id uuid not null references rs.teams (id) on delete cascade,
  key text not null check (key ~ '^[a-z0-9][a-z0-9._/-]{0,120}$'),
  value jsonb not null,
  rev bigint not null default 1,
  updated_by uuid references rs.members (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (team_id, key),
  check (pg_column_size(value) <= 500000)
);
alter table rs.work enable row level security;
create policy "team members read" on rs.work for select to authenticated using (rs.my_member(team_id) is not null);
grant select on rs.work to authenticated;
revoke insert, update, delete on rs.work from authenticated, anon;

-- Join links: the leader makes a link for members or one for a supervisor; whoever signs in with it joins
-- with that role. A member link works for 30 people, a supervisor link once; both run out after 14 days.
create table rs.links (
  code text primary key default encode(gen_random_bytes(16), 'hex'),
  team_id uuid not null references rs.teams (id) on delete cascade,
  role text not null check (role in ('member', 'supervisor')),
  made_by uuid references rs.members (id) on delete set null,
  max_uses int not null check (max_uses between 1 and 50),
  uses int not null default 0,
  expires_at timestamptz not null default now() + interval '14 days',
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
create index on rs.links (team_id);
alter table rs.links enable row level security;
-- links: no policy, so no one reads them directly; link_info() and join_link() check the code.
revoke all on rs.links from authenticated, anon;

-- Leaders and members write the work. A supervisor reviews it and comments, but does not write it.
-- A step's subtasks are locked while the step waits for review or is closed.
create function rs.save_work(p_team uuid, p_key text, p_value jsonb, p_rev bigint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); cur rs.work; st text; n bigint; who text;
begin
  if me.role = 'supervisor' then raise exception 'A supervisor reviews the work but does not write it.' using errcode = '42501'; end if;
  if p_key is null or p_key !~ '^[a-z0-9][a-z0-9._/-]{0,120}$' then raise exception 'Unknown piece of work.'; end if;
  if p_key like 'sub/%' then
    select status into st from rs.steps where team_id = p_team and step_key = substr(p_key, 5);
    if st = 'review' then raise exception 'This step is waiting for review, so its subtasks are locked.' using errcode = '42501'; end if;
    if st in ('approved', 'done') then raise exception 'This step is closed. A supervisor can reopen it.' using errcode = '42501'; end if;
  end if;
  select * into cur from rs.work where team_id = p_team and key = p_key for update;
  if cur.key is null then
    if coalesce(p_rev, 0) <> 0 then
      return jsonb_build_object('ok', false, 'rev', 0, 'value', null);
    end if;
    insert into rs.work (team_id, key, value, rev, updated_by) values (p_team, p_key, coalesce(p_value, 'null'::jsonb), 1, me.id)
      on conflict (team_id, key) do nothing returning rev into n;
    if n is null then
      -- someone else made the row at the same moment: hand back theirs to merge
      select * into cur from rs.work where team_id = p_team and key = p_key;
      select name into who from rs.members where id = cur.updated_by;
      return jsonb_build_object('ok', false, 'rev', cur.rev, 'value', cur.value, 'by', who);
    end if;
    return jsonb_build_object('ok', true, 'rev', n);
  end if;
  if cur.rev <> coalesce(p_rev, 0) then
    select name into who from rs.members where id = cur.updated_by;
    return jsonb_build_object('ok', false, 'rev', cur.rev, 'value', cur.value, 'by', who);
  end if;
  update rs.work set value = coalesce(p_value, 'null'::jsonb), rev = cur.rev + 1, updated_by = me.id, updated_at = now()
    where team_id = p_team and key = p_key;
  return jsonb_build_object('ok', true, 'rev', cur.rev + 1);
end $$;

create function rs.create_link(p_team uuid, p_role text) returns text
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team); c text;
begin
  if me.role <> 'leader' then raise exception 'Only a leader can make a join link.' using errcode = '42501'; end if;
  if p_role not in ('member', 'supervisor') then raise exception 'A link is for members or for a supervisor.'; end if;
  insert into rs.links (team_id, role, made_by, max_uses) values (p_team, p_role, me.id, case when p_role = 'supervisor' then 1 else 30 end)
    returning code into c;
  perform rs._log(p_team, me.id, 'made a join link for a ' || p_role);
  return c;
end $$;

create function rs.stop_links(p_team uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can stop join links.' using errcode = '42501'; end if;
  update rs.links set revoked = true where team_id = p_team and not revoked;
  perform rs._log(p_team, me.id, 'stopped the join links');
end $$;

-- What a link leads to, so the join page can say "Join <project> as a member". Signed-in people only.
create function rs.link_info(p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare l rs.links; t rs.teams;
begin
  if (select auth.uid()) is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select * into l from rs.links where code = p_code;
  if l.code is null or l.revoked or l.expires_at <= now() or l.uses >= l.max_uses then
    return jsonb_build_object('ok', false);
  end if;
  select * into t from rs.teams where id = l.team_id;
  return jsonb_build_object('ok', true, 'team', t.id, 'name', t.name, 'project', t.project, 'role', l.role,
    'member', rs.my_member(t.id) is not null);
end $$;

create function rs.join_link(p_code text, p_name text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l rs.links; m uuid; nm text := left(btrim(coalesce(p_name, '')), 80);
begin
  if (select auth.uid()) is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  select * into l from rs.links where code = p_code for update;
  if l.code is null or l.revoked or l.expires_at <= now() or l.uses >= l.max_uses then
    raise exception 'This join link does not work any more. Ask your leader for a new one.';
  end if;
  select id into m from rs.members where team_id = l.team_id and user_id = (select auth.uid()) and not removed;
  if m is not null then return jsonb_build_object('team', l.team_id, 'me', m, 'already', true); end if;
  if nm = '' then raise exception 'Type your name.'; end if;
  insert into rs.members (team_id, user_id, name, role) values (l.team_id, (select auth.uid()), nm, l.role) returning id into m;
  update rs.links set uses = uses + 1 where code = l.code;
  perform rs._log(l.team_id, m, 'joined as ' || l.role);
  return jsonb_build_object('team', l.team_id, 'me', m, 'already', false);
end $$;

-- My projects with my role in each, for the account page.
create function rs.my_projects() returns table (id uuid, name text, project text, role text, updated_at timestamptz)
language sql stable security invoker set search_path = '' as $$
  select t.id, t.name, t.project, m.role, t.updated_at from rs.teams t
  join rs.members m on m.team_id = t.id and m.user_id = (select auth.uid()) and not m.removed
  order by t.updated_at desc
$$;

create function rs.leave_team(p_team uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role = 'leader' and (select count(*) from rs.members where team_id = p_team and role = 'leader' and not removed) < 2 then
    raise exception 'You are the only leader. Make someone else leader first, or delete the project.';
  end if;
  update rs.members set removed = true, user_id = null, updated_at = now() where id = me.id;
  delete from rs.step_people where member_id = me.id;
  delete from rs.task_people where member_id = me.id;
  perform rs._log(p_team, me.id, 'left the project');
end $$;

create function rs.delete_team(p_team uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare me rs.members := rs._me(p_team);
begin
  if me.role <> 'leader' then raise exception 'Only a leader can delete the project.' using errcode = '42501'; end if;
  if p_name is distinct from (select name from rs.teams where id = p_team) then raise exception 'Type the project name exactly to delete it.'; end if;
  delete from rs.teams where id = p_team;
end $$;

revoke execute on all functions in schema rs from public, anon;
grant execute on function rs.save_work, rs.create_link, rs.stop_links, rs.link_info, rs.join_link, rs.my_projects,
  rs.leave_team, rs.delete_team to authenticated;

-- Delete my account: projects where I am the only person are deleted; where others remain and I am the only
-- leader, I must make someone else leader first. Then my places in projects end and my sign-in is deleted.
create function rs.delete_me(p_confirm text) returns void
language plpgsql security definer set search_path = '' as $$
declare r record; uid uuid := (select auth.uid());
begin
  if uid is null then raise exception 'Sign in first.' using errcode = '42501'; end if;
  if p_confirm is distinct from 'delete my account' then raise exception 'Type "delete my account" to confirm.'; end if;
  for r in select m.team_id, m.role, t.name from rs.members m join rs.teams t on t.id = m.team_id where m.user_id = uid and not m.removed loop
    if not exists (select 1 from rs.members where team_id = r.team_id and not removed and user_id is distinct from uid and (user_id is not null or role = 'leader')) then
      delete from rs.teams where id = r.team_id;
    elsif r.role = 'leader' and not exists (select 1 from rs.members where team_id = r.team_id and role = 'leader' and not removed and user_id is distinct from uid) then
      raise exception 'You are the only leader of %. Make someone else leader first.', r.name;
    end if;
  end loop;
  update rs.members set removed = true, user_id = null, updated_at = now() where user_id = uid;
  delete from auth.users where id = uid;
end $$;
revoke execute on function rs.delete_me from public, anon;
grant execute on function rs.delete_me to authenticated;
