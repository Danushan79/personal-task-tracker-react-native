# Screen Analysis

Everything extracted from `../stitch_swifttask_android_tracker/`, screen by screen.

**This file replaces the source HTML.** Do not open the `code.html` files during normal
work — they are 10–19KB each and ~60% of that is a repeated Tailwind config that is
already distilled into `DESIGN_SYSTEM.md`. Read the relevant section here instead.

Each screen below gives: route, layout, every element, behaviour, API calls, and the
loading / empty / error states that were **not** designed (gaps G9, G10) but that every
screen needs.

---

## Screen index

| # | Screen | Route | Nav shell? | Task |
| - | ------ | ----- | ---------- | ---- |
| 1 | Sign In | `/(auth)/sign-in` | no | M2.2 |
| 2 | Sign Up | `/(auth)/sign-up` | no | M2.3 |
| 3 | Dashboard | `/(app)/index` | tabs | M4 |
| 4 | Tasks list | `/(app)/tasks` | tabs | M5 — **undesigned**, gap G1 |
| 5 | Create / Edit Task | `/task/new`, `/task/[id]/edit` | no (modal) | M6 |
| 6 | Task Details | `/task/[id]` | no | M7 |
| 7 | Categories | `/(app)/categories` | tabs | M8.1 |
| 8 | New / Edit Category | `/category/new`, `/category/[id]/edit` | no | M8.2 |
| 9 | Profile / Settings | `/profile` | no | M8.4 — **undesigned**, gap G4 |

---

## 1. Sign In — `/(auth)/sign-in`

**Source:** `sign_in/` · Serves FR-1.2, FR-1.3, FR-1.5

### Layout
Vertically centred column, `maxWidth: 400`, page padding `md` (16). A minimal top bar is
pinned to the top: a filled `task_alt` icon + wordmark **"TaskTracker"** in `primary`,
`headline-md`, bold. No back button, no nav.

### Elements, top to bottom

| Element | Spec |
| ------- | ---- |
| Heading | "Welcome Back" — `headline-lg-mobile` (24/32, 700), centred |
| Subheading | "Sign in to continue managing your tasks." — `body-md`, `on-surface-variant`, centred, `mb: xl` |
| Email field | Leading `mail` icon inset 40px; placeholder "Email Address"; `keyboardType="email-address"`, `autoCapitalize="none"`, `autoComplete="email"` |
| Password field | Leading `lock` icon; trailing `visibility_off` / `visibility` toggle button; placeholder "Password"; `secureTextEntry` |
| Forgot Password | Right-aligned link under the password field, `label-md`, `primary` |
| Submit | Full-width **pill** (`borderRadius: full`), `primary` fill, `on-primary` label "Sign In" + trailing `arrow_forward` at 18px |
| Footer | "Don't have an account? **Sign Up**" — centred, `body-md`, the link `primary` + bold |

### Input field styling — note the inconsistency

Sign In uses a **bottom-border** style: transparent background, 2px bottom border in
`surface-variant`, turning `primary` on focus. Sign Up uses a **filled** style: `surface`
fill, `rounded-lg`, transparent 2px bottom border.

