import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { AppSettings, TimeSlot } from '../../shared/types/models';
import { formatSlotTime } from '../../shared/lib/time';

const ANDROID_CHANNEL_ID = 'check-in-v2';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const aggressionOffsets: Record<AppSettings['aggressionLevel'], number[]> = {
  soft: [0],
  normal: [0, 5],
  hard: [0, 5, 12],
  insane: [0, 5, 12, 20],
};

export async function configureNotifications() {
  if (Platform.OS !== 'android') {
    return;
  }

  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Check-in reminders',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 120, 250],
    lightColor: '#4D8DFF',
    lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
  });
}

export async function requestNotificationPermission() {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted || requested.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

export async function getNotificationPermissionState() {
  const permissions = await Notifications.getPermissionsAsync();
  return permissions.granted;
}

export async function cancelScheduledNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function scheduleSlotNotifications(settings: AppSettings, slots: TimeSlot[]) {
  await cancelScheduledNotifications();

  if (!settings.trackingEnabled) {
    return;
  }

  const granted = await requestNotificationPermission();
  if (!granted) {
    return;
  }

  const now = Date.now();
  const offsets = aggressionOffsets[settings.aggressionLevel];
  const requests: Promise<string>[] = [];

  for (const slot of slots) {
    if (slot.categoryId) {
      continue;
    }

    const slotEnd = new Date(slot.endAt).getTime();

    for (const offset of offsets) {
      const triggerAt = slotEnd + offset * 60 * 1000;
      if (triggerAt <= now) {
        continue;
      }

      const isReminder = offset > 0;
      requests.push(
        Notifications.scheduleNotificationAsync({
          content: {
            title: isReminder ? 'Слот еще открыт' : 'Пора отметить последние 30 минут',
            body: isReminder
              ? `${formatSlotTime(slot.startAt, slot.endAt)} все еще не закрыт. Верни его, пока он не ушел в lost.`
              : `Что было в ${formatSlotTime(slot.startAt, slot.endAt)}? Закрой слот, пока день не расползся.`,
            data: {
              screen: 'CheckIn',
              slotId: slot.id,
            },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: new Date(triggerAt),
            channelId: ANDROID_CHANNEL_ID,
          },
        }),
      );
    }
  }

  await Promise.all(requests);
}

export function getAggressionPreview(level: AppSettings['aggressionLevel']) {
  return aggressionOffsets[level];
}

export async function getLastNotificationSlotId() {
  const response = await Notifications.getLastNotificationResponseAsync();
  const data = response?.notification.request.content.data;
  return typeof data?.slotId === 'string' ? data.slotId : null;
}

export function addNotificationTapListener(callback: (slotId: string | null) => void) {
  return Notifications.addNotificationResponseReceivedListener((response) => {
    const data = response.notification.request.content.data;
    callback(typeof data?.slotId === 'string' ? data.slotId : null);
  });
}
