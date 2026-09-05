# PROGRESS — Mobile

> **This is the resume point. Read it first, update it last, every session.**
> Keep it under one screen. It is state, not history — history goes in `SESSION_LOG.md`.

**Last updated:** 2026-09-05 — end of session, work paused here
**Updated by:** M1–M10 build-out session

---

## Where we are

**Phases M0 through M9 are done.** M10 (Polish) is partially done: M10.3 (offline), M10.4
(error-state sweep), and M10.6 (README) are complete; M10.1 (dark mode audit), M10.2
(accessibility audit), and M10.5 (performance) are **not done** — they need a physical
device/emulator to actually verify, which this session had no access to.

Every screen in the app is built and wired to the real, typed API layer: Sign In, Sign Up,
Forgot Password (stub), Dashboard, Tasks (grouped + filtered), Create/Edit Task (with the
live voice-to-title UI), Task Details, Categories, New/Edit Category, Profile, Terms. The
design system, shared components, auth flow, and test suite (112 Vitest tests) are all in
place. `npm run typecheck`, `npm run lint`, and `npm test` are green; `npx expo export
--platform android` bundles cleanly — verified repeatedly through the session, after every
phase.

**The one blocker that matters:** the backend (`../personal-task-tracker-backend`) still
implements only `GET /health`. No auth, tasks, categories, or dashboard endpoints exist.
Every screen's API calls are correctly wired against `ai/API_CONTRACT.md`, but **none of
this has been exercised against a live backend** — only bundle-verified. Sign-in, loading
the dashboard, and every mutation will fail at runtime until the backend catches up.

---

## Current task

**None in flight.** Nothing is half-written. `ai/TASKS.md` reflects the true state:
M0–M9 all `[x]`; M10.1, M10.2, M10.5 are the only `[ ]` remaining anywhere in the file.

**Next session should start at M10.1 — Dark mode audit** (needs a device), or, more
usefully, **coordinate with the backend repo** to get B1 (auth) shipped so M0–M9's work
can finally be exercised end-to-end for the first time.

---

## Next 3 tasks

1. **Get the backend's B1 (auth) shipped**, even just `/auth/register` + `/auth/login` +
   `/auth/refresh` — this is what unblocks actually running the app for real, not just
   bundling it. Nothing in mobile blocks this; it's purely backend work.
2. **M10.1 — Dark mode audit** (needs a device/emulator with eyes on it)
3. **M10.2 — Accessibility audit** (needs a device — TalkBack, largest font scale)

---

## Blockers

**Backend has no feature endpoints.** Confirmed again this session (`ls
../personal-task-tracker-backend/src/routes` shows only `health.routes.ts`). This has been
true since M0 groundwork; it is the reason M10.1/M10.2/M10.5 can't be finished here — they
need a running app on a device, and the app can't do anything useful without live auth.

Two stale-documentation issues found and corrected this session (see D-M13 in
`DECISIONS.md`): `@expo/vector-icons` was **not** actually installed despite `TASKS.md`
M0.2 and `DECISIONS.md` D-M03 both claiming it was — installed via `npx expo install`
before M1.3. Worth a healthy skepticism toward this file's own "already present" claims
going forward.

---

## Health of the tree

| Check | State |
| ----- | ----- |
| `npm run typecheck` | **Passing** |
| `npm run lint` | **Passing** |
| `npm test` (Vitest) | **Passing** — 112 tests |
| `npx expo export --platform android` | **Bundles cleanly** — checked after every phase this session |
| Runs on a device | **Not verified this session** — no device/emulator was available; only static bundling was checked |

### Git

Everything from this session is committed, one commit per phase (or per closely-related
pair of phases), with descriptive messages. `git log --oneline` in this repo tells the
story task-by-task if you need it. Nothing pushed to `origin` — that's the owner's call.

---

## Contract sync status

`ai/API_CONTRACT.md` — **this is a MIRROR.** Canonical copy:
`../personal-task-tracker-backend/ai/API_CONTRACT.md`.

| | |
| - | - |
| Last synced with backend | 2026-09-03 |
| In sync? | **Yes**, unchanged this session — no contract-affecting work happened on either side. |

Never edit this repo's copy first. Change the backend copy, mirror it here in the same
session, and update this row in both repos.

---

## Notes for the next session

- Read `ai/README.md` (session protocol) first, then this file, then `ai/DECISIONS.md`
  top-to-bottom once — a lot of non-obvious calls got made this session (D-M12 through
  D-M15) and re-litigating them wastes a session.
- **The backend is the real bottleneck now, not mobile.** Every mobile phase that doesn't
  need it (M0–M3, M9) is done. Everything that does (M4–M8) is *built* but *unverified* —
  the code is real, the endpoints it calls are not.
- `Stack.Protected` (D-M12) replaced the manual `<Redirect>` pattern the original
  `ARCHITECTURE.md` sketch described — it's the maintained SDK-native primitive for the
  auth gate, functionally equivalent, more robust. If `ARCHITECTURE.md` is ever revised,
  update that section to match reality.
- `useState(() => new Animated.Value(x))`, never `useRef(...).current` for a value that
  must survive re-renders (D-M14) — this repo's `react-hooks/refs` lint rule forbids
  reading `ref.current` during render, including the common lazy-init idiom.
- A component that must stay mounted through an exit animation before actually unmounting
  (`BottomSheet`, `VoiceSection`'s transcription panel) needs one targeted
  `react-hooks/set-state-in-effect` disable — see D-M15 for why, and copy the pattern
  rather than re-deriving it.
- The Tasks screen's tab-bar icons (`dashboard`/`checklist`/`category`) were an inference,
  not something the extracted spec stated explicitly — only `category`'s fill-toggle
  behaviour was confirmed in `DESIGN_SYSTEM.md`. Worth flagging to the designer if this
  ever gets a real verification pass.
- The Dashboard's "No tasks yet" vs. "All caught up" distinction (when `sections` is empty)
  uses a heuristic — all counts zero means "no tasks yet"; anything else non-zero
  (completedToday, noDate, upcoming) means "all caught up" — since `GET
  /dashboard/summary` has no direct "has this user ever created a task" signal. Also worth
  a verification pass once real data exists.
