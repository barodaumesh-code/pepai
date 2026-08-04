export type SleepEntry = {
  id: string;
  user_id: string;
  bedtime: string;
  wake_time: string;
  quality: number | null;
  source: 'manual' | 'healthkit';
  created_at: string;
};

export function sleepDurationHours(entry: Pick<SleepEntry, 'bedtime' | 'wake_time'>): number {
  const ms = new Date(entry.wake_time).getTime() - new Date(entry.bedtime).getTime();
  return Math.max(0, ms / (1000 * 60 * 60));
}
