import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  units: number; // computed draw volume in syringe units, to display as a marker
  scale: 'U-100' | 'U-40';
};

/**
 * Visual syringe scale showing where a computed dose lands, matching
 * the reference app's tick-mark syringe graphic. This is a read-only
 * visualization of the calculator's own result (not a second, separate
 * input method) — the actual numbers still come entirely from the
 * calculator fields above it.
 */
export function SyringeScale({ units, scale }: Props) {
  const theme = useTheme();
  const max = scale === 'U-100' ? 100 : 40;
  const step = scale === 'U-100' ? 10 : 5;
  const ticks = Array.from({ length: max / step }, (_, i) => (i + 1) * step);
  const clampedUnits = Math.max(0, Math.min(max, units));
  const markerPercent = (clampedUnits / max) * 100;

  return (
    <View style={styles.wrap}>
      <View style={styles.tickLabelRow}>
        {ticks.map((t) => (
          <Text key={t} style={{ color: theme.colors.textMuted, fontSize: 10, fontFamily: theme.fonts.bold }}>
            {t}
          </Text>
        ))}
      </View>
      <View style={[styles.track, { backgroundColor: '#fff' }]}>
        {ticks.map((t) => (
          <View
            key={t}
            style={[styles.tick, { left: `${(t / max) * 100}%`, backgroundColor: theme.colors.textMuted }]}
          />
        ))}
        <View style={[styles.marker, { left: `${markerPercent}%`, backgroundColor: theme.colors.primary }]} />
      </View>
      <Text style={{ color: theme.colors.primaryDeep, fontSize: 12, fontFamily: theme.fonts.bold, marginTop: 6, textAlign: 'center' }}>
        Your dose lands at {clampedUnits.toFixed(1)} units on a {scale} syringe
        {units > max ? ` (exceeds a single ${scale} syringe — consider a larger syringe or smaller dose)` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 12 },
  tickLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4, paddingHorizontal: 4 },
  track: { height: 40, borderRadius: 10, position: 'relative', overflow: 'visible' },
  tick: { position: 'absolute', top: 6, width: 2, height: 28, borderRadius: 1 },
  marker: {
    position: 'absolute',
    top: -6,
    width: 4,
    height: 52,
    borderRadius: 2,
    marginLeft: -2,
  },
});
