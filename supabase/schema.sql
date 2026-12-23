create table services(id serial primary key,name text not null,description text default '',price int not null,duration int not null check(duration>0),buffer int not null default 0,image_url text,active bool not null default true);
create table hours(dow int primary key,open time,close time,break_start time,break_end time); -- 0=duminică
create table blocks(id serial primary key,period tstzrange not null,reason text);
create table appointments(id uuid primary key default gen_random_uuid(),
 code text unique not null default upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
 service_id int not null references services,starts_at timestamptz not null,period tstzrange not null,
 price int not null,duration int not null,
 name text not null check(length(name) between 3 and 80),phone text not null check(phone ~ '^\+?[0-9 ]{9,16}$'),
 email text not null check(email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),notes text check(length(notes)<=500),
 status text not null default 'confirmed' check(status in('confirmed','cancelled','completed','no_show')),
 created_at timestamptz default now(),
 constraint no_overlap exclude using gist(period with &&) where(status<>'cancelled'));
create table availability_ping(id int primary key,at timestamptz);
insert into availability_ping values(1,now());

create function ping() returns trigger language plpgsql security definer set search_path=public as
$$begin update availability_ping set at=clock_timestamp() where id=1;return null;end$$;
create trigger t1 after insert or update or delete on appointments for each statement execute function ping();
create trigger t2 after insert or update or delete on blocks for each statement execute function ping();

create function get_slots(p_service int,p_day date) returns table(slot text)
language sql stable security definer set search_path=public as $$
 select to_char(t,'HH24:MI') from services s
 join hours h on h.dow=extract(dow from p_day) and h.open is not null
 cross join lateral generate_series(p_day+h.open,p_day+h.close-make_interval(mins=>s.duration),interval '30 min') t
 cross join lateral (select tstzrange(t at time zone 'Europe/Bucharest',(t+make_interval(mins=>s.duration+s.buffer)) at time zone 'Europe/Bucharest') r) x
 where s.id=p_service and s.active
 and p_day<=(now() at time zone 'Europe/Bucharest')::date+60
 and lower(x.r)>=now()+interval '3 hours'
 and (h.break_start is null or not (t<p_day+h.break_end and t+make_interval(mins=>s.duration)>p_day+h.break_start))
 and not exists(select 1 from appointments a where a.status<>'cancelled' and a.period&&x.r)
 and not exists(select 1 from blocks b where b.period&&x.r)
 order by t $$;

create function get_days(p_service int,p_from date,p_to date) returns table(day date,free int,closed bool)
language sql stable security definer set search_path=public as $$
 select d::date,(select count(*)::int from get_slots(p_service,d::date)),
 coalesce((select open is null from hours where dow=extract(dow from d)),true)
   or exists(select 1 from blocks where period @> tstzrange(d::timestamp at time zone 'Europe/Bucharest',(d+interval '1 day') at time zone 'Europe/Bucharest'))
 from generate_series(p_from,least(p_to,p_from+41),interval '1 day') d $$;

create function book(p_service int,p_day date,p_time text,p_name text,p_phone text,p_email text,p_notes text)
returns appointments language plpgsql security definer set search_path=public as $$
declare s services;a appointments;st timestamptz;
begin
 if not exists(select 1 from get_slots(p_service,p_day) where slot=p_time) then raise exception 'SLOT_TAKEN';end if;
 if (select count(*) from appointments where lower(email)=lower(p_email) and status='confirmed' and starts_at>now())>=3 then raise exception 'LIMIT';end if;
 select * into s from services where id=p_service;
 st:=(p_day+p_time::time) at time zone 'Europe/Bucharest';
 insert into appointments(service_id,starts_at,period,price,duration,name,phone,email,notes)
 values(s.id,st,tstzrange(st,st+make_interval(mins=>s.duration+s.buffer)),s.price,s.duration,trim(p_name),p_phone,p_email,p_notes) returning * into a;
 return a;
exception when exclusion_violation then raise exception 'SLOT_TAKEN';
end$$;

alter table services enable row level security;alter table hours enable row level security;
alter table blocks enable row level security;alter table appointments enable row level security;
alter table availability_ping enable row level security;
create policy r on services for select using(active);
create policy r on hours for select using(true);
create policy r on availability_ping for select using(true);
grant select on services,hours,availability_ping to anon,authenticated;
revoke all on appointments,blocks from anon,authenticated;
revoke execute on function book from public,anon,authenticated;
grant execute on function book to service_role;
do $$begin if exists(select 1 from pg_publication where pubname='supabase_realtime') then alter publication supabase_realtime add table availability_ping;end if;end$$;

insert into services(name,description,price,duration) values
('Manichiură semipermanentă','Culoare rezistentă, cu luciu intens.',100,90),
('Întreținere gel','Umplere și refacerea formei.',150,120),
('Construcție gel','Alungire și modelare.',200,180),
('Îndepărtare material','Îndepărtare blândă, cu grijă pentru unghie.',50,45),
('Manichiură clasică','Formă, cuticule și lac.',70,60),
('Nail art','Detalii desenate manual.',40,30);
insert into hours(dow,open,close) values(0,null,null),(1,'09:00','18:00'),(2,'09:00','18:00'),(3,'09:00','18:00'),(4,'09:00','18:00'),(5,'09:00','18:00'),(6,'10:00','15:00');
