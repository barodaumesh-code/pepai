import { supabase } from './supabase';
import { WeightEntry, SymptomLog, WeightUnit } from '../types/progress';

export async function listWeightEntries(userId: string): Promise<WeightEntry[]> {
  const { data, error } = await supabase
    .from('weight_entries')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: true });
  if (error) throw error;
  return data ?? [];
}

export async function addWeightEntry(
  userId: string,
  weightValue: number,
  weightUnit: WeightUnit
): Promise<WeightEntry> {
  const { data, error } = await supabase
    .from('weight_entries')
    .insert({ user_id: userId, weight_value: weightValue, weight_unit: weightUnit })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteWeightEntry(id: string): Promise<void> {
  const { error } = await supabase.from('weight_entries').delete().eq('id', id);
  if (error) throw error;
}

export async function listSymptomLogs(userId: string): Promise<SymptomLog[]> {
  const { data, error } = await supabase
    .from('symptom_logs')
    .select('*')
    .eq('user_id', userId)
    .order('recorded_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function addSymptomLog(
  userId: string,
  input: { symptom: string; severity: number; compound_id?: string; notes?: string }
): Promise<SymptomLog> {
  const { data, error } = await supabase
    .from('symptom_logs')
    .insert({ user_id: userId, ...input })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteSymptomLog(id: string): Promise<void> {
  const { error } = await supabase.from('symptom_logs').delete().eq('id', id);
  if (error) throw error;
}
