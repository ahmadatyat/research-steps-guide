#!/bin/sh
# Tests schema.sql on a throwaway local Postgres database. Nothing touches Supabase.
set -e
here=$(cd "$(dirname "$0")" && pwd)
db=rs_team_test
psql -q -c "drop database if exists $db" postgres
psql -q -c "create database $db" postgres
psql -q -v ON_ERROR_STOP=1 -f "$here/stub-auth.sql" $db
psql -q -v ON_ERROR_STOP=1 -f "$here/../schema.sql" $db
psql -q -v ON_ERROR_STOP=1 -f "$here/test.sql" $db
# two people saving into the same step at the same moment, in two database sessions
psql -q -v ON_ERROR_STOP=1 -f "$here/race-setup.sql" $db >/dev/null
psql -q -v ON_ERROR_STOP=1 -v uid=00000000-0000-0000-0000-00000000000a -v who=lina -f "$here/race.sql" $db &
a=$!
psql -q -v ON_ERROR_STOP=1 -v uid=00000000-0000-0000-0000-00000000000b -v who=omar -f "$here/race.sql" $db &
b=$!
wait $a
wait $b
psql -q -v ON_ERROR_STOP=1 -t -f "$here/race-check.sql" $db
psql -q -c "drop database $db" postgres