They are two different treatments of the same control on two adjacent screens. Resolve to
the **filled** style everywhere (D-M04) — it matches `DESIGN.md`'s explicit rule
(*"Underlined or outlined styles are replaced by a solid neutral_surface fill with an 8px
radius. Focus state is indicated by a 2px primary_color bottom border"*), and the filled
box gives a larger, more reliable touch target on Android.

### Behaviour
- Submit disabled while either field is empty, and while the request is in flight.
- Button shows an inline spinner in place of the label during submit; do not overlay the screen.
- On success: store both tokens in `expo-secure-store`, then `router.replace('/(app)')`.
- On 401: inline error above the form — *"Incorrect email or password."* Never say which
  one was wrong; the API deliberately does not distinguish (see `API_CONTRACT.md`).
- On 429: *"Too many attempts. Try again in a few minutes."*
- On network failure: *"Can't reach the server. Check your connection."* with a Retry.
- "Forgot Password?" -> `/(auth)/forgot-password`, a stub screen (gap Q4).
- Keyboard: wrap in `KeyboardAvoidingView`; email `returnKeyType="next"` focuses password;
  password `returnKeyType="go"` submits.

### API
`POST /auth/login` -> `{ user, accessToken, refreshToken }`

### States
- **Loading:** button spinner only.
- **Error:** inline banner above the form. No toasts, no alerts.
- **Empty:** n/a.

---

## 2. Sign Up — `/(auth)/sign-up`

**Source:** `sign_up/` · Serves FR-1.1, FR-1.3, FR-1.4

### Layout
Vertically centred, `maxWidth: md`, padding `margin-mobile` horizontal / `xl` vertical.
No top bar — the branding is inline.

### Elements

| Element | Spec |
| ------- | ---- |
| App mark | 64x64 square, `borderRadius: 16` (`rounded-2xl`), `primary-container` fill, centred, holding a filled `task_alt` at 36px in `primary`. `mb: lg` |
| Heading | "Create Account" — `headline-lg-mobile`, centred |
| Subheading | "Join TaskTracker and start organizing your life." — `body-md`, `on-surface-variant` |
| Full Name | Leading `person` icon; placeholder "Full Name"; `autoCapitalize="words"` |
| Email | Leading `mail` icon; placeholder "Email address" |
| Password | Leading `lock` icon; trailing visibility toggle; placeholder "Password" |
| Terms | Centred `body-md`: "By signing up, you agree to our **Terms and Conditions**" — link bold + `primary` |
| Submit | Full-width pill, height **48**, `primary`, label "Sign Up" |
| Footer | "Already have an account? **Sign In**" |

Fields are `gap: md` (16); the terms block sits `mt: sm` / `mb: lg`.

### The terms checkbox that isn't there

FR-1.4 says sign-up requires accepting the terms, and `POST /auth/register` **requires
`acceptedTerms: true`**. But the design has only passive copy — no checkbox.

Treat tapping "Sign Up" as acceptance and send `acceptedTerms: true`, exactly as the
design implies. Do not add a checkbox the designer did not draw. The link still opens the
terms screen; tapping it must not submit the form.

### Behaviour
- Client-side validation before submit, shown inline under each field on blur:
  name 1–80; valid email; password >= 8 chars.
- Password strength is **not** shown — nothing in the design suggests a meter.
- On success: tokens stored, `router.replace('/(app)')`. The user lands on a dashboard
  that already has 4 seeded categories (see `API_CONTRACT.md`, register side effect).
- On 409: inline under the email field — *"That email is already registered."* plus a
  "Sign in instead" link.

### API
`POST /auth/register` -> `{ user, accessToken, refreshToken }`

---

## 3. Dashboard — `/(app)/index`

**Source:** `task_dashboard/` · Serves FR-4.1–4.6, FR-3.8, FR-3.9, FR-3.16, FR-3.17

The most-used screen in the product. Build it carefully.

### Structure

```
TopAppBar   (h 64, fixed)   checklist icon + "TaskTracker"  ....  avatar (40x40 circle)
─────────────────────────────────────────────────────────────────
SummaryTiles  2-col grid, gap sm
  ┌─ TODAY ─────────┐ ┌─ UPCOMING ──────┐
  │ 12  (primary)   │ │ 28  (on-surface)│      tiles: surface-container,
  └─────────────────┘ └─────────────────┘      radius xl(12), padding md
  ┌─ OVERDUE ─ full width ───────────────┐      overdue: error-container fill,
  │ 3   (error)                          │      number in error
  └──────────────────────────────────────┘
─────────────────────────────────────────────  section gap: xl (32)
"Today"                       headline-md
  TaskCard · TaskCard ...                       card gap: sm (8)
─────────────────────────────────────────────
⚠ "Overdue"                   headline-md, error, with a 20px warning icon
  TaskCard(overdue) ...
─────────────────────────────────────────────
FAB (56, primary, "+")   bottom-right, 16 from the right, above the tab bar
BottomTabBar (h 80)
```

Content padding `margin-mobile` (16) horizontal, `lg` (24) top.

### Summary tiles

- Label: `label-md`, **uppercase**, `letterSpacing` wider, `on-surface-variant`.
- Value: `headline-lg-mobile` (24/32, 700).
- Today's value is `primary`; Upcoming's is `on-surface`; Overdue's is `error` on an
  `error-container` tile.
- The Overdue tile spans **both columns** on mobile.
- Tapping a tile navigates to the Tasks tab pre-filtered to that bucket. Not designed, but
  the tiles are the obvious entry point and gap G1 needs one.
- Render the Overdue tile only when `counts.overdue > 0`. A permanent red tile reading "0"
  works against the design's stated "calm control".

### TaskCard — the most reused component in the app

```
┌────────────────────────────────────────────────┐
│ ☐   Review Q3 Financials                       │   surface, radius lg(8),
│     [Work]  10:00 AM                           │   padding md, elevation 1
└────────────────────────────────────────────────┘
```

| Part | Spec |
| ---- | ---- |
| Checkbox | 24x24 visual, **48x48 hit area** (NFR-2). Unchecked: 2px `outline` border. Checked: filled + white check. |
| Title | `body-lg` (16/24), `on-surface`. When complete: strikethrough + `on-surface-variant`. |
| Category pill | Fully rounded, `paddingH 8` / `paddingV 2`, **10px** text, `label-md` weight. Background = category colour at low opacity; text = the category colour. |
| Time | `label-md`, `on-surface-variant` — or **`error`** when overdue. |
| Overdue variant | 2px left border in `error` (FR-3.16). |
| Whole card | Tappable -> `/task/[id]`. The checkbox must swallow its own tap and not navigate. |

The overdue accent is a **left border**, not a tinted background. The card body stays
`surface` — see `DESIGN.md`, "Overdue State: the card gains a subtle 2px left-border
highlight".

**Time label (FR-3.17):**
- `hasTime === false` -> the date only ("Sep 5")
- today + `hasTime` -> "10:00 AM"
- yesterday -> "Yesterday"
- 2–6 days past -> "3 days ago"
- older -> "Sep 28"
- tomorrow -> "Tomorrow"
- this week -> "Friday"
- further -> "Sep 12"

Put this in one `formatDueLabel(dueAt, hasTime, tz)` helper. It is used identically on the
Dashboard, the Tasks list, and Task Details.

### Completion interaction (FR-3.8, FR-3.9, NFR-7)

1. Tap -> checkbox fills immediately, title animates to strikethrough (~200ms, NFR-3).
2. Optimistic cache update; the row stays visible for ~2s so the user sees what happened,
   then animates out of the pending section.
3. `POST /tasks/:id/complete` fires in the background.
4. On failure: revert, and show an inline error. Never a blocking alert.
5. If the response contains `nextOccurrence` (a recurring task, gap G7), invalidate the
   task lists so the new occurrence appears. A brief toast — *"Repeats — next due
   Friday"* — is worth adding; nothing else tells the user a new task appeared.

### Sections

Rendered **exactly in the order the API returns them** (`sections[]` from
`/dashboard/summary`), which is `today` then `overdue`. Do not re-sort. Empty sections are
already omitted by the server.

Headings are `headline-md`. The Overdue heading is `error` with a leading 20px `warning` icon.

Each section shows up to 5 items; when `total > items.length`, append a "View all N" row
linking to the Tasks tab filtered to that bucket.

### API
`GET /dashboard/summary` with `X-Timezone`. One call for the entire screen.
Refetch on focus and on pull-to-refresh; invalidate after any task mutation (FR-4.6).

### States (gaps G9, G10)

| State | Design |
| ----- | ------ |
| **Loading** | Skeletons in the tile and card geometry — 3 tiles + 3 cards, shimmering. Never a centred spinner. |
| **Empty (no tasks at all)** | Centred: 64px `task_alt` in `outline`, "No tasks yet" (`headline-md`), "Tap + to add your first task" (`body-md`, `on-surface-variant`). Tiles still render with zeros. |
| **All done (tasks exist, none due)** | 64px `check_circle` in a success green, "All caught up", "Nothing due today." |
| **Error** | Inline banner at the top of the content: `error-container` fill, message, "Retry". Cached content stays visible below it. |
| **Offline** | Cached data + a persistent "Offline" pill under the app bar. |

---

## 4. Tasks list — `/(app)/tasks` — **UNDESIGNED (gap G1)**

No screen exists for this tab, yet both designed main screens render it in the bottom
nav. Built from Dashboard parts so it cannot drift visually. See `OPEN_QUESTIONS.md` Q3.

### Structure

```
TopAppBar            "Tasks"  ....  filter icon (active-count badge)
Filter chip row      horizontal scroll: [All] [Work] [Personal] [Health] ...
Segmented control    [ Active | Completed ]
Grouped list         "Overdue" / "Today" / "Tomorrow" / "This Week" / "Later" / "No date"
FAB + BottomTabBar
```

- Chips reuse the Create Task category pill component exactly (see screen 5).
- Sections reuse the Dashboard's section header + `TaskCard`.
- Rows are identical to Dashboard `TaskCard`s, including the overdue left border.
- Infinite scroll on `page` (`limit: 20`); a footer spinner while fetching.
- Pull-to-refresh.
- Deep-linkable: `/(app)/tasks?categoryId=<id>` (from a category row, FR-2.6) and
  `?bucket=overdue` (from a dashboard tile).

### API
`GET /tasks` with `bucket` / `categoryId` / `status` / `page` / `limit`, plus `X-Timezone`.
Client-side grouping into the six sections from `dueAt` — the endpoint returns a flat list.

### States
- **Empty, no filter:** "No tasks yet" + "Tap + to add one".
- **Empty, filtered:** "No tasks in Work" + a "Clear filter" button. The distinction
  matters — an unqualified "No tasks" while a filter is active reads as data loss.
- **Completed tab, empty:** "Nothing completed yet".

---

## 5. Create / Edit Task — `/task/new`, `/task/[id]/edit`

**Source:** `create_task/` · Serves FR-3.1–3.7, FR-5, gaps G2, G3

Presented as a **modal** (`presentation: 'modal'`). No bottom tab bar — the source HTML
says so explicitly: *"Intent implies transactional flow (Create Task), so BottomNavBar is
suppressed."*

### Header
`✕ close` (left) · **"New Task"** (centre, `headline-md`, bold, `primary`) · **"Save"**
(right, `primary`, bold). Sticky, height 64, 1px bottom border in `outline-variant`.

In edit mode (gap G3): title becomes **"Edit Task"**, and the mic section is hidden — you
are correcting text, not dictating it fresh.

### Body, top to bottom

**a) Voice section (FR-5)** — centred, `paddingV: xl`
- 64x64 circular button, `primary-container` fill, `on-primary-container` filled `mic` at 30px, `shadow md`.
- Caption below: "Tap to speak" — `label-md`, `outline`.
- Recording: fill -> `error-container`, icon -> `on-error-container`, icon pulses, caption
  -> "Listening..." in `primary`.
