import { describe, expect, it } from 'vitest';

import { computeTriggerDate } from '@/utils/task-reminder';

describe('computeTriggerDate', () => {
  it('fires exactly at dueAt for a timed task', () => {
    const due = new Date(2026, 8, 10, 15, 30, 0, 0); // Sep 10, 3:30pm local
    const now = new Date(2026, 8, 10, 9, 0, 0, 0);

    expect(computeTriggerDate({ dueAt: due.toISOString(), hasTime: true }, now)).toEqual(due);
  });

  it('fires at 9am local on the due date for a date-only task (D-M16)', () => {
    // A date-only task is stored end-of-day local (backend D-003) — firing then would be
    // useless, so this reminder default fires at 9am local on the same calendar day instead.
    const dueEndOfDay = new Date(2026, 8, 10, 23, 59, 59, 999);
    const now = new Date(2026, 8, 10, 8, 0, 0, 0);

    expect(computeTriggerDate({ dueAt: dueEndOfDay.toISOString(), hasTime: false }, now)).toEqual(
      new Date(2026, 8, 10, 9, 0, 0, 0),
    );
  });

  it('returns null once the computed trigger moment has already passed', () => {
    const due = new Date(2026, 8, 1, 9, 0, 0, 0);
    const now = new Date(2026, 8, 2, 0, 0, 0, 0);

    expect(computeTriggerDate({ dueAt: due.toISOString(), hasTime: true }, now)).toBeNull();
  });

  it('returns null for a date-only task once 9am on the due date has passed', () => {
    const dueEndOfDay = new Date(2026, 8, 10, 23, 59, 59, 999);
    const now = new Date(2026, 8, 10, 12, 0, 0, 0); // past 9am, same day

    expect(computeTriggerDate({ dueAt: dueEndOfDay.toISOString(), hasTime: false }, now)).toBeNull();
  });

  it('returns null when there is no due date', () => {
    expect(computeTriggerDate({ dueAt: null, hasTime: false })).toBeNull();
  });
});
