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
reset role;
select 'All database rule tests passed.' as result;
