\set ON_ERROR_STOP on
create table public.race_team (team uuid);
grant select on public.race_team to authenticated;
create table public.race_log (who text, refused int);
grant insert, select on public.race_log to authenticated;
set role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
select (rs.create_team('Race project', '', 'journey', 'Lina')->>'team') as t \gset
select rs.create_link(:'t', 'member') as l \gset
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
select rs.join_link(:'l', 'Omar');
reset role;
insert into public.race_team values (:'t');
