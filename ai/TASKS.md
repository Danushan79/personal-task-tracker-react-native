# Task Backlog — Mobile

**Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done · `[!]` blocked · `[-]` dropped

**Rules:**
1. Work top to bottom. Phases are ordered by dependency.
2. Set `[~]` when you start; `[x]` only when **every** acceptance criterion passes.
3. Each task lists `Reads:` — the only spec sections you need. Read those and nothing else.
   **Never open the original `code.html` files** — `SCREEN_ANALYSIS.md` has it all.
4. A task is sized for one sitting. If one isn't, split it in place (`M4.2` -> `M4.2a`,
   `M4.2b`) and note the split in `PROGRESS.md`.
5. **Never mark a phase done without `npm run typecheck && npm run lint`.**
6. Every screen task is done only when its **loading, empty, and error** states exist.

**Backend dependency:** phases M0–M3 need no API. M4 onward needs the backend running with
the relevant phase shipped. The mapping is in the last section.

---

## Phase M0 — Groundwork

- [x] **M0.1 — Verify the scaffold runs**
  `Reads:` `ARCHITECTURE.md` (Commands)
  `npm install`, `npm start`, open on Android. Confirm `npm run typecheck` and
  `npm run lint` pass on the untouched scaffold.
  **Accept:** the placeholder screen renders on a device or emulator, showing the resolved
  API base URL.

- [x] **M0.2 — Install dependencies**
  `Reads:` `ARCHITECTURE.md` (State management, Auth)
  ```
  npx expo install expo-secure-store @react-native-community/datetimepicker
  npx expo install @expo-google-fonts/inter
  npm i @tanstack/react-query
  ```
  Use `npx expo install`, **not** `npm i`, for anything with native code — it picks the
  version matched to SDK 57. `@expo/vector-icons` and `react-native-reanimated` are
  already present.
  **Accept:** the app still builds and runs after install.

---

## Phase M1 — Design system

> Everything else depends on these tokens. Getting them wrong here means re-touching every screen.

- [x] **M1.1 — Replace `src/constants/theme.ts`**
  `Reads:` `DESIGN_SYSTEM.md` §1–§5
  Full light + dark palettes, `Spacing`, `Radius`, `Typography`, the `elevation()` helper,
  and `tint()`. **Delete the Expo-template `Colors` and `Spacing` wholesale** — the old
  `Spacing` names (`half`/`one`/`two`) do not match the design vocabulary.
  Also update `use-theme.ts` for the new shape.
  **Accept:** `npm run typecheck` passes; nothing imports the old `Spacing` names.

- [x] **M1.2 — Inter fonts + `ThemedText` rewrite**
  `Reads:` `DESIGN_SYSTEM.md` §2
  Load `Inter_400Regular`, `Inter_600SemiBold`, `Inter_700Bold` via `expo-font`; hold the
  splash screen until they resolve. Rewrite `themed-text.tsx` with the six design roles
  (`headlineLg`, `headlineLgMobile`, `headlineMd`, `bodyLg`, `bodyMd`, `labelMd`),
  replacing the template's `title`/`subtitle`/`link` variants.
  **Accept:** no text flashes a fallback font on cold start; `letterSpacing` uses the
  **point** values from the table, not em.

- [x] **M1.3 — `<Icon>` component**
  `Reads:` `DESIGN_SYSTEM.md` §7
  Wraps `MaterialIcons` + `MaterialCommunityIcons`. Props: `name` (a design symbol name),
  `size`, `color`, `filled`. All 41 rows of the mapping table, plus the filled/outlined swaps.
  **Accept:** a scratch screen renders all 41 icons with **no empty boxes**; `event_repeat`
  resolves via MaterialCommunityIcons; `filled` visibly changes `work`, `favorite`, `home`.

- [x] **M1.4 — `src/constants/taxonomy.ts`**
  `Reads:` `API_CONTRACT.md` (§3 allowed icon/color), `DESIGN_SYSTEM.md` §1
  The 10 icons and 7 colours as `as const` tuples with derived union types, plus
  human-readable colour names for accessibility labels. **Must match the backend's
  `taxonomy.ts` exactly.**
  **Accept:** the exported types are unions of literals, not `string`.