- Transcription panel slides in below (translateY 8 -> 0, opacity 0 -> 1, 300ms):
  `surface-container-low`, radius `xl`, padding `md`, 1px `outline-variant` border.
  Contains a small italic "Transcribing..." line and the interim text in `body-lg` with a
  shimmer.
- On finish: transcript -> the Title field; panel slides out.
- Tapping again mid-capture cancels **without** applying (FR-5.5).

**Build all of this (phase M9), but do not implement speech recognition.** The UI drives a
`VoiceRecognizer` interface backed by a mock; the owner supplies the real engine separately
(D-M11, `ARCHITECTURE.md` "Voice capture seam"). M6.6 lays out the idle state so M6 is
shippable on its own; M9 makes it live.

The prototype's script gives the exact timings to reproduce: interim text growing until
2500ms, then the final transcript, then auto-stop 1000ms later.

If `isAvailable()` returns false, hide the whole section — the owner's build may not include
an engine. A recognizer error shows an inline caption under the mic, never a blocking
alert; the typed form must stay fully usable in every failure path.

**b) Title** — `surface` fill, radius `lg`, padding 16/12, text `headline-md` (22px —
deliberately large, this is the screen's focal input), placeholder "What needs to be done?"
in `outline`. Required.

**c) Description** — same fill, `body-md`, 3 rows, no resize, placeholder "Add details...".

