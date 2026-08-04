import { View, Text, TextInput, StyleSheet } from 'react-native';
import { useMemo, useState } from 'react';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { mgToMcg, mcgToMg } from '../../../src/utils/calculators';

export default function UnitConverter() {
  const theme = useTheme();
  const [mg, setMg] = useState('');
  const [mcg, setMcg] = useState('');

  const derivedMcg = useMemo(() => {
    const n = Number(mg);
    return mg && !isNaN(n) ? mgToMcg(n) : null;
  }, [mg]);

  const derivedMg = useMemo(() => {
    const n = Number(mcg);
    return mcg && !isNaN(n) ? mcgToMg(n) : null;
  }, [mcg]);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Unit Converter
      </Text>
      <Text style={[styles.helper, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Type in either field — the other updates automatically.
      </Text>

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold }]}>
        MILLIGRAMS (MG)
      </Text>
      <TextInput
        placeholder="0"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
        value={mg}
        onChangeText={(v) => {
          setMg(v);
          setMcg('');
        }}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      {derivedMcg !== null && (
        <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.bold }}>
          = {derivedMcg.toFixed(2)} mcg
        </Text>
      )}

      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.bold, marginTop: 20 }]}>
        MICROGRAMS (MCG)
      </Text>
      <TextInput
        placeholder="0"
        placeholderTextColor={theme.colors.textMuted}
        keyboardType="decimal-pad"
        value={mcg}
        onChangeText={(v) => {
          setMcg(v);
          setMg('');
        }}
        style={[styles.input, theme.shadow, { color: theme.colors.ink }]}
      />
      {derivedMg !== null && (
        <Text style={{ color: theme.colors.primaryDeep, fontFamily: theme.fonts.bold }}>
          = {derivedMg.toFixed(4)} mg
        </Text>
      )}

      <View style={[styles.footnoteCard, theme.shadow]}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, lineHeight: 17, fontFamily: theme.fonts.semibold }}>
          Note: IU (international units) isn't a fixed mass — it's substance-specific — so it's
          intentionally not included here. Use the figure on your own product's labeling if you
          need an IU-based calculation.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 6 },
  title: { fontSize: 19, marginTop: 4 },
  helper: { fontSize: 12.5, marginBottom: 8 },
  label: { fontSize: 10.5, letterSpacing: 0.4 },
  input: { backgroundColor: '#fff', borderRadius: 14, padding: 14, fontSize: 14, marginBottom: 4 },
  footnoteCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 28 },
});
