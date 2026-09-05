# Architecture and Conventions — Mobile

Read this once before writing your first file in a session.

**Stack:** Expo SDK 57, React Native 0.86, React 19.2, TypeScript 6 (strict), Expo Router 57.
**Path aliases:** `@/*` -> `src/*`, `@/assets/*` -> `assets/*`.
**Enabled experiments:** `typedRoutes`, `reactCompiler` (both in `app.json`).

> **Before writing any Expo code, read `AGENTS.md` in the repo root.** SDK 57 changed a
> lot; the versioned docs are at <https://docs.expo.dev/versions/v57.0.0/>. Do not write
> from memory of an older SDK — that is how a session burns an hour on a renamed API.

`reactCompiler: true` means **do not hand-write `useMemo` / `useCallback` / `React.memo`**
for ordinary render optimisation. The compiler does it. Manual memoisation adds noise and
occasionally defeats it. Use them only for genuinely expensive non-render work.

---

## Target folder layout

Existing files are marked; the rest is what the phases in `TASKS.md` add.

```
src/
├── app/                                Expo Router — file name = route segment
│   ├── _layout.tsx                     [exists] rewritten in M2.1: providers + auth gate
│   ├── index.tsx                       [exists] DELETED in M2.1 (replaced by the groups)
│   ├── (auth)/
│   │   ├── _layout.tsx                 stack, no header
│   │   ├── sign-in.tsx
│   │   ├── sign-up.tsx
│   │   └── forgot-password.tsx         stub (Q4)
│   ├── (app)/
│   │   ├── _layout.tsx                 Tabs: Dashboard | Tasks | Categories
│   │   ├── index.tsx                   Dashboard
│   │   ├── tasks.tsx                   Tasks list (gap G1)
│   │   └── categories.tsx
│   ├── task/
│   │   ├── new.tsx                     modal
│   │   ├── [id].tsx                    detail
│   │   └── [id]/edit.tsx               modal, reuses the new-task form
│   ├── category/
│   │   ├── new.tsx                     modal
│   │   └── [id]/edit.tsx               modal
│   ├── profile.tsx                     gap G4
│   └── terms.tsx                       gap G11
├── api/
│   ├── client.ts                       [exists] extend with auth + X-Timezone (M2.5)
│   ├── auth.api.ts                     typed wrappers per resource
│   ├── task.api.ts
│   ├── category.api.ts
│   ├── dashboard.api.ts
│   └── voice.api.ts                    [D-M17] transcribe (multipart) + parse-task
├── types/
│   └── api.ts                          TS mirrors of every API_CONTRACT shape
├── hooks/
│   ├── use-color-scheme.ts             [exists]
│   ├── use-theme.ts                    [exists] rewritten in M1.1
│   ├── use-auth.ts                     session context consumer
│   ├── use-tasks.ts                    query + mutation hooks
│   ├── use-categories.ts
│   ├── use-dashboard.ts
│   └── use-voice-task-fill.ts          [D-M17] wraps useVoiceCapture; transcript -> task draft
├── providers/
│   ├── auth-provider.tsx               token storage, refresh, sign in/out
│   └── query-provider.tsx              TanStack Query client
├── components/
│   ├── ui/                             primitives — no API knowledge
│   │   ├── icon.tsx                    THE symbol-name mapping (DESIGN_SYSTEM.md §7)
│   │   ├── button.tsx, text-field.tsx, checkbox.tsx, badge.tsx, pill.tsx
│   │   ├── fab.tsx, bottom-sheet.tsx, skeleton.tsx
│   │   ├── empty-state.tsx, error-banner.tsx
│   │   └── themed-text.tsx             [exists] rewritten in M1.2
│   └── task/                           feature components — may know API types
│       ├── task-card.tsx, section-header.tsx, summary-tile.tsx
│       ├── category-pill.tsx, category-row.tsx, status-badge.tsx
│       └── task-form.tsx               shared by new + edit
├── constants/
│   ├── config.ts                       [exists] API base URL — keep as is
│   ├── theme.ts                        [exists] REPLACED in M1.1 with the real tokens
│   └── taxonomy.ts                     the 10 icons + 7 colours, mirroring the backend
├── features/
│   └── voice/                          see "Voice capture seam" below
│       ├── types.ts                    VoiceRecognizer interface — THE handoff contract
│       ├── mock-recognizer.ts          scripted stand-in; kept for dev/tests (D-M17)
│       ├── real-recognizer.ts          [D-M17] expo-audio recording + /voice/transcribe
│       ├── use-voice-capture.ts        state machine driving the UI
│       └── index.ts                    registration point — the owner edits ONE line here
├── utils/
│   ├── date.ts                         formatDueLabel, grouping, timezone
│   └── storage.ts                      expo-secure-store wrapper
└── global.css                          [exists] web font vars — leave alone
```

