-- Local test of the rules. Run: backend/supabase/test/run.sh (needs a local Postgres you can create databases in).
\set ON_ERROR_STOP on
create function pg_temp.as_user(u text) returns void language sql as $$ select set_config('request.jwt.claim.sub', u, false) $$;
create function pg_temp.fails(sql text, expect text) returns void language plpgsql as $$
begin
  begin execute sql; exception when others then
    if sqlerrm not like '%' || expect || '%' then raise exception 'wrong error for %: %', sql, sqlerrm; end if;
    return;
  end;
  raise exception 'should have failed: %', sql;
end $$;
grant execute on all functions in schema pg_temp to authenticated;
set role authenticated;

-- Lina (a) starts a team as leader
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select (rs.create_team('ICU team', 'Vitamin D', 'journey', 'Lina')->>'team') as team \gset
select rs.my_member(:'team') as lina \gset
select rs.add_member(:'team', 'Omar', 'member') as omar \gset
select rs.add_member(:'team', 'Dr Sara', 'supervisor') as sara \gset
select rs.create_invite(:'team', :'omar') as omar_code \gset
select rs.create_invite(:'team', :'sara') as sara_code \gset

-- Dan (d) is not in the team: he sees nothing and can change nothing
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
do $$ begin if (select count(*) from rs.teams) <> 0 or (select count(*) from rs.members) <> 0 then raise exception 'outsider can read'; end if; end $$;
select pg_temp.fails(format('select rs.add_member(%L, %L, %L)', :'team', 'X', 'member'), 'not in this team');
select pg_temp.fails(format('insert into rs.teams (name) values (%L)', 'hack'), 'permission denied');
select pg_temp.fails(format('update rs.steps set status = %L', 'approved'), 'permission denied');
select pg_temp.fails('select rs._me(gen_random_uuid())', 'permission denied');

-- Omar (b) and Sara (c) join with their codes; a code works once
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select rs.join_team(:'omar_code');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select pg_temp.fails(format('select rs.join_team(%L)', :'omar_code'), 'not valid');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.join_team(:'sara_code');

-- roles
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.fails(format('select rs.add_member(%L, %L, %L)', :'team', 'X', 'member'), 'Only a leader');
select pg_temp.fails(format('select rs.start_step(%L, %L)', :'team', 'journey/sampling'), 'given to someone else');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.fails(format('select rs.assign_step(%L, %L, %L)', :'team', 'journey/sampling', '{}'), 'Only a leader');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.fails(format('select rs.set_role(%L, %L, %L)', :'team', :'lina', 'member'), 'at least one leader');
select pg_temp.fails(format('select rs.mark_done(%L, %L)', :'team', 'journey/sampling'), 'has a supervisor');

-- the leader gives the sampling step out, each person with a part
select rs.assign_step(:'team', 'journey/sampling', jsonb_build_object(:'omar', jsonb_build_object('role', 'responsible', 'job', 'collects data'), :'lina', jsonb_build_object('role', 'checker'), gen_random_uuid()::text, jsonb_build_object('role', 'helper'), :'sara', jsonb_build_object('role', 'king')));
do $$ begin if (select count(*) from rs.step_people) <> 2 then raise exception 'parts not saved right: %', (select count(*) from rs.step_people); end if; end $$;
select rs.set_due(:'team', 'journey/sampling', '2027-01-20');

-- Omar sends it for review; Sara asks for changes, then approves
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select rs.submit_step(:'team', 'journey/sampling', '120 patients', 'javascript:alert(1)');
do $$ begin if (select work_link from rs.steps where step_key = 'journey/sampling') is not null then raise exception 'unsafe link kept'; end if; end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.fails(format('select rs.review_step(%L, %L, %L)', :'team', 'journey/sampling', 'approved'), 'Only a supervisor');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.fails(format('select rs.review_step(%L, %L, %L)', :'team', 'journey/sampling', 'changes'), 'Say what needs to change');
select rs.review_step(:'team', 'journey/sampling', 'changes', 'Justify the sample size');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select rs.submit_step(:'team', 'journey/sampling', '120 patients, power 80%');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.review_step(:'team', 'journey/sampling', 'approved', 'Good', 85);
select pg_temp.fails(format('select rs.add_comment(%L, %L, %L, true)', :'team', 'journey/sampling', ''), 'check');
select rs.add_comment(:'team', 'journey/sampling', 'Use the STROBE checklist', true);
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.fails(format('select rs.start_step(%L, %L)', :'team', 'journey/sampling'), 'closed');
select pg_temp.fails(format('select rs.add_comment(%L, %L, %L, true)', :'team', '', 'x'), 'Only a supervisor');

