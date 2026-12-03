# Autumn Journal

**Autumn Journal** is a cross-platform private journaling app built with Expo and React Native. It combines an animated autumn introduction with Supabase authentication and a responsive journal for creating, editing, favouriting, browsing and deleting entries with optional private photos.

The app currently supports Android, iOS and web from a single TypeScript codebase.

| Area | Technology |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88.1, React 19.3 |
| Routing | Expo Router with protected file-based routes |
| Backend | Supabase Auth, Postgres, RPC, and Storage |
| Styling | React Native `StyleSheet` and autumn design constants |
| Animation | React Native Reanimated 4 |
| Graphics | `react-native-svg`, `expo-linear-gradient` |
| Images | `expo-image-picker` and private Supabase Storage |
| Web leaves | `falling-leaves` canvas package |
| Fonts | Cormorant Garamond via `@expo-google-fonts/cormorant-garamond` |
| Builds | EAS Build and EAS Submit |

## Features

- Animated five-second autumn introduction that routes to the dashboard or login.
- Email/password registration and sign-in.
- Email verification, resend verification, password reset and password update flows.
- Session persistence across app launches.
- Protected authenticated routes and automatic login/logout navigation.
- A dashboard with greeting, total entries, favourites count, top mood and recent entries.
- Journal entry listing with pagination and an all/favourites filter.
- Create, read, update and delete journal entries.
- Entry title, date, mood, text content and favourite status.
- Up to three photos per entry, limited to 5 MB each.
- Supported photo types: JPEG, PNG, WebP, HEIC and HEIF.
- Private photo storage with short-lived signed URLs.
- Responsive layouts for phones, tablets and desktop web.
- Reduced-motion support for native and web leaf animations.

## Requirements

- Node.js and npm
- A Supabase project
- Android Studio for Android development, Xcode for iOS development, or an EAS build

## Local setup

Install dependencies:

```bash
npm install
```

Create `.env.local` from the example:

```bash
cp .env.example .env.local
```

Set these public values from **Supabase Dashboard → Project Settings → API**:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable-key>
```

Use only the publishable key in Expo. Never put a service-role key or database password in `.env.local`, `app.json`, source code or an Expo public bundle.

Restart the Expo server after changing environment variables:

```bash
npm start
```

Press `a` for Android, `i` for iOS or `w` for web.

## Supabase setup

Run the SQL migration in `supabase/migrations/20261202000000_autumn_journal.sql` using the Supabase SQL Editor or your normal migration workflow.

The migration creates:

- `profiles`
- `journal_entries`
- `journal_media`
- `get_journal_stats()` for dashboard statistics
- Profile and journal signup/update triggers
- Row Level Security policies
- The private `journal-media` storage bucket
- Storage upload, read and delete policies

The database policies ensure users can only access their own profile, entries and media. Journal ownership defaults to `auth.uid()`; the app does not use a trusted user ID for database ownership.

Configure Supabase Auth URL settings for local and production environments:

- Add the web app origin to **Redirect URLs**.
- Add the app deep-link scheme `khanfazal://` for native email verification and password-reset links.
- Enable email confirmation if account verification is required.

## Project structure

```text
src/
├── app/
│   ├── _layout.tsx                  Root provider and protected route stack
│   ├── index.tsx                    Animated introduction screen
│   ├── login.tsx                    Sign-in
│   ├── register.tsx                 Registration
│   ├── forgot-password.tsx          Password-reset request
│   ├── reset-password.tsx           Password update
│   ├── dashboard.tsx                Stats and recent entries
│   └── journal/
│       ├── index.tsx                All/favourite entry list
│       ├── new.tsx                  Create entry
│       ├── [id].tsx                 Entry detail
│       └── edit/[id].tsx            Edit entry
├── components/                      Shared UI and autumn artwork
├── constants/                       Shared autumn colours, fonts and layout constants
├── features/
│   ├── auth/                        Auth services and types
│   └── journal/                     Journal, media and dashboard logic
├── hooks/                           Shared async and responsive hooks
├── lib/                             Supabase client, storage, errors and utilities
├── providers/                       Auth state and session provider
└── types/                           Generated-style application database types
```

