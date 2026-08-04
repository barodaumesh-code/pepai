import { View, Text, TextInput, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useState } from 'react';
import { useTheme } from '../../../src/theme/ThemeProvider';
import {
  calculateReverseReconstitution,
  ReverseReconstitutionResult,
} from '../../../src/utils/calculators';

export default function ReverseReconstitution() {
  const theme = useTheme();
  const [vialAmount, setVialAmount] = useState('');
  const [vialUnit, setVialUnit] = useState<'mg' | 'mcg'>('mg');
  const [desiredAmount, setDesiredAmount] = useState('');
  const [desiredUnit, setDesiredUnit] = useState<'mg' | 'mcg'>('mcg');
  const [drawVolume, setDrawVolume] = useState('');
  const [result, setResult] = useState<ReverseReconstitutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    setError(null);
    setResult(null);
    try {
      const r = calculateReverseReconstitution({
        vialAmount: Number(vialAmount),
        vialAmountUnit: vialUnit,
        desiredAmount: Number(desiredAmount),
        desiredAmountUnit: desiredUnit,
        desiredDrawVolumeMl: Number(drawVolume),
      });
      setResult(r);
    } catch (err: any) {
      setError(err.message ?? 'Check your inputs');
    }
  }

  function UnitToggle({
    value,
    onChange,
  }: {
    value: 'mg' | 'mcg';
    onChange: (u: 'mg' | 'mcg') => void;
  }) {
    return (
      <View style={styles.toggleRow}>
        {(['mg', 'mcg'] as const).map((u) => (
          <Pressable
            key={u}
            onPress={() => onChange(u)}
            style={[
              styles.toggleButton,
              value === u ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' },
              theme.shadow,
            ]}
          >
            <Text style={{ color: value === u ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 12.5 }}>
              {u}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Reverse Reconstitution Calculator
      </Text>
      <Text style={[styles.helper, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Prefer a consistent, easy-to-read syringe mark instead of a fractional volume? Enter your
        desired dose and how much you want to draw each time — this tells you how much water to
        add to make that work.
      </Text>

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        TOTAL AMOUNT IN THE VIAL (PER THE LABEL)
      </Text>
      <View style={styles.row}>
        <TextInput
          placeholder="e.g. 5"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="decimal-pad"
          value={vialAmount}
          onChangeText={setVialAmount}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
        <UnitToggle value={vialUnit} onChange={setVialUnit} />
      </View>

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        AMOUNT YOU WANT PER DOSE
      </Text>
      <View style={styles.row}>
        <TextInput
          placeholder="e.g. 250"
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="decimal-pad"
          value={desiredAmount}
          onChangeText={setDesiredAmount}
          style={[styles.input, styles.flex1, theme.shadow, { color: theme.colors.ink }]}
        />
        <UnitToggle value={desiredUnit} onChange={setDesiredUnit} />
      </View>

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        VOLUME YOU WANT TO DRAW EACH TIME (ML)
      </Text>
      <TextInput
        placeholder="e.g. 0.2"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
        value={drawVolume}
        onChangeText={setDrawVolume}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      <Text style={[styles.hint, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Tip: 0.2 mL = 20 units on a standard U-100 syringe, 0.1 mL = 10 units, etc.
      </Text>

      <Pressable style={[styles.button, { backgroundColor: theme.colors.primary }]} onPress={handleCalculate}>
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>Calculate</Text>
      </Pressable>

      {error && <Text style={{ color: theme.colors.danger, fontFamily: theme.fonts.semibold }}>{error}</Text>}

      {result && (
        <View style={[styles.resultCard, theme.shadow]}>
          <Text style={{ color: theme.colors.ink, fontSize: 14, fontFamily: theme.fonts.semibold }}>
            Resulting concentration: {result.concentrationPerMl.toFixed(2)} {desiredUnit}/mL
          </Text>
          <Text style={{ color: theme.colors.primaryDeep, fontSize: 20, fontFamily: theme.fonts.extrabold, marginTop: 4 }}>
            Add {result.bacteriostaticWaterMl.toFixed(2)} mL of water
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, marginTop: 4, fontFamily: theme.fonts.semibold }}>
            With this much diluent, drawing exactly {drawVolume} mL each time gives you your
            desired {desiredAmount} {desiredUnit} dose.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 60, gap: 10 },
  title: { fontSize: 19, marginTop: 4 },
  helper: { fontSize: 12.5, marginBottom: 4, lineHeight: 17 },
  label: { fontSize: 10.5, marginTop: 10, letterSpacing: 0.4 },
  hint: { fontSize: 11, marginTop: -2 },
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  toggleRow: { flexDirection: 'row', gap: 6 },
  toggleButton: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 12 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
  resultCard: { backgroundColor: '#F0FBF6', padding: 16, borderRadius: 18, marginTop: 6, gap: 4 },
});
