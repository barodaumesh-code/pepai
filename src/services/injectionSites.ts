import { supabase } from './supabase';
import { INJECTION_SITES, InjectionSiteKey } from '../constants/injectionSites';

export type SiteRotationInfo = {
  site: InjectionSiteKey;
  lastUsedAt: string | null; // ISO date, or null if never used
};

/**
 * Returns every known site along with when it was last used for a given
 * compound, based purely on the user's own dose_logs history. This is a
 * simple recency rotation aid — it does not recommend dosing, only which
 * physical site has gone longest without use, to help spread injections
 * out over time as the user chooses.
 */
export async function getSiteRotationHistory(
  userId: string,
  compoundId: string
): Promise<SiteRotationInfo[]> {
  const { data, error } = await supabase
    .from('dose_logs')
    .select('injection_site, logged_at')
    .eq('user_id', userId)
    .eq('compound_id', compoundId)
    .not('injection_site', 'is', null)
    .order('logged_at', { ascending: false });

  if (error) throw error;

  const lastUsedMap = new Map<string, string>();
  for (const row of data ?? []) {
    if (row.injection_site && !lastUsedMap.has(row.injection_site)) {
      lastUsedMap.set(row.injection_site, row.logged_at);
    }
  }

  return INJECTION_SITES.map((s) => ({
    site: s.key,
    lastUsedAt: lastUsedMap.get(s.key) ?? null,
  }));
}

/**
 * Suggests the site that's gone longest without use (or has never been
 * used at all). Purely a rotation aid based on the user's own history.
 */
export function suggestNextSite(history: SiteRotationInfo[]): InjectionSiteKey {
  const neverUsed = history.find((h) => h.lastUsedAt === null);
  if (neverUsed) return neverUsed.site;

  return history.reduce((oldest, current) =>
    new Date(current.lastUsedAt!).getTime() < new Date(oldest.lastUsedAt!).getTime()
      ? current
      : oldest
  ).site;
}
