import Svg, { Ellipse, Circle } from 'react-native-svg';
import { Pressable, View, Text, StyleSheet } from 'react-native';
import { INJECTION_SITES, InjectionSiteKey } from '../constants/injectionSites';
import { SiteRotationInfo } from '../services/injectionSites';
import { useTheme } from '../theme/ThemeProvider';

type Props = {
  history: SiteRotationInfo[];
  suggestedSite: InjectionSiteKey | null;
  selectedSite: InjectionSiteKey | null;
  onSelect: (site: InjectionSiteKey) => void;
};

// Rough (x, y) positions on a simple 200x360 front-body silhouette
const SITE_POSITIONS: Record<InjectionSiteKey, { x: number; y: number }> = {
  arm_left: { x: 55, y: 110 },
  arm_right: { x: 145, y: 110 },
  abdomen_left: { x: 85, y: 175 },
  abdomen_right: { x: 115, y: 175 },
  thigh_left: { x: 80, y: 260 },
  thigh_right: { x: 120, y: 260 },
  glute_left: { x: 80, y: 215 },
  glute_right: { x: 120, y: 215 },
};

function daysAgo(iso: string | null): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60 * 24));
}

export function BodyMap({ history, suggestedSite, selectedSite, onSelect }: Props) {
  const theme = useTheme();

  function colorForSite(site: InjectionSiteKey): string {
    if (selectedSite === site) return theme.colors.primary;
    if (suggestedSite === site) return theme.colors.secondary;
    const info = history.find((h) => h.site === site);
    if (!info?.lastUsedAt) return theme.colors.card;
    const d = daysAgo(info.lastUsedAt) ?? 999;
    if (d < 3) return theme.colors.danger; // used very recently — avoid
    return theme.colors.card;
  }

  return (
    <View style={styles.container}>
      <Svg width={200} height={340} viewBox="0 0 200 340">
        {/* Simple silhouette: head + torso + limbs, just for visual context */}
        <Ellipse cx="100" cy="30" rx="22" ry="26" fill={theme.colors.card} opacity={0.5} />
        <Ellipse cx="100" cy="150" rx="45" ry="90" fill={theme.colors.card} opacity={0.5} />
        <Ellipse cx="45" cy="140" rx="14" ry="55" fill={theme.colors.card} opacity={0.5} />
        <Ellipse cx="155" cy="140" rx="14" ry="55" fill={theme.colors.card} opacity={0.5} />
        <Ellipse cx="80" cy="280" rx="16" ry="55" fill={theme.colors.card} opacity={0.5} />
        <Ellipse cx="120" cy="280" rx="16" ry="55" fill={theme.colors.card} opacity={0.5} />

        {INJECTION_SITES.map(({ key }) => {
          const pos = SITE_POSITIONS[key];
          return (
            <Circle
              key={key}
              cx={pos.x}
              cy={pos.y}
              r={14}
              fill={colorForSite(key)}
              stroke={theme.colors.text}
              strokeWidth={selectedSite === key ? 2 : 0.5}
            />
          );
        })}
      </Svg>

      {/* Invisible tap targets overlaid at the same coordinates, scaled to layout */}
      <View style={StyleSheet.absoluteFill}>
        {INJECTION_SITES.map(({ key, label }) => {
          const pos = SITE_POSITIONS[key];
          return (
            <Pressable
              key={key}
              onPress={() => onSelect(key)}
              hitSlop={10}
              style={{
                position: 'absolute',
                left: pos.x - 16,
                top: pos.y - 16,
                width: 32,
                height: 32,
              }}
              accessibilityLabel={label}
            />
          );
        })}
      </View>

      <View style={styles.legend}>
        <LegendDot color={theme.colors.secondary} label="Suggested (longest since use)" />
        <LegendDot color={theme.colors.danger} label="Used in last 3 days" />
        <LegendDot color={theme.colors.primary} label="Selected" />
      </View>
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  const theme = useTheme();
  return (
    <View style={styles.legendRow}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 12 },
  legend: { gap: 6, marginTop: 8, alignSelf: 'stretch' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
});
