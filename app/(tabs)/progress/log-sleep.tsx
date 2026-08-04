import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { addSleepEntry } from '../../../src/services/sleep';

export default function LogSleep() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [bedtime, setBedtime] = useState('');
  const [wakeTime, setWakeTime] = useState('');
  const [quality, setQuality] = useState(3);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!user || !bedtime || !wakeTime) {
      Alert.alert('Missing info', 'Enter both bedtime and wake time.');
      return;
    }
    setSaving(true);
    try {
      await addSleepEntry(user.id, {
        bedtime: new Date(bedtime).toISOString(),
        wake_time: new Date(wakeTime).toISOString(),
        quality,
      });
      router.replace('/(tabs)/progress/sleep');
    } catch (err: any) {
      Alert.alert('Failed to save', err.message ?? 'Something went wrong. Check your date format.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Log sleep
      </Text>
      <Text style={[styles.helper, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Format: YYYY-MM-DD HH:mm (e.g. 2026-07-09 23:00)
      </Text>

      <TextInput
        placeholder="Bedtime"
        placeholderTextColor={theme.colors.textMuted}
        value={bedtime}
        onChangeText={setBedtime}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      <TextInput
        placeholder="Wake time"
        placeholderTextColor={theme.colors.textMuted}
        value={wakeTime}
        onChangeText={setWakeTime}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        SLEEP QUALITY (YOUR OWN RATING)
      </Text>
      <View style={styles.qualityRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => setQuality(n)}
            style={[
              styles.qualityDot,
              quality === n ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' },
              theme.shadow,
            ]}
          >
            <Text style={{ color: quality === n ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold }}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {saving ? 'Saving...' : 'Save'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, paddingTop: 20 },
  title: { fontSize: 19 },
  helper: { fontSize: 11.5, marginBottom: 4 },
  label: { fontSize: 10.5, marginTop: 8, letterSpacing: 0.4 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  qualityRow: { flexDirection: 'row', gap: 8 },
  qualityDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 8 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