---

## Phase M2 — Shell, auth, and API wiring

- [x] **M2.1 — Route structure + auth gate**
  `Reads:` `ARCHITECTURE.md` (Navigation, folder layout)
  Rewrite `src/app/_layout.tsx` with the providers and the gate. Create the `(auth)` and
  `(app)` groups and their layouts. **Delete `src/app/index.tsx`** (the template placeholder).
  Splash stays visible while the session restores.
  **Accept:** a cold start with no token lands on Sign In; with a token, on the Dashboard;
  **Sign In never flashes** for an authenticated user.

- [x] **M2.2 — Extend the API client**
  `Reads:` `ARCHITECTURE.md` (Auth and the API client), `API_CONTRACT.md` (Conventions)
  Add the `Authorization` header, `X-Timezone`, and single-flight 401 -> refresh -> retry-once.
  **Do not rewrite the file** — the existing timeout and `ApiError` handling is good.
  **Accept:** six concurrent requests hitting 401 trigger **exactly one** refresh call.
  This is the subtlest bug in the client — test it deliberately with a mocked fetch.

- [x] **M2.3 — `src/types/api.ts` + resource modules**
  `Reads:` `API_CONTRACT.md` (all of it — this is the one task that reads the whole contract)
  Hand-written types for every request and response shape, then `auth.api.ts`,
  `task.api.ts`, `category.api.ts`, `dashboard.api.ts` as thin typed wrappers.
  Dates are `string`, never `Date`.
  **Accept:** every endpoint in §7 has a typed function; `CompleteResponse` is the union.

- [x] **M2.4 — Auth provider + secure storage**
  `Reads:` `ARCHITECTURE.md` (State, Token storage)
  `expo-secure-store` wrapper; context exposing `{ status, user, signIn, signUp, signOut }`;
  restore-on-boot; a failed refresh signs the user out.
  **Accept:** tokens survive an app restart; nothing is written to `AsyncStorage`.

- [x] **M2.5 — Core UI primitives**
  `Reads:` `DESIGN_SYSTEM.md` §8, `SCREEN_ANALYSIS.md` (Shared components)
  `Button` (primary/outlined/text), `TextField` (leading icon, trailing slot, error text,
  focus border), `Checkbox`, `Fab`, `Skeleton`, `EmptyState`, `ErrorBanner`.
  Every one honours the 48x48 minimum hit area.
  **Accept:** a scratch screen shows every primitive in both light and dark; the checkbox
  visual is 24px inside a 48px pressable.

- [x] **M2.6 — Sign In screen**
  `Reads:` `SCREEN_ANALYSIS.md` §1
  Filled field style (**not** the underlined variant on the mock — see D-M04), visibility
  toggle, forgot-password link, keyboard handling, all error cases.
  **Accept:** a 401 shows *"Incorrect email or password"* with no hint as to which; 429 and
  network failure have their own messages.

- [x] **M2.7 — Sign Up screen + forgot-password stub**
  `Reads:` `SCREEN_ANALYSIS.md` §2, `OPEN_QUESTIONS.md` Q4
  Three fields, inline validation on blur, terms copy with a link to `/terms`, and
  `acceptedTerms: true` sent on submit (no checkbox — see §2).
  **Accept:** 409 renders inline under the email with a "Sign in instead" link; registering
  lands on a Dashboard that already has 4 categories.

- [x] **M2.8 — Bottom tab bar**
  `Reads:` `SCREEN_ANALYSIS.md` §3 (structure), `DESIGN_SYSTEM.md` §8
  Three tabs, height 80, `surface` with a 1px top border and **no shadow**, active item as
  a `primaryContainer` pill.
  **Accept:** the active pill matches the mock; the bar sits above the gesture inset.
  **Then `npm run typecheck && npm run lint`.**

---

## Phase M3 — Shared feature components

> Built before the screens so the Dashboard and Tasks list cannot drift apart.

- [x] **M3.1 — `utils/date.ts`**
  `Reads:` `SCREEN_ANALYSIS.md` §3 (time label), `API_CONTRACT.md` (dueAt/hasTime)
  `formatDueLabel(dueAt, hasTime, tz)` covering all 8 cases, `groupTasksByBucket()` for
  the Tasks list, and a device-timezone helper.
  **Accept:** unit tests for all 8 label cases; `hasTime === false` never renders a time.

