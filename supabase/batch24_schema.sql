-- Run this in your Supabase SQL Editor (Batch D7 requirement)

alter table public.user_profiles
  add column if not exists display_name text;

alter table public.user_profiles
  add column if not exists default_weight_unit text default 'kg';

alter table public.user_profiles
  add column if not exists default_dose_unit text default 'mg';