Routes use the Expo Router convention under `src/app`. Non-route UI, services and hooks belong outside that directory.

## Routing and authentication

`src/app/_layout.tsx` waits for fonts and the stored session before mounting the route stack.

Public routes:

- `/`
- `/reset-password`

Auth-only routes:

- `/login`
- `/register`
- `/forgot-password`

Authenticated routes:

- `/dashboard`
- `/journal`
- `/journal/new`
- `/journal/[id]`
- `/journal/edit/[id]`

Expo Router protected groups send signed-out users to `/login` and signed-in users away from auth pages to `/dashboard`. Native auth email links use the `khanfazal` scheme; web auth links are handled from the current page URL.

## Introduction and animation

`src/app/index.tsx` shows the autumn scene for five seconds and then fades into `/dashboard` for an authenticated session or `/login` otherwise.

Metro selects the platform implementation of the falling-leaf component:

- `FallingLeaves.tsx` uses Reanimated and SVG on Android and iOS.
- `FallingLeaves.web.tsx` uses a canvas implementation on web.

Animation settings live in `src/components/falling-leaves-config.ts`. The scene is responsive, seeded for deterministic placement, and respects system reduced-motion preferences.

## Useful commands

| Command | Use |
| --- | --- |
| `npm start` | Start the Metro development server |
| `npm run android` | Open the app on Android |
| `npm run ios` | Open the app on iOS |
| `npm run web` | Open the web app |
| `npm run lint` | Run ESLint through Expo |
| `npx tsc --noEmit` | Run TypeScript type checking |
| `npx expo-doctor` | Check Expo dependency and configuration health |

Run lint and type checking before committing or building:

```bash
npm run lint
npx tsc --noEmit
```

## App identity and icons

The app identity is configured in `app.json`:

- App name: `Autumn Journal`
- iOS bundle identifier: `com.khanfazal719.khanfazal`
- Android package: `com.khanfazal719.khanfazal`
- Deep-link scheme: `khanfazal`

Prepared Autumn icon assets are stored in:

- `assets/images/Autumn/ios/`
- `assets/images/Autumn/android/`
- `assets/images/Autumn/web/`

Expo uses the 1024px iOS marketing icon and the xxxhdpi Android foreground, background and monochrome assets for generated native assets. The web favicon uses the 512px icon.

Keep the iOS bundle identifier and Android package unchanged after a store listing is published. Changing either creates a different app identity. The app name and icon can be changed in `app.json` and rebuilt.

## Building and releasing

EAS profiles are defined in `eas.json`:

| Profile | Use |
| --- | --- |
| `development` | Development client for internal testing |
| `preview` | Installable internal build |
| `preview-apk` | Android APK for internal testing |
| `production` | Store build; Android and iOS build numbers auto-increment remotely |

Install and run EAS CLI as needed:

```bash
npx eas-cli@latest build --profile development --platform android
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile preview-apk --platform android
npx eas-cli@latest build --profile production --platform all
```

Submit a completed production build:

```bash
npx eas-cli@latest submit --platform android
npx eas-cli@latest submit --platform ios
```

For local native builds:

```bash
npx expo run:android
npx expo run:ios
```

Native directories are generated during prebuild and continuous native generation. Configure native behavior in `app.json` and Expo config plugins rather than editing `ios/` or `android/` by hand.

The web output is server-rendered. Export it with:

```bash
npx expo export --platform web
```

## Troubleshooting

- If environment-variable changes are not visible, stop and restart the Expo server.
- If authentication is unavailable, verify `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- If entries or photos return permission errors, confirm the migration ran and Row Level Security policies exist.
- If native email links do not open the app, verify the redirect URLs and `khanfazal` scheme.
- If Expo reports incompatible native dependencies, run `npx expo install --fix`.
- A development build or preview build is required to test native modules and splash-screen behavior; Expo Go only includes Expo's bundled native modules.

## License

See [LICENSE](LICENSE).
