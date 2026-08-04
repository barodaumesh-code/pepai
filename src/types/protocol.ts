import { Cadence } from './schedule';
import { Compound } from './inventory';

export type Protocol = {
  id: string;
  user_id: string;
  name: string;
  cadence: Cadence;
  custom_interval_days: number | null;
  time_of_day: string | null;
  notification_id: string | null;
  active: boolean;
  created_at: string;
};

export type ProtocolWithCompounds = Protocol & {
  compounds: Compound[];
};
