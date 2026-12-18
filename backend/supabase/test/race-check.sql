\set ON_ERROR_STOP on
select (select count(*) from jsonb_object_keys(value)) as notes_kept, rev as saves from rs.work where key = 'sub/journey/literature' \gset
select 'CHECK 2 (race): 2 people saved 20 notes each into one step at the same time: ' || :notes_kept || ' of 40 kept, ' || (40 - :notes_kept) || ' lost, ' || :saves || ' saves went through, ' || (select sum(refused) from public.race_log) || ' were refused at first and merged' as check_2_race;
select case when :notes_kept = 40 then 'ok' else 1/0 || '' end as race_ok \gset
