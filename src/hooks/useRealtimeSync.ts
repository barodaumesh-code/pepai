import { useEffect, useRef } from 'react';
import { supabase } from '../services/supabase';

/**
 * Subscribes to live Postgres changes (insert/update/delete) on a given
 * table, filtered to the current user's rows, and calls `onChange`
 * whenever something changes — from ANY device or platform (web, iOS,
 * or another session). This is what makes "one shared database" actually
 * feel like one connected app instead of two apps that happen to read
 * the same data on a delay: log a dose on web, and it shows up on the
 * iOS app immediately, without switching screens or reloading.
 *
 * Usage: useRealtimeSync('dose_logs', userId, () => reloadMyData())
 */
export function useRealtimeSync(table: string, userId: string | undefined, onChange: () => void) {
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange; // always call the latest closure, avoid stale-callback bugs

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`realtime:${table}:${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter: `user_id=eq.${userId}`,
        },
        () => onChangeRef.current()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, userId]);
}
