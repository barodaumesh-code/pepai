import { supabase } from './supabase';

export type NutritionDaily = {
  user_id: string;
  entry_date: string;
  protein_g: number;
  calories: number;
  water_oz: number;
};

function todayDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getTodayNutrition(userId: string): Promise<NutritionDaily> {
  const { data, error } = await supabase
    .from('nutrition_daily')
    .select('*')
    .eq('user_id', userId)
    .eq('entry_date', todayDate())
    .maybeSingle();

  if (error) throw error;
  return data ?? { user_id: userId, entry_date: todayDate(), protein_g: 0, calories: 0, water_oz: 0 };
}

async function adjustField(userId: string, field: 'protein_g' | 'calories' | 'water_oz', delta: number): Promise<NutritionDaily> {
  const current = await getTodayNutrition(userId);
  const updated = { ...current, [field]: Math.max(0, current[field] + delta) };

  const { data, error } = await supabase
    .from('nutrition_daily')
    .upsert({ user_id: userId, entry_date: todayDate(), ...updated })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export const adjustProtein = (userId: string, deltaGrams: number) => adjustField(userId, 'protein_g', deltaGrams);
export const adjustCalories = (userId: string, deltaKcal: number) => adjustField(userId, 'calories', deltaKcal);
export const adjustWater = (userId: string, deltaOz: number) => adjustField(userId, 'water_oz', deltaOz);
