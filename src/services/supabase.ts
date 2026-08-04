import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { brandConfig } from '../theme/brand.config';

export const supabase = createClient(
  brandConfig.supabaseUrl,
  brandConfig.supabaseAnonKey,
  {
    auth: {
      storage: AsyncStorage, // REQUIRED on React Native — without this, sessions never persist between app launches, forcing sign-up every time
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  }
);
