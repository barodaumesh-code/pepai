import { View, Text, StyleSheet, Pressable, Alert, ActivityIndicator, Platform, Linking } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../src/theme/ThemeProvider';
import { useEntitlementStore, purchasePackage, restorePurchases } from '../src/services/purchases';

export default function Paywall() {
  const theme = useTheme();
  const { offering, loading, isPro } = useEntitlementStore();

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.ink, fontSize: 19, fontFamily: theme.fonts.extrabold }}>
          Subscriptions aren't available on web yet
        </Text>
        <Text style={{ color: theme.colors.textMuted, fontSize: 13, marginTop: 10, fontFamily: theme.fonts.semibold, lineHeight: 19 }}>
          Paid features use Apple's in-app purchase system, which only works inside the iOS app.
          A web-based subscription (via Stripe) hasn't been built yet — this is a known gap, not
          a bug.
        </Text>
        <Pressable style={[styles.button, theme.shadow]} onPress={() => router.back()}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, textAlign: 'center' }}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  if (isPro) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Text style={{ color: theme.colors.ink, fontSize: 17, fontFamily: theme.fonts.extrabold }}>
          You're already on the paid plan. Thank you!
        </Text>
        <Pressable style={[styles.button, theme.shadow]} onPress={() => router.back()}>
          <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.bold, textAlign: 'center' }}>
            Go back
          </Text>
        </Pressable>
      </View>
    );
  }

  async function handlePurchase(pkg: any) {
    try {
      await purchasePackage(pkg);
      Alert.alert('Success', 'Thanks for subscribing!');
      router.back();
    } catch (err: any) {
      if (!err?.userCancelled) {
        Alert.alert('Purchase failed', err?.message ?? 'Something went wrong');
      }
    }
  }

  async function handleRestore() {
    try {
      await restorePurchases();
      Alert.alert('Restored', 'Your purchases have been restored.');
    } catch (err: any) {
      Alert.alert('Restore failed', err?.message ?? 'Something went wrong');
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.ink, fontFamily: theme.fonts.extrabold }]}>
        Unlock full tracking
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textMuted, fontFamily: theme.fonts.semibold }]}>
        Sleep + Health sync, unlimited reminders, unlimited AI chat, and PDF reports.
      </Text>

      {loading && <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 24 }} />}

      {!loading && !offering && (
        <Text style={{ color: theme.colors.textMuted, marginTop: 24, fontFamily: theme.fonts.semibold }}>
          No offering configured yet — set this up in the RevenueCat dashboard.
        </Text>
      )}

      {offering?.availablePackages.map((pkg) => (
        <Pressable
          key={pkg.identifier}
          style={[styles.packageCard, theme.shadow]}
          onPress={() => handlePurchase(pkg)}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.ink, fontFamily: theme.fonts.extrabold, fontSize: 15 }}>
              {pkg.product.title}
            </Text>
            <Text style={{ color: theme.colors.primaryDeep, fontSize: 17, fontFamily: theme.fonts.extrabold, marginTop: 2 }}>
              {pkg.product.priceString}
            </Text>
          </View>
          <Feather name="chevron-right" size={16} color={theme.colors.textMuted} />
        </Pressable>
      ))}

      <Pressable onPress={handleRestore} style={{ marginTop: 20 }}>
        <Text style={{ color: theme.colors.primaryDeep, textAlign: 'center', fontFamily: theme.fonts.bold, fontSize: 13 }}>
          Restore previous purchase
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 20, gap: 12 },
  title: { fontSize: 21, marginTop: 8 },
  subtitle: { fontSize: 13, marginBottom: 8, lineHeight: 18 },
  packageCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 18,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  button: { backgroundColor: '#fff', paddingVertical: 14, borderRadius: 16, marginTop: 20 },
});
