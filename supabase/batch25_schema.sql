-- Run this in your Supabase SQL Editor (Batch E2 requirement)
-- Realtime is OFF by default per table in Supabase — without this, the
-- app's live-sync subscriptions will silently do nothing (no error,
-- just no updates). This is what actually makes changes on one device
-- show up instantly on another.

alter publication supabase_realtime add table public.compounds;
alter publication supabase_realtime add table public.vials;
alter publication supabase_realtime add table public.dose_logs;
alter publication supabase_realtime add table public.protocols;
alter publication supabase_realtime add table public.weight_entries;
alter publication supabase_realtime add table public.symptom_logs;
alter publication supabase_realtime add table public.nutrition_daily;
alter publication supabase_realtime add table public.workout_logs;

-- Note: if any of these tables were already added to the publication
-- previously (e.g. via the Supabase dashboard UI), this will error on
-- that specific line ("already member of publication") — safe to just
-- delete that one line and re-run the rest.
