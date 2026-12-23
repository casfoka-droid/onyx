# test local pe PostgreSQL gol: PGDATABASE=onyx_test bash supabase/test.sh
psql -qc "create role anon; create role authenticated; create role service_role;"
psql -qv ON_ERROR_STOP=1 -f supabase/schema.sql
D=$(psql -Atc "select d::date from generate_series(current_date+2,current_date+9,'1 day') d where extract(dow from d)=2 limit 1")
B="select code from book(1,'$D','10:00','Test Client','0712345678','a@b.ro',null)"
echo "două rezervări simultane:"; psql -Atc "$B" 2>&1 & psql -Atc "$B" 2>&1; wait
q="select count(*) from get_slots(1,'$D') where slot='10:00'"
echo "liber după rezervare: $(psql -Atc "$q")"
psql -qc "update appointments set status='cancelled'"
echo "liber după anulare: $(psql -Atc "$q")"
psql -c "set role anon; select * from appointments" 2>&1
