# Start here

**Before doing anything else, read [`ai/README.md`](ai/README.md).** It contains the
session protocol: which files to read, in what order, and — critically — what to write
back before you stop.

Then read [`ai/PROGRESS.md`](ai/PROGRESS.md). That is the resume point: where the last
session stopped, what is in flight, and what comes next.

## The short version

| Step | Do |
| ---- | -- |
| **Start** | `ai/PROGRESS.md` -> the single task in `ai/TASKS.md` -> only the spec sections that task names |
| **During** | One task at a time. Mark `[~]` when you start, `[x]` when every acceptance criterion passes. |
| **End** | Update `ai/PROGRESS.md`, append to `ai/SESSION_LOG.md`, ensure typecheck + lint pass, commit. |

**Do not read the whole `ai/` folder at the start of a session**, and **do not open the
Stitch `code.html` files** — `ai/SCREEN_ANALYSIS.md` already contains everything extracted
from them. Every task names exactly which spec sections it needs.

**A session that ends without updating `ai/PROGRESS.md` has lost the work.**

# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any
code. SDK 57 renamed and moved a lot; writing from memory of an older SDK is how a session
burns an hour.

`reactCompiler` is enabled in `app.json` — **do not hand-write `useMemo`, `useCallback`, or
`React.memo`** for ordinary render optimisation. The compiler handles it.

## Hard rules

1. `ai/API_CONTRACT.md` here is a **MIRROR**. The canonical copy is
   `../personal-task-tracker-backend/ai/API_CONTRACT.md`. Never edit this one first.
2. Tokens, not literals — no raw hex, no magic spacing numbers. Everything comes from
   `src/constants/theme.ts`. See `ai/DESIGN_SYSTEM.md`.
3. Icons only via `<Icon name="..." />`. A direct `MaterialIcons` import bypasses the
   symbol mapping and renders empty boxes.
4. Every screen needs loading, empty, and error states. None were designed; the defaults
   are in `ai/SCREEN_ANALYSIS.md`.
5. Tokens go in `expo-secure-store`, never `AsyncStorage`.
6. Stay Expo-Go-buildable through v1. Voice capture is **UI only** — build to the
   `VoiceRecognizer` seam in `ai/ARCHITECTURE.md`; never add an audio or speech dependency.
   The owner implements the engine separately.
7. Conventions are in `ai/ARCHITECTURE.md`. Follow them rather than introducing new patterns.
