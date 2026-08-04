export type Cadence = 'daily' | 'every_other_day' | 'custom_days';

export type Schedule = {
  id: string;
  user_id: string;
  compound_id: string;
  cadence: Cadence;
  custom_interval_days: number | null;
  time_of_day: string | null; // 'HH:mm:ss'
  notification_id: string | null;
  active: boolean;
  created_at: string;
};

export type DoseLog = {
  id: string;
  user_id: string;
  vial_id: string | null;
  compound_id: string;
  schedule_id: string | null;
  amount: number | null;
  unit: string | null;
  injection_site: string | null;
  logged_at: string;
  notes: string | null;
};

export type DoseLogWithCompound = DoseLog & {
  compound: { id: string; name: string };
};
