import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listSleepEntries, importHealthKitSleepSamples } from '../../../src/services/sleep';
import { requestHealthKitPermissions, fetchRecentSleepSamples } from '../../../src/services/healthkit';
import { SleepEntry, sleepDurationHours } from '../../../src/types/sleep';

export default function Sleep() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [entries, setEntries] = useState<SleepEntry[]>([]);
  const [syncing, setSyncing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    const data = await listSleepEntries(user.id);
    setEntries(data.slice(-14)); // last 14 nights for the chart
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function handleHealthKitSync() {
    if (!user) return;
    setSyncing(true);
    try {
      const granted = await requestHealthKitPermissions();
      if (!granted) {
        Alert.alert(
          'Health data unavailable',
          'HealthKit sync needs a custom dev client build (not Expo Go) and Health access on a real iOS device.'
        );
        return;
      }
      const samples = await fetchRecentSleepSamples(14);
      const imported = await importHealthKitSleepSamples(user.id, samples);
      Alert.alert('Synced', `Imported ${imported} new night(s) from Health.`);
      load();
    } catch (err: any) {
      Alert.alert('Sync failed', err.message ?? 'Something went wrong');
    } finally {
      setSyncing(false);
    }
  }

  const durations = entries.map((e) => sleepDurationHours(e));
  const max = durations.length ? Math.max(...durations, 8) : 8;

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.pageTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Sleep
      </Text>

      <View style={styles.actionsRow}>
        <Pressable
          style={[styles.actionButton, { backgroundColor: theme.colors.ink }]}
          onPress={() => router.push('/(tabs)/progress/log-sleep')}
        >
          <Feather name="plus" size={13} color="#fff" />
          <Text style={[styles.actionText, { fontFamily: theme.fonts.bold }]}>Log Sleep</Text>
        </Pressable>
        <Pressable
          style={[styles.actionButton, { backgroundColor: '#fff' }, theme.shadow]}
          onPress={handleHealthKitSync}
          disabled={syncing}
        >
          <Feather name="refresh-cw" size={13} color={theme.colors.ink} />
          <Text style={[styles.actionText, { color: theme.colors.ink, fontFamily: theme.fonts.bold }]}>
            {syncing ? 'Syncing...' : 'Sync Health'}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.chartCard, theme.shadow]}>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>
          LAST {entries.length} NIGHTS
        </Text>

        {durations.length >= 2 ? (
          <View style={styles.chartArea}>
            {durations.map((d, i) => (
              <View key={i} style={styles.chartBarWrap}>
                <View
                  style={[
                    styles.chartBar,
                    { height: `${Math.max(8, (d / max) * 100)}%`, backgroundColor: theme.colors.secondary },
                  ]}
                />
              </View>
            ))}
          </View>
        ) : (
          <Text style={{ color: theme.colors.textMuted, paddingVertical: 20, textAlign: 'center', fontFamily: theme.fonts.semibold }}>
            Log at least 2 nights (or sync Health) to see the chart.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 12 },
  pageTitle: { fontSize: 19, marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 10 },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 16,
  },
  actionText: { color: '#fff', fontSize: 12.5 },
  chartCard: { backgroundColor: '#fff', borderRadius: 20, padding: 16 },
  sectionLabel: { fontSize: 10.5, letterSpacing: 0.7 },
  chartArea: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 100, marginTop: 10 },
  chartBarWrap: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  chartBar: { width: '100%', borderRadius: 4 },
});
