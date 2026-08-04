import * as Notifications from 'expo-notifications';
import { Cadence } from '../types/schedule';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function requestNotificationPermission(): Promise<boolean> {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedules a repeating local reminder for a given compound/cadence.
 * Returns the notification identifier so it can be cancelled later
 * (e.g. if the schedule is deactivated or the interval changes).
 */
export async function scheduleDoseReminder(params: {
  compoundName: string;
  cadence: Cadence;
  customIntervalDays?: number;
  timeOfDay: { hour: number; minute: number };
}): Promise<string> {
  const { compoundName, cadence, customIntervalDays, timeOfDay } = params;

  const intervalDays =
    cadence === 'daily' ? 1 : cadence === 'every_other_day' ? 2 : customIntervalDays ?? 1;

  // expo-notifications doesn't support arbitrary "every N days" triggers directly on iOS,
  // so for daily/every-other-day we use a calendar trigger; for custom N-day cadences
  // we use a repeating time-interval trigger instead (seconds-based).
  if (intervalDays === 1) {
    return Notifications.scheduleNotificationAsync({
      content: {
        title: `Time to log: ${compoundName}`,
        body: 'Tap to record your dose.',
      },
      trigger: {
        hour: timeOfDay.hour,
        minute: timeOfDay.minute,
        repeats: true,
      },
    });
  }

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Time to log: ${compoundName}`,
      body: 'Tap to record your dose.',
    },
    trigger: {
      seconds: intervalDays * 24 * 60 * 60,
      repeats: true,
    },
  });
}

export async function cancelDoseReminder(notificationId: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(notificationId);
}
