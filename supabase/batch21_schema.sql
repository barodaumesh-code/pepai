-- Run this in your Supabase SQL Editor (Batch D3 requirement)

alter table public.compounds
  add column if not exists display_order integer default 0;

-- Backfill existing rows with an order matching their current creation order,
-- so nothing appears unordered after this migration
with ordered as (
  select id, row_number() over (partition by user_id order by created_at asc) as rn
  from public.compounds
)
update public.compounds c
set display_order = ordered.rn
from ordered
where c.id = ordered.id;