**d) Category pills** — label "Category" in `label-md` above a **horizontally scrolling**
row, `gap: sm`, no visible scrollbar:
- Unselected: `surface` fill, 1px `outline-variant` border, `on-surface` text, 16px leading icon.
- Selected: `primary-container` fill, **no border**, `on-primary-container` text, filled icon.
- The row always ends with a **"+ New"** pill (`add` icon) that opens `/category/new` as a
  modal; on return, the new category is selected automatically (FR-3.4).
- Selecting the already-selected pill deselects it — a task may be uncategorised (FR-2.8).

**e) Due Date / Due Time** — a 2-column grid, `gap: sm`. Each has a `label-md` label above
a pressable field with a leading `calendar_today` / `schedule` icon in `outline`.

The HTML uses native `<input type=date|time>`. In React Native those become **pressables
opening `@react-native-community/datetimepicker`**. Empty state shows "Select date" /
"Select time" in `outline`; filled shows the formatted value in `on-surface`.

Time is disabled until a date is set — the contract ignores `dueTime` without `dueDate`.
Both are clearable; each field gets a small `close` button when filled.

**f) Repeat** — full-width pressable styled like the date fields, leading `autorenew` icon,
trailing `arrow_drop_down`, opening a bottom-sheet with: Does not repeat / Daily / Weekly /
Monthly. Default "Does not repeat".