---

## Navigation

Two route groups behind an auth gate in the root layout.

```tsx
// src/app/_layout.tsx  (M2.1)
<QueryProvider>
  <AuthProvider>
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(app)" />
        <Stack.Screen name="task/new"     options={{ presentation: 'modal' }} />
        <Stack.Screen name="category/new" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  </AuthProvider>
</QueryProvider>
```

**The auth gate.** While the session is restoring from secure storage, keep the splash
screen up (`expo-splash-screen`, `preventAutoHideAsync`) and render nothing. Rendering a
loading screen first makes sign-in flash on every cold start, which is exactly what FR-1.6
forbids.

```tsx
const { status } = useAuth();               // 'loading' | 'authed' | 'anon'
if (status === 'loading') return null;      // splash still visible
return <Redirect href={status === 'authed' ? '/(app)' : '/(auth)/sign-in'} />;
```

Headers are **custom components, not the native header.** Every designed screen has a
bespoke bar (icon + wordmark, ✕/title/Save, back/edit/delete). Configuring the native
header to match costs more than rendering the bar yourself. Set `headerShown: false`
everywhere and build `AppBar` variants.

`typedRoutes` is on, so `router.push('/task/123')` is type-checked. Do not defeat it by
building path strings with template literals in a variable — pass them inline.

---

## State management

Three tiers. Keep them separate.

| Tier | Tool | Holds |
| ---- | ---- | ----- |
| **Server state** | TanStack Query v5 | tasks, categories, dashboard, user |
| **Session** | React Context + `expo-secure-store` | tokens, current user |
| **Local UI** | `useState` | form fields, sheet open/closed, filters |

**No Redux, no Zustand, no MMKV** (D-M05). Almost all state here is server state with a
cache, which is what Query already is. A second store would duplicate it and be the thing
that goes stale.

### Query keys — one convention, no exceptions

```ts
['dashboard', tz]
['tasks', { bucket, categoryId, status, page }]
['task', id]
['categories']
['me']
```

Filters go in **one object** inside the key, never as extra positional members. That makes
`invalidateQueries({ queryKey: ['tasks'] })` invalidate every filtered variant in one call.

### After a mutation

| Mutation | Invalidate |
| -------- | ---------- |
| create / update / delete task | `['tasks']`, `['dashboard']`, `['categories']` (counts) |
| complete / reopen / reschedule | `['tasks']`, `['dashboard']`, `['task', id]`, `['categories']` |
| create / update / delete category | `['categories']`, `['tasks']` (embedded category data) |

Task mutations invalidate `['categories']` because `taskCount` is computed server-side from
pending tasks — completing a task changes a number on a screen you are not looking at.

### Optimistic completion (NFR-7)

`onMutate` -> cancel in-flight queries, snapshot, patch the cache, return the snapshot.
`onError` -> restore. `onSettled` -> invalidate. This is the one place optimism is
required; everywhere else, wait for the server.

---

## Auth and the API client

`src/api/client.ts` **already exists and is good** — JSON in/out, timeouts, `ApiError`
carrying the backend's status and message. Extend it in M2.5; do not rewrite it.

Three additions:

