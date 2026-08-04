export type CompoundCategory =
  | 'Metabolic'
  | 'Recovery'
  | 'Growth Hormone'
  | 'Anti-Aging'
  | 'Cognitive';

export type CatalogCompound = {
  name: string;
  category: CompoundCategory;
};

/**
 * A starter catalog of commonly-tracked compounds, by name and category
 * only — no dosing amounts, no "typical protocol" defaults. This is
 * purely so users can search/pick a name instead of typing it manually;
 * every actual number (concentration, dose, schedule) still comes from
 * the user on the next screen, same as before.
 */
export const COMPOUND_CATALOG: CatalogCompound[] = [
  { name: 'Retatrutide', category: 'Metabolic' },
  { name: 'Tirzepatide', category: 'Metabolic' },
  { name: 'Semaglutide', category: 'Metabolic' },
  { name: 'MOTS-c', category: 'Metabolic' },
  { name: 'BPC-157', category: 'Recovery' },
  { name: 'TB-500', category: 'Recovery' },
  { name: 'Syn-Coll', category: 'Recovery' },
  { name: 'Tesamorelin', category: 'Growth Hormone' },
  { name: 'Ipamorelin', category: 'Growth Hormone' },
  { name: 'CJC-1295', category: 'Growth Hormone' },
  { name: 'GHK-Cu', category: 'Anti-Aging' },
  { name: 'NAD+ (Nicotinamide Adenine Dinucleotide)', category: 'Anti-Aging' },
  { name: 'Epithalon', category: 'Anti-Aging' },
  { name: 'Thymosin Alpha-1', category: 'Recovery' },
  { name: 'Selank', category: 'Cognitive' },
  { name: 'Semax', category: 'Cognitive' },
];

export const COMPOUND_CATEGORIES: CompoundCategory[] = [
  'Metabolic',
  'Recovery',
  'Growth Hormone',
  'Anti-Aging',
  'Cognitive',
];
