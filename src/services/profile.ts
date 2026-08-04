import { supabase } from './supabase';

export type UserProfile = {
  id: string;
  display_name: string | null;
  default_weight_unit: 'kg' | 'lb';
  default_dose_unit: 'mg' | 'mcg';
};

export async function getProfile(userId: string): Promise<UserProfile | null> {
  const { data, error } = await supabase.from('user_profiles').select('*').eq('id', userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'display_name' | 'default_weight_unit' | 'default_dose_unit'>>
): Promise<void> {
  const { error } = await supabase.from('user_profiles').upsert({ id: userId, ...updates });
  if (error) throw error;
}
