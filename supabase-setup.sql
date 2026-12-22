create table if not exists public.crocodile_rooms (
  code text primary key check (code ~ '^[A-Z0-9]{5}$'),
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.crocodile_rooms enable row level security;
grant select, insert, update on public.crocodile_rooms to anon;

drop policy if exists "crocodile rooms are readable" on public.crocodile_rooms;
create policy "crocodile rooms are readable"
  on public.crocodile_rooms for select to anon using (true);

drop policy if exists "anyone can create a crocodile room" on public.crocodile_rooms;
create policy "anyone can create a crocodile room"
  on public.crocodile_rooms for insert to anon
  with check (jsonb_typeof(state) = 'object');

drop policy if exists "anyone can update a crocodile room" on public.crocodile_rooms;
create policy "anyone can update a crocodile room"
  on public.crocodile_rooms for update to anon
  using (true)
  with check (jsonb_typeof(state) = 'object');

do $$
begin
  alter publication supabase_realtime add table public.crocodile_rooms;
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.mafia_rooms (
  code text primary key check (code ~ '^[A-Z0-9]{5}$'),
  state jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mafia_rooms enable row level security;
grant select, insert, update on public.mafia_rooms to anon;

drop policy if exists "mafia rooms are readable" on public.mafia_rooms;
create policy "mafia rooms are readable"
  on public.mafia_rooms for select to anon using (true);

drop policy if exists "anyone can create a mafia room" on public.mafia_rooms;
create policy "anyone can create a mafia room"
  on public.mafia_rooms for insert to anon
  with check (jsonb_typeof(state) = 'object');

drop policy if exists "anyone can update a mafia room" on public.mafia_rooms;
create policy "anyone can update a mafia room"
  on public.mafia_rooms for update to anon
  using (true)
  with check (jsonb_typeof(state) = 'object');

do $$
begin
  alter publication supabase_realtime add table public.mafia_rooms;
exception
  when duplicate_object then null;
end
$$;