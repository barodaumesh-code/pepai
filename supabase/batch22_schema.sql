-- Run this in your Supabase SQL Editor (Batch D5 requirement)

create table if not exists public.nutrition_daily (
  user_id uuid references auth.users(id) on delete cascade not null,
  entry_date date not null default current_date,
  protein_g numeric default 0,
  calories numeric default 0,
  water_oz numeric default 0,
  primary key (user_id, entry_date)
);

alter table public.nutrition_daily enable row level security;

create policy "Users manage their own nutrition entries"
  on public.nutrition_daily for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