- [x] **M3.2 — `TaskCard`**
  `Reads:` `SCREEN_ANALYSIS.md` §3 (TaskCard, Completion interaction), `DESIGN_SYSTEM.md` §8
  Checkbox (48px hit area, swallowing its own tap), title with strikethrough on complete,
  category pill tinted from `category.color`, time label, and the overdue 2px left border.
  **Accept:** tapping the checkbox does **not** navigate; tapping anywhere else does; the
  strikethrough animates in ~200ms.

- [x] **M3.3 — `SectionHeader`, `SummaryTile`, `StatusBadge`, `CategoryPill`**
  `Reads:` `SCREEN_ANALYSIS.md` §3, §5, §6; `DESIGN_SYSTEM.md` §8
  `SectionHeader` supports the error variant with a warning icon. `SummaryTile` supports
  the error variant. `StatusBadge` handles high-priority / completed / overdue.
  **Accept:** rendered side by side against the mock, spacing and colours match.

- [x] **M3.4 — `BottomSheet`**
  `Reads:` `SCREEN_ANALYSIS.md` §6 (delete dialog), `DESIGN_SYSTEM.md` §5, §6
  Reanimated slide-up, 40% scrim, dismiss on scrim tap and on Android back.
  **Accept:** 300ms in and out; the Android hardware back button closes it rather than
  navigating away. **Then `npm run typecheck && npm run lint`.**

---

## Phase M4 — Dashboard

> **Needs backend B5** (`GET /dashboard/summary`).

- [x] **M4.1 — `useDashboard` hook + summary tiles**
  `Reads:` `API_CONTRACT.md` §5, `SCREEN_ANALYSIS.md` §3 (Summary tiles)
  Query keyed `['dashboard', tz]`, refetch on focus. The 2-column tile grid with the
  full-width Overdue tile, **hidden when `counts.overdue === 0`**.
  **Accept:** counts match the API; the Overdue tile is absent at zero.

- [x] **M4.2 — Sections + top app bar**
  `Reads:` `SCREEN_ANALYSIS.md` §3 (Sections, structure)
  Render `sections[]` **in API order** — no client-side sorting. "View all N" when
  `total > items.length`. App bar with the wordmark and the avatar (initials fallback).
  **Accept:** Today renders before Overdue; a zero section is absent, not empty.

- [x] **M4.3 — Optimistic completion**
  `Reads:` `ARCHITECTURE.md` (Optimistic completion), `SCREEN_ANALYSIS.md` §3
  `onMutate`/`onError`/`onSettled`. Row lingers ~2s, then animates out. Handle
  `nextOccurrence` in the response with a toast.
  **Accept:** the checkbox fills instantly with the network throttled; a forced failure
  reverts it and shows an inline error, never an alert.

- [x] **M4.4 — Dashboard states + FAB**
  `Reads:` `SCREEN_ANALYSIS.md` §3 (States), `PRD.md` gaps G9, G10
  Skeletons in card geometry, "No tasks yet", "All caught up", error banner over cached
  content, offline pill. FAB -> `/task/new`.
  **Accept:** all five states reachable and verified. **Then `npm run typecheck && npm run lint`.**

---

## Phase M5 — Tasks list (undesigned, gap G1)

> **Needs backend B3.** Confirm the approach against `OPEN_QUESTIONS.md` Q3 before starting.

- [x] **M5.1 — Screen + grouped list**
  `Reads:` `SCREEN_ANALYSIS.md` §4, `API_CONTRACT.md` §4
  `FlatList` with the six client-side date groups, reusing `SectionHeader` and `TaskCard`.
  Infinite scroll on `page`, pull-to-refresh.
  **Accept:** 100 tasks scroll smoothly; groups are correct across a day boundary.

- [x] **M5.2 — Filters**
  `Reads:` `SCREEN_ANALYSIS.md` §4
  Category chip row (reusing `CategoryPill`), Active/Completed segmented control, and
  deep-link params `?categoryId=` and `?bucket=`.
  **Accept:** tapping a category row on the Categories tab lands here pre-filtered;
  tapping a dashboard tile lands here on that bucket.

