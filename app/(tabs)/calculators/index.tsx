import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';

const ITEMS: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  sub: string;
  path: string;
}[] = [
  {
    icon: 'layers',
    title: 'Reconstitution Calculator',
    sub: 'Vial size + water added + desired amount → draw volume',
    path: '/(tabs)/calculators/reconstitution',
  },
  {
    icon: 'repeat',
    title: 'Reverse Reconstitution Calculator',
    sub: 'Desired dose + preferred draw volume → how much water to add',
    path: '/(tabs)/calculators/reverse-reconstitution',
  },
  {
    icon: 'percent',
    title: 'Unit Converter',
    sub: 'Convert between mg and mcg',
    path: '/(tabs)/calculators/unit-converter',
  },
];

export default function CalculatorsHome() {
  const theme = useTheme();
  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Calculators
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        These do the math on numbers you enter — they don't suggest amounts for you.
      </Text>

      {ITEMS.map((item) => (
        <Pressable
          key={item.path}
          style={[styles.card, theme.shadow]}
          onPress={() => router.push(item.path as any)}
        >
          <View style={[styles.iconCircle, { backgroundColor: '#EAF7F1' }]}>
            <Feather name={item.icon} size={18} color={theme.colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
              {item.title}
            </Text>
            <Text style={{ color: theme.colors.textMuted, fontSize: 12, fontFamily: theme.fonts.semibold, marginTop: 3 }}>
              {item.sub}
            </Text>
          </View>
          <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 12 },
  title: { fontSize: 19, marginTop: 4 },
  subtitle: { fontSize: 12.5, marginBottom: 4, lineHeight: 17 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 14,
  },
  iconCircle: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 13.5 },
});