1. **`Authorization: Bearer <accessToken>`** on every request, read from an
   auth-provider-set module variable — not from React state, since the client is not a hook.
2. **`X-Timezone`** from `Intl.DateTimeFormat().resolvedOptions().timeZone` on every
   request. Cheap, and it makes every day-bucketed endpoint correct (NFR-11).
3. **401 -> refresh -> retry once.** Single-flight: concurrent 401s must share one refresh
   promise, or six parallel screen queries fire six refreshes, and rotation means five of
   them present an already-rotated token and get the whole family revoked. This is the
   subtlest bug in the client — get it right once, in one place.

```ts
let refreshPromise: Promise<string> | null = null;
async function refreshOnce() {
  refreshPromise ??= doRefresh().finally(() => { refreshPromise = null; });
  return refreshPromise;
}
```

If refresh fails, clear storage and send the user to sign-in. Never retry twice.

### Token storage (NFR-8)

`expo-secure-store` only. **Never `AsyncStorage`** — it is plaintext on disk. The access
token may live in memory; the refresh token must not touch anything but SecureStore.

---

## Voice capture seam

**Status: live (D-M17).** `src/features/voice/index.ts` registers `RealVoiceRecognizer` —
`expo-audio` recording uploaded to `POST /voice/transcribe` (Whisper, server-side; see the
backend's `ai/DECISIONS.md` D-014). `MockVoiceRecognizer` stays in the tree for dev/tests
that don't want a real microphone or network call.

Turning the transcript into a **full task draft** (category, dates, priority, recurrence)
is intentionally *not* part of this seam — `VoiceRecognizer` stays a generic,
domain-agnostic speech-to-text contract. That step lives in
`src/hooks/use-voice-task-fill.ts`, which wraps `useVoiceCapture` and calls
`POST /voice/parse-task`. `VoiceSection`'s prop is `onDraft(draft: ParsedTaskDraft)`, not
`onTranscript(text)` — see `task-form.tsx` for how a draft merges into `TaskFormValues`.

This section is still the **handoff contract** for the seam itself. Do not change
`types.ts`, `mock-recognizer.ts`, or `use-voice-capture.ts` without the same deliberateness
D-M17 used — anything already built against them breaks.

### The interface — `src/features/voice/types.ts`

```ts
export type VoiceStatus = 'idle' | 'requesting-permission' | 'listening' | 'transcribing' | 'error';

export type VoiceErrorCode =
  | 'permission-denied'    // user said no
  | 'unavailable'          // no recognizer on this device / build
  | 'no-speech'            // heard nothing
  | 'network'              // recognizer needed a network and had none
  | 'unknown';

export interface VoiceError { code: VoiceErrorCode; message: string }

export interface VoiceHandlers {
  /** Fired repeatedly as recognition refines. Drives the shimmering interim text. */
  onInterim(text: string): void;
  /** Fired once with the final transcript. Ends the session. */
  onFinal(text: string): void;
  onError(error: VoiceError): void;
}

export interface VoiceSession {
  /** Stop capturing and finalise — onFinal will still fire. */
  stop(): void;
  /** Abandon; no further handler calls. Used by tap-to-cancel (FR-5.5). */
  cancel(): void;
}

export interface VoiceRecognizer {
  /** False when no engine exists in this build. The UI hides the mic entirely. */
  isAvailable(): Promise<boolean>;
  /** Ask for the microphone. Called on first tap only (FR-5.6). */
  requestPermission(): Promise<boolean>;
  start(handlers: VoiceHandlers): Promise<VoiceSession>;
}
```

Five methods, no audio types, no provider concepts. Whether the owner streams on-device or
records and uploads, it fits behind this — that is the point.

### Registration — `src/features/voice/index.ts`

The **only** file that swaps recognizers:

```ts
import { RealVoiceRecognizer } from './real-recognizer';
// import { MockVoiceRecognizer } from './mock-recognizer';   // dev-only stand-in

export const recognizer: VoiceRecognizer = new RealVoiceRecognizer();
// export const recognizer: VoiceRecognizer = new MockVoiceRecognizer();
```

Nothing else in the app imports a recognizer directly. Components use `useVoiceCapture()`;
that hook is the only consumer of `recognizer`.

### The mock — `mock-recognizer.ts`

Replays the prototype's own scripted behaviour, with its exact timings from
`create_task/code.html`:

| t | Event |
| - | ----- |
| 0ms | `start()` resolves; status -> `listening` |
| 0–2500ms | `onInterim` fires with a lengthening partial string |
| 2500ms | `onInterim("Review Q3 design specifications")`; status -> `transcribing` |
| 3500ms | `onFinal("Review Q3 design specifications")` |

`isAvailable()` -> true. `requestPermission()` -> true. `cancel()` clears the timers and
fires nothing further.

Give it a dev-only toggle to emit each `VoiceErrorCode`, so the error states are reviewable
without a real device. All five paths need to be seen at least once (M9.6).

### The hook — `use-voice-capture.ts`

Owns the state machine; the components stay dumb. **Frozen** — this hook only ever knows
about a transcript, never a task field.

```ts
const { status, interimText, error, toggle, reset } = useVoiceCapture({
  onTranscript: (text) => setTitle(text),   // FR-5.4, generic seam-level example
});
```

`toggle()` is the whole mic-button contract: idle -> start; listening -> **cancel without
applying** (FR-5.5); transcribing -> ignore.

Transitions: `idle -> requesting-permission -> listening -> transcribing -> idle`, with
`error` reachable from any of them and clearing back to `idle` on the next tap.

`RealVoiceRecognizer` has no on-device silence detection, so it can't naturally end a
recording the way a continuous native recognizer would — it auto-stops (and uploads) after
a fixed ~25s (D-M17). A second tap while `listening` still only **cancels**, per FR-5.5 and
this hook's existing, unchanged contract.

### The task-domain layer on top — `use-voice-task-fill.ts`

`VoiceSection` doesn't call `useVoiceCapture` directly any more — it calls
`useVoiceTaskFill`, which wraps it and adds exactly one thing: on `onTranscript`, it calls
`POST /voice/parse-task` and exposes an added `'filling'` status alongside the recognizer's
own, resolving to `onDraft(draft: ParsedTaskDraft)` instead of a bare string. This is where
"transcript" becomes "task fields" — deliberately not inside `features/voice` itself.

### Rules

| Rule | Why |
| ---- | --- |
| Only `use-voice-capture.ts` imports `recognizer` | keeps the swap to one file |
| No component imports from `features/voice/*` except the hook | same |
| `features/voice/*` never imports task types (`ParsedTaskDraft`, `TaskPriority`, …) | the seam stays a generic transcript-only contract; task-shaped logic lives in `use-voice-task-fill.ts` |
| `isAvailable() === false` hides the whole mic section | some build may not include an engine |
| A recognizer error, or a parse-task failure, is **never** a blocking alert | inline caption under the mic; the typed form still works |
| The screen is fully usable with voice broken | it is an accelerator, not the input path |

`MockVoiceRecognizer` is still in the tree (dev/tests only) — swapping `index.ts` back to it
keeps every UI state reviewable without a microphone or a network call.

---

## Types

`src/types/api.ts` mirrors `API_CONTRACT.md` by hand. No codegen — there is no OpenAPI
spec, and generating one from an Express app is more machinery than 23 endpoints justify.

When the contract changes, update these types **in the same commit**. They are the only
compile-time link to the backend, so a stale type is a runtime crash with no warning.

```ts
export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: TaskCategory | null;
  dueAt: string | null;      // ISO-8601 UTC
  hasTime: boolean;
  priority: 'low' | 'medium' | 'high';
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  status: 'pending' | 'completed';
  completedAt: string | null;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskDetail extends Task {
  lateCompletion: { isLate: boolean; daysLate: number; completedOn: string } | null;
  rescheduleCount: number;
  originalDueAt: string | null;
}

export interface Paginated<T> { items: T[]; page: number; limit: number; total: number; hasMore: boolean }

// POST /tasks/:id/complete branches on recurrence — see API_CONTRACT.md
export type CompleteResponse = Task | { task: Task; nextOccurrence: Task };
```

Dates are **strings** in these types, never `Date`. They arrive as strings from JSON;
declaring `Date` and forgetting to parse is a class of bug that only shows at runtime.
Parse at the point of formatting.

---

## Styling

`StyleSheet.create` with tokens from `@/constants/theme`. **No NativeWind, no styled-components**
(D-M06) — the project has no CSS-in-JS dependency today, and the design is a fixed token
set that plain `StyleSheet` expresses fine.

```tsx
export function TaskCard({ task }: { task: Task }) {
  const c = useTheme();
  return (
    <Pressable style={[styles.card, { backgroundColor: c.surface }, task.isOverdue && { borderLeftWidth: 2, borderLeftColor: c.error }]}>
      ...
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.base, padding: Spacing.md, flexDirection: 'row', gap: Spacing.md },
});
```

Static values live in `StyleSheet.create`; theme colours are applied inline from
`useTheme()`, because they change with the colour scheme. Never hardcode a hex or a
spacing number in a component.

---

## Conventions

| Rule | Why |
| ---- | --- |
| Files are `kebab-case.tsx`; components are `PascalCase` | matches the existing `themed-text.tsx` |
| One component per file; the route file holds only the screen | Expo Router treats every file under `app/` as a route |
| Icons only via `<Icon name="..." />` | the mapping and fill logic live there (`DESIGN_SYSTEM.md` §7) |
| API calls only via `src/api/*.api.ts`, consumed through hooks | screens never call `fetch` or `api` directly |
| `SafeAreaView` / `useSafeAreaInsets` on every screen | the tab bar and bottom action bars sit in the gesture area |
| `accessibilityLabel` on every icon-only button | NFR-2 and the labels already present in the source HTML |
| No `any`. No `@ts-ignore` without a comment saying why | `strict` is on |
| No `console.log` in committed code | use a `__DEV__` guard if you must |

---

## Things not to do

| Don't | Why |
| ----- | --- |
| Add `useMemo` / `useCallback` for render perf | `reactCompiler` is on — it is noise |
| Store tokens in `AsyncStorage` | plaintext on disk (NFR-8) |
| Call `fetch` from a component | bypasses auth, timeout, and error mapping |
| Use `Date` in an API type | JSON gives strings; parse at format time |
| Add a second state library | Query already is the store (D-M05) |
| Use `LayoutAnimation` | unreliable on Android; use Reanimated |
| Import `MaterialIcons` directly | bypasses the mapping; renders empty boxes |
| Compose an ISO `dueAt` on the client | send `dueDate` + `dueTime`; the server composes (D-002) |
| Put an OpenAI (or any) secret key in this repo | voice calls OpenAI from the backend only — see D-M17/D-014 |
| Add task fields (category, dates, priority) to `features/voice/*` | that seam stays transcript-only; task logic lives in `use-voice-task-fill.ts` (D-M17) |
| Change `API_CONTRACT.md` here first | the backend copy is canonical |

---

## Commands

| Command | When |
| ------- | ---- |
| `npm start` | dev server; `a` for Android |
| `npm run android` | start and open on Android |
| `npm run typecheck` | **before every commit** |
| `npm run lint` | **before every commit** |
| `npm run format` | Prettier write |

### Running against the backend

`src/constants/config.ts` already resolves the API base URL: `EXPO_PUBLIC_API_URL` if set,
else `10.0.2.2:4000` on the Android emulator, else the Expo host, else `localhost:4000`.
**This logic is correct — do not change it.** For a physical device on a different
network, set `EXPO_PUBLIC_API_URL` in `.env.local`.

The backend must be running for anything past M2. If it is not, every screen shows the
"Can't reach the server" error state — which is worth checking deliberately, but is not a
client bug.
