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
psql -q -c "drop database $db" postgres
