import { supabase } from './supabase';
import { Schedule, DoseLog, DoseLogWithCompound, Cadence } from '../types/schedule';
import { scheduleDoseReminder, cancelDoseReminder } from './notifications';
import { updateVialQuantity } from './inventory';

export async function listSchedules(userId: string): Promise<Schedule[]> {
  const { data, error } = await supabase
    .from('schedules')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function createSchedule(
  userId: string,
  params: {
    compound_id: string;
    compoundName: string;
    cadence: Cadence;
    custom_interval_days?: number;
    hour: number;
    minute: number;
  }
): Promise<Schedule> {
  const notificationId = await scheduleDoseReminder({
    compoundName: params.compoundName,
    cadence: params.cadence,
    customIntervalDays: params.custom_interval_days,
    timeOfDay: { hour: params.hour, minute: params.minute },
  });

  const timeOfDay = `${String(params.hour).padStart(2, '0')}:${String(params.minute).padStart(
    2,
    '0'
  )}:00`;

  const { data, error } = await supabase
    .from('schedules')
    .insert({
      user_id: userId,
      compound_id: params.compound_id,
      cadence: params.cadence,
      custom_interval_days: params.custom_interval_days ?? null,
      time_of_day: timeOfDay,
      notification_id: notificationId,
      active: true,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deactivateSchedule(schedule: Schedule): Promise<void> {
  if (schedule.notification_id) {
    await cancelDoseReminder(schedule.notification_id);
  }
  const { error } = await supabase
    .from('schedules')
    .update({ active: false })
    .eq('id', schedule.id);
  if (error) throw error;
}

export async function listDoseLogs(userId: string): Promise<DoseLogWithCompound[]> {
  const { data, error } = await supabase
    .from('dose_logs')
    .select('*, compound:compounds(id, name)')
    .eq('user_id', userId)
    .order('logged_at', { ascending: false });
  if (error) throw error;
  return (data as DoseLogWithCompound[]) ?? [];
}

/**
 * Logs a dose and, if a vial with a known quantity is provided, decrements
 * its remaining quantity by the logged amount. Both operations happen
 * together so inventory stays in sync with what's actually been logged.
 */
export async function logDose(
  userId: string,
  params: {
    compound_id: string;
    vial_id?: string;
    schedule_id?: string;
    amount?: number;
    unit?: string;
    injection_site?: string;
    notes?: string;
    currentVialQuantity?: number;
  }
): Promise<DoseLog> {
  const { data, error } = await supabase
    .from('dose_logs')
    .insert({
      user_id: userId,
      compound_id: params.compound_id,
      vial_id: params.vial_id ?? null,
      schedule_id: params.schedule_id ?? null,
      amount: params.amount ?? null,
      unit: params.unit ?? null,
      injection_site: params.injection_site ?? null,
      notes: params.notes ?? null,
    })
    .select()
    .single();

  if (error) throw error;

  if (
    params.vial_id &&
    params.amount !== undefined &&
    params.currentVialQuantity !== undefined
  ) {
    const newQuantity = Math.max(0, params.currentVialQuantity - params.amount);
    await updateVialQuantity(params.vial_id, newQuantity);
  }

  return data;
}
