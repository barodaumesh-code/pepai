-- Run this in your Supabase SQL Editor (Batch D2 requirement)
-- Assumes all previous batch schemas have been run

create table if not exists public.protocols (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null, -- e.g. "Evening Stack"
  cadence text not null, -- 'daily' | 'every_other_day' | 'custom_days'
  custom_interval_days integer,
  time_of_day time,
  notification_id text, -- expo-notifications identifier for the single reminder covering this whole protocol
  active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.protocol_compounds (
  protocol_id uuid references public.protocols(id) on delete cascade not null,
  compound_id uuid references public.compounds(id) on delete cascade not null,
  primary key (protocol_id, compound_id)
);

alter table public.protocols enable row level security;
alter table public.protocol_compounds enable row level security;

create policy "Users manage their own protocols"
  on public.protocols for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- protocol_compounds has no user_id column directly, so its policy checks
-- ownership via the parent protocol
create policy "Users manage their own protocol_compounds"
  on public.protocol_compounds for all
  using (exists (select 1 from public.protocols p where p.id = protocol_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.protocols p where p.id = protocol_id and p.user_id = auth.uid()));
