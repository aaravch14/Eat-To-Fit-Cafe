begin;
create table public.elite_entries (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz not null default now(),
 week_start date not null,
 name text not null, phone text not null, city text not null,
 age integer not null check(age between 18 and 120),
 gender text not null, plan text not null,
 consent_version text not null, offers boolean not null default false,
 selected_slot smallint check(selected_slot between 1 and 3),
 unique(week_start,phone),unique(week_start,selected_slot)
);
alter table public.elite_entries enable row level security;
revoke all on public.elite_entries from anon, authenticated, public;
grant insert on public.elite_entries to service_role;
commit;
