/**
 * HealthKit integration.
 *
 * IMPORTANT: This module uses native HealthKit APIs and will NOT work in
 * Expo Go. From this batch onward, you need a custom dev client build:
 *
 *   npx expo prebuild
 *   npx expo run:ios          (local, needs Xcode)
 *   -- or --
 *   eas build --profile development --platform ios   (cloud, no Xcode needed)
 *
 * Then install that dev client build on your device/simulator and run
 * `npx expo start --dev-client` instead of plain `expo start`.
 */
import { Platform } from 'react-native';
import * as HealthKit from '@kingstinct/react-native-healthkit';

const SLEEP_IDENTIFIER = 'HKCategoryTypeIdentifierSleepAnalysis' as const;

export async function requestHealthKitPermissions(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;

  const isAvailable = await HealthKit.isHealthDataAvailable();
  if (!isAvailable) return false;

  await HealthKit.requestAuthorization([SLEEP_IDENTIFIER], []);
  return true;
}

export async function fetchRecentSleepSamples(
  daysBack: number = 14
): Promise<{ bedtime: string; wake_time: string }[]> {
  if (Platform.OS !== 'ios') return [];

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  const samples = await HealthKit.queryCategorySamples(SLEEP_IDENTIFIER, {
    from: startDate,
    to: new Date(),
  });

  // Merge into a bedtime/wake_time shape, using each sample's start/end
  return samples.map((s: any) => ({
    bedtime: new Date(s.startDate).toISOString(),
    wake_time: new Date(s.endDate).toISOString(),
  }));
}
