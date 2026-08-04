import { View, Text, TextInput, StyleSheet, Pressable, Alert, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { addSymptomLog } from '../../../src/services/progress';
import { listCompounds } from '../../../src/services/inventory';
import { Compound } from '../../../src/types/inventory';

export default function LogSymptom() {
  const theme = useTheme();
  const { user } = useAuthStore();
  const [symptom, setSymptom] = useState('');
  const [severity, setSeverity] = useState(3);
  const [notes, setNotes] = useState('');
  const [compounds, setCompounds] = useState<Compound[]>([]);
  const [selectedCompound, setSelectedCompound] = useState<Compound | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    listCompounds(user.id).then(setCompounds);
  }, [user]);

  async function handleSave() {
    if (!user || !symptom.trim()) {
      Alert.alert('Symptom required', "Describe what you're experiencing.");
      return;
    }
    setSaving(true);
    try {
      await addSymptomLog(user.id, {
        symptom: symptom.trim(),
        severity,
        compound_id: selectedCompound?.id,
        notes: notes.trim() || undefined,
      });
      router.replace('/(tabs)/progress');
    } catch (err: any) {
      Alert.alert('Failed to save', err.message ?? 'Something went wrong');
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
        Log a symptom
      </Text>

      <TextInput
        placeholder="What are you experiencing? (e.g. nausea, headache)"
        placeholderTextColor={theme.colors.textMuted}
        value={symptom}
        onChangeText={setSymptom}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        SEVERITY
      </Text>
      <View style={styles.severityRow}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Pressable
            key={n}
            onPress={() => setSeverity(n)}
            style={[
              styles.severityDot,
              severity === n ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' },
              theme.shadow,
            ]}
          >
            <Text style={{ color: severity === n ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold }}>
              {n}
            </Text>
          </Pressable>
        ))}
      </View>

      {compounds.length > 0 && (
        <>
          <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
            RELATED COMPOUND (OPTIONAL)
          </Text>
          {compounds.map((c) => (
            <Pressable
              key={c.id}
              style={[
                styles.compoundOption,
                theme.shadow,
                selectedCompound?.id === c.id && { borderWidth: 2, borderColor: theme.colors.primary },
              ]}
              onPress={() => setSelectedCompound(selectedCompound?.id === c.id ? null : c)}
            >
              <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold }}>{c.name}</Text>
            </Pressable>
          ))}
        </>
      )}

      <TextInput
        placeholder="Notes (optional)"
        placeholderTextColor={theme.colors.textMuted}
        value={notes}
        onChangeText={setNotes}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Pressable
        style={[styles.button, { backgroundColor: theme.colors.primary }]}
        onPress={handleSave}
        disabled={saving}
      >
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
          {saving ? 'Saving...' : 'Save'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12, paddingTop: 20, paddingBottom: 40 },
  title: { fontSize: 19 },
  label: { fontSize: 10.5, marginTop: 8, letterSpacing: 0.4 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  severityRow: { flexDirection: 'row', gap: 8 },
  severityDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compoundOption: { backgroundColor: '#fff', borderRadius: 14, padding: 12 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 8 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
});
