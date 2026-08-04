import { View, Text, StyleSheet, Pressable, Alert, TextInput, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listCompounds } from '../../../src/services/inventory';
import { createSchedule } from '../../../src/services/schedule';
import { requestNotificationPermission } from '../../../src/services/notifications';
import { listSchedules } from '../../../src/services/schedule';
import { useEntitlementStore } from '../../../src/services/purchases';
import { Compound } from '../../../src/types/inventory';
import { Cadence } from '../../../src/types/schedule';

const CADENCE_OPTIONS: { label: string; value: Cadence }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Every other day', value: 'every_other_day' },
  { label: 'Custom interval', value: 'custom_days' },
];

export default function CreateSchedule() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const { preselectCompoundId, fromAddVial } = useLocalSearchParams<{
    preselectCompoundId?: string;
    fromAddVial?: string;
  }>();
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [selectedCompound, setSelectedCompound] = useState<Compound | null>(null);
  const [cadence, setCadence] = useState<Cadence>('daily');
  const [customDays, setCustomDays] = useState('3');
  const [hour, setHour] = useState('8');
  const [minute, setMinute] = useState('00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    listCompounds(user.id).then((list) => {
      setCompounds(list);
      if (preselectCompoundId) {
        const match = list.find((c) => c.id === preselectCompoundId);
        if (match) setSelectedCompound(match);
      }
    });
  }, [user, preselectCompoundId]);

  async function handleCreate() {
    if (!user || !selectedCompound) {
      Alert.alert('Pick a compound', 'Choose which compound this reminder is for.');
      return;
    }

    if (!useEntitlementStore.getState().isPro) {
      const existing = await listSchedules(user.id);
      const activeCount = existing.filter((s) => s.active).length;
      if (activeCount >= 1) {
        Alert.alert(
          'Free plan limit',
          'The free plan includes 1 active reminder. Upgrade for unlimited reminders.',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'See plans', onPress: () => router.push('/paywall') },
          ]
        );
        return;
      }
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert(
        'Notifications disabled',
        'Enable notifications in Settings to receive dose reminders. You can still create the schedule without them.'
      );
    }

    setSaving(true);
    try {
      await createSchedule(user.id, {
        compound_id: selectedCompound.id,
        compoundName: selectedCompound.name,
        cadence,
        custom_interval_days: cadence === 'custom_days' ? Number(customDays) : undefined,
        hour: Number(hour),
        minute: Number(minute),
      });
      router.replace(fromAddVial ? '/(tabs)/inventory' : '/(tabs)/log/schedules');
    } catch (err: any) {
      Alert.alert('Failed to create reminder', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        {fromAddVial ? 'Set a reminder?' : 'New reminder'}
      </Text>
      {fromAddVial && (
        <Text style={{ color: theme.colors.textMuted, fontSize: 12.5, marginTop: -6, fontFamily: theme.fonts.semibold }}>
          Optional — set a reminder for this compound now, or skip and add one later from the Log
          tab.
        </Text>
      )}

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        COMPOUND
      </Text>
      {compounds.map((c) => (
        <Pressable
          key={c.id}
          style={[
            styles.option,
            theme.shadow,
            selectedCompound?.id === c.id && { borderWidth: 2, borderColor: theme.colors.primary },
          ]}
          onPress={() => setSelectedCompound(c)}
        >
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold }}>{c.name}</Text>
        </Pressable>
      ))}

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        FREQUENCY
      </Text>
      {CADENCE_OPTIONS.map((opt) => (
        <Pressable
          key={opt.value}
          style={[
            styles.option,
            theme.shadow,
            cadence === opt.value && { borderWidth: 2, borderColor: theme.colors.primary },
          ]}
          onPress={() => setCadence(opt.value)}
        >
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold }}>{opt.label}</Text>
        </Pressable>
      ))}

      {cadence === 'custom_days' && (
        <TextInput
          placeholder="Every how many days?"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="number-pad"
          value={customDays}
          onChangeText={setCustomDays}
          style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
        />
      )}

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        REMINDER TIME
      </Text>
      <View style={styles.row}>
        <TextInput
          placeholder="Hour (0-23)"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="number-pad"
          value={hour}
          onChangeText={setHour}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
        <TextInput
          placeholder="Minute"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="number-pad"
          value={minute}
          onChangeText={setMinute}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
      </View>

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleCreate}
        disabled={saving}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {saving ? 'Saving...' : 'Create Reminder'}
        </Text>
      </Pressable>

      {fromAddVial && (
        <Pressable
          style={{ paddingVertical: 12 }}
          onPress={() => router.replace('/(tabs)/inventory')}
        >
          <Text style={{ color: theme.colors.textMuted, textAlign: 'center', fontFamily: theme.fonts.semibold }}>
            Skip for now
          </Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10, paddingTop: 20, paddingBottom: 40 },
  title: { fontSize: 19, marginBottom: 6 },
  label: { fontSize: 10.5, marginTop: 12, letterSpacing: 0.4 },
  option: { backgroundColor: '#fff', borderRadius: 14, padding: 14 },
  row: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 16 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
