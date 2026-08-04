import { supabase } from './supabase';
import { SleepEntry } from '../types/sleep';

export async function listSleepEntries(userId: string): Promise<SleepEntry[]> {
  const { data, error } = await supabase
    .from('sleep_entries')
    .select('*')
    .eq('user_id', userId)
    .order('bedtime', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addSleepEntry(
  userId: string,
  input: { bedtime: string; wake_time: string; quality?: number; source?: 'manual' | 'healthkit' }
): Promise<SleepEntry> {
  const { data, error } = await supabase
    .from('sleep_entries')
    .insert({ user_id: userId, source: 'manual', ...input })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSleepEntry(id: string): Promise<void> {
  const { error } = await supabase.from('sleep_entries').delete().eq('id', id);
  if (error) throw error;
}

/**
 * Bulk-imports sleep samples pulled from HealthKit. Dedupes against
 * existing 'healthkit' source entries with the same bedtime to avoid
 * re-inserting the same night twice on repeated syncs.
 */
export async function importHealthKitSleepSamples(
  userId: string,
  samples: { bedtime: string; wake_time: string }[]
): Promise<number> {
  if (samples.length === 0) return 0;

  const existing = await supabase
    .from('sleep_entries')
    .select('bedtime')
    .eq('user_id', userId)
    .eq('source', 'healthkit');

  const existingBedtimes = new Set((existing.data ?? []).map((e) => e.bedtime));
  const newSamples = samples.filter((s) => !existingBedtimes.has(s.bedtime));

  if (newSamples.length === 0) return 0;

  const { error } = await supabase.from('sleep_entries').insert(
    newSamples.map((s) => ({
      user_id: userId,
      bedtime: s.bedtime,
      wake_time: s.wake_time,
      source: 'healthkit',
    }))
  );
  if (error) throw error;
  return newSamples.length;
}
