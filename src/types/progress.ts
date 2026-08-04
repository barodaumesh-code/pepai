export type WeightUnit = 'kg' | 'lb';

export type WeightEntry = {
  id: string;
  user_id: string;
  weight_value: number;
  weight_unit: WeightUnit;
  recorded_at: string;
};

export type SymptomLog = {
  id: string;
  user_id: string;
  compound_id: string | null;
  symptom: string;
  severity: number; // 1-5
  notes: string | null;
  recorded_at: string;
};
