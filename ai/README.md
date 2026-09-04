# AI Development Workspace — Mobile

This folder is the **memory of the project**. It exists so that any agent (or human) can
stop work at any point and resume days later without re-reading the codebase or
re-deriving decisions that were already made.

> **Repo role:** Android-first mobile client. Expo SDK 57 + React Native 0.86 + Expo Router.
> **Sibling repo:** `../personal-task-tracker-backend` (Express + MongoDB API).
> **Design source:** `../stitch_swifttask_android_tracker/` — 7 screens as `code.html` +
> `screen.png`, plus `core_productivity/DESIGN.md` (the token definitions).

---

## Session protocol (read this first, every session)

### 1. Start of session — read in this exact order, and stop there

| Order | File | Why |
| ----- | ---- | --- |
| 1 | `ai/PROGRESS.md` | Where we stopped, what is in flight, what is next. **Always current.** |
| 2 | `ai/TASKS.md` — only the one task you are about to do | Its acceptance criteria and file list. |
| 3 | The 1–3 spec sections that task references | Screen spec / token / contract detail for that task only. |

**Do not** read every file in `ai/` at the start of a session, and **do not** open the
original `code.html` files unless a task tells you to — `ai/SCREEN_ANALYSIS.md` already
contains everything extracted from them. Each task names exactly which sections it needs.
That is the token-saving contract of this folder.

### 2. During the session

- Work **one task at a time**, in `TASKS.md` order, unless `PROGRESS.md` says otherwise.
- Set a task to `[~]` the moment you start it; `[x]` only when every acceptance criterion passes.
- Non-obvious technical choice? Append one short entry to `ai/DECISIONS.md`.
- Product question you cannot answer? Append it to `ai/OPEN_QUESTIONS.md`, take the
  documented default, keep going. **Never block.**

### 3. End of session — mandatory, do this before you stop

Even if you are stopping mid-task:

1. Update `ai/PROGRESS.md`: `Last updated`, `Current task` + `Exact resume point`
   (file, component, what is half-written), `Next 3 tasks`, anything broken.
2. Append one entry to `ai/SESSION_LOG.md` (5 lines max).
3. Make sure `npm run typecheck` and `npm run lint` pass, or record in `PROGRESS.md`
   precisely what fails and why.
4. Commit. Message format: `<task-id>: <what changed>` e.g. `M3.2: dashboard summary tiles`.

**A session that ends without step 1 has lost the work.** That is the only real failure mode here.

---

## File index

| File | Read when | Changes often? |
| ---- | --------- | -------------- |
| `PROGRESS.md` | **Every session, first.** Resume state. | Every session |
| `TASKS.md` | Every session, the current task only. Phased backlog with IDs. | Every session |
| `SESSION_LOG.md` | When you need history of *why* things moved. Append-only. | Every session |
| `SCREEN_ANALYSIS.md` | **Any task that builds a screen.** Per-screen spec extracted from the designs. | Rarely |
| `DESIGN_SYSTEM.md` | Any task that writes a style. Tokens + component specs + the Material Symbols mapping. | Rarely |
| `API_CONTRACT.md` | Any task that calls the API. **Mirror of the backend's canonical copy.** | Per-phase |
| `ARCHITECTURE.md` | Before writing your first file in a session. Folder layout, state, navigation, conventions. | Rarely |
| `PRD.md` | Once at project start, or when scope is unclear. | Rarely |
| `TESTING.md` | Any task with a test or a manual-verification criterion. | Rarely |
| `DECISIONS.md` | When you are about to re-litigate a choice. Check here first. | Occasionally |
| `OPEN_QUESTIONS.md` | When blocked on product intent. | Occasionally |

---

## Hard rules for this repo

1. **`API_CONTRACT.md` here is a MIRROR.** The backend copy is canonical. Never change
   this file alone — edit the backend's copy first, mirror it here in the same session,
   and note it in both `PROGRESS.md` files.
2. **Never guess a response shape.** If a field is not in `API_CONTRACT.md`, it does not
   exist. Add it to the contract (backend first) before writing code that reads it.
3. **Read `AGENTS.md` in the repo root before writing Expo code.** SDK 57 changed a lot.
   The versioned docs are at <https://docs.expo.dev/versions/v57.0.0/> — check them rather
   than writing from memory of an older SDK.
4. **Tokens, not literals.** No raw hex, no magic numbers for spacing. Everything comes
   from `src/constants/theme.ts` (`DESIGN_SYSTEM.md` says what belongs there).
5. **Every screen needs loading, empty, and error states.** None were designed — the
   defaults are specified in `SCREEN_ANALYSIS.md` (gaps G9, G10). A screen without all
   three is not done.
6. **Stay Expo-Go-buildable through v1 — no exceptions.** Nothing in the v1 scope needs a
   native module. Voice capture (FR-5) is **UI only**: we build it against the
   `VoiceRecognizer` interface with a pure-JavaScript mock, and the owner supplies the real
   engine separately (D-M11). **Never add an audio or speech dependency to satisfy it.**
   Any other new native module needs a recorded decision first.
