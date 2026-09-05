import type { Task } from '@/types/api';

/** A date-only task is stored at 23:59:59.999 local (backend D-003) — firing then would be
 * useless, so the confirmed default reminds at 9:00 AM local on the due date instead. */
const DATE_ONLY_REMINDER_HOUR = 9;

/**
 * When a task's local reminder should fire (D-M16, confirmed default): exactly `dueAt`
 * for a timed task; 9:00 AM local on the due date for a date-only one. `null` means
 * "don't schedule" — no due date, or the moment has already passed.
 *
 * Pure and RN/expo-free on purpose — `task-notifications.ts` (which pulls in
 * `expo-notifications`, unusable under plain Vitest) imports this rather than the other
 * way around, so the logic stays unit-testable (ai/TESTING.md, "pure-logic tests only").
 */
export function computeTriggerDate(
  task: Pick<Task, 'dueAt' | 'hasTime'>,
  now: Date = new Date(),
): Date | null {
  if (!task.dueAt) return null;

  const due = new Date(task.dueAt);
  const trigger = task.hasTime
    ? due
    : new Date(due.getFullYear(), due.getMonth(), due.getDate(), DATE_ONLY_REMINDER_HOUR, 0, 0, 0);

  return trigger.getTime() > now.getTime() ? trigger : null;
}
