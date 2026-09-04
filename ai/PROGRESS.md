# PROGRESS — Mobile

> **This is the resume point. Read it first, update it last, every session.**
> Keep it under one screen. It is state, not history — history goes in `SESSION_LOG.md`.

**Last updated:** 2026-09-05 — **end of session, work paused here**
**Updated by:** M0 groundwork session

---

## Where we are

**Phase:** M0 — Groundwork. **M0.1 and M0.2 done.** M1 (design system) has not started.

This session: `npm install`, `npm run typecheck`, `npm run lint` all verified clean on
the scaffold, then `expo-secure-store`, `@react-native-community/datetimepicker`,
`@expo-google-fonts/inter`, and `@tanstack/react-query` were installed via
`npx expo install` / `npm i` per M0.2. `app.json`'s `plugins` array now includes
`expo-secure-store` and `@react-native-community/datetimepicker`. The owner confirmed on
a physical device via Expo Go that the placeholder screen renders and correctly shows
the resolved `EXPO_PUBLIC_API_URL` from `.env.local` (the owner's deployed Railway
backend, not a local address) — satisfying M0.1's accept criterion.

The source tree beyond `package.json`/`package-lock.json`/`app.json` is still the
original Expo scaffold, untouched:

- Expo Router with a single placeholder route (`src/app/index.tsx`) — a Stack, not tabs
- `src/api/client.ts` — a good fetch wrapper. **Extend it in M2.2; do not rewrite it.**
- `src/constants/config.ts` — API base URL resolution. **Correct as is; leave it alone.**
- `src/constants/theme.ts` — Expo-template placeholder palette. **Replaced in M1.1.**
- `themed-text.tsx` / `themed-view.tsx` — template variants, rewritten in M1.2

`ai/TASKS.md`: M0.1 and M0.2 are `[x]`. Everything from M1 onward is still `[ ]`.

---

## Current task

**None in flight.** Nothing is half-written — the tree is clean to resume against.

**Next session starts at M1.1 — Replace `src/constants/theme.ts`.**

---

## Next 3 tasks

1. **M1.1** — Replace `src/constants/theme.ts` with the real design tokens
2. **M1.2** — Inter fonts + `ThemedText` rewrite
3. **M1.3** — `<Icon>` component

None of these need the backend. **M0 through M3 is a full phase of work with no API
dependency** — roughly the design system, the shell, and the shared components.

---

## Blockers

**None.** The backend blocker from the last update is resolved: the backend has
completed its own B0 groundwork and is deployed and reachable at
`https://personal-task-tracker-backend-production.up.railway.app` (health check
verified `200 {"database":"connected"}` this session). It has **no feature endpoints
yet** beyond `/health` — B1 (auth) hasn't started on that side — so M4 onward still
can't be built, but that doesn't block **M1–M3**, which is the next chunk of work here.

---

## Health of the tree

| Check | State |
| ----- | ----- |
| `npm run typecheck` | **Passing** |
| `npm run lint` | **Passing** |
| Tests | **None.** No test runner configured — see `TESTING.md`; set up in M3.1. |
| Runs on device | **Verified** — owner confirmed via Expo Go on a physical device, placeholder screen shows the correct resolved API base URL |

### Git — still needs attention

**Nothing is committed beyond `a900230 Initial commit`.** The scaffold, `ai/` workspace,
and this session's dependency additions are all still sitting uncommitted:

```
 M .gitignore, README.md
?? src/  package.json  package-lock.json  tsconfig.json  eslint.config.js  app.json
?? assets/  .claude/  .vscode/  .env.example  .prettierrc.json  .prettierignore
?? ai/  AGENTS.md  CLAUDE.md
```

**Commit before starting M1.** Same advice as last time — now with dependency changes
riding on top too. (Note: `.env.local` holding the real Railway URL is correctly
gitignored — do not force-add it.)

---

## Contract sync status

`ai/API_CONTRACT.md` — **this is a MIRROR.** Canonical copy:
`../personal-task-tracker-backend/ai/API_CONTRACT.md`.

| | |
| - | - |
| Last synced with backend | 2026-09-03 |
| In sync? | **Yes**, unchanged this session — no contract-affecting work happened (M0 is groundwork only). |

Never edit this repo's copy first. Change the backend copy, mirror it here in the same
session, and update this row in both repos.

---

## Notes for the next session

- Read `ai/README.md` (session protocol) first, then this file, then the one task you are
  about to do. Nothing else.
- **Read `AGENTS.md` in the repo root before writing Expo code.** SDK 57 changed a lot;
  check <https://docs.expo.dev/versions/v57.0.0/> rather than writing from memory.
- `reactCompiler` is on — **do not hand-write `useMemo`/`useCallback`** for render perf.
- **Do not open the Stitch `code.html` files.** `ai/SCREEN_ANALYSIS.md` has everything
  extracted from them.
- Voice is **UI only** (D-M11) — read `ai/ARCHITECTURE.md` "Voice capture seam" before
  phase M9, and **never add an audio or speech dependency**.
- The dark palette in `DESIGN_SYSTEM.md` §1 is **derived, not designed** — worth flagging
  to the designer during verification.
- `ai/PRD.md` §7 lists 12 design gaps with a default for each; already reflected in
  `SCREEN_ANALYSIS.md`. Do not re-decide them.
- **Testing on a physical device via Expo Go**: if the app ever seems to hang without
  loading, check for a stale Metro process already bound to port 8081
  (`netstat -ano | grep :8081` on Windows) before assuming a network/firewall problem —
  that was the cause of one false alarm this session, not an actual bug.
