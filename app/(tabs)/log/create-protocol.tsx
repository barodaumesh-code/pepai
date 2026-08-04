import { View, Text, StyleSheet, Pressable, Alert, TextInput, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { listCompounds } from '../../../src/services/inventory';
import { createProtocol } from '../../../src/services/protocol';
import { requestNotificationPermission } from '../../../src/services/notifications';
import { Compound } from '../../../src/types/inventory';
import { Cadence } from '../../../src/types/schedule';

const CADENCE_OPTIONS: { label: string; value: Cadence }[] = [
  { label: 'Daily', value: 'daily' },
  { label: 'Every other day', value: 'every_other_day' },
  { label: 'Custom interval', value: 'custom_days' },
];

export default function CreateProtocol() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [cadence, setCadence] = useState<Cadence>('daily');
  const [customDays, setCustomDays] = useState('3');
  const [hour, setHour] = useState('8');
  const [minute, setMinute] = useState('00');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    listCompounds(user.id).then(setCompounds);
  }, [user]);

  function toggleCompound(id: string) {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function handleCreate() {
    if (!user) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Give this stack a name, e.g. "Evening Stack".');
      return;
    }
    if (selectedIds.length === 0) {
      Alert.alert('Pick at least one compound', 'Select which compounds belong to this stack.');
      return;
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      Alert.alert(
        'Notifications disabled',
        'Enable notifications in Settings to get reminders for this stack. You can still create it without them.'
      );
    }

    setSaving(true);
    try {
      await createProtocol(user.id, {
        name: name.trim(),
        compoundIds: selectedIds,
        cadence,
        custom_interval_days: cadence === 'custom_days' ? Number(customDays) : undefined,
        hour: Number(hour),
        minute: Number(minute),
      });
      router.replace('/(tabs)/log');
    } catch (err: any) {
      Alert.alert('Failed to create stack', err.message ?? 'Something went wrong');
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
        New protocol
      </Text>
      <Text style={{ color: theme.colors.textMuted, fontSize: 12.5, marginTop: -6, fontFamily: theme.fonts.semibold }}>
        Group a few compounds under one name and one reminder — e.g. "Evening Stack."
      </Text>

      <TextInput
        placeholder="Stack name (e.g. Evening Stack)"
        placeholderTextColor={theme.colors.textMuted}
        value={name}
        onChangeText={setName}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        COMPOUNDS IN THIS STACK
      </Text>
      {compounds.length === 0 ? (
        <Text style={{ color: theme.colors.textMuted, fontSize: 12.5, fontFamily: theme.fonts.semibold }}>
          No compounds yet — add one from Inventory first.
        </Text>
      ) : (
        compounds.map((c) => {
          const selected = selectedIds.includes(c.id);
          return (
            <Pressable
              key={c.id}
              style={[styles.option, theme.shadow, selected && { borderWidth: 2, borderColor: theme.colors.primary }]}
              onPress={() => toggleCompound(c.id)}
            >
              <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, flex: 1 }}>{c.name}</Text>
              <View
                style={[
                  styles.checkCircle,
                  selected ? { backgroundColor: theme.colors.primary } : { backgroundColor: '#fff' },
                ]}
              >
                {selected && <Feather name="check" size={13} color="#093225" />}
              </View>
            </Pressable>
          );
        })
      )}

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        FREQUENCY
      </Text>
      {CADENCE_OPTIONS.map((opt) => (
        <Pressable
          key={opt.value}
          style={[styles.option, theme.shadow, cadence === opt.value && { borderWidth: 2, borderColor: theme.colors.primary }]}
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
          {saving ? 'Saving...' : 'Create Protocol'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10, paddingTop: 20, paddingBottom: 40 },
  title: { fontSize: 19 },
  label: { fontSize: 10.5, marginTop: 12, letterSpacing: 0.4 },
  option: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 14, padding: 14 },
  checkCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', gap: 10 },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 16 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
