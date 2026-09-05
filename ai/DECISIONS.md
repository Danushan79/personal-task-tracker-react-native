# Decision Log — Mobile

Append-only. **Check here before re-litigating a technical choice.**

Client-side decisions are numbered `D-M0NN`. Cross-cutting decisions that originate in the
backend (`D-001` … `D-012`) live in `../personal-task-tracker-backend/ai/DECISIONS.md` —
the ones that affect this repo are listed at the bottom.

If a decision is reversed, add a new entry that supersedes the old one. Never edit history.

---

## D-M01 — The design's token values win over its prose
**2026-09-03 · Accepted**

**Decision:** the palette comes from `DESIGN.md`'s YAML frontmatter and the Tailwind config
in the HTML files — primary `#0058bd`, error `#ba1a1a`. The prose section naming Google
brand colours (`#4285F4`, `#34A853`, `#FBBC05`, `#EA4335`) is ignored.

**Why:** the frontmatter and the config are what the 7 screens actually render, and the
PNG screenshots confirm the deep blue, not Google blue. The prose reads as generic
design-system boilerplate that was never reconciled with the generated tokens.

**Cost:** there is **no success or warning colour** in the real palette. The one place a
success colour is wanted — an "all caught up" empty state — uses `#388e3c`, which already
exists in the category swatch set, rather than inventing a token.

**Flag during the owner's verification pass.**

---

## D-M02 — The dark palette is derived, not designed
**2026-09-03 · Accepted, needs review**

**Decision:** ship the derived M3-tonal dark palette in `DESIGN_SYSTEM.md` §1.

**Why:** every HTML file carries `dark:` variant classes and `app.json` already sets
`userInterfaceStyle: "automatic"`, so dark mode is clearly intended — but the design
defines **no dark values at all**. Shipping light-only would look broken on a device set
to dark; blocking on the designer would stall every screen.

**Cost:** the dark scheme is an educated guess. It follows the M3 convention (swap the
surface/on-surface ends, lift primary to the `primaryFixedDim` tone), so it should be close,
but it is the one part of the system not traceable to source.

**Review at M10.1 and in the owner's verification pass.**

---

## D-M03 — `@expo/vector-icons` with an explicit mapping table
**2026-09-03 · Accepted**

**Decision:** map all 41 Material Symbols to `MaterialIcons` (plus `MaterialCommunityIcons`
for the one gap), behind a single `<Icon>` component. The table is in `DESIGN_SYSTEM.md` §7.

**Why:** Material Symbols is a variable webfont with no React Native build. Loading the TTF
via `expo-font` would work but gives no type safety, no tree-shaking, and no fill-variant
support — the designs toggle `FILL 0`/`FILL 1` on the same symbol in several places.
`@expo/vector-icons` is already a transitive Expo dependency, so this costs nothing.

**Cost:** names differ (`delete` -> `delete-outline`, `warning` -> `warning-amber`), and
fill variants are separate names rather than an axis. Both are absorbed by the `Icon`
wrapper, which is why importing `MaterialIcons` directly anywhere is forbidden.

**`event_repeat`** has no MaterialIcons equivalent — it is the sole reason `Icon` supports
two icon sets.

---

## D-M04 — One text-field style: filled, everywhere
**2026-09-03 · Accepted**

**Decision:** all text inputs use the filled style — `surface` fill, radius 8, 2px `primary`
bottom border on focus. The Sign In screen's transparent/underlined variant is not used.

**Why:** Sign In and Sign Up render the same control two different ways, which is a
generation artefact rather than intent. `DESIGN.md` settles it explicitly: *"Underlined or
outlined styles are replaced by a solid neutral_surface fill with an 8px radius. Focus
state is indicated by a 2px primary_color bottom border."* The filled box also gives a
larger, more reliable touch target on Android.

**Cost:** the Sign In screen will not match its mock pixel-for-pixel. It will match the
design system, and every other screen.

---

## D-M05 — TanStack Query as the only store
**2026-09-03 · Accepted**

