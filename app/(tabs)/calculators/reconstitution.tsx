import { View, Text, TextInput, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useState } from 'react';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { calculateReconstitution, ReconstitutionResult } from '../../../src/utils/calculators';
import { SyringeScale } from '../../../src/components/SyringeScale';

export default function ReconstitutionCalculator() {
  const theme = useTheme();
  const [vialAmount, setVialAmount] = useState('');
  const [vialUnit, setVialUnit] = useState<'mg' | 'mcg'>('mg');
  const [water, setWater] = useState('');
  const [desiredAmount, setDesiredAmount] = useState('');
  const [desiredUnit, setDesiredUnit] = useState<'mg' | 'mcg'>('mcg');
  const [result, setResult] = useState<ReconstitutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [syringeType, setSyringeType] = useState<'U-100' | 'U-40'>('U-100');

  function handleCalculate() {
    setError(null);
    setResult(null);
    try {
      const r = calculateReconstitution({
        vialAmount: Number(vialAmount),
        vialAmountUnit: vialUnit,
        bacteriostaticWaterMl: Number(water),
        desiredAmount: Number(desiredAmount),
        desiredAmountUnit: desiredUnit,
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
              value === u
                ? { backgroundColor: theme.colors.ink }
                : { backgroundColor: '#fff' },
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
        Reconstitution Calculator
      </Text>
      <Text style={[styles.helper, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Enter what's on your vial label and how much you want to draw. All numbers are yours —
        this just does the arithmetic.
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
        BACTERIOSTATIC WATER YOU'RE ADDING (ML)
      </Text>
      <TextInput
        placeholder="e.g. 2"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
        value={water}
        onChangeText={setWater}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        AMOUNT YOU WANT TO DRAW FOR ONE DOSE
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

      <Pressable style={[styles.button, { backgroundColor: theme.colors.primary }]} onPress={handleCalculate}>
        <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>Calculate</Text>
      </Pressable>

      {error && <Text style={{ color: theme.colors.danger, fontFamily: theme.fonts.semibold }}>{error}</Text>}

      {result && (
        <View style={[styles.resultCard, theme.shadow]}>
          <Text style={{ color: theme.colors.ink, fontSize: 14, fontFamily: theme.fonts.semibold }}>
            Concentration: {result.concentrationPerMl.toFixed(2)} {desiredUnit}/mL
          </Text>
          <Text style={{ color: theme.colors.ink, fontSize: 14, fontFamily: theme.fonts.semibold }}>
            Draw volume: {result.drawVolumeMl.toFixed(3)} mL
          </Text>
          <Text style={{ color: theme.colors.primaryDeep, fontSize: 22, fontFamily: theme.fonts.extrabold, marginTop: 4 }}>
            {result.drawVolumeUnits.toFixed(1)} units
          </Text>
          <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, marginTop: 4, fontFamily: theme.fonts.semibold }}>
            "Units" here means a standard U-100 insulin syringe (100 units = 1 mL).
          </Text>

          <View style={styles.syringeToggleRow}>
            {(['U-100', 'U-40'] as const).map((t) => (
              <Pressable
                key={t}
                onPress={() => setSyringeType(t)}
                style={[
                  styles.syringeToggleBtn,
                  syringeType === t ? { backgroundColor: theme.colors.ink } : { backgroundColor: '#fff' },
                  theme.shadow,
                ]}
              >
                <Text style={{ color: syringeType === t ? '#fff' : theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 11.5 }}>
                  {t}
                </Text>
              </Pressable>
            ))}
          </View>
          <SyringeScale
            units={syringeType === 'U-100' ? result.drawVolumeUnits : result.drawVolumeMl * 40}
            scale={syringeType}
          />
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
  row: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  flex1: { flex: 1 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14 },
  toggleRow: { flexDirection: 'row', gap: 6 },
  toggleButton: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
  button: { paddingVertical: 15, borderRadius: 16, marginTop: 12 },
  buttonText: { color: '#093225', textAlign: 'center', fontSize: 14 },
  resultCard: { backgroundColor: '#F0FBF6', padding: 16, borderRadius: 18, marginTop: 6, gap: 4 },
  syringeToggleRow: { flexDirection: 'row', gap: 6, marginTop: 10 },
  syringeToggleBtn: { borderRadius: 10, paddingVertical: 8, paddingHorizontal: 14 },
});
