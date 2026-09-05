# PROGRESS — Mobile

> **This is the resume point. Read it first, update it last, every session.**
> Keep it under one screen. It is state, not history — history goes in `SESSION_LOG.md`.

**Last updated:** 2026-09-05 — end of session, work paused here
**Updated by:** local task-reminder notifications session (D-M16)

---

## Where we are

**Phases M0 through M9 are done**, same as before. M10 (Polish) is still partially done:
M10.1/M10.2/M10.5 remain `[ ]` — they need a physical device/emulator this environment
doesn't have.

**The backend blocker noted in the previous update is resolved.** As of this session,
`../personal-task-tracker-backend` implements the full API — auth, categories, tasks
(CRUD + lifecycle + recurrence), and dashboard — all 23 endpoints in `API_CONTRACT.md`,
tested and verified end to end against a real MongoDB, and committed there
(`6adf397`). This repo's M4–M8 work is no longer just *built and unverified* — it has a
real backend to talk to now. Still worth an actual run against it (this session did not
launch the app on a device/simulator; see Health of the tree).

**New this session:** local, on-device task reminders (D-M16, `OPEN_QUESTIONS.md` Q12) —
not part of any M-phase, added on request after B7.3 (backend's deferred push-notification
task) was flagged as having zero design behind it. Client-only, no backend change:
- `src/utils/task-reminder.ts` — pure `computeTriggerDate` (due moment for a timed task,
  9am local on the due date for a date-only one), deliberately kept free of any
  `expo-notifications`/`react-native` import so it stays unit-testable under plain Vitest.
- `src/services/task-notifications.ts` — schedules/cancels via `expo-notifications`, using
  each task's own `id` as the notification identifier (no separate id-mapping store).
- Wired into `useCreateTask`/`useUpdateTask`/`useCompleteTask`/`useReopenTask`
  (`src/hooks/use-tasks.ts`), the task detail screen's direct delete/reschedule calls
  (`src/app/task/[id].tsx`), and `signOut`/`onRefreshFailed` in `auth-provider.tsx`
  (cancel-all, so reminders don't leak across accounts on a shared device).
- `src/hooks/use-task-notification-router.ts` deep-links a tapped reminder to `/task/[id]`,
  mounted once in `_layout.tsx`, which also calls `configureNotifications()` at module
  scope and adds `"expo-notifications"` to `app.json`'s `plugins`.
- Confirmed local scheduled notifications still work in Expo Go (only *remote* push was
  dropped there, SDK 53+ Android) — this doesn't change how the app must be run.

---

## Current task

**None in flight.** Nothing half-written.

**Next session:** now that the backend is real, this is a good point to actually run the
app against it (register → dashboard → create a task → complete it) rather than continuing
to rely on bundle-only verification. M10.1/M10.2/M10.5 still need a device.

---

## Next 3 tasks

1. **Run the app against the live backend for the first time** — register, sign in, create
   a category/task, complete a recurring one, confirm the dashboard matches. This has
   never actually happened; everything so far is bundle-verified or backend-integration-
   tested in isolation, not the two together.
2. **M10.1 — Dark mode audit** (needs a device/emulator with eyes on it)
3. **M10.2 — Accessibility audit** (needs a device — TalkBack, largest font scale)

---

## Blockers

**None that block development.** The backend is no longer a blocker (see above). The only
remaining gap is access to a physical device/emulator for M10.1/M10.2/M10.5 and for an
actual live run of the app.

---

## Health of the tree

| Check | State |
| ----- | ----- |
| `npm run typecheck` | **Passing** |
| `npm run lint` | **Passing** |
| `npm test` (Vitest) | **Passing** — 117 tests |
| `npx expo start --web` bundle | **Bundles cleanly** — 1632 modules, checked this session after the notification work |
| Runs against the live backend | **Not verified this session** — no device/emulator; the backend itself was separately smoke-tested end to end in its own repo |

### Git

Backend: committed (`6adf397`), not pushed. **This repo (mobile): this session's
notification work is not yet committed** — everything from the previous M0–M9 session was
already committed per that session's own note.

---

## Contract sync status

`ai/API_CONTRACT.md` — **this is a MIRROR.** Canonical copy:
`../personal-task-tracker-backend/ai/API_CONTRACT.md`.

| | |
| - | - |
| Last synced with backend | 2026-09-03 |
| In sync? | **Yes.** The backend's B1–B6 implementation session matched the existing contract exactly — no contract text changed, so nothing to mirror. This session's notification work makes no backend calls and isn't part of the contract at all (D-M16, local-only). |

Never edit this repo's copy first. Change the backend copy, mirror it here in the same
session, and update this row in both repos.

---

## Notes for the next session

- Read `ai/README.md` (session protocol) first, then this file, then `ai/DECISIONS.md`
  top-to-bottom once if it's been a while — D-M16 (this session) is the newest entry.
- **The backend is real now.** Don't assume M4–M8's API calls are still unverified against
  it — they're contract-correct and the backend now implements that contract, but the
  actual live pairing has still never been run. That first run may still surface something
  neither side's isolated testing caught.
- Local task reminders (D-M16) are genuinely undesigned product surface — no notification
  settings screen, no per-task reminder-time control, no way to opt out short of denying
  the OS permission prompt. `OPEN_QUESTIONS.md` Q12 has the full trade-off if a real
  notification settings screen or server-push ever gets designed.
- `src/utils/task-reminder.ts` vs. `src/services/task-notifications.ts` is a deliberate
  split, not two files that happened to grow apart — keep pure reminder-timing logic in
  the former (importable under plain Vitest) and anything touching `expo-notifications` in
  the latter (which pulls in RN's `__DEV__` global and breaks under Vitest if imported at
  module scope from a test file).
