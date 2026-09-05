# personal-task-tracker-react-native

Mobile client for the Personal Task Tracker, built with **Expo (SDK 57)**, **React Native 0.86**,
**TypeScript**, and **Expo Router**.

## Requirements

- Node.js >= 20
- The [Expo Go](https://expo.dev/go) app on a phone, or an Android emulator / iOS simulator
- The [backend](../personal-task-tracker-backend) running, for anything that talks to the API

## Getting started

```bash
npm install
npm start
```

Then press `a` for Android, `i` for iOS, `w` for web, or scan the QR code with Expo Go.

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
| `npm run web`          | Start and open in a browser       |
| `npm run typecheck`    | `tsc --noEmit`                    |
| `npm run lint`         | ESLint via `expo lint`            |
| `npm run format`       | Prettier write                    |
| `npm run format:check` | Prettier check                    |

## Project structure

```
src/
├── app/                    Expo Router routes — file name = URL segment
│   ├── _layout.tsx         Root Stack navigator + theme provider
│   └── index.tsx           Home screen ("/")
├── api/
│   └── client.ts           fetch wrapper: JSON, timeouts, typed ApiError
├── components/
│   ├── themed-text.tsx     Text with typography variants + theme colors
│   └── themed-view.tsx     View with theme-aware background
├── constants/
│   ├── config.ts           API base URL resolution
│   └── theme.ts            Colors, Fonts, Spacing
├── hooks/
│   ├── use-color-scheme.ts Light/dark scheme (with a web hydration variant)
│   └── use-theme.ts        Resolved color palette for the active scheme
└── global.css              CSS custom properties for web fonts
```

`@/*` is a path alias for `src/*`; `@/assets/*` maps to `assets/*`.

## Conventions

- **Routing** is file-based. A new screen is a new file in `src/app/` — `src/app/tasks/[id].tsx`
  becomes `/tasks/:id`. Typed routes are enabled, so `router.push()` paths are checked.
- **API calls** go through `api` from `@/api/client`, which throws `ApiError` with the backend's
  status and message:

  ```ts
  import { api } from '@/api/client';

  const tasks = await api.get<Task[]>('/tasks');
  ```

- **Styling** uses `ThemedText` / `ThemedView` with the `Colors` and `Spacing` tokens in
  `constants/theme.ts`, so light and dark mode work without per-screen conditionals.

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
