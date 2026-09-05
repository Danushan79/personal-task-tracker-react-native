# personal-task-tracker-react-native

Mobile client for the Personal Task Tracker, built with **Expo (SDK 57)**, **React Native 0.86**,
**TypeScript**, and **Expo Router**. Android-first (NFR-1); iOS gets an occasional smoke check.

## Requirements

- Node.js >= 20
- The [Expo Go](https://expo.dev/go) app on a phone, or an Android emulator / iOS simulator
- The [backend](../personal-task-tracker-backend) running, for anything that talks to the API
  (see [Backend status](#backend-status) below — as of this writing it's health-check only)

## Getting started

```bash
npm install
npm start
```

Then press `a` for Android, `i` for iOS, or scan the QR code with Expo Go. Web is not a
target (`ai/OPEN_QUESTIONS.md` Q9) — `npm run web` exists but is unsupported.

## Backend status

The mobile app is fully built against the documented contract (`ai/API_CONTRACT.md`), but
**the backend currently implements only `GET /health`** — no auth, tasks, categories, or
dashboard endpoints exist yet. Every screen renders and every interaction is wired up, but
anything that calls the API (sign in, loading the dashboard, creating a task, ...) will get
a network/404 error until the corresponding backend endpoints ship. This is expected, not
a bug in this repo.

## Screens and routes

| Route | Screen | Notes |
| ----- | ------ | ----- |
| `/(auth)/sign-in` | Sign In | Filled fields, visibility toggle, 401/429/network error copy |
| `/(auth)/sign-up` | Sign Up | Inline blur validation; no terms checkbox — tapping Sign Up implies acceptance |
| `/(auth)/forgot-password` | Forgot Password | Stub — backend always 202s, sends nothing (`ai/OPEN_QUESTIONS.md` Q4) |
| `/(app)/` (Dashboard tab) | Dashboard | Summary tiles, Today/Overdue sections, optimistic completion |
| `/(app)/tasks` | Tasks | Grouped list (Overdue/Today/Tomorrow/This Week/Later/No date), category filter, Active/Completed |
| `/(app)/categories` | Categories | Row list with tinted icons, overflow (Edit/Delete) |
| `/task/new`, `/task/[id]/edit` | Create/Edit Task | One shared `TaskForm`; voice-to-title section (see below) |
| `/task/[id]` | Task Details | Status badges, late-completion alert, detail cards, complete/reopen/reschedule, delete |
| `/category/new`, `/category/[id]/edit` | New/Edit Category | Icon grid + colour swatches from `constants/taxonomy.ts` |
| `/profile` | Profile | Avatar/initials, theme preference (System/Light/Dark), Terms link, Sign Out |
| `/terms` | Terms | Placeholder copy (gap G11) — real terms are the product owner's to supply |

Auth-gated routing uses Expo Router's `Stack.Protected` (see `src/app/_layout.tsx`): the
`(app)` group and its modal routes only exist in the navigator while `status === 'authed'`,
so signing out can't be back-navigated past, and there's no redirect flash on cold start.

## State management

Three tiers, kept deliberately separate (`ai/ARCHITECTURE.md`, D-M05):

| Tier | Tool | Example |
| ---- | ---- | ------- |
| Server state | TanStack Query v5 | `useDashboard`, `useTaskList`, `useCategories` |
| Session | React Context + `expo-secure-store` | `AuthProvider` / `useAuth()` |
| Local UI | `useState` | form fields, sheet open/closed, filters |

Query keys carry filters as one object (`['tasks', { bucket, categoryId, status }]`), so
`invalidateQueries({ queryKey: ['tasks'] })` clears every filtered variant at once. Task
completion is the one place with optimistic updates (`useCompleteTask` / `useReopenTask` in
`src/hooks/use-tasks.ts`): the checkbox fills instantly, the row lingers ~2s, and a failed
mutation reverts the cache and surfaces an inline error — never a blocking alert.

## Auth

`src/api/client.ts` attaches `Authorization: Bearer <token>` and `X-Timezone` to every
request, and handles 401 with a **single-flight** refresh-then-retry-once (six concurrent
401s trigger exactly one `/auth/refresh` call — see `src/api/client.test.ts`). Only the
refresh token is persisted (`expo-secure-store`, never `AsyncStorage`); the access token
lives in memory and is re-derived from a refresh on cold start.

## Voice input

The Create Task screen's mic button is fully built and interactive, but it talks to a
`VoiceRecognizer` interface (`src/features/voice/types.ts`) backed by a
`MockVoiceRecognizer` that replays a scripted transcript — there is no real speech
recognition in this repo by design. See
[`src/features/voice/README.md`](src/features/voice/README.md) for the handoff contract if
you're wiring up a real engine.

## Testing

```bash
npm test
```

[Vitest](https://vitest.dev) over pure logic only — date formatting/grouping, the icon
mapping, `tint()`, and the client's refresh behavior (a stubbed `fetch`, no running
backend). Screens and navigation are not unit-tested (`ai/TESTING.md`); walk the manual
checklist there before calling a screen done.

## Connecting to the backend

`API_BASE_URL` in [src/constants/config.ts](src/constants/config.ts) is resolved in this order:

1. `EXPO_PUBLIC_API_URL`, if set in `.env.local`
2. `10.0.2.2:4000` on the Android emulator (the emulator's alias for the host machine)
3. The host Expo served the bundle from, otherwise `localhost:4000`

On a **physical device**, the auto-detected host usually works because Expo serves over your LAN.
If it doesn't, set the address explicitly:

```bash
# .env.local
EXPO_PUBLIC_API_URL=http://192.168.1.50:4000/api/v1
```

Only variables prefixed `EXPO_PUBLIC_` are readable from app code, and they are **inlined into the
bundle at build time** — never put secrets in them.

## Scripts

| Script                 | Description                       |
| ---------------------- | --------------------------------- |
| `npm start`            | Start the Expo dev server         |
| `npm run android`      | Start and open on Android         |
| `npm run ios`          | Start and open on iOS (macOS only)|
| `npm test`             | Run the Vitest suite              |
| `npm run typecheck`    | `tsc --noEmit`                    |
| `npm run lint`         | ESLint via `expo lint`            |
| `npm run format`       | Prettier write                    |
| `npm run format:check` | Prettier check                    |

## Project structure

```
src/
├── app/                       Expo Router routes — file/folder name = URL segment
│   ├── _layout.tsx            Providers, fonts, splash hold, the Stack.Protected auth gate
│   ├── (auth)/                sign-in, sign-up, forgot-password — reachable while signed out
│   ├── (app)/                 index (Dashboard), tasks, categories — the 3 tab screens
│   ├── task/                  new, [id] (details), [id]/edit
│   ├── category/              new, [id]/edit
│   ├── profile.tsx
│   └── terms.tsx
├── api/                       client.ts (auth header, X-Timezone, refresh) + one *.api.ts per resource
├── components/
│   ├── ui/                    Design-system primitives — Button, TextField, Checkbox, Fab,
│   │                          Skeleton, EmptyState, ErrorBanner, BottomSheet, SegmentedControl,
│   │                          OfflinePill, Icon (the symbol-name mapping), ThemedText
│   ├── task/                  TaskForm, TaskCard, SectionHeader, SummaryTile, StatusBadge,
│   │                          CategoryPill, VoiceSection
│   ├── category/              CategoryForm, CategoryRow
│   └── auth/                  AuthTopBar
├── constants/                 theme.ts (tokens), taxonomy.ts (category icons/colors), config.ts
├── features/voice/            VoiceRecognizer interface, MockVoiceRecognizer, useVoiceCapture
├── hooks/                     use-auth, use-theme(-preference), use-dashboard, use-tasks,
│                              use-categories, use-is-online
├── providers/                 AuthProvider, QueryProvider, ThemePreferenceProvider
├── types/api.ts                Hand-written mirror of ai/API_CONTRACT.md — no codegen
└── utils/                     date.ts (formatDueLabel, groupTasksByBucket), storage.ts,
                               pending-selection.ts
```

`@/*` is a path alias for `src/*`; `@/assets/*` maps to `assets/*`.

## Conventions

- **Routing** is file-based, with typed routes on — `router.push()` paths are checked.
  Prefer object form (`router.push({ pathname: '/task/[id]', params: { id } })`) for
  dynamic segments.
- **API calls** go through the typed `*.api.ts` modules in `src/api/`, not `api` from
  `@/api/client` directly, except inside those modules themselves:

  ```ts
  import { taskApi } from '@/api/task.api';

  const { items } = await taskApi.list({ bucket: 'today' });
  ```

- **Styling** uses `ThemedText` / `ThemedView` plus `useTheme()` for the M3 tonal colours in
  `constants/theme.ts` — no raw hex, no magic spacing numbers (`Spacing`/`Radius` tokens).
- **Icons** only via `<Icon name="..." />` — a direct `MaterialIcons` import bypasses the
  symbol-name mapping and silently renders an empty box.
- **`useState(() => new Animated.Value(x))`, never `useRef(...).current`** for a mutable
  value that must survive re-renders — this repo's `react-hooks/refs` lint rule forbids
  reading a ref during render, including the common lazy-init-via-ref idiom (D-M14).

## Native builds

`android/` and `ios/` are not checked in — this is a [Continuous Native
Generation](https://docs.expo.dev/workflow/continuous-native-generation/) setup. Run
`npx expo prebuild` to generate them locally, or use [EAS Build](https://docs.expo.dev/build/introduction/)
for release builds. Day-to-day development needs neither.

### Building an APK

The `preview` profile in [eas.json](eas.json) is configured with `"buildType": "apk"`, so it
produces an installable `.apk` (the `production` profile builds an `.aab` for the Play Store):

```bash
npx eas-cli build --platform android --profile preview
```

Requires being logged in to EAS (`npx eas-cli login`). Bump the app version in
[app.json](app.json) (and [package.json](package.json)) before a release build.

## Further reading

The `ai/` folder is the project's own memory — read `ai/README.md` first if you're picking
this up cold. `ai/TASKS.md` tracks phase-by-phase progress; `ai/DECISIONS.md` explains every
non-obvious technical choice; `ai/SCREEN_ANALYSIS.md` has the per-screen spec extracted from
the original designs.
