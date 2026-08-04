import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listSchedules, deactivateSchedule } from '../../../src/services/schedule';
import { listCompounds } from '../../../src/services/inventory';
import { Schedule } from '../../../src/types/schedule';
import { Compound } from '../../../src/types/inventory';

export default function Schedules() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [compounds, setCompounds] = useState<Compound[]>([]);

  async function load() {
    if (!user) return;
    const [s, c] = await Promise.all([listSchedules(user.id), listCompounds(user.id)]);
    setSchedules(s.filter((sc) => sc.active));
    setCompounds(c);
  }

  useEffect(() => {
    load();
  }, [user]);

  function compoundName(compoundId: string) {
    return compounds.find((c) => c.id === compoundId)?.name ?? 'Unknown';
  }

  async function handleDeactivate(schedule: Schedule) {
    Alert.alert('Turn off this reminder?', '', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Turn off',
        style: 'destructive',
        onPress: async () => {
          await deactivateSchedule(schedule);
          load();
        },
      },
    ]);
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 10 }}
        ListEmptyComponent={
          <Text style={{ color: theme.colors.textMuted, textAlign: 'center', marginTop: 40, fontFamily: theme.fonts.semibold }}>
            No reminders set up yet.
          </Text>
        }
        renderItem={({ item }) => (
          <Pressable style={[styles.card, theme.shadow]} onLongPress={() => handleDeactivate(item)}>
            <View style={[styles.cardIcon, { backgroundColor: '#EAF7F1' }]}>
              <Feather name="bell" size={16} color={theme.colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.compoundName, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
                {compoundName(item.compound_id)}
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 11, fontFamily: theme.fonts.bold, marginTop: 2 }}>
                {item.cadence === 'daily'
                  ? 'EVERY DAY'
                  : item.cadence === 'every_other_day'
                  ? 'EVERY OTHER DAY'
                  : `EVERY ${item.custom_interval_days} DAYS`}{' '}
                AT {item.time_of_day?.slice(0, 5)}
              </Text>
              <Text style={{ color: theme.colors.textMuted, fontSize: 10, marginTop: 4, fontFamily: theme.fonts.semibold }}>
                Long-press to turn off
              </Text>
            </View>
          </Pressable>
        )}
      />

      <Pressable
        style={[styles.fab, { backgroundColor: theme.colors.ink }]}
        onPress={() => router.push('/(tabs)/log/create-schedule')}
      >
        <Feather name="plus" size={15} color="#fff" />
        <Text style={[styles.fabText, { fontFamily: theme.fonts.extrabold }]}>New Reminder</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 14, borderRadius: 16 },
  cardIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  compoundName: { fontSize: 14 },
  fab: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 6,
  },
  fabText: { color: '#fff', fontSize: 14 },
});