**Decision:** server state in TanStack Query v5; session in a small React Context backed by
`expo-secure-store`; local UI state in `useState`. **No Redux, no Zustand, no MMKV.**

**Why:** essentially everything on screen is server state with a cache — tasks,
categories, the dashboard, the user. That is what Query already is. A second store would
mirror the same data and become the copy that goes stale. Query also gives optimistic
updates (needed for NFR-7), refetch-on-focus, and invalidation for free.

**Cost:** cross-screen ephemeral UI state (a filter shared between two screens) has no
home. Solved with route params, which are deep-linkable anyway.

---

## D-M06 — `StyleSheet.create` with tokens; no NativeWind
**2026-09-03 · Accepted**

**Decision:** plain `StyleSheet.create`, with colours applied inline from `useTheme()`.

**Why:** the source is Tailwind HTML, so NativeWind looks tempting — but it is a Babel
transform plus a runtime, and the design is a **fixed token set**, not an arbitrary utility
space. Once the tokens are in `constants/theme.ts` there is nothing left for a utility
framework to do. The repo has no CSS-in-JS dependency today, and `reactCompiler` is on;
adding a style transform is added risk for no gain.

**Cost:** more verbose than `className="flex-row gap-md"`. Acceptable, and explicit.

---

## D-M07 — Custom headers, not the native stack header
**2026-09-03 · Accepted**

**Decision:** `headerShown: false` globally; each screen renders its own `AppBar` variant.

**Why:** every designed screen has a bespoke bar — icon + wordmark, ✕/title/Save,
back/edit/delete, hamburger/wordmark/avatar. Bending `Stack.Screen` options into those
shapes costs more than rendering a `View`, and the result is harder to keep consistent
across platforms.

**Cost:** back-gesture behaviour and safe-area insets must be handled manually. Note that
`app.json` already sets `predictiveBackGestureEnabled: false`, so Android's predictive back
is not in play.

---

## D-M08 — Single-flight token refresh
**2026-09-03 · Accepted**

**Decision:** concurrent 401s share **one** in-flight refresh promise; the retry happens
once; a failed refresh signs the user out.

**Why:** refresh tokens **rotate** with reuse detection (backend D-001). Six parallel
screen queries hitting 401 would fire six refreshes; five would present an
already-rotated token, and the server would revoke the entire family and log the user out.
This is the single subtlest bug available in the client, and it only appears under
concurrency — which is the normal case on the Dashboard.

**Cost:** a little promise-caching complexity in `client.ts`. Task M2.2's acceptance
criterion tests it explicitly.

---

## D-M09 — Send `dueDate` and `dueTime` separately; never a composed ISO string
**2026-09-03 · Accepted**

**Decision:** the client posts `dueDate` (`YYYY-MM-DD`) and `dueTime` (`HH:mm`) as separate
strings. The server composes the instant.

**Why:** this mirrors backend D-002. Composing a UTC instant client-side requires the
timezone rules for the date-only case (end-of-day, not midnight — backend D-003), and any
divergence between client and server produces tasks in the wrong day bucket. One
implementation, server-side, cannot diverge from itself.

**Cost:** the client re-derives date and time from `dueAt` for display rather than echoing
its own input.

---

## D-M10 — Voice capture is scheduled last and stubbed until then
**2026-09-03 · SUPERSEDED by D-M11**

**Decision (superseded):** phase M9; until then M6.6 renders the mic button **disabled**
with the caption "Voice input coming soon".

**Why it changed:** this rested entirely on the transcription approach being unresolved and
on the likely default breaking Expo Go. The owner resolved `OPEN_QUESTIONS.md` Q1 on
2026-09-03 — the UI is ours, the recognizer is theirs — which removes both concerns. See
D-M11.

---

## D-M11 — Voice UI built to spec against a `VoiceRecognizer` interface
**2026-09-03 · Accepted · supersedes D-M10**

