# Design System

Distilled from `../stitch_swifttask_android_tracker/core_productivity/DESIGN.md` and the
Tailwind config repeated in all 7 `code.html` files.

**This replaces those sources.** Never read the raw HTML for a colour — the value is here.

Everything below lands in `src/constants/theme.ts` (task M1.1). The existing file has a
small placeholder palette from the Expo template; **replace it wholesale.**

---

## 1. Colours

Material 3 tonal roles. The design ships a **light palette only** — the HTML has `dark:`
variants but the config defines no dark values, so the dark palette below is derived (D-M02).

### Light — verbatim from the design

```ts
const light = {
  // surfaces
  surface:                  '#f9f9ff',
  surfaceDim:               '#d8d9e3',
  surfaceBright:            '#f9f9ff',
  surfaceContainerLowest:   '#ffffff',
  surfaceContainerLow:      '#f2f3fd',
  surfaceContainer:         '#ecedf7',
  surfaceContainerHigh:     '#e7e7f1',
  surfaceContainerHighest:  '#e1e2eb',
  surfaceVariant:           '#e1e2eb',
  background:               '#f9f9ff',

  // content
  onSurface:                '#191b22',
  onSurfaceVariant:         '#424753',
  onBackground:             '#191b22',
  outline:                  '#727785',
  outlineVariant:           '#c2c6d5',

  // primary
  primary:                  '#0058bd',
  onPrimary:                '#ffffff',
  primaryContainer:         '#2771df',
  onPrimaryContainer:       '#fefcff',
  primaryFixed:             '#d8e2ff',
  primaryFixedDim:          '#adc6ff',
  onPrimaryFixed:           '#001a41',
  onPrimaryFixedVariant:    '#004494',
  surfaceTint:              '#005ac1',
  inversePrimary:           '#adc6ff',

  // secondary
  secondary:                '#5b5f64',
  onSecondary:              '#ffffff',
  secondaryContainer:       '#dde0e6',
  onSecondaryContainer:     '#5f6368',
  secondaryFixed:           '#dfe3e8',
  secondaryFixedDim:        '#c3c7cc',
  onSecondaryFixed:         '#181c20',
  onSecondaryFixedVariant:  '#43474c',

  // tertiary
  tertiary:                 '#545d68',
  onTertiary:               '#ffffff',
  tertiaryContainer:        '#6d7581',
  onTertiaryContainer:      '#fdfcff',
  tertiaryFixed:            '#dbe3f1',
  tertiaryFixedDim:         '#bfc7d4',
  onTertiaryFixed:          '#141c26',
  onTertiaryFixedVariant:   '#3f4752',

  // error
  error:                    '#ba1a1a',
  onError:                  '#ffffff',
  errorContainer:           '#ffdad6',
  onErrorContainer:         '#93000a',

  // inverse
  inverseSurface:           '#2e3038',
  inverseOnSurface:         '#eff0fa',

  // scrim (used by the delete dialog; absent from the config)
  scrim:                    '#000000',
} as const;
```

### Dark — derived (D-M02)

The design defines no dark values. These follow the M3 tonal convention: swap the
surface/on-surface ends of each ramp and lift the primary to its `primaryFixedDim` tone,
so contrast holds. **Flag these for the designer** — they are the one part of the palette
not taken from source.

```ts
const dark = {
  surface:                  '#111318',
  surfaceDim:               '#111318',
  surfaceBright:            '#37393e',
  surfaceContainerLowest:   '#0c0e13',
  surfaceContainerLow:      '#191b22',
  surfaceContainer:         '#1d1f26',
  surfaceContainerHigh:     '#282a30',
  surfaceContainerHighest:  '#33353b',
  surfaceVariant:           '#424753',
  background:               '#111318',

  onSurface:                '#e1e2eb',
  onSurfaceVariant:         '#c2c6d5',
  onBackground:             '#e1e2eb',
  outline:                  '#8c919f',
  outlineVariant:           '#424753',

  primary:                  '#adc6ff',
  onPrimary:                '#002e69',
  primaryContainer:         '#004494',
  onPrimaryContainer:       '#d8e2ff',
  primaryFixed:             '#d8e2ff',
  primaryFixedDim:          '#adc6ff',
  onPrimaryFixed:           '#001a41',
  onPrimaryFixedVariant:    '#004494',
  surfaceTint:              '#adc6ff',
  inversePrimary:           '#0058bd',

  secondary:                '#c3c7cc',
  onSecondary:              '#2d3134',
  secondaryContainer:       '#43474c',
  onSecondaryContainer:     '#dfe3e8',
  secondaryFixed:           '#dfe3e8',
  secondaryFixedDim:        '#c3c7cc',
  onSecondaryFixed:         '#181c20',
  onSecondaryFixedVariant:  '#43474c',

  tertiary:                 '#bfc7d4',
  onTertiary:               '#29313b',
  tertiaryContainer:        '#3f4752',
  onTertiaryContainer:      '#dbe3f1',
  tertiaryFixed:            '#dbe3f1',
  tertiaryFixedDim:         '#bfc7d4',
  onTertiaryFixed:          '#141c26',
  onTertiaryFixedVariant:   '#3f4752',

  error:                    '#ffb4ab',
  onError:                  '#690005',
  errorContainer:           '#93000a',
  onErrorContainer:         '#ffdad6',

  inverseSurface:           '#e1e2eb',
  inverseOnSurface:         '#2e3038',
  scrim:                    '#000000',
} as const;
```