-- tasks: a move by a member waits for the leader when the task needs approval
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.add_task(:'team', 'Book the ethics meeting', jsonb_build_object(:'omar', jsonb_build_object('role', 'responsible')), null, true) as t1 \gset
select rs.add_task(:'team', 'Print the forms', jsonb_build_object(:'omar', jsonb_build_object('role', 'responsible'))) as t2 \gset
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin if rs.move_task((select id from rs.tasks where title = 'Book the ethics meeting'), 'done') <> 'waiting' then raise exception 'should wait'; end if; end $$;
do $$ begin if rs.move_task((select id from rs.tasks where title = 'Print the forms'), 'stuck') <> 'moved' then raise exception 'should move'; end if; end $$;
select pg_temp.fails(format('select rs.decide_task(%L, true)', :'t1'), 'Only a leader');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.fails(format('select rs.move_task(%L, %L)', :'t2', 'done'), 'Only the people on this task');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.decide_task(:'t1', true);
do $$ begin if (select status from rs.tasks where title = 'Book the ethics meeting') <> 'done' then raise exception 'approval did not move it'; end if; end $$;

-- sign-off needs every needed step approved
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.fails(format('select rs.sign_off(%L, %L)', :'team', '{journey/sampling,journey/ethics}'), 'not approved');
select rs.sign_off(:'team', '{journey/sampling}', 'Ready');
select rs.reopen_step(:'team', 'journey/sampling');
do $$ begin if (select signoff_by from rs.teams) is not null then raise exception 'reopen should undo the sign-off'; end if; end $$;

-- the whole team in the page's shape, readable by members only
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ declare j jsonb := rs.get_team((select id from rs.teams)); begin
  if jsonb_array_length(j->'members') <> 3 or j->'steps'->'journey/sampling'->'people' is null or jsonb_array_length(j->'tasks') <> 2 or jsonb_array_length(j->'reviews') <> 2 or j->>'me' is null then raise exception 'get_team shape: %', j; end if;
end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
do $$ begin if rs.get_team((select id from rs.teams limit 1)) is not null then raise exception 'outsider read the team'; end if; end $$;

-- removing a person takes them off steps and tasks; the last leader stays
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.remove_member(:'team', :'omar');
do $$ begin if exists (select 1 from rs.step_people sp join rs.members m on m.id = sp.member_id where m.name = 'Omar') then raise exception 'still on a step'; end if; end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
do $$ begin if (select count(*) from rs.teams) <> 0 then raise exception 'a removed person can still read the team'; end if; end $$;

-- ================================================================ order 01: projects, shared work, join links
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select (rs.create_team('Asthma project', 'Inhaler use', 'journey', 'Lina')->>'team') as p2 \gset
select rs.create_link(:'p2', 'member') as mlink \gset
select rs.create_link(:'p2', 'supervisor') as slink \gset
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.fails(format('select rs.create_link(%L, %L)', :'p2', 'member'), 'not in this team');
select rs.join_link(:'mlink', 'Omar');
do $$ begin if (select role from rs.members where name = 'Omar' and user_id = '00000000-0000-0000-0000-00000000000b' and not removed) <> 'member' then raise exception 'member link gave the wrong role'; end if; end $$;
select pg_temp.fails(format('select rs.create_link(%L, %L)', :'p2', 'supervisor'), 'Only a leader');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.join_link(:'slink', 'Dr Sara');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
do $$ begin if (rs.link_info((select 'x'))->>'ok')::boolean then raise exception 'bad code accepted'; end if; end $$;
select pg_temp.fails(format('select rs.join_link(%L, %L)', :'slink', 'Dan'), 'does not work any more');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.stop_links(:'p2');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
select pg_temp.fails(format('select rs.join_link(%L, %L)', :'mlink', 'Dan'), 'does not work any more');