**Decision:** build the **complete voice capture UI** — every state, animation, and piece
of copy in the design. It talks to a `VoiceRecognizer` interface (specified in
`ARCHITECTURE.md`, "Voice capture seam"). Ship a `MockVoiceRecognizer` that replays the
prototype's own scripted timings. **Do not implement speech recognition**; the owner does
that separately and registers their implementation at one line in
`src/features/voice/index.ts`.

**Why:** the owner's instruction — *"leave the transcription, I will implement it
separately, but create the UI."* The design specifies the UI completely: button states,
the colour flip to `error-container`, the pulse, the panel's 300ms slide-in, the shimmer,
apply-on-finish, cancel-on-second-tap, and even the prototype's exact timings (2500ms to
transcript, 1000ms to auto-stop). None of that needed the recognizer to be decided.

**Why an interface rather than a TODO comment:** the seam is what makes the handoff a
one-file change instead of a UI rewrite. It also means the mock drives the real UI in
development, so every state is exercised and reviewable now rather than first seen when the
engine lands.

**Consequences:**
- Voice UI moves **into v1** (phase M9 is no longer blocked and no longer a fast-follow).
- **Expo Go keeps working through all of v1** — the mock is plain JavaScript with no native
  module. This was the whole reason D-M10 pushed the feature last.
- M6.6 becomes the section's static layout; M9 makes it interactive.
- The permission flow (FR-5.6) is **UI only** — `requestPermission()` is part of the
  interface, so the mock grants immediately and the owner's implementation does the real ask.

**Cost:** the feature is visually complete but inert until the owner's recognizer lands.
That is the explicit intent.

---

## D-M12 — `Stack.Protected` guards for the auth gate, not a manual `<Redirect>`
**2026-09-05 · Accepted**

**Decision:** `_layout.tsx`'s root navigator uses `<Stack.Protected guard={...}>` around the
`(app)` and `(auth)` group screens, rather than the `if (status==='loading') return null;
return <Redirect .../>` pattern sketched in `ARCHITECTURE.md` "The auth gate".

**Why:** `ARCHITECTURE.md` predates checking what this SDK actually ships. Expo Router in
SDK 57 exposes `Stack.Protected` (`expo-router/build/views/Protected`), the maintained,
purpose-built primitive for exactly this case — it removes a route from the navigator
entirely when its guard is false, with no flash and no risk of the redirect firing again on
every re-render of the root layout (the manual pattern's failure mode once other routes
mount underneath it). Splash-hold behaviour is unchanged: `AppShell` still keeps the splash
screen up until both fonts and `status !== 'loading'`.

**Cost:** none identified. Functionally equivalent to the documented intent; more robust.

---

## D-M13 — `@expo/vector-icons` was not actually present; installed in M1.3
**2026-09-05 · Correction**

**Decision:** `npx expo install @expo/vector-icons` was run before building `<Icon>`.

**Why:** both `TASKS.md` M0.2 and `DECISIONS.md` D-M03 stated it was "already present" as a
transitive Expo dependency. It was not in `package.json`, `package-lock.json`, or
`node_modules` — `require.resolve` failed outright. Verified the glyph names in the mapping
table against the installed package's own glyph-map JSON (`MaterialIcons.json` /
`MaterialCommunityIcons.json`) rather than trusting the table blind; all 41 resolved,
including the `home`/`work`/`favorite` fill pairs (`home-filled` exists; `home-outline`
does not — filled/outline pairs are asymmetric per icon, not a fixed suffix convention).

**Note for future sessions:** don't trust this file's claims about what's "already
installed" without checking `node_modules` — this is the second stale claim found (see also
the M0.1 note that the API base URL was visibly rendered on-screen, which the owner later
asked to remove entirely).

---

## D-M14 — `useState(() => new Animated.Value(x))`, never `useRef(...).current` for it
**2026-09-05 · Accepted**

**Decision:** every `Animated.Value` used for press-scale or shimmer animation (`Button`,
`Fab`, `Skeleton` so far) is created with `useState(() => new Animated.Value(x))[0]`, not
the common `useRef(new Animated.Value(x)).current` idiom.

