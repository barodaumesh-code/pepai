import { View, Text, StyleSheet, Pressable, Linking, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../../src/theme/ThemeProvider';
import { useAuthStore } from '../../../src/hooks/useAuthStore';
import { brandConfig } from '../../../src/theme/brand.config';
import { useEntitlementStore } from '../../../src/services/purchases';

function initials(email?: string | null): string {
  if (!email) return '?';
  return email.split('@')[0].slice(0, 2).toUpperCase();
}

type Row = { icon: keyof typeof Feather.glyphMap; label: string; sub?: string; onPress: () => void };

export default function Settings() {
  const theme = useTheme();
  const { user, signOut } = useAuthStore();
  const { isPro } = useEntitlementStore();

  const accountRows: Row[] = [
    {
      icon: isPro ? 'check-circle' : 'zap',
      label: isPro ? "You're on the Paid Plan" : 'Upgrade to Paid Plan',
      onPress: () => router.push('/paywall'),
    },
    { icon: 'user', label: 'Personal Details', onPress: () => router.push('/(tabs)/settings/personal-details') },
    { icon: 'sliders', label: 'Personalization', sub: 'Default units', onPress: () => router.push('/(tabs)/settings/personalization') },
    {
      icon: 'bell',
      label: 'Notifications',
      sub: 'Manage in system settings',
      onPress: () => Linking.openSettings(),
    },
  ];

  const supportRows: Row[] = [
    { icon: 'thumbs-up', label: 'Feature Requests', onPress: () => Linking.openURL(`mailto:${brandConfig.supportEmail}?subject=Feature%20Request`) },
    { icon: 'help-circle', label: 'Help & Support', onPress: () => Linking.openURL(`mailto:${brandConfig.supportEmail}?subject=Help`) },
    { icon: 'mail', label: 'Contact Support', onPress: () => Linking.openURL(`mailto:${brandConfig.supportEmail}`) },
    { icon: 'star', label: 'Leave a Review', onPress: () => Linking.openURL('https://apps.apple.com/') },
  ];

  const socialRows: Row[] = [
    { icon: 'instagram', label: 'Instagram', onPress: () => Linking.openURL('https://instagram.com/') },
    { icon: 'music', label: 'TikTok', onPress: () => Linking.openURL('https://tiktok.com/') },
  ];

  const legalRows: Row[] = [
    { icon: 'shield', label: 'Privacy Policy', onPress: () => Linking.openURL(brandConfig.privacyPolicyUrl) },
    { icon: 'file-text', label: 'Terms of Use', onPress: () => Linking.openURL(brandConfig.termsUrl) },
  ];

  function renderRow(row: Row) {
    return (
      <Pressable key={row.label} style={[styles.row, theme.shadow]} onPress={row.onPress}>
        <View style={[styles.rowIcon, { backgroundColor: '#EAF7F1' }]}>
          <Feather name={row.icon} size={16} color={theme.colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 13 }}>{row.label}</Text>
          {row.sub && (
            <Text style={{ color: theme.colors.textMuted, fontSize: 10.5, fontFamily: theme.fonts.semibold, marginTop: 1 }}>
              {row.sub}
            </Text>
          )}
        </View>
        <Feather name="chevron-right" size={15} color={theme.colors.textMuted} />
      </Pressable>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Settings
      </Text>

      <View style={[styles.profileCard, theme.shadow]}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials(user?.email)}</Text>
        </View>
        <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, fontSize: 13.5 }}>
          {user?.email}
        </Text>
      </View>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>ACCOUNT</Text>
      <View style={{ gap: 10 }}>{accountRows.map(renderRow)}</View>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>SUPPORT</Text>
      <View style={{ gap: 10 }}>{supportRows.map(renderRow)}</View>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>FOLLOW US</Text>
      <View style={{ gap: 10 }}>{socialRows.map(renderRow)}</View>

      <Text style={[styles.sectionLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.extrabold }]}>LEGAL</Text>
      <View style={{ gap: 10 }}>{legalRows.map(renderRow)}</View>

      <View style={[styles.disclaimerCard, theme.shadow]}>
        <Text style={{ color: theme.colors.textMuted, fontSize: 11.5, lineHeight: 17, fontFamily: theme.fonts.semibold }}>
          {brandConfig.appName} is a personal tracking tool and does not provide medical advice,
          diagnosis, or dosing recommendations. Always consult a licensed healthcare provider.
        </Text>
      </View>

      <Pressable
        style={styles.signOutButton}
        onPress={async () => {
          await signOut();
          router.replace('/auth/welcome');
        }}
      >
        <Text style={[styles.signOutText, { fontFamily: theme.fonts.extrabold }]}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 110, gap: 10 },
  title: { fontSize: 19, marginTop: 4, marginBottom: 4 },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 4,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#33B78C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  sectionLabel: { fontSize: 10.5, letterSpacing: 0.6, marginTop: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 14,
  },
  rowIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  disclaimerCard: { backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 8 },
  signOutButton: { paddingVertical: 15, borderRadius: 18, backgroundColor: '#FDEAEA' },
  signOutText: { color: '#D64545', textAlign: 'center', fontSize: 14 },
});
