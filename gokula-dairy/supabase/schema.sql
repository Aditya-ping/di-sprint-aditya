-- Gokula Fresh Dairy: schema (demo mode)

create table households (
  id             uuid primary key default gen_random_uuid(),
  name           text not null unique,
  litres_per_day numeric(3,1) not null check (litres_per_day > 0),
  created_at     timestamptz not null default now()
);

create table pauses (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  start_date   date not null,
  end_date     date not null,
  created_at   timestamptz not null default now(),
  check (end_date >= start_date)
);

create index pauses_household_idx on pauses (household_id);

create table deliveries (
  id           uuid primary key default gen_random_uuid(),
  household_id uuid not null references households(id) on delete cascade,
  delivery_date date not null,
  delivered_at timestamptz not null default now(),
  unique (household_id, delivery_date)
);

-- DEMO ACCESS RULES
-- Fake data only. There is no login, so the public (anon) key can read and write.
-- In production, replace these with Supabase Auth + per-household policies.
alter table households enable row level security;
alter table pauses     enable row level security;
alter table deliveries enable row level security;

create policy "demo read households" on households for select to anon using (true);

create policy "demo read pauses"   on pauses for select to anon using (true);
create policy "demo add pauses"    on pauses for insert to anon with check (true);
create policy "demo edit pauses"   on pauses for update to anon using (true) with check (true);
create policy "demo delete pauses" on pauses for delete to anon using (true);

create policy "demo read deliveries"   on deliveries for select to anon using (true);
create policy "demo add deliveries"    on deliveries for insert to anon with check (true);
create policy "demo delete deliveries" on deliveries for delete to anon using (true);

-- TABLE PERMISSIONS (must come after the tables exist)
-- Row-level rules above only work if the anon role may touch the tables at all.
grant usage on schema public to anon;
grant select on households to anon;
grant select, insert, update, delete on pauses to anon;
grant select, insert, delete on deliveries to anon;
