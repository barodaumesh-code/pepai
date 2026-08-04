import { supabase } from './supabase';
import { MUSCLE_GROUPS, MuscleGroup } from '../constants/muscleGroups';

export type WorkoutLog = {
  id: string;
  user_id: string;
  muscle_group: string;
  logged_at: string;
};

export async function listWorkoutLogs(userId: string): Promise<WorkoutLog[]> {
  const { data, error } = await supabase
    .from('workout_logs')
    .select('*')
    .eq('user_id', userId)
    .order('logged_at', { ascending: false })
    .limit(50);
  if (error) throw error;
  return data ?? [];
}

export async function logWorkout(userId: string, muscleGroup: MuscleGroup): Promise<void> {
  const { error } = await supabase.from('workout_logs').insert({ user_id: userId, muscle_group: muscleGroup });
  if (error) throw error;
}

export function daysSinceLastWorkout(logs: WorkoutLog[]): number | null {
  if (logs.length === 0) return null;
  return Math.floor((Date.now() - new Date(logs[0].logged_at).getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Same recency-rotation logic used for injection sites (Batch 5) —
 * whichever muscle group has gone longest without a logged workout
 * (or was never logged) is suggested next. A rotation aid based on the
 * user's own history, not a training program recommendation.
 */
export function suggestNextMuscleGroup(logs: WorkoutLog[]): MuscleGroup {
  const lastUsedMap = new Map<string, string>();
  for (const log of logs) {
    if (!lastUsedMap.has(log.muscle_group)) {
      lastUsedMap.set(log.muscle_group, log.logged_at);
    }
  }

  const neverLogged = MUSCLE_GROUPS.find((g) => !lastUsedMap.has(g));
  if (neverLogged) return neverLogged;

  return MUSCLE_GROUPS.reduce((oldest, current) => {
    const oldestDate = new Date(lastUsedMap.get(oldest)!).getTime();
    const currentDate = new Date(lastUsedMap.get(current)!).getTime();
    return currentDate < oldestDate ? current : oldest;
  });
}