- [x] **M5.3 — States**
  `Reads:` `SCREEN_ANALYSIS.md` §4 (States)
  **Accept:** the filtered-empty message names the filter and offers "Clear filter" —
  distinct from the unfiltered-empty message. **Then typecheck + lint.**

---

## Phase M6 — Create / Edit Task

> **Needs backend B3.**

- [x] **M6.1 — `TaskForm`: title, description, priority**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (b, c, g)
  One component serving both `/task/new` and `/task/[id]/edit`. Title uses `headlineMd`
  (22px) — deliberately the largest input on the screen. Priority segmented control
  (gap G2), default Medium.
  **Accept:** Save is disabled while the title is empty.

- [x] **M6.2 — Category pill row**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (d), `API_CONTRACT.md` §3
  Horizontal scroll, selected/unselected states, the trailing "+ New" pill opening
  `/category/new` and auto-selecting the result. Re-tapping the selection deselects it.
  **Accept:** a category created from "+ New" is selected on return without a manual tap.

- [x] **M6.3 — Date, time, and repeat**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (e, f), `API_CONTRACT.md` (POST /tasks)
  `@react-native-community/datetimepicker` behind pressable fields. Time disabled until a
  date is set. Repeat bottom-sheet. Both fields clearable.
  **Accept:** `dueDate` and `dueTime` are posted as **separate strings** (`YYYY-MM-DD`,
  `HH:mm`) — **never** a composed ISO timestamp (D-002). Choosing a repeat with no date
  prompts for a date rather than letting the API 422.

- [x] **M6.4 — Header, FAB, save, discard**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (Header, The two save buttons, Behaviour)
  ✕ / title / Save header **and** the check FAB — both, as designed. Discard confirmation
  when dirty. Invalidate `['tasks']`, `['dashboard']`, `['categories']` on success.
  **Accept:** both save affordances work; ✕ with changes prompts, ✕ without changes exits
  straight away.

- [x] **M6.5 — Edit mode**
  `Reads:` `SCREEN_ANALYSIS.md` §5, `PRD.md` gap G3
  `/task/[id]/edit` prefills from `GET /tasks/:id`, titles the header "Edit Task", hides
  the mic section, and `PATCH`es only changed fields.
  **Accept:** editing only the title leaves `dueAt` untouched.

- [x] **M6.6 — Voice section: static layout only**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (a), `DESIGN_SYSTEM.md` §8
  The idle-state layout: the 64px `primary-container` mic button with its filled 30px
  `mic` icon, and the "Tap to speak" caption. **No interaction yet** — phase M9 wires it up.
  Hidden entirely in edit mode.
  **Accept:** the section occupies its designed space above the title field; M6 is
  shippable without M9. **Then typecheck + lint.**

---

## Phase M7 — Task Details

> **Needs backend B3 + B4.**

- [x] **M7.1 — Header, badges, hero**
  `Reads:` `SCREEN_ANALYSIS.md` §6 (Header, a, b, c), `PRD.md` gap G12
  Back / edit / delete. Badges only where they apply — a plain pending task shows none.
  **Accept:** a medium-priority pending task renders zero badges.

- [x] **M7.2 — Late completion alert + detail cards**
  `Reads:` `SCREEN_ANALYSIS.md` §6 (d, e), `API_CONTRACT.md` (GET /tasks/:id)
  The alert renders only when `lateCompletion.isLate`, with the date and day count bold
  inside the sentence and correct 1-day singular. Cards bind to **`originalDueAt`**, and a
  rescheduled task shows the "Rescheduled to ..." second line.
  **Accept:** a task completed 1 day late reads "1 day", not "1 days"; a rescheduled task
  shows both dates, so the alert never contradicts the card below it.

- [x] **M7.3 — Action bar: complete / reopen / reschedule**
  `Reads:` `SCREEN_ANALYSIS.md` §6 (f), `API_CONTRACT.md` §4, `PRD.md` gap G6
  The primary button's label and icon flip with `status`. Reschedule opens the picker
  prefilled with the current due date.
  **Accept:** the button reads "Mark Incomplete" on a completed task and "Mark Complete"
  otherwise; a past reschedule date surfaces the API's 422 as a readable message.

