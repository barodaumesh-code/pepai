import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../src/theme/ThemeProvider';

export default function Disclaimer() {
  const theme = useTheme();
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
          Before you continue
        </Text>

        <View style={[styles.card, theme.shadow]}>
          <Text style={[styles.paragraph, { color: theme.colors.ink, fontFamily: theme.fonts.semibold }]}>
            {theme.appName} is a personal tracking and organization tool. It helps you log doses,
            manage inventory, and record your own progress data.
          </Text>

          <Text style={[styles.paragraph, { color: theme.colors.ink, fontFamily: theme.fonts.semibold }]}>
            This app does not provide medical advice, diagnosis, or dosing recommendations.
            All information you enter — including doses, schedules, and calculator inputs — comes
            from you. Nothing in this app should replace guidance from a licensed healthcare
            provider.
          </Text>

          <Text style={[styles.paragraph, { color: theme.colors.ink, fontFamily: theme.fonts.semibold }]}>
            Always consult a qualified healthcare professional before starting, stopping, or
            changing any regimen.
          </Text>
        </View>

        <Pressable style={styles.checkboxRow} onPress={() => setAcknowledged((v) => !v)}>
          <View
            style={[
              styles.checkbox,
              acknowledged
                ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
                : { borderColor: theme.colors.border, backgroundColor: '#fff' },
            ]}
          >
            {acknowledged && <Feather name="check" size={13} color="#093225" />}
          </View>
          <Text style={[styles.checkboxLabel, { color: theme.colors.ink, fontFamily: theme.fonts.semibold }]}>
            I understand this app is for tracking purposes only and does not provide medical
            advice.
          </Text>
        </Pressable>

        <Text style={[styles.legalLinks, { color: theme.colors.primaryDeep, fontFamily: theme.fonts.semibold }]}>
          By continuing you agree to our Terms of Use and Privacy Policy.
        </Text>
      </ScrollView>

      <Pressable
        disabled={!acknowledged}
        style={[
          styles.button,
          { backgroundColor: acknowledged ? theme.colors.primary : '#fff' },
        ]}
        onPress={() => router.push('/auth/sign-up')}
      >
        <Text
          style={[
            styles.buttonText,
            { color: acknowledged ? '#093225' : theme.colors.textMuted, fontFamily: theme.fonts.extrabold },
          ]}
        >
          Continue
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 24, justifyContent: 'space-between' },
  scrollContent: { gap: 16, paddingBottom: 24 },
  title: { fontSize: 21 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, gap: 14 },
  paragraph: { fontSize: 13, lineHeight: 20 },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 6 },
  checkbox: { width: 24, height: 24, borderRadius: 8, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  checkboxLabel: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  legalLinks: { fontSize: 11.5, marginTop: 6 },
  button: { paddingVertical: 16, borderRadius: 18 },
  buttonText: { textAlign: 'center', fontSize: 14 },
});