Selecting anything but "Does not repeat" with no due date set must prompt for a date first —
the API returns 422 otherwise.

**g) Priority (gap G2 — not in the design)** — a 3-option segmented control labelled
"Priority": Low / Medium / High, default Medium. Place it between Repeat and the bottom
spacer. Needed because `task_details` renders a "High Priority" badge that nothing else
can set.

**h) Bottom spacer** — 32px, so the last field clears the FAB.

### The two save buttons

The design has **both** a "Save" text button in the header **and** a 56px `check` FAB
bottom-right. That is two affordances for one action.

Keep both, as designed. The FAB is the reachable one-handed target on a tall Android
screen; the header button is where a user coming from the ✕ expects its opposite. They
fire the same handler. Do not "clean this up" — it is a deliberate Material pattern.

### Behaviour
- Save disabled while the title is empty or a request is in flight.
- ✕ with unsaved changes -> confirmation sheet: "Discard this task?" / Discard / Keep editing.
- On success: dismiss the modal, invalidate the dashboard and task lists.
- Validation errors from the API (400 with `details`) map onto the offending fields.

### API
- Create: `POST /tasks` with `{ title, description, categoryId, dueDate, dueTime, priority, recurrence }`.
  **Send `dueDate` and `dueTime` as separate strings** — `YYYY-MM-DD` and `HH:mm`. The
  server composes the instant (D-002); do not send a composed ISO timestamp.
- Edit: `PATCH /tasks/:id`, same body, only changed fields.
- Categories for the pill row: `GET /categories`.

---

## 6. Task Details — `/task/[id]`

**Source:** `task_details/` · Serves FR-3.10–3.15, gap G12

No tab bar. Scrollable body between a fixed header and a fixed bottom action bar.

### Header
`← back` (left) · `edit` pencil + `delete` trash (right, the trash in `error`).
Each is a 48x48 hit area. No title — the task's own title is the hero.

### Body

**a) Status badges** — a row, `gap: sm`, above the title:
- "High Priority" — `surface-container-high` fill, `on-surface-variant` text. **Only when
  `priority === 'high'`.**
- "Completed" — `primary` at 10% fill, `primary` text, with a 14px `check_circle` icon.
- "Overdue" — `error-container` fill, `on-error-container` text, `warning` icon.
- A normal pending task shows **no badges** (gap G12).

**b) Title** — `headline-lg-mobile` (24/32, 700), `on-surface`, tight tracking. Wraps freely.

