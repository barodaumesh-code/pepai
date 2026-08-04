import { router } from 'expo-router';
import { Alert } from 'react-native';
import { useEntitlementStore } from './purchases';

/**
 * Call this before letting the user proceed into a paid-only feature.
 * Returns true if they're allowed through, false if they were redirected
 * to the paywall instead.
 */
export function requirePro(featureName: string): boolean {
  const { isPro } = useEntitlementStore.getState();
  if (isPro) return true;

  Alert.alert(
    'Paid feature',
    `${featureName} is part of the paid plan. Want to take a look?`,
    [
      { text: 'Not now', style: 'cancel' },
      { text: 'See plans', onPress: () => router.push('/paywall') },
    ]
  );
  return false;
}