-- CHECK 1: only a supervisor can approve a step. Leader, member and outsider: 0 approvals succeed.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.assign_step(:'p2', 'journey/question', jsonb_build_object(rs.my_member(:'p2')::text, jsonb_build_object('role', 'responsible')));
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select rs.my_member(:'p2') as omar2 \gset
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.assign_step(:'p2', 'journey/question', jsonb_build_object(rs.my_member(:'p2')::text, jsonb_build_object('role', 'responsible'), :'omar2', jsonb_build_object('role', 'helper')));
select rs.submit_step(:'p2', 'journey/question', 'Does inhaler training cut admissions?');
create temp table approvals (who text, ok boolean);
grant all on approvals to authenticated;
do $$
declare u text; who text; ok boolean;
begin
  foreach u in array array['00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000d'] loop
    perform set_config('request.jwt.claim.sub', u, false);
    who := case right(u, 1) when 'a' then 'leader' when 'b' then 'member' else 'outsider' end;
    begin
      perform rs.review_step((select id from rs.teams where name = 'Asthma project'), 'journey/question', 'approved', 'ok');
      ok := true;
    exception when others then ok := false; end;
    insert into approvals values (who, ok);
  end loop;
end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.review_step(:'p2', 'journey/question', 'approved', 'Clear question');
insert into approvals values ('supervisor', (select status = 'approved' from rs.steps where team_id = :'p2' and step_key = 'journey/question'));
select who, case when ok then 'approved' else 'refused' end as result from approvals order by who;
do $$ begin
  if (select count(*) from approvals where ok and who <> 'supervisor') <> 0 then raise exception 'someone other than the supervisor approved'; end if;
  if not (select ok from approvals where who = 'supervisor') then raise exception 'the supervisor could not approve'; end if;
end $$;
select 'CHECK 1 passed: approvals by leader, member and outsider: 0 of 3 succeeded; supervisor: approved' as check_1;

-- work rules: a closed step is locked, a supervisor does not write work
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.fails(format('select rs.save_work(%L, %L, %L, 0)', :'p2', 'sub/journey/question', '{}'), 'closed');
select pg_temp.fails(format('select rs.save_work(%L, %L, %L, 0)', :'p2', 'Bad Key', '{}'), 'Unknown piece');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select pg_temp.fails(format('select rs.save_work(%L, %L, %L, 0)', :'p2', 'sub/journey/literature', '{}'), 'does not write');

-- CHECK 2: two people edit the same step at the same time; 0 edits are lost.
-- Lina and Omar both open the literature step (revision 0, empty). Lina saves first. Omar's save names the
-- revision he started from, so it is refused and he gets Lina's text back; his page merges both and saves.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.save_work(:'p2', 'sub/journey/literature', '{"search": {"t": "Lina: PubMed search"}}', 0) ->> 'ok' as lina_saved;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select rs.save_work(:'p2', 'sub/journey/literature', '{"keywords": {"t": "Omar: MeSH terms"}}', 0) as omar_try \gset
select (:'omar_try'::jsonb ->> 'ok')::boolean as omar_first_ok, (:'omar_try'::jsonb ->> 'by') as told_by \gset
\if :omar_first_ok
  select pg_temp.fails('select 1', 'a stale save overwrote the other person');
