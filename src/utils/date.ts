import type { Task } from '@/types/api';

export function getDeviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * Serialise a locally-picked date/time for the API — `YYYY-MM-DD` / `HH:mm`, read from the
 * `Date`'s **local** getters, never `toISOString()` (which is UTC and can shift the day).
 * The server composes the instant from these two strings (D-002/D-M09) — never send a
 * composed ISO timestamp from the client.
 */
export function toApiDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toApiTimeString(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/** The inverse of `toApiDateString` — a local `Date` at midnight on that calendar day. */
export function fromApiDateString(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

/** The inverse of `toApiTimeString` — a local `Date` (today's date) at that time. */
export function fromApiTimeString(value: string): Date {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(hours ?? 0, minutes ?? 0, 0, 0);
  return date;
}

interface DateParts {
  year: number;
  month: number;
  day: number;
}

/** Calendar-day parts of `date` as seen in `timeZone` — the basis for every day-granular comparison here (D-004). */
function getDateParts(date: Date, timeZone: string): DateParts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);

  return { year: get('year'), month: get('month'), day: get('day') };
}

/** Whole calendar days from `a` to `b` (positive when `b` is later), ignoring time-of-day. */
function daysBetween(a: DateParts, b: DateParts): number {
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / 86_400_000);
}

function formatAbsoluteDate(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, month: 'short', day: 'numeric' }).format(date);
}

function formatTime(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, hour: 'numeric', minute: '2-digit', hour12: true }).format(
    date,
  );
}

function formatWeekday(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long' }).format(date);
}

/**
 * The one due-date label, used identically on the Dashboard, the Tasks list, and Task
 * Details (SCREEN_ANALYSIS.md §3). `now` is injectable for tests — fix the clock rather
 * than letting a date test depend on when it happens to run (ai/TESTING.md).
 *
 * Returns `null` for a task with no due date; the caller decides what (if anything) to render.
 */
export function formatDueLabel(
  dueAt: string | null,
  hasTime: boolean,
  timeZone: string,
  now: Date = new Date(),
): string | null {
  if (!dueAt) {
    return null;
  }

  const due = new Date(dueAt);

  // A date-only task never renders a time, regardless of how far away it is.
  if (!hasTime) {
    return formatAbsoluteDate(due, timeZone);
  }

  const dayDiff = daysBetween(getDateParts(now, timeZone), getDateParts(due, timeZone));

  if (dayDiff === 0) return formatTime(due, timeZone);
  if (dayDiff === 1) return 'Tomorrow';
  if (dayDiff === -1) return 'Yesterday';
  if (dayDiff >= 2 && dayDiff <= 6) return formatWeekday(due, timeZone);
  if (dayDiff <= -2 && dayDiff >= -6) return `${Math.abs(dayDiff)} days ago`;

  return formatAbsoluteDate(due, timeZone);
}

export type TaskGroupKey = 'overdue' | 'today' | 'tomorrow' | 'thisWeek' | 'later' | 'noDate';

/**
 * The six Tasks-list groups (gap G1). `GET /tasks` returns a flat list; grouping is
 * client-side from `dueAt`, **except** "overdue", which uses the server's own `isOverdue`
 * flag rather than a client-side recomputation — recomputing it here risks disagreeing
 * with the Dashboard's overdue count, which is exactly what backend D-005 forbids.
 */
export function groupTasksByBucket(
  tasks: Task[],
  timeZone: string,
  now: Date = new Date(),
): Record<TaskGroupKey, Task[]> {
  const groups: Record<TaskGroupKey, Task[]> = {
    overdue: [],
    today: [],
    tomorrow: [],
    thisWeek: [],
    later: [],
    noDate: [],
  };

  const todayParts = getDateParts(now, timeZone);

  for (const task of tasks) {
    if (!task.dueAt) {
      groups.noDate.push(task);
      continue;
    }

    if (task.isOverdue) {
      groups.overdue.push(task);
      continue;
    }

    const dayDiff = daysBetween(todayParts, getDateParts(new Date(task.dueAt), timeZone));

    if (dayDiff === 0) groups.today.push(task);
    else if (dayDiff === 1) groups.tomorrow.push(task);
    else if (dayDiff >= 2 && dayDiff <= 6) groups.thisWeek.push(task);
    else groups.later.push(task);
  }

  return groups;
}