**c) Description** — `body-lg`, `on-surface-variant`, `mt: xs`. Hidden when null.

**d) Late Completion alert (FR-3.15)** — rendered only when `lateCompletion.isLate`:
`error-container` fill, radius `xl`, padding `md`, 1px `error`-at-20% border, `gap: md`,
with a 32px circle holding a filled 20px `error` icon.
- Heading "Late Completion", 16/24, semibold, `on-error-container`.
- Body, `body-md`, `on-error-container` at 80%:
  *"This task was marked complete on **Oct 12**, which is 2 days past the original deadline."*
- The date and the day count are bold inside the sentence.
- Use `daysLate === 1 ? '1 day' : 'N days'`. The server guarantees `daysLate >= 1`.

**e) Detail cards** — a 2-column grid, `gap: gutter-mobile` (12). Cards are
`surface-container-lowest` with a 1px `outline-variant` border, radius `xl`, padding `md`,
`shadow sm`:

| Card | Content |
| ---- | ------- |
| **Category** (col 1) | Label "CATEGORY" (`label-md`, uppercase, wide tracking). Below: a 32px circle in the category's colour holding its 18px icon, then the name in `body-lg` medium. Hidden when uncategorised. |
| **Repeats** (col 2) | Label "REPEATS". A 32px `surface-container-high` circle with an 18px `autorenew`, then "Monthly". Hidden when `recurrence === 'none'`. |
| **Original Deadline** (full width) | Label "ORIGINAL DEADLINE". A row: `calendar_today` + "Oct 10, 2023", a 1px vertical divider, `schedule` + "5:00 PM". The time half is hidden when `hasTime` is false. |

The card is labelled **"ORIGINAL DEADLINE"** and binds to `originalDueAt`, not `dueAt`.
When they differ (the task was rescheduled), show a second line: *"Rescheduled to Oct 15"*.
Otherwise the "2 days past the original deadline" alert contradicts the date shown right
below it.

If a card in the 2-up row is hidden, the remaining one spans the full width.

**f) Bottom action bar** — fixed, `surface` at 95% with a blur, 1px top border in
`outline-variant`, padding `margin-mobile`, `gap: md`. Two equal-width pill buttons, height 48:

| Button | Style | Action |
| ------ | ----- | ------ |
| **Reschedule** | outlined — `surface` fill, 1px `outline` border, `on-surface` text, `event_repeat` icon | Opens the date+time picker prefilled with the current due date (gap G6) |
| **Mark Incomplete** / **Mark Complete** | filled `primary`, `on-primary`, `undo` / `check` icon, coloured shadow | `POST /tasks/:id/reopen` or `/complete` |

The primary button's label and icon flip with `status`. The mock shows the completed
variant.

**g) Delete dialog (FR-3.11)** — a bottom sheet over a 40% scrim with a blur, sliding up
(translateY 100% -> 0, 300ms). Card is `surface-container-highest`, radius 24, padding `lg`:
- A 48px `error-container` circle with a 24px `delete_forever` in `error`
- "Delete this task?" — `headline-md`, centred
- Body, `body-md`, `on-surface-variant`, max width 280, centred:
  **"This action is permanent and cannot be undone."**
- Buttons stacked, full width, height 48, pill: **"Delete Task"** (`error` fill,
  `on-error`), then **"Cancel"** (transparent, `on-surface`).
- Dismissed by tapping the scrim or Cancel.

The original copy adds *"All associated subtasks will also be removed."* **Drop that
sentence** — nothing in the product has subtasks (gap G5). It promises a feature that
doesn't exist and would confuse anyone who reads it.

### API
- `GET /tasks/:id` — includes `lateCompletion`, `rescheduleCount`, `originalDueAt`
- `POST /tasks/:id/complete` | `/reopen` | `/reschedule`
- `DELETE /tasks/:id` -> on success, `router.back()` and invalidate the lists

### States
- **Loading:** skeleton in the same geometry — badge row, two title lines, three cards.
- **404:** "This task no longer exists." + a "Back to tasks" button. Reachable via a stale
  deep link or a delete on another device.