\endif
select 'Omar''s stale save was refused; ' || :'told_by' || ' had saved first' as told;
select rs.save_work(:'p2', 'sub/journey/literature', (:'omar_try'::jsonb -> 'value') || '{"keywords": {"t": "Omar: MeSH terms"}}', (:'omar_try'::jsonb ->> 'rev')::bigint) ->> 'ok' as omar_saved;
-- and a save on top of an old revision is refused again, never silently applied
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
do $$ begin if (rs.save_work((select id from rs.teams where name = 'Asthma project'), 'sub/journey/literature', '{}', 1) ->> 'ok')::boolean then raise exception 'old revision applied'; end if; end $$;
select value, rev from rs.work where team_id = :'p2' and key = 'sub/journey/literature';
do $$ declare v jsonb := (select value from rs.work where key = 'sub/journey/literature'); begin
  if v->'search'->>'t' is distinct from 'Lina: PubMed search' or v->'keywords'->>'t' is distinct from 'Omar: MeSH terms' then raise exception 'an edit was lost: %', v; end if;
end $$;
select 'CHECK 2 passed: both edits kept (2 of 2), 0 lost' as check_2;

-- CHECK 3: an outsider (signed in, not in the project) reads 0 rows from every table.
select pg_temp.as_user('00000000-0000-0000-0000-00000000000d');
create temp table outsider_reads (tbl text, n bigint);
grant all on outsider_reads to authenticated;
do $$ declare r record; n bigint; begin
  for r in select c.relname from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'rs' and c.relkind = 'r' order by 1 loop
    begin execute format('select count(*) from rs.%I', r.relname) into n;
    exception when insufficient_privilege then n := 0; end;
    insert into outsider_reads values (r.relname, n);
  end loop;
end $$;
select tbl, n as rows_read from outsider_reads order by tbl;
do $$ begin if (select sum(n) from outsider_reads) <> 0 or (select count(*) from outsider_reads) < 12 then raise exception 'outsider read rows: %', (select string_agg(tbl || '=' || n, ', ') from outsider_reads where n > 0); end if; end $$;
do $$ begin if exists (select 1 from rs.my_projects()) then raise exception 'outsider sees a project'; end if; end $$;
select 'CHECK 3 passed: outsider read 0 rows from ' || (select count(*) from outsider_reads) || ' tables' as check_3;

-- leaving and deleting
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.fails(format('select rs.leave_team(%L)', :'p2'), 'only leader');
select pg_temp.fails(format('select rs.delete_team(%L, %L)', :'p2', 'wrong'), 'Type the project name');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000b');
select pg_temp.fails(format('select rs.delete_team(%L, %L)', :'p2', 'Asthma project'), 'Only a leader');
select rs.leave_team(:'p2');
do $$ begin if exists (select 1 from rs.work) then raise exception 'a person who left still reads the work'; end if; end $$;
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select rs.delete_team(:'p2', 'Asthma project');
do $$ begin if exists (select 1 from rs.work where team_id is not null) then raise exception 'work left after delete'; end if; end $$;

-- deleting my account: a project where I am alone goes; where I am the only leader of others, I am stopped
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select (rs.create_team('Solo project', '', 'journey', 'Sara')->>'team') as solo \gset
select pg_temp.fails('select rs.delete_me(''yes'')', 'to confirm');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select (rs.create_team('Shared project', '', 'journey', 'Lina')->>'team') as shared \gset
select rs.create_link(:'shared', 'member') as sl \gset
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.join_link(:'sl', 'Sara');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000a');
select pg_temp.fails('select rs.delete_me(''delete my account'')', 'only leader of');
select pg_temp.as_user('00000000-0000-0000-0000-00000000000c');
select rs.delete_me('delete my account');
reset role;
do $$ begin
  if exists (select 1 from auth.users where id = '00000000-0000-0000-0000-00000000000c') then raise exception 'account not deleted'; end if;
  if exists (select 1 from rs.teams where name = 'Solo project') then raise exception 'solo project left behind'; end if;
  if not exists (select 1 from rs.teams where name = 'Shared project') then raise exception 'shared project deleted'; end if;
  if exists (select 1 from rs.members where name = 'Sara' and user_id is not null) then raise exception 'Sara still in a project'; end if;
end $$;
set role authenticated;
reset role;
select 'All database rule tests passed.' as result;