- [x] **M7.4 — Delete + states**
  `Reads:` `SCREEN_ANALYSIS.md` §6 (g, States), `PRD.md` gap G5
  Bottom-sheet confirmation. Copy is *"This action is permanent and cannot be undone."* —
  **drop the subtasks sentence.** On success, `router.back()` and invalidate.
  **Accept:** the word "subtask" appears nowhere; a stale id renders the 404 state, not a
  crash. **Then typecheck + lint.**

---

## Phase M8 — Categories and profile

> **Needs backend B2.**

- [x] **M8.1 — Categories screen**
  `Reads:` `SCREEN_ANALYSIS.md` §7, `DESIGN_SYSTEM.md` §1 (tint)
  `CategoryRow` with the icon circle, name, count (singular "1 task"), and overflow menu.
  Tint derived from the stored `color`, **not** the mock's hardcoded per-row tints.
  Row tap -> `/(app)/tasks?categoryId=`.
  **Accept:** four seeded categories render with their own colours; counts show pending only.

- [x] **M8.2 — New / Edit Category**
  `Reads:` `SCREEN_ANALYSIS.md` §8, `DESIGN_SYSTEM.md` §7
  Name field, the 5x2 icon grid in the specified order, the 7 colour swatches with
  accessibility labels, and the sticky "Save Category" bar (radius 12, **not** a pill).
  Defaults: `work`, `#0058bd`.
  **Accept:** 409 renders inline under the name; every swatch has a colour-name label.

- [x] **M8.3 — Category delete with reassignment**
  `Reads:` `SCREEN_ANALYSIS.md` §7 (Delete flow), `API_CONTRACT.md` §3
  Three-option sheet when the category has tasks; a simple confirm when it has none.
  **Accept:** "Move tasks to..." sends `?reassignTo=`; "Remove the category only" sends no
  param and leaves those tasks uncategorised.

- [x] **M8.4 — Profile / Settings (gap G4)**
  `Reads:` `SCREEN_ANALYSIS.md` §9, `OPEN_QUESTIONS.md` Q5
  Avatar or initials, name, email, theme preference, terms link, Sign Out.
  Wire the hamburger and the avatar to it.
  **Accept:** Sign Out clears SecureStore and lands on Sign In with no back-navigation
  into the app. **Then typecheck + lint.**

---

## Phase M9 — Voice capture UI

> **UI only. Do NOT implement speech recognition** — the owner is building that separately
> (`OPEN_QUESTIONS.md` Q1, `DECISIONS.md` D-M11). Build every state, animation, and piece
> of copy in the design against the `VoiceRecognizer` interface, backed by a mock.
>
> **Read `ARCHITECTURE.md` "Voice capture seam" before starting this phase.** It is the
> handoff contract; changing it breaks whatever the owner has already written.
>
> **No native or audio dependency may be added in this phase.** The mock is plain
> JavaScript, which is what keeps Expo Go working through v1.

- [ ] **M9.1 — `VoiceRecognizer` interface + registration point**
  `Reads:` `ARCHITECTURE.md` (Voice capture seam)
  `src/features/voice/types.ts` exactly as specified — `VoiceStatus`, `VoiceErrorCode`,
  `VoiceError`, `VoiceHandlers`, `VoiceSession`, `VoiceRecognizer`. Plus `index.ts` with
  the single-line registration and the commented-out real-recognizer line.
  **Accept:** the interface matches the spec character-for-character; no audio or native
  import appears anywhere in `src/features/voice/`.

- [ ] **M9.2 — `MockVoiceRecognizer`**
  `Reads:` `ARCHITECTURE.md` (Voice capture seam — The mock)
  The scripted timings from the prototype: interim text growing to 2500ms, final at 3500ms,
  `"Review Q3 design specifications"`. `isAvailable()` and `requestPermission()` resolve
  true. `cancel()` clears the timers and fires nothing further. Add a dev-only toggle to
  emit each `VoiceErrorCode`.
  **Accept:** `cancel()` mid-session produces **no** subsequent handler call — that is the
  bug that would let a cancelled transcript overwrite the title anyway.