### A conflict you will notice

`DESIGN.md`'s prose section names Google-brand colours — primary `#4285F4`, success
`#34A853`, warning `#FBBC05`, error `#EA4335` — but its own frontmatter, and every one of
the 7 HTML files, uses `#0058bd` / `#ba1a1a`.

**The tokens win.** The prose is generic boilerplate; the frontmatter is what the screens
actually render (D-M01). Consequence: there is **no success or warning colour** anywhere
in the real palette. The only place either is needed is an "all caught up" empty state —
use `#388e3c`, the green already in the category swatch set, rather than inventing one.

### Category tint table

Category rows and pills need a low-opacity fill of the category's own colour. Compute it
with alpha rather than hardcoding 7 more hex values:

```ts
export const tint = (hex: string, alpha = 0.12) => `${hex}${Math.round(alpha * 255).toString(16).padStart(2, '0')}`;
// tint('#0058bd')  ->  '#0058bd1f'
```

Pill background `tint(color, 0.12)`, pill text `color`, icon circle `tint(color, 0.15)`.
In dark mode raise the alpha to `0.22` — a 12% tint disappears on a dark surface.

---

## 2. Typography

**Inter**, in six roles. Load via `@expo/google-fonts/inter` + `expo-font` (task M1.2);
the app must not render until the fonts resolve, or every screen reflows on first paint.

| Role | Size | Line | Weight | Tracking | Used for |
| ---- | ---- | ---- | ------ | -------- | -------- |
| `headlineLg` | 28 | 36 | 700 | -0.02em (-0.56) | large-viewport headings — rarely used on mobile |
| `headlineLgMobile` | 24 | 32 | 700 | 0 | screen titles, task detail title, summary tile numbers |
| `headlineMd` | 22 | 28 | 600 | -0.01em (-0.22) | section headings, app bar title, category name, create-task title input |
| `bodyLg` | 16 | 24 | 400 | 0.1 | task titles in cards, detail body, input text |
| `bodyMd` | 14 | 20 | 400 | 0.2 | secondary text, subheadings, descriptions |
| `labelMd` | 12 | 16 | 600 | 0.5 | badges, timestamps, field labels, button labels |

React Native takes `letterSpacing` in **points, not em** — the converted values are in the
table above. Passing `-0.02` where `-0.56` is meant is a silent, near-invisible bug.

Font families to register: `Inter_400Regular`, `Inter_600SemiBold`, `Inter_700Bold`.
On Android, `fontWeight` on a custom font is unreliable — **always set `fontFamily`
explicitly per weight**, never `fontWeight: '700'` on `Inter_400Regular`.

`DESIGN.md` calls out 16px as the accessibility floor for primary task content (NFR-5).
`labelMd` at 12px is for badges and timestamps only — never for a task title.

---

## 3. Spacing

A strict 4dp grid (NFR-4).

```ts
export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
  marginMobile: 16,   // screen horizontal padding
  gutterMobile: 12,   // grid gutter, task-detail cards
} as const;
```

Conventions from the designs:
- Screen horizontal padding: `marginMobile` (16)
- Between cards in a list: `sm` (8)
- Between logical sections: `xl` (32)
- Inside a card: `md` (16)
- Between form fields: `md` (16) — `lg` (24) on the auth screens

**The existing `Spacing` in `src/constants/theme.ts` is different** (`half/one/two/...` =
2/4/8/16/24/32/64) and comes from the Expo template. Replace it; the names above match the
design vocabulary, so a spec reading "gap: sm" maps to code with no translation step.

