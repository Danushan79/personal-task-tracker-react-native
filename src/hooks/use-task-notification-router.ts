import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

/**
 * Deep-links a tapped reminder to its task. The notification's own `identifier` is the
 * task id (see `task-notifications.ts`), so there's no payload to parse. Mount once, at
 * the app root.
 */
export function useTaskNotificationRouter(): void {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const taskId = response.notification.request.identifier;
      router.push({ pathname: '/task/[id]', params: { id: taskId } });
    });

    return () => subscription.remove();
  }, []);
}