- **Error:** inline banner; the action bar stays usable.

---

## 7. Categories — `/(app)/categories`

**Source:** `task_categories/` · Serves FR-2.4–2.6

### Header
`menu` hamburger (left) · **"TaskTracker"** (centre, `headline-md`, bold, `primary`) ·
avatar (right, 32px in a 48px hit area).

The hamburger has no designed target (gap G4). Route it to `/profile`. The avatar goes to
the same place — two affordances, one destination, which is fine.

The source also contains a full `md:` **desktop** header with a horizontal nav. **Ignore
it** — v1 is mobile-only (NFR-1, `OPEN_QUESTIONS.md` Q9).

### Body
- Page heading "Categories" — `headline-lg-mobile`; sub "Manage your task spaces" —
  `body-md`, `on-surface-variant`. `mb: lg`.
- A single-column list of category rows, `gap: md`.

**CategoryRow:**

```
┌──────────────────────────────────────────────┐
│ (icon)   Work                            ⋮   │  surface-container-lowest,
│          12 tasks                            │  radius xl, padding md,
└──────────────────────────────────────────────┘  1px outline-variant, shadow
```

| Part | Spec |
| ---- | ---- |
| Icon | 48px circle, filled with the category's colour at low opacity, holding the 24px icon in that colour |
| Name | `headline-md` (22/28, 600), `on-surface` |
| Count | `body-md`, `on-surface-variant` — `"12 tasks"`, and `"1 task"` singular |
| Overflow | `more_vert`, 40px visual / 48px hit area, opens a sheet: **Edit** / **Delete** |
| Row tap | -> `/(app)/tasks?categoryId=<id>` (FR-2.6) |

The mock tints each row's border and icon per category (`primary-fixed`, `tertiary-fixed`,
`error-container`, `secondary-fixed`) because the prototype had no real data. Derive the
tint from the category's stored `color` instead — the palette is one of 7 known values
(`DESIGN_SYSTEM.md` has the tint table).

`taskCount` counts **incomplete** tasks only (see `API_CONTRACT.md`).

### FAB
56px `primary` `add`, bottom-right, above the tab bar -> `/category/new`.

### Delete flow (FR-2.7)
Deleting a category with tasks must ask what happens to them. A sheet:
- "Delete *Work*?" · "12 tasks are in this category."
- **"Move tasks to..."** -> a category picker -> `DELETE /categories/:id?reassignTo=<id>`
- **"Remove the category only"** -> tasks become uncategorised -> `DELETE /categories/:id`
- **"Cancel"**

With 0 tasks, skip straight to a simple confirm.

### API
`GET /categories` (includes `taskCount`), `DELETE /categories/:id`.

### States
- **Loading:** 4 row skeletons.
- **Empty:** cannot normally happen — registration seeds 4 categories. Still needed for
  the case where a user deletes them all: 64px `category` icon, "No categories yet",
  "Categories help you group related tasks", "New Category" button.

---

## 8. New / Edit Category — `/category/new`, `/category/[id]/edit`

**Source:** `new_category/` · Serves FR-2.1–2.3

Modal. No tab bar.

### Header
`← back` + **"New Category"** (`headline-md`, bold, `primary`), left-aligned together.
Sticky, 1px bottom border. In edit mode the title is "Edit Category".

### Body — three sections, `mb: xl` between them

**a) Category Name** — a `label-md` label "Category Name" in `on-surface-variant`, then a
`surface-container-low` filled input, radius `lg`, padding 16/12, `body-lg`, placeholder
"e.g., Work, Shopping" in `outline`. Focus adds a 2px `primary` bottom border. Max 40 chars.

**b) Icon** — label "Icon", then a **5-column grid**, `gap: sm`, of square (aspect 1:1)
cells, radius `lg`:
- Unselected: `surface-container-lowest`, 1px `outline-variant`, 24px icon in `on-surface-variant`
- Selected: `primary-container` fill, no border, icon in `on-primary-container`

Exactly 10 icons, in this order — two rows of five:

