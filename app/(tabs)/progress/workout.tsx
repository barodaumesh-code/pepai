import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import {
  listWorkoutLogs,
  logWorkout,
  daysSinceLastWorkout,
  suggestNextMuscleGroup,
  WorkoutLog,
} from '../../../src/services/workout';
import { MUSCLE_GROUPS, MuscleGroup } from '../../../src/constants/muscleGroups';

export default function Workout() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [logging, setLogging] = useState<string | null>(null);

  const load = useCallback(() => {
    if (!user) return;
    listWorkoutLogs(user.id).then(setLogs);
  }, [user]);

  useFocusEffect(load);

  const days = daysSinceLastWorkout(logs);
  const suggested = suggestNextMuscleGroup(logs);

  async function handleLog(group: MuscleGroup) {
    if (!user) return;
    setLogging(group);
    try {
      await logWorkout(user.id, group);
      load();
    } catch (err: any) {
      Alert.alert('Failed to log', err.message ?? 'Something went wrong');
    } finally {
      setLogging(null);
    }
  }

  return (
    <ScrollView style={{ backgroundColor: theme.colors.background }} contentContainerStyle={styles.container}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Workout Tracker
      </Text>

      <View style={[styles.statsCard, theme.shadow]}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.extrabold, fontSize: 26 }}>
            {days ?? '—'}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold }}>
            DAYS SINCE LAST WORKOUT
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 15 }}>
            {suggested}
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold }}>
            NEXT FOCUS
          </Text>
        </View>
      </View>

      <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontFamily: theme.fonts.semibold }}>
        Tap a muscle group to log today's workout. Suggestion is based on which group has gone
        longest without a logged session — not a training program.
      </Text>

      <View style={styles.groupGrid}>
        {MUSCLE_GROUPS.map((group) => (
          <Pressable
            key={group}
            style={[
              styles.groupCard,
              theme.shadow,
              group === suggested && { borderWidth: 2, borderColor: theme.colors.primary },
            ]}
            onPress={() => handleLog(group)}
            disabled={logging === group}
          >
            <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 13 }}>
              {logging === group ? 'Logging...' : group}
            </Text>
          </Pressable>
        ))}
      </View>

      {logs.length > 0 && (
        <>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>
            RECENT SESSIONS
          </Text>
          {logs.slice(0, 5).map((l) => (
            <View key={l.id} style={[styles.logRow, theme.shadow]}>
              <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 13 }}>
                {l.muscle_group}
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.semibold }}>
                {new Date(l.logged_at).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingTop: 20, paddingBottom: 40, gap: 12 },
  title: { fontSize: 19 },
  statsCard: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 18, padding: 16 },
  groupGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  groupCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sectionLabel: { fontSize: 10.5, letterSpacing: 0.6, marginTop: 8 },
  logRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
  },
});