**Why:** this repo's `eslint-config-expo` (via `reactCompiler: true`) enables
`react-hooks/refs`, which hard-errors on reading `ref.current` during render — including
the lazy-init-via-ref pattern, even though it only runs once. `useState`'s lazy initializer
is compiler-safe and gives the same "create once" behaviour.

**Apply this in every future component that needs a stable mutable value across renders**
(M3.2 `TaskCard`'s strikethrough, M3.4 `BottomSheet`, M9.4 the mic pulse) — reach for
`useState`, not `useRef`, whenever the value itself (not a DOM/native handle) is what's
being held onto.

---

## D-M15 — Mount-through-exit-animation needs one targeted `set-state-in-effect` disable
**2026-09-05 · Accepted**

**Decision:** `BottomSheet` keeps a `mounted` boolean, set `true` synchronously inside a
`useEffect` when `visible` becomes `true` (so the `Modal` stays alive during the 300ms exit
animation before actually unmounting via the `withTiming` completion callback). The
`setMounted(true)` line carries a targeted `// eslint-disable-next-line
react-hooks/set-state-in-effect`.

**Why:** this repo's `react-hooks/set-state-in-effect` rule (from the React Compiler
ESLint plugin) flags synchronous `setState` in an effect body as a cascading-render risk.
That's the right default, but "stay mounted through an exit animation" genuinely cannot be
expressed as a pure render-time derivation of `visible` — the whole point is that the
rendered state *lags* the prop by one animation duration. The closing-direction `setMounted
(false)` call already happens correctly inside the Reanimated `withTiming` callback (an
async completion, not a render-cycle concern), so only the opening direction needed the
disable.

**Apply this same shape** to any future component with the same lifecycle — M9.5's
transcription panel (slides in on `listening`, out on finish/cancel) is the next one that
will need it.

---

## D-M16 — Task reminders: local on-device notifications only, no backend

**2026-09-05 · Accepted**

**Decision:** `src/services/task-notifications.ts` schedules an OS-level local
notification via `expo-notifications` whenever a task has a future due date, using the
task's own `id` as the notification's `identifier`. No backend endpoint, no device-token
model, no scheduled job — see `OPEN_QUESTIONS.md` Q12 for the full context and the
server-push alternative this rejects for now.

**Why:** matches this project's existing pattern for undesigned, infra-heavy features
(see D-013 in the backend repo, on voice) — ship the part that needs no new product
decisions and no new server surface, and record the rest as an open question rather than
inventing a settings screen and a scheduler that were never asked for.

**Trigger timing (confirmed with the owner):** exactly `dueAt` for a timed task
(`hasTime: true`); 9:00 AM local on the due date for a date-only one (`hasTime: false`,
stored at 23:59:59.999 local per backend D-003 — firing then would be useless). This logic
lives in `src/utils/task-reminder.ts` (`computeTriggerDate`), deliberately split out of
`task-notifications.ts` so it stays free of any `expo-notifications`/`react-native`
import — importing either at module scope pulls in RN's `__DEV__` global, which throws
under plain Vitest (`ai/TESTING.md`, "pure-logic tests only, no React Native environment
needed").

**Using the task id as the notification identifier** means cancelling or rescheduling a
task's reminder is just `cancelScheduledNotificationAsync(task.id)` — no separate
AsyncStorage-backed id-mapping table to keep in sync.

**Confirmed via Expo's docs:** local scheduled notifications remain fully supported in
Expo Go (only *remote* push was dropped there, SDK 53+ on Android), so this does not
change how the app must be run — Expo Go compatibility, the thing D-013 protected for
voice, is preserved here too.

**Cost / known limitation:** notifications are only ever scheduled as a side effect of a
mutation made through this app (create/update/complete/reopen/delete/reschedule). A task
that existed before this feature shipped, or was created on another device, gets no
reminder until it's next touched here. A full reconciliation pass was judged not worth the
complexity for a feature with no design behind it yet — revisit if it turns out to matter.

---

## D-M17 — Voice goes live: `RealVoiceRecognizer` + a task-domain fill step on top
**2026-09-05 · Accepted · fulfills D-M11**

**Decision:** `src/features/voice/index.ts` now registers `RealVoiceRecognizer`
(`real-recognizer.ts`) instead of the mock. It implements the **frozen**
`VoiceRecognizer` interface exactly as documented — speech-to-text only, via `expo-audio`
recording + `POST /voice/transcribe` (backend D-014). Turning that transcript into a full
task draft (category, dates, priority, recurrence — not just the title) is a separate step
layered *outside* `features/voice`, in a new `src/hooks/use-voice-task-fill.ts`, which calls
`POST /voice/parse-task` and exposes one added status, `'filling'`, on top of the
recognizer's own. `VoiceSection` and `TaskForm` were updated accordingly (`onTranscript`
became `onDraft`).

