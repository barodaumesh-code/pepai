import { View, Text, TextInput, StyleSheet, Pressable, Alert } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { addWeightEntry } from '../../../src/services/progress';
import { WeightUnit } from '../../../src/types/progress';

export default function LogWeight() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [value, setValue] = useState('');
  const [unit, setUnit] = useState<WeightUnit>('kg');
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (!user || !value) return;
    setSaving(true);
    try {
      await addWeightEntry(user.id, Number(value), unit);
      router.replace('/(tabs)/progress');
    } catch (err: any) {
      Alert.alert('Failed to save', err.message ?? 'Something went wrong');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Log weight
      </Text>

      <View style={styles.row}>
        <TextInput
          placeholder="e.g. 78.5"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="decimal-pad"
          value={value}
          onChangeText={setValue}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
        <View style={styles.toggleRow}>
          {(['kg', 'lb'] as const).map((u) => (
            <Pressable
              key={u}
              onPress={() => setUnit(u)}
              style={[
                styles.toggleButton,
                unit === u ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' },
                theme.shadow,
              ]}
            >
              <Text style={{ color: unit === u ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold }}>
                {u}
              </Text>
            </Pressable>
          ))}
        </View>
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
  container: { flex: 1, padding: 16, gap: 14, paddingTop: 20 },
  title: { fontSize: 19 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  toggleRow: { flexDirection: 'row', gap: 6 },
  toggleButton: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 8 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
