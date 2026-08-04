import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

type AuthState = {
  session: Session | null;
  user: User | null;
  initializing: boolean;
  hasAcceptedDisclaimer: boolean;
  setSession: (session: Session | null) => void;
  setInitializing: (v: boolean) => void;
  setAcceptedDisclaimer: (v: boolean) => void;
  signOut: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  initializing: true,
  hasAcceptedDisclaimer: false,
  setSession: (session) => set({ session, user: session?.user ?? null }),
  setInitializing: (v) => set({ initializing: v }),
  setAcceptedDisclaimer: (v) => set({ hasAcceptedDisclaimer: v }),
  signOut: async () => {
    await supabase.auth.signOut();
    set({ session: null, user: null });
  },
}));

// Call once at app startup to hydrate + subscribe to auth changes
export function initAuthListener() {
  supabase.auth.getSession().then(({ data: { session } }) => {
    useAuthStore.getState().setSession(session);
    useAuthStore.getState().setInitializing(false);
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    useAuthStore.getState().setSession(session);
  });
}
