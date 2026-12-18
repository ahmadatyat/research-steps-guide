-- Real race for CHECK 2: run by run.sh in two database sessions at once (Lina and Omar). Each person adds 20
-- notes to the same step's subtasks. A save names the revision it started from; a refused save merges the
-- other person's newer value with the note and tries again, as the page does. Every note must survive.
\set ON_ERROR_STOP on
set role authenticated;
select set_config('request.jwt.claim.sub', :'uid', false);
create function pg_temp.add_note(p_team uuid, p_note text) returns int language plpgsql as $$
declare cur rs.work; r jsonb; v jsonb; rv bigint; tries int := 0;
begin
  select * into cur from rs.work where team_id = p_team and key = 'sub/journey/literature';
  v := coalesce(cur.value, '{}'::jsonb); rv := coalesce(cur.rev, 0);
  loop
    tries := tries + 1;
    perform pg_sleep(0.01 + random() * 0.05);
    r := rs.save_work(p_team, 'sub/journey/literature', v || jsonb_build_object(p_note, jsonb_build_object('t', p_note)), rv);
    exit when (r->>'ok')::boolean;
    v := coalesce(r->'value', '{}'::jsonb); rv := (r->>'rev')::bigint;
  end loop;
  return tries;
end $$;
-- one save per transaction, as in the browser, so the two sessions really interleave
select format('insert into public.race_log select %L, pg_temp.add_note((select team from public.race_team), %L) - 1', :'who', :'who' || '-' || g) from generate_series(1, 20) g \gexec
