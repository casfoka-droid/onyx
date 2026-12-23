create table admins(user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;
create function is_admin() returns boolean language sql stable security definer set search_path=public as
$$select exists(select 1 from admins where user_id=auth.uid())$$;
grant select,update on appointments to authenticated;
grant select,insert,delete on blocks to authenticated;
grant usage on sequence blocks_id_seq to authenticated;
create policy adm on appointments for all to authenticated using(is_admin()) with check(is_admin());
create policy adm on blocks for all to authenticated using(is_admin()) with check(is_admin());
create function admin_move(p_id uuid,p_day date,p_time time) returns void language plpgsql as $$
declare st timestamptz:=(p_day+p_time) at time zone 'Europe/Bucharest';
begin
 update appointments set starts_at=st,period=tstzrange(st,st+(upper(period)-lower(period))) where id=p_id and status='confirmed';
 if not found then raise exception 'Nu s-a modificat nimic';end if;
end$$;
create function block_day(p_day date) returns void language sql as $$
 insert into blocks(period,reason) values(tstzrange(p_day::timestamp at time zone 'Europe/Bucharest',(p_day+1)::timestamp at time zone 'Europe/Bucharest'),'Zi liberă')$$;
