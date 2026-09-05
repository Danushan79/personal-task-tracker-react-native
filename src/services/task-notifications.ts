import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Task } from '@/types/api';
import { computeTriggerDate } from '@/utils/task-reminder';

/**
 * Local, on-device reminders only — no backend involvement (D-M16). The task's own `id`
 * is used as the notification's `identifier`, so cancelling/rescheduling a task's reminder
 * never needs a separate id-mapping store: `cancelScheduledNotificationAsync(task.id)` is
 * enough.
 */
const ANDROID_CHANNEL_ID = 'task-reminders';

let handlerConfigured = false;

/** Call once at app startup. Safe to call more than once. */
export function configureNotifications(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
      name: 'Task reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    }).catch(() => {});
  }
}

/** Lazy — only prompts the first time a reminder actually needs to be scheduled. */
async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

/**
 * Cancels any existing reminder for `task.id`, then reschedules one if the task is
 * pending and has a future trigger moment. Call after any mutation that can change a
 * task's due date, status, or title.
 */
export async function syncTaskNotification(task: Task): Promise<void> {
  await cancelTaskNotification(task.id);

  if (task.status !== 'pending') return;

  const trigger = computeTriggerDate(task);
  if (!trigger) return;

  const granted = await ensurePermission();
  if (!granted) return;

  await Notifications.scheduleNotificationAsync({
    identifier: task.id,
    content: { title: task.title, body: 'This task is due now.' },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
      channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
    },
  });
}

export async function cancelTaskNotification(id: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

/** Called on logout so reminders don't leak across accounts on a shared device. */
export async function cancelAllTaskNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}