---

## 4. Radii

```ts
export const Radius = { sm: 4, base: 8, md: 12, lg: 16, xl: 24, full: 9999 } as const;
```

`DESIGN.md`'s prose and the Tailwind config disagree on names (prose "rounded-lg = 16px",
config `lg: 0.5rem` = 8px). What the screens actually use:

| Element | Radius |
| ------- | ------ |
| Task card | 8 |
| Summary tile, detail card, transcription panel | 12 |
| Input field | 8 |
| Icon picker cell | 8 |
| Sign-up app mark | 16 |
| Delete bottom sheet | 24 |
| "Save Category" button | 12 |
| Every other button, badge, pill, chip, FAB | `full` |

Buttons are pills **except** "Save Category", which the design gives radius 12. Keep the
difference — it is in the source.

---

## 5. Elevation

`DESIGN.md` is explicit that hierarchy is **tonal**, with shadows used sparingly.

| Level | Use | iOS shadow | Android |
| ----- | --- | ---------- | ------- |
| 0 | page background | none | `elevation: 0` |
| 1 | task cards, tiles | `{ y: 2, blur: 4, opacity: 0.04 }` | `elevation: 1` |
| 2 | app bars, tab bars, inputs | **no shadow — a 1px `outlineVariant` border instead** | `elevation: 0` |
| 3 | FAB, modals, sheets | `{ y: 4, blur: 8, opacity: 0.15 }` | `elevation: 6` |

Level 2 using a border rather than a shadow is deliberate and appears in every HTML file
(`border-b border-outline-variant flat no shadows`). Do not add elevation to an app bar.

`shadowOpacity` on Android does nothing — set `elevation` too. A helper in
`src/constants/theme.ts`:

```ts
export const elevation = (level: 0 | 1 | 3) => Platform.select({ ios: iosShadow[level], android: { elevation: androidElevation[level] } });
```

---

## 6. Motion

200–300ms, ease-in-out (NFR-3).

| Interaction | Duration | Detail |
| ----------- | -------- | ------ |
| Press feedback | 100ms | `scale: 0.95` |
| Checkbox fill + strikethrough | 200ms | see `SCREEN_ANALYSIS.md` §3 |
| Bottom sheet in/out | 300ms | translateY 100% -> 0 |
| Transcription panel | 300ms | opacity 0->1 + translateY 8->0 |
| Screen transitions | default | Expo Router's stack defaults are within range |

Use `react-native-reanimated` (already a dependency) for anything running per-frame.
`LayoutAnimation` is unreliable on Android across RN versions — do not reach for it.

---

## 7. Icon mapping — Material Symbols -> `@expo/vector-icons`

The designs use **Material Symbols Outlined**, a webfont with no React Native build. Map
to `MaterialIcons` (classic Material Icons, bundled with `@expo/vector-icons`), falling
back to `MaterialCommunityIcons` where no equivalent exists (D-M03).

**Use this table. Do not improvise a mapping** — several names differ, and a wrong guess
renders an empty box that is easy to miss in review.

| Design symbol | Set | Name |
| ------------- | --- | ---- |
| `task_alt` | MaterialIcons | `task-alt` |
| `checklist` | MaterialIcons | `checklist` |
| `dashboard` | MaterialIcons | `dashboard` |
| `format_list_bulleted` | MaterialIcons | `format-list-bulleted` |
| `category` | MaterialIcons | `category` |
| `add` | MaterialIcons | `add` |
| `check` | MaterialIcons | `check` |
| `close` | MaterialIcons | `close` |
| `arrow_back` | MaterialIcons | `arrow-back` |
| `arrow_forward` | MaterialIcons | `arrow-forward` |
| `arrow_drop_down` | MaterialIcons | `arrow-drop-down` |
| `edit` | MaterialIcons | `edit` |
| `delete` | MaterialIcons | `delete-outline` |
| `delete_forever` | MaterialIcons | `delete-forever` |
| `more_vert` | MaterialIcons | `more-vert` |
| `menu` | MaterialIcons | `menu` |
| `mail` | MaterialIcons | `mail-outline` |
| `lock` | MaterialIcons | `lock-outline` |
| `person` | MaterialIcons | `person-outline` |
| `visibility` | MaterialIcons | `visibility` |
| `visibility_off` | MaterialIcons | `visibility-off` |
| `mic` | MaterialIcons | `mic` |
| `calendar_today` | MaterialIcons | `calendar-today` |
| `schedule` | MaterialIcons | `schedule` |
| `autorenew` | MaterialIcons | `autorenew` |
| `warning` | MaterialIcons | `warning-amber` |
| `error` | MaterialIcons | `error-outline` |
| `check_circle` | MaterialIcons | `check-circle` |
| `event_repeat` | MaterialCommunityIcons | `calendar-refresh-outline` |
| `undo` | MaterialIcons | `undo` |
| `save` | MaterialIcons | `save` |
| `work` | MaterialIcons | `work-outline` |
| `shopping_cart` | MaterialIcons | `shopping-cart` |
| `favorite` | MaterialIcons | `favorite-border` |
| `book` | MaterialIcons | `book` |
| `home` | MaterialIcons | `home` |
| `flight` | MaterialIcons | `flight` |
| `fitness_center` | MaterialIcons | `fitness-center` |
| `school` | MaterialIcons | `school` |
| `restaurant` | MaterialIcons | `restaurant` |
| `pets` | MaterialIcons | `pets` |

