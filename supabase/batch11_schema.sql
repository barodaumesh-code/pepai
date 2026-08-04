-- Run this in your Supabase SQL Editor (Batch 11 requirement)
-- Tracks monthly AI chat message counts for the free-tier limit (5/month)

create table if not exists public.chat_usage (
  user_id uuid references auth.users(id) on delete cascade primary key,
  message_count integer default 0,
  period_start date default date_trunc('month', now())::date
);

alter table public.chat_usage enable row level security;

create policy "Users manage their own chat usage"
  on public.chat_usage for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Atomically increments the counter, resetting it if we've rolled into
-- a new month. Called from the client before sending a message.
create or replace function public.increment_chat_usage(p_user_id uuid)
returns integer
language plpgsql
security definer
as $$
declare
  current_count integer;
  current_period date;
  this_month date := date_trunc('month', now())::date;
begin
  insert into public.chat_usage (user_id, message_count, period_start)
  values (p_user_id, 0, this_month)
  on conflict (user_id) do nothing;

  select message_count, period_start into current_count, current_period
  from public.chat_usage where user_id = p_user_id;

  if current_period < this_month then
    update public.chat_usage
    set message_count = 1, period_start = this_month
    where user_id = p_user_id;
    return 1;
  else
    update public.chat_usage
    set message_count = message_count + 1
    where user_id = p_user_id
    returning message_count into current_count;
    return current_count;
  end if;
end;
$$;
