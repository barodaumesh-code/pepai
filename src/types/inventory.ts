export type Compound = {
  id: string;
  user_id: string;
  name: string;
  category: string | null;
  notes: string | null;
  display_order: number;
  created_at: string;
};

export type Vial = {
  id: string;
  compound_id: string;
  user_id: string;
  concentration_value: number | null;
  concentration_unit: string | null;
  quantity_remaining: number | null;
  expiration_date: string | null;
  photo_url: string | null;
  created_at: string;
};

export type VialWithCompound = Vial & {
  compound: Compound;
};