`event_repeat` has no MaterialIcons equivalent — that one row is why the `Icon` wrapper
must support two sets.

### Fill variants

The designs toggle `'FILL' 0` / `'FILL' 1` on the same symbol (e.g. `add` is filled in the
FAB, outlined in the "+ New" pill; `category` is filled when the tab is active). Material
Icons ships filled and outlined as **separate names** (`favorite` / `favorite-border`,
`work` / `work-outline`).

The `Icon` component takes a `filled?: boolean` and swaps names via a small lookup. Where
only one variant exists, both resolve to the same name. Build this in M1.3 — retrofitting
fill states across 40 icons later is tedious.

```tsx
<Icon name="work" size={24} color={colors.primary} filled />
```

Always go through `Icon`. A direct `<MaterialIcons>` import bypasses the mapping and the
fill logic, and will be wrong somewhere.

---

## 8. Component tokens — quick reference

| Component | Tokens |
| --------- | ------ |
| **FAB** | 56x56, `Radius.full`, `primary` / `onPrimary`, elevation 3, 16 from the right, above the tab bar |
| **Primary button** | height 48, `Radius.full`, `primary` / `onPrimary`, label `labelMd`, `scale 0.95` on press |
| **Outlined button** | height 48, `Radius.full`, `surface` fill, 1px `outline`, `onSurface` |
| **Text field** | `surface` fill, `Radius.base`, padding 16/12, text `bodyLg`, placeholder `outline`, focus = 2px `primary` bottom border |
| **Task card** | `surface`, `Radius.base`, padding `md`, elevation 1; overdue adds a 2px left border in `error` |
| **Summary tile** | `surfaceContainer`, `Radius.md`, padding `md`, elevation 1 |
| **Detail card** | `surfaceContainerLowest`, `Radius.md`, padding `md`, 1px `outlineVariant`, elevation 1 |
| **Status badge** | `Radius.full`, padding 8/2, `labelMd`, 12% tint fill + full-opacity text of the same colour |
| **Category pill** | `Radius.full`, padding 16/8, `labelMd`; unselected = `surface` + 1px `outlineVariant`; selected = `primaryContainer` + no border |
| **Checkbox** | 24x24 visual in a 48x48 hit area; unchecked = 2px `outline`; checked = `primary` fill + `onPrimary` check |
| **App bar** | height 64, `surface`, 1px bottom `outlineVariant`, **no shadow** |
| **Tab bar** | height 80, `surface`, 1px top `outlineVariant`; active item = `primaryContainer` pill |
| **Bottom sheet** | `surfaceContainerHighest`, top corners `Radius.xl` (24), padding `lg`, scrim `#000` at 40% |

---

## 9. Accessibility floor

- **48x48dp minimum** on every touch target (NFR-2) — the checkbox, the visibility toggle,
  and the `more_vert` button all have smaller visuals and need padded hit areas.
- Every icon-only button needs an `accessibilityLabel`. The source HTML already supplies
  several (`aria-label="New Task"`, `"Toggle password visibility"`, `"Go back"`, and a
  colour name on every swatch) — carry them over.
- Colour is never the sole signal: the overdue card pairs its red border with a red
  timestamp *and* an "Overdue" section heading.
- Respect `prefers-reduced-motion` via `AccessibilityInfo.isReduceMotionEnabled()` — skip
  the shimmer and the scale animations when it is on.
- Test at the largest Android font scale. The 22px `headlineMd` category name next to a
  fixed 48px icon circle is where wrapping will break first.
