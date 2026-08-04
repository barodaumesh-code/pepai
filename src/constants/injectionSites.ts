export type InjectionSiteKey =
  | 'abdomen_left'
  | 'abdomen_right'
  | 'thigh_left'
  | 'thigh_right'
  | 'arm_left'
  | 'arm_right'
  | 'glute_left'
  | 'glute_right';

export const INJECTION_SITES: { key: InjectionSiteKey; label: string }[] = [
  { key: 'abdomen_left', label: 'Abdomen (left)' },
  { key: 'abdomen_right', label: 'Abdomen (right)' },
  { key: 'thigh_left', label: 'Thigh (left)' },
  { key: 'thigh_right', label: 'Thigh (right)' },
  { key: 'arm_left', label: 'Upper arm (left)' },
  { key: 'arm_right', label: 'Upper arm (right)' },
  { key: 'glute_left', label: 'Glute (left)' },
  { key: 'glute_right', label: 'Glute (right)' },
];

export function siteLabel(key: string | null | undefined): string {
  return INJECTION_SITES.find((s) => s.key === key)?.label ?? '—';
}
