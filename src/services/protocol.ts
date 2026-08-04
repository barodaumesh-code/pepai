import { supabase } from './supabase';
import { Protocol, ProtocolWithCompounds } from '../types/protocol';
import { Cadence } from '../types/schedule';
import { scheduleDoseReminder, cancelDoseReminder } from './notifications';
import { logDose } from './schedule';
import { listVialsWithCompound } from './inventory';

export async function listProtocols(userId: string): Promise<ProtocolWithCompounds[]> {
  const { data, error } = await supabase
    .from('protocols')
    .select('*, protocol_compounds(compound:compounds(*))')
    .eq('user_id', userId)
    .eq('active', true)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    ...row,
    compounds: (row.protocol_compounds ?? []).map((pc: any) => pc.compound),
  }));
}

export async function createProtocol(
  userId: string,
  params: {
    name: string;
    compoundIds: string[];
    cadence: Cadence;
    custom_interval_days?: number;
    hour: number;
    minute: number;
  }
): Promise<Protocol> {
  const notificationId = await scheduleDoseReminder({
    compoundName: params.name,
    cadence: params.cadence,
    customIntervalDays: params.custom_interval_days,
    timeOfDay: { hour: params.hour, minute: params.minute },
  });

  const timeOfDay = `${String(params.hour).padStart(2, '0')}:${String(params.minute).padStart(2, '0')}:00`;

  const { data: protocol, error } = await supabase
    .from('protocols')
    .insert({
      user_id: userId,
      name: params.name,
      cadence: params.cadence,
      custom_interval_days: params.custom_interval_days ?? null,
      time_of_day: timeOfDay,
      notification_id: notificationId,
      active: true,
    })
    .select()
    .single();

  if (error) throw error;

  if (params.compoundIds.length > 0) {
    const { error: linkError } = await supabase
      .from('protocol_compounds')
      .insert(params.compoundIds.map((compound_id) => ({ protocol_id: protocol.id, compound_id })));
    if (linkError) throw linkError;
  }

  return protocol;
}

export async function deactivateProtocol(protocol: Protocol): Promise<void> {
  if (protocol.notification_id) {
    await cancelDoseReminder(protocol.notification_id);
  }
  const { error } = await supabase.from('protocols').update({ active: false }).eq('id', protocol.id);
  if (error) throw error;
}

/**
 * Logs one dose for every compound in the protocol, in a single action —
 * matching the "one-tap log the whole stack" pattern from the reference
 * app. For each compound, uses that compound's most recently created
 * vial (if any) and its stated concentration/unit; amount is left blank
 * (null) since a per-compound amount isn't collected in this quick-log
 * flow — users who want to log a specific amount per compound can still
 * use the regular single-compound Log Dose screen instead.
 */
export async function logProtocolDoses(userId: string, protocol: ProtocolWithCompounds): Promise<number> {
  const allVials = await listVialsWithCompound(userId);
  let loggedCount = 0;

  for (const compound of protocol.compounds) {
    const vial = allVials.find((v) => v.compound_id === compound.id);
    if (!vial) continue; // no vial on hand for this compound — skip rather than guess

    await logDose(userId, {
      compound_id: compound.id,
      vial_id: vial.id,
      unit: vial.concentration_unit ?? undefined,
      currentVialQuantity: vial.quantity_remaining ?? undefined,
    });
    loggedCount += 1;
  }

  return loggedCount;
}
