import { supabase } from './supabase';

/**
 * Builds a short, factual summary of the user's own recently-logged data
 * (compounds tracked, most recent dose, weight trend) so the AI chat can
 * reference real context instead of answering generically. This is
 * DESCRIPTIVE ONLY — it hands Claude facts the user already entered
 * themselves, never a dosing suggestion or interpretation. The chat
 * system prompt (in the Edge Function) still explicitly forbids giving
 * dosing advice regardless of what context is present.
 */
export async function buildUserContext(userId: string): Promise<string> {
  const [compoundsRes, doseRes, weightRes] = await Promise.all([
    supabase.from('compounds').select('name').eq('user_id', userId).limit(10),
    supabase
      .from('dose_logs')
      .select('logged_at, amount, unit, compound:compounds(name)')
      .eq('user_id', userId)
      .order('logged_at', { ascending: false })
      .limit(1),
    supabase
      .from('weight_entries')
      .select('weight_value, weight_unit, recorded_at')
      .eq('user_id', userId)
      .order('recorded_at', { ascending: false })
      .limit(2),
  ]);

  const compoundNames = (compoundsRes.data ?? []).map((c: any) => c.name).join(', ');
  const lastDose = doseRes.data?.[0] as any;
  const weights = weightRes.data ?? [];

  const parts: string[] = [];
  if (compoundNames) parts.push(`Compounds tracked: ${compoundNames}.`);
  if (lastDose) {
    parts.push(
      `Most recent logged dose: ${lastDose.compound?.name ?? 'a compound'}, ${lastDose.amount ?? '—'} ${lastDose.unit ?? ''} on ${new Date(lastDose.logged_at).toLocaleDateString()}.`
    );
  }
  if (weights.length >= 2) {
    const delta = weights[0].weight_value - weights[1].weight_value;
    parts.push(
      `Recent weight change: ${delta > 0 ? '+' : ''}${delta.toFixed(1)}${weights[0].weight_unit} between last two entries.`
    );
  }

  return parts.join(' ');
}
