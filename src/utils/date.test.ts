import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

import type { Task } from '@/types/api';
import { formatDueLabel, groupTasksByBucket, toApiDateString, toApiTimeString } from '@/utils/date';

describe('toApiDateString / toApiTimeString', () => {
  it('reads local calendar getters, never UTC — never a composed ISO timestamp (D-M09)', () => {
    // A local time that would fall on a different UTC calendar day at extreme offsets;
    // constructed via local-component Date() so getFullYear/getMonth/getDate agree with
    // "what the user picked", not with toISOString()'s UTC day.
    const picked = new Date(2026, 8, 5, 23, 45); // 5 Sep 2026, 23:45 local
    expect(toApiDateString(picked)).toBe('2026-09-05');
    expect(toApiTimeString(picked)).toBe('23:45');
  });

  it('pads single-digit month, day, hour, and minute', () => {
    const picked = new Date(2026, 0, 5, 4, 5);
    expect(toApiDateString(picked)).toBe('2026-01-05');
    expect(toApiTimeString(picked)).toBe('04:05');
  });
});

const UTC = 'UTC';
// Thursday.
const NOW = new Date('2026-09-03T12:00:00Z');

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('formatDueLabel', () => {
  it('returns null when there is no due date', () => {
    expect(formatDueLabel(null, false, UTC, NOW)).toBeNull();
  });

  it('never renders a time for a date-only task, however far away', () => {
    expect(formatDueLabel('2026-09-03T23:59:59.999Z', false, UTC, NOW)).toBe('Sep 3');
    expect(formatDueLabel('2026-12-25T23:59:59.999Z', false, UTC, NOW)).toBe('Dec 25');
  });

  it('renders a time for a today, timed task', () => {
    expect(formatDueLabel('2026-09-03T16:30:00.000Z', true, UTC, NOW)).toBe('4:30 PM');
  });

  it('renders "Yesterday" for a task due the prior calendar day', () => {
    expect(formatDueLabel('2026-09-02T10:00:00.000Z', true, UTC, NOW)).toBe('Yesterday');
  });

  it('renders "N days ago" for 2-6 days past', () => {
    expect(formatDueLabel('2026-08-31T10:00:00.000Z', true, UTC, NOW)).toBe('3 days ago');
  });

  it('renders "Tomorrow" for the next calendar day', () => {
    expect(formatDueLabel('2026-09-04T10:00:00.000Z', true, UTC, NOW)).toBe('Tomorrow');
  });

  it('renders a weekday name for 2-6 days ahead', () => {
    // NOW is Thursday 2026-09-03; +2 days is Saturday 2026-09-05.
    expect(formatDueLabel('2026-09-05T10:00:00.000Z', true, UTC, NOW)).toBe('Saturday');
  });

  it('renders an absolute date beyond 6 days in either direction', () => {
    expect(formatDueLabel('2026-09-28T10:00:00.000Z', true, UTC, NOW)).toBe('Sep 28');
    expect(formatDueLabel('2026-08-20T10:00:00.000Z', true, UTC, NOW)).toBe('Aug 20');
  });

  it('resolves calendar days in the given timezone, not UTC', () => {
    // 2026-09-03T23:30:00Z is already 2026-09-04 05:00 in Asia/Colombo (+5:30) — tomorrow, not today.
    expect(formatDueLabel('2026-09-03T23:30:00.000Z', true, 'Asia/Colombo', NOW)).toBe('Tomorrow');
  });
});

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: '1',
    title: 'Task',
    description: null,
    category: null,
    dueAt: null,
    hasTime: false,
    priority: 'medium',
    recurrence: 'none',
    status: 'pending',
    completedAt: null,
    isOverdue: false,
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

describe('groupTasksByBucket', () => {
  it('sorts a task with no due date into noDate', () => {
    const groups = groupTasksByBucket([makeTask({ id: 'a', dueAt: null })], UTC, NOW);
    expect(groups.noDate.map((t) => t.id)).toEqual(['a']);
  });

  it('trusts the server-computed isOverdue flag rather than recomputing it (D-005)', () => {
    // dueAt says "today", but the server has already flagged it overdue.
    const groups = groupTasksByBucket(
      [makeTask({ id: 'a', dueAt: '2026-09-03T08:00:00.000Z', isOverdue: true })],
      UTC,
      NOW,
    );
    expect(groups.overdue.map((t) => t.id)).toEqual(['a']);
    expect(groups.today).toHaveLength(0);
  });

  it('groups today, tomorrow, this week, and later correctly', () => {
    const tasks = [
      makeTask({ id: 'today', dueAt: '2026-09-03T16:00:00.000Z' }),
      makeTask({ id: 'tomorrow', dueAt: '2026-09-04T16:00:00.000Z' }),
      makeTask({ id: 'thisWeek', dueAt: '2026-09-06T16:00:00.000Z' }),
      makeTask({ id: 'later', dueAt: '2026-09-15T16:00:00.000Z' }),
    ];

    const groups = groupTasksByBucket(tasks, UTC, NOW);

    expect(groups.today.map((t) => t.id)).toEqual(['today']);
    expect(groups.tomorrow.map((t) => t.id)).toEqual(['tomorrow']);
    expect(groups.thisWeek.map((t) => t.id)).toEqual(['thisWeek']);
    expect(groups.later.map((t) => t.id)).toEqual(['later']);
  });

  it('resolves the day boundary at 00:00:00 / 23:59:59 in the given timezone', () => {
    // 2026-09-03T23:30:00Z is 2026-09-04 in Asia/Colombo — tomorrow, not today, there.
    const task = makeTask({ id: 'a', dueAt: '2026-09-03T23:30:00.000Z' });
    expect(groupTasksByBucket([task], 'UTC', NOW).today.map((t) => t.id)).toEqual(['a']);
    expect(groupTasksByBucket([task], 'Asia/Colombo', NOW).tomorrow.map((t) => t.id)).toEqual(['a']);
  });
});
