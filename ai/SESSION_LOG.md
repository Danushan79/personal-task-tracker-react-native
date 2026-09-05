# Session Log — Mobile

Append-only history. **One entry per working session, max 5 lines**, added at the end of
the session, newest at the bottom.

This is *why things happened*. Current state lives in `PROGRESS.md` — do not duplicate it here.

**Template:**

```
## YYYY-MM-DD — <session focus>
- Done: <task ids completed>
- In progress: <task id + exactly where it stopped, or "none">
- Decisions: <D-MNNN added, or "none">
- Notes: <anything the next session would waste time rediscovering>
```

---

## 2026-09-03 — Documentation bootstrap

- Done: none (no code). Analysed all 7 Stitch screens (HTML + screenshots) and both repo
  scaffolds; wrote the full `ai/` set: README (session protocol), SCREEN_ANALYSIS,
  DESIGN_SYSTEM, ARCHITECTURE, TASKS, PROGRESS, DECISIONS, TESTING, plus mirrored copies of
  PRD, API_CONTRACT, and OPEN_QUESTIONS from the backend.
- In progress: none. Next session starts at M0.1.
- Decisions: D-M01 through D-M10 recorded. D-M10 (voice deferred to M9) is provisional and
  depends on `OPEN_QUESTIONS.md` Q1.
- Notes: the design defines **light colours only** — the dark palette in `DESIGN_SYSTEM.md`
  §1 is derived (D-M02) and needs the designer's review. The prose in `DESIGN.md` names
  Google brand colours that contradict its own tokens; the tokens won (D-M01).
- Notes: M0–M3 need no backend, so there is a full phase of useful work before the API
  exists. 12 design gaps (G1–G12) found and given defaults in `PRD.md` §7; the whole set is
  awaiting the owner's verification pass.

---

## 2026-09-03 — Owner verification round 1

- Done: no code. Applied the owner's answers: **build the voice UI, do not build the
  transcription** — they implement the engine separately.
- Decisions: **D-M11** added, superseding D-M10. Voice moves from a blocked v1.1 fast-follow
  to unblocked v1 work.
- Changes: new "Voice capture seam" section in `ARCHITECTURE.md` (the `VoiceRecognizer`
  interface — this is the handoff contract, do not change it without the owner); phase M9
  rewritten as 7 UI-only tasks; M6.6 changed from a disabled placeholder to the real idle
  layout; `SCREEN_ANALYSIS.md` §5(a), both PRD sections, and the Expo Go rules updated.
- Notes: **Expo Go now works through all of v1** — the mock recognizer is plain JavaScript.
  That was the constraint that had pushed voice last, and it is gone.
- Notes: the hard rule that matters most here — **never add an audio or speech dependency**.
  Build to the interface; the owner swaps in their implementation at one line in
  `src/features/voice/index.ts`.

---

## 2026-09-03 (end of day) — session paused

- Done: **no application code.** This session produced documentation only — the `ai/`
  workspace (12 files), an updated `AGENTS.md`, and owner verification round 1 applied.
- In progress: none. Nothing half-written. Resume at **M0.1**.
- Decisions: none beyond D-M11 earlier today.
- Notes: **M0–M3 need no backend**, so there is a full phase of work available tomorrow
  regardless of API progress — design system, shell, shared components.
- Notes: **nothing is committed** — the scaffold and the whole `ai/` folder are untracked on
  top of `a900230`. Commit before starting M0.

---

## 2026-09-05 — M1 through M9 built end to end; M10 partial

- Done: all of M1, M2, M3, M4, M5, M6, M7, M8, M9. M10.3, M10.4, M10.6. Every task's
  `npm run typecheck && npm run lint` passed, and `npx expo export --platform android`
  was bundle-checked after every phase (no device/emulator was available this session).
- In progress: none. M10.1 (dark mode audit) and M10.2 (accessibility audit) need a real
  device/TalkBack pass; M10.5 (performance) needs profiling on-device. None of the three
  are startable without one.
- Decisions: D-M12 (`Stack.Protected` over the manual `<Redirect>` gate), D-M13 (correcting
  the stale "`@expo/vector-icons` already present" claim — it wasn't, installed in M1.3),
  D-M14 (`useState(() => new Animated.Value(x))`, never `useRef(...).current` — this repo's
  `react-hooks/refs` rule forbids it), D-M15 (the one `set-state-in-effect` disable pattern
  for "stay mounted through an exit animation" components).
- Notes: **the backend is now the bottleneck, not mobile.** It still only has `GET
  /health` (confirmed again this session). Every screen is built and wired to the typed
  API layer per `ai/API_CONTRACT.md`, but none of it has run against a live backend —
  only bundled and typechecked. Vitest was set up in M3.1 (108 -> 112 tests by the end of
  the session) and used to backfill tests TESTING.md had called "must be tested" for
  earlier phases (tint, icon mapping, single-flight refresh) once the infra existed.
  `@react-native-community/netinfo` and `@react-native-community/datetimepicker` (already
  listed as installed but verify before trusting) are now real dependencies. The Tasks
  tab-bar icons and the Dashboard's empty-vs-all-caught-up heuristic are both
  inferences not explicitly nailed down in the extracted spec — flagged in `PROGRESS.md`.