- [ ] **M9.3 — `useVoiceCapture` hook**
  `Reads:` `ARCHITECTURE.md` (Voice capture seam — The hook), `SCREEN_ANALYSIS.md` §5 (a)
  The state machine: `idle -> requesting-permission -> listening -> transcribing -> idle`,
  with `error` reachable from any state and cleared on the next tap. `toggle()` starts from
  idle, **cancels without applying** while listening (FR-5.5), and is ignored while
  transcribing.
  **Accept:** unit tests over the transitions, driven by the mock; a cancel never calls
  `onTranscript`.

- [ ] **M9.4 — Mic button states**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (a), `DESIGN_SYSTEM.md` §6
  Idle -> listening flips the fill to `error-container` and the icon to
  `on-error-container`, pulses the icon, and changes the caption to "Listening..." in
  `primary`. Reanimated, not `LayoutAnimation`.
  **Accept:** all five statuses render distinctly; the pulse respects reduced-motion.

- [ ] **M9.5 — Transcription panel**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (a)
  Slides in below the mic (opacity 0->1, translateY 8->0, 300ms): `surface-container-low`,
  radius `xl`, padding `md`, 1px `outline-variant`. Small italic "Transcribing..." line
  plus the interim text in `body-lg` with a shimmer. Slides out on finish or cancel.
  **Accept:** interim text updates live from the mock without the panel remounting.

- [ ] **M9.6 — Apply, cancel, permission, and error states**
  `Reads:` `SCREEN_ANALYSIS.md` §5 (a), `PRD.md` FR-5.4–5.6
  `onFinal` writes the transcript into the Title field (FR-5.4). A second tap cancels
  without applying (FR-5.5). `requestPermission()` on first tap only (FR-5.6); a denial
  shows an inline caption with a settings deep-link. `isAvailable() === false` hides the
  whole section.
  **Accept:** all five `VoiceErrorCode` paths render an inline message — **never a blocking
  alert** — and the typed form stays fully usable in every one of them.

- [ ] **M9.7 — Handoff note for the owner**
  `Reads:` `ARCHITECTURE.md` (Voice capture seam)
  A short `src/features/voice/README.md`: the interface, the one line to change in
  `index.ts`, which UI states each callback drives, and the contract that `cancel()` must
  fire nothing afterwards.
  **Accept:** someone who has not read this repo's `ai/` folder could implement a
  recognizer from that file alone. **Then typecheck + lint.**

---

## Phase M10 — Polish

- [ ] **M10.1 — Dark mode audit** — every screen in both schemes; the derived dark palette (D-M02) reviewed against the designer's intent.
- [ ] **M10.2 — Accessibility audit** — `DESIGN_SYSTEM.md` §9: 48dp targets, labels, largest font scale, reduced motion.
- [ ] **M10.3 — Offline behaviour** — cached reads render, mutations fail clearly, the offline pill appears (NFR-10).
- [ ] **M10.4 — Error-state sweep** — every screen handles 401 / 404 / 429 / 500 / network without a crash or a blank page.
- [ ] **M10.5 — Performance** — long lists, image loading, no dropped frames on the completion animation.
- [ ] **M10.6 — Update the repo `README.md`** — screens, routes, state, and how to run against the backend.

---

## Backend dependency map

| Mobile phase | Needs backend |
| ------------ | ------------- |
| M0–M3 | nothing — build against fixtures |
| M2.6–M2.7 (auth screens) | **B1** |
| M4 (dashboard) | **B5** (and B1, B3) |
| M5 (tasks list) | **B3** |
| M6 (create/edit) | **B3**, **B2** (for the pill row) |
| M7 (details) | **B3**, **B4** |
| M8 (categories) | **B2** |
| M9 (voice UI) | **nothing** — the mock recognizer is pure JS; no backend, no native module |

The efficient order across both repos: **B0 -> B1 -> M0–M3 (no backend needed) -> B2 -> B3
-> M6/M8 -> B4 -> M7 -> B5 -> M4 -> M5 -> polish.**
