# Testing Strategy — Mobile

Read this for any task whose acceptance criteria mention a test or a manual check.

**Position:** this is a UI-heavy client for a single-user app. The honest, useful split is
**thin automated tests over the pure logic, and a disciplined manual checklist for the
screens.** Chasing high automated coverage of React Native views costs far more than it
catches here — but the date and formatting logic is exactly where silent, hard-to-spot
bugs live, and that part is cheap to test.

---

## What is automated

**Stack:** Vitest (set up in M3.1, alongside `utils/date.ts` — its first subject).

```bash
npm i -D vitest @vitest/coverage-v8
```

Vitest over Jest: no Babel/transform config to maintain for TypeScript, and no
`jest-expo` preset to keep aligned with the SDK. These tests import **pure functions
only** — nothing that touches React Native — so no native mocking is needed.

Keep tests beside their source: `src/utils/date.test.ts`.

### Must be tested

| Subject | Cases |
| ------- | ----- |
| **`formatDueLabel`** (M3.1) | All 8 branches: no date · date-only (`hasTime: false` -> **never** renders a time) · today-with-time · "Yesterday" · "3 days ago" · "Tomorrow" · weekday name this week · absolute date beyond |
| **`groupTasksByBucket`** (M3.1) | The six Tasks-list groups; boundaries at 23:59:59 and 00:00:00; a non-UTC timezone (`Asia/Colombo`, +5:30) |
| **`tint()`** (M1.1) | `tint('#0058bd', 0.12)` -> `'#0058bd1f'`; alpha 0 and 1; already-8-digit input |
| **Icon mapping** (M1.3) | Every one of the 41 design names resolves to a non-empty entry, in both `filled` states |
| **Single-flight refresh** (M2.2) | Six concurrent 401s trigger **exactly one** refresh call; a failed refresh signs out; no infinite retry loop |
| **Request body composition** (M6.3) | `POST /tasks` sends `dueDate` and `dueTime` as separate strings — **never** a composed ISO timestamp (D-M09) |

The refresh test uses a stubbed `fetch`, not a running backend.

**Fix the clock** in any date test — `vi.setSystemTime(new Date('2026-09-03T12:00:00Z'))`.
Without it the suite passes today and fails at midnight, on the 1st of a month, or across
a DST change, and looks like flakiness rather than a real gap.

### Not automated

Screens, navigation, and gestures. No `@testing-library/react-native` in v1 — the setup
and maintenance cost exceeds the value for a 9-screen single-user app, and the failure
modes that actually matter here (a wrong tint, a missed empty state, a 44dp touch target)
are ones a snapshot test would happily pass.

Revisit if the app grows past ~15 screens or gains a second developer.

---

## Manual verification checklist

Run the relevant block before marking a screen task `[x]`.

### Every screen

- [ ] **Loading** — skeletons in the real content's geometry, not a centred spinner
- [ ] **Empty** — icon, one line of explanation, and the primary action (gap G9)
- [ ] **Error** — inline banner with Retry; cached content stays visible (gap G10)
- [ ] **Light and dark** — no invisible text, no untinted surface
- [ ] **Largest Android font scale** — nothing clipped, nothing overlapping
- [ ] **Every touch target >= 48x48dp** — check the checkbox, the visibility toggle, and
      `more_vert` in particular; all three have smaller visuals
- [ ] **Icon-only buttons have `accessibilityLabel`s**
- [ ] **Android hardware back** does the expected thing — closes a sheet before navigating

### The bugs most likely to ship

Each of these has already been reasoned about; these are the checks that catch a regression.

| Check | Screen |
| ----- | ------ |
| Tapping a task's **checkbox does not navigate**; tapping elsewhere on the card does | Dashboard, Tasks |
| The checkbox fills **instantly** with the network throttled to 3G (NFR-7) | Dashboard |
| A forced completion failure **reverts** the checkbox and shows an inline error, never an alert | Dashboard |
| Dashboard sections render **Today before Overdue**, in API order, with no client sort | Dashboard |
| A **zero-count Overdue tile is absent**, not rendered as a red "0" | Dashboard |
| A **date-only** task shows no time anywhere | all |
| A task due **17:00 today, checked at 18:00 today, is not Overdue** (D-004) | Dashboard, Tasks |
| "1 day past the original deadline" — **singular**, and never "0 days" | Task Details |
| The **Original Deadline card matches the late-completion alert**; a rescheduled task shows both dates | Task Details |
| The word **"subtask" appears nowhere** (gap G5) | Task Details |
| A **plain pending task shows no status badges** (gap G12) | Task Details |
| **Both** the header Save and the check FAB save the task | Create Task |
| A category created via **"+ New" is auto-selected** on return | Create Task |
| Choosing a repeat with **no due date prompts for a date** rather than 422ing | Create Task |
| **Filtered-empty** copy names the filter and offers "Clear filter" | Tasks |
| **Category counts show pending only** and update after completing a task | Categories |
| **Category delete** offers reassignment when the category has tasks | Categories |
| **Sign Out** clears SecureStore and cannot be back-navigated past | Profile |
| A **cold start with a stored token does not flash Sign In** (FR-1.6) | app boot |

### Backend-integration checks

- [ ] Backend **stopped** -> every screen shows "Can't reach the server" with a Retry, no crash
- [ ] Access token **expired** -> a request refreshes transparently; the user notices nothing
- [ ] Refresh token **revoked** -> the user is signed out cleanly, not left on a broken screen
- [ ] **Airplane mode** -> cached lists render; a mutation fails with a clear message (NFR-10)
- [ ] **Device timezone changed** -> "today" follows the device, not the server (NFR-11)

---

## Where to run

| Target | Priority |
| ------ | -------- |
| **Android emulator** | primary — Android is the tuned target (NFR-1) |
| **Physical Android device** | before any phase is called done; touch targets and font scaling only really show up here |
| iOS simulator | occasional smoke check; must not be broken, is not tuned |
| Web | not a target (`OPEN_QUESTIONS.md` Q9) |

---

## Definition of done, per task

1. Acceptance criteria in `TASKS.md` all pass
2. The relevant manual checklist block is walked
3. `npm run typecheck` passes
4. `npm run lint` passes
5. `npm test` passes, where the task has automated tests
6. `PROGRESS.md` updated and the work committed
