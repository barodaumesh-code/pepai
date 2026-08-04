import { View, Text, StyleSheet, Pressable } from 'react-native';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../../src/theme/ThemeProvider';

function MeshBackground() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <RadialGradient id="mint" cx="25%" cy="0%" r="65%">
          <Stop offset="0%" stopColor="#33B78C" stopOpacity={0.45} />
          <Stop offset="100%" stopColor="#33B78C" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="mustard" cx="90%" cy="25%" r="55%">
          <Stop offset="0%" stopColor="#F0C247" stopOpacity={0.25} />
          <Stop offset="100%" stopColor="#F0C247" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="#12151A" />
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#mint)" />
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#mustard)" />
    </Svg>
  );
}

export default function Welcome() {
  const theme = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.darkBg }}>
      <StatusBar style="light" />
      <View style={styles.hero}>
        <MeshBackground />
        <View style={styles.brandMark}>
          <Feather name="star" size={17} color="#fff" />
        </View>

        <View style={{ marginTop: 'auto' }}>
          <Text
            style={[
              styles.eyebrow,
              { color: theme.colors.primary, fontFamily: theme.fonts.extrabold },
            ]}
          >
            PRECISION TRACKING
          </Text>
          <Text style={[styles.headline, { fontFamily: theme.fonts.extrabold }]}>
            Every dose,{'\n'}every site,{'\n'}logged right.
          </Text>
          <Text style={[styles.sub, { fontFamily: theme.fonts.semibold }]}>
            Inventory, schedules, and site rotation — built for people who take this
            seriously.
          </Text>
        </View>
      </View>

      <View style={styles.bottomPad}>
        <Pressable
          style={[styles.button, { backgroundColor: theme.colors.primary }]}
          onPress={() => router.push('/auth/disclaimer')}
        >
          <Text style={[styles.buttonText, { fontFamily: theme.fonts.extrabold }]}>
            Get Started
          </Text>
        </Pressable>

        <Pressable onPress={() => router.push('/auth/sign-in')}>
          <Text style={[styles.link, { fontFamily: theme.fonts.semibold }]}>
            Already have an account?{' '}
            <Text style={{ color: theme.colors.primary, fontFamily: theme.fonts.extrabold }}>
              Sign in
            </Text>
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 32,
    justifyContent: 'flex-start',
    overflow: 'hidden',
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyebrow: { fontSize: 11, letterSpacing: 1.5, marginBottom: 10 },
  headline: { fontSize: 30, lineHeight: 35, color: '#fff' },
  sub: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 12, lineHeight: 19 },
  bottomPad: { paddingHorizontal: 24, paddingBottom: 40, gap: 14 },
  button: { paddingVertical: 16, borderRadius: 18, alignItems: 'center' },
  buttonText: { color: '#093225', fontSize: 15 },
  link: { fontSize: 12, color: 'rgba(255,255,255,0.55)', textAlign: 'center' },
});