**Why layered instead of extending `VoiceRecognizer` itself:** the interface's own README
calls `types.ts` frozen, and for good reason — it's meant to stay a generic speech-to-text
seam ("renders whatever string the recognizer emits, applies no locale assumptions").
Baking category/date/priority fields into it would tie a reusable, domain-agnostic contract
to this one screen's form shape. Keeping the parse step in its own hook means
`features/voice` still knows nothing about tasks, and the task-domain logic (merging a
draft into `TaskFormValues`) lives where the rest of the form's logic already does —
`task-form.tsx`.

**Why a backend proxy, not calling OpenAI from the app:** see backend D-014. No
`EXPO_PUBLIC_*` OpenAI key exists in this repo — the app never talks to OpenAI directly.

**Recording auto-stops after a fixed ~25s instead of on-device silence detection:** the
original design's tap-to-cancel semantics (FR-5.5 — a second tap *abandons*, it never
"stops and sends") assumed a continuous recognizer that stops itself on silence, the way
native dictation does. A batch Whisper upload has no such thing built in, and building
real voice-activity detection was judged out of proportion to a personal task-capture
feature. The owner chose the fixed-duration tradeoff explicitly over changing
`use-voice-capture.ts`'s frozen `toggle()` behavior (which would have made a second tap
stop-and-send instead of cancel) — plenty for a spoken task, and it costs zero changes to
the frozen hook.

**Graceful degradation:** if `parse-task` fails after transcription already succeeded,
`use-voice-task-fill.ts` still calls `onDraft` with a title-only draft built from the raw
transcript, plus a non-blocking inline error caption — matching the existing rule that a
voice error is never a blocking alert and the typed form stays fully usable either way.

**Cost:** `expo-audio` is a real native dependency, and the microphone permission string
in `app.json` reflects that. This is the "should the owner's implementation later turn out
to need [something more]" case D-M11/D-013 explicitly anticipated, not an accident — voice
is no longer required to run in plain Expo Go the way the mock's UI-only phase was, though
whether it does depends on `expo-audio`'s current Expo Go support and hasn't been verified
in this session.

---

## Backend decisions that constrain this repo

Read these in `../personal-task-tracker-backend/ai/DECISIONS.md` when they come up:

| ID | Effect here |
| -- | ----------- |
| **D-002** | `dueAt` + `hasTime`; send date and time separately (see D-M09) |
| **D-003** | date-only tasks are stored at end-of-day, so a date-only task stays in "Today" all day |
| **D-004** | overdue is **day-granular** — a task due 17:00 today is not overdue at 18:00 today; the UI must not compute its own overdue flag |
| **D-005** | `isOverdue`, `lateCompletion`, and `taskCount` are **server-computed**; never derive them client-side, or the two will disagree |
| **D-007** | completing a recurring task returns a `nextOccurrence` — the client branches on it |
| **D-011** | bare resources, no `{ data }` envelope; the existing `client.ts` already assumes this |
| **D-012** | one `/dashboard/summary` call drives the whole Dashboard, with sections pre-sorted — do not re-sort them |
| **D-014** | voice transcription/parsing happens server-side (`/voice/transcribe`, `/voice/parse-task`) — no OpenAI key in this repo, ever |