```
work   shopping_cart  favorite   book        home
flight fitness_center school     restaurant  pets
```

This is a **closed set**; the API rejects anything else.

**c) Theme Color** — label "Theme Color", then 40px circular swatches wrapping with `gap: md`.
Selected shows a white `check` centred and a subtle ring. Seven colours, in order:

```
#0058bd  #ba1a1a  #388e3c  #fbc02d  #8e24aa  #00acc1  #e64a19
 blue      red      green    yellow   purple   cyan     orange
```

Also a **closed set**.

Each swatch needs an `accessibilityLabel` with its colour name — colour is the only
information the control carries.

### Bottom action
Sticky bottom bar: `surface-container` fill, 1px top border, an upward shadow, padding
`margin-mobile`. Inside: a full-width `primary` button, radius `xl` (12 — note: **not** a
pill here, unlike every other primary button), padding-V 16, with a `save` icon and
**"Save Category"**.

Disabled until the name is non-empty. An icon and a colour are always pre-selected
(defaults: `work`, `#0058bd`) so the form is never in a half-chosen state.

### Behaviour
- 409 -> inline under the name: *"You already have a category with that name."*
- On success from the Create Task "+ New" pill: dismiss and auto-select the new category (FR-3.4).
- A live preview of the row as it will appear in the list would help, but was not
  designed — leave it out of v1.

### API
`POST /categories` / `PATCH /categories/:id` with `{ name, icon, color }`.

---

## 9. Profile / Settings — `/profile` — **UNDESIGNED (gap G4)**

The destination for the hamburger and the avatar. Minimum viable:

- Avatar (or initials on a `primary-container` circle when `avatarUrl` is null), name, email
- Theme preference: System / Light / Dark
- "Terms and Conditions" -> the static terms screen (gap G11)
- "Sign Out" -> `POST /auth/logout`, clear secure storage, `router.replace('/(auth)/sign-in')`

No avatar upload in v1 (`OPEN_QUESTIONS.md` Q5).

---

## Cross-screen inventory

### Every Material Symbol used

`task_alt` `checklist` `dashboard` `format_list_bulleted` `category` `add` `check` `close`
`arrow_back` `arrow_forward` `arrow_drop_down` `edit` `delete` `delete_forever` `more_vert`
`menu` `mail` `lock` `person` `visibility` `visibility_off` `mic` `calendar_today`
`schedule` `autorenew` `warning` `error` `check_circle` `event_repeat` `undo` `save`
`work` `shopping_cart` `favorite` `book` `home` `flight` `fitness_center` `school`
`restaurant` `pets`

40 icons. `DESIGN_SYSTEM.md` maps every one to its `@expo/vector-icons` equivalent —
**use that table, do not improvise a mapping.**

### Shared components to build once (phase M3)

| Component | Used by |
| --------- | ------- |
| `TaskCard` | Dashboard, Tasks list |
| `CategoryPill` | Create Task, Tasks list filter row |
| `SectionHeader` | Dashboard, Tasks list |
| `StatusBadge` | Task Details |
| `SummaryTile` | Dashboard |
| `CategoryRow` | Categories |
| `AppTextField` | Sign In, Sign Up, Create Task, New Category |
| `PrimaryButton` / `OutlinedButton` | everywhere |
| `Fab` | Dashboard, Tasks, Categories, Create Task |
| `BottomSheet` | delete confirm, repeat picker, overflow menus |
| `EmptyState` | every list |
| `ErrorBanner` | every screen |
| `Skeleton` | every screen |
| `Checkbox` | TaskCard |
| `Icon` | everywhere — wraps the symbol-name mapping |

### Global interaction rules (from `DESIGN.md`)

- Every press target is at least 48x48dp, even when the visual is smaller.
- Press feedback: `activeOpacity` plus a `scale: 0.95` on buttons and the FAB.
- All transitions 200–300ms, ease-in-out.
- Elevation is **tonal**, not shadowed: cards use a very soft shadow (blur 4, y 2, 4%
  opacity); bars use a 1px border instead of a shadow; only the FAB gets a real shadow
  (blur 8, y 4, 15%).
