# Autumn 🍂
Karachi
A calm, single-screen **Expo / React Native** app showing an autumn scene with falling leaves. Maple, oak, birch and ginkgo leaves tumble and drift over a warm sky and rolling hills, and the title fades in on top.

It runs on **Android, iOS and the web** from one TypeScript codebase.

| | |
| --- | --- |
| Framework | Expo SDK 58, React Native 0.88, React 19 |
| Routing | Expo Router (file-based, typed routes) |
| Animation | React Native Reanimated 4 (UI-thread worklets) |
| Graphics | `react-native-svg`, `expo-linear-gradient` |
| Web leaves | [`falling-leaves`](https://www.npmjs.com/package/falling-leaves) (canvas) |
| Font | Cormorant Garamond (`@expo-google-fonts`) |
| Builds | EAS Build (`eas.json`) |

## Getting started

```bash
npm install
npx expo start
```

Then press **a** for Android, **i** for iOS or **w** for web.

The project includes `expo-dev-client`, so on a physical device or emulator use a **development build** rather than Expo Go:

```bash
npx eas-cli@latest build --profile development --platform android
# or build locally (needs Android Studio / Xcode)
npx expo run:android
```

### Useful scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run android` / `ios` / `web` | Start and open on a platform |
| `npm run lint` | Lint with ESLint (`expo lint`) |
| `npx tsc --noEmit` | Typecheck |
| `npx expo-doctor` | Check dependency / config health |

## How it works

```
src/
├── app/
│   ├── _layout.tsx          Root: loads fonts, holds the splash screen, renders a headerless Stack
│   └── index.tsx            Home screen: scenery → leaves → animated title
├── components/
│   ├── AutumnScenery.tsx    Sky gradient, sun glow and three layers of SVG hills
│   ├── FallingLeaves.tsx    Native leaves (Android/iOS): Reanimated + SVG
│   ├── FallingLeaves.web.tsx  Web leaves: canvas via the falling-leaves package
│   ├── falling-leaves-config.ts  Shared settings for both leaf versions
│   └── leaf-shapes.ts       SVG paths for maple, oak, birch and ginkgo leaves
└── hooks/
    └── use-hydrated-width.ts  Server-render-safe window width for the web
```

### Screen layers

`src/app/index.tsx` stacks three layers:

1. **`AutumnScenery`**: a static background (gradient sky, radial sun glow, hills). Its sizes are percentages, so the web server render and the browser always agree.
2. **`FallingLeaves`**: the animated leaves, which never block touches (`pointerEvents="none"`).
3. **Content**: the title, subtitle, leaf divider and footer inside a `SafeAreaView`. Each block fades and rises into place one after another. The type scales with screen width, from phone up to desktop.

### Falling leaves: one component per platform

Metro chooses the file by platform extension:

- **Android / iOS: `FallingLeaves.tsx`**
  - Each leaf is a layered SVG: a stem, a gradient-filled blade, a light-to-shadow sheen and a vein pattern.
  - One Reanimated shared value per leaf loops from 0 to 1. A worklet turns it into the fall, the wind drift, a sine-wave sway, spin, and a 3D `rotateY` tumble.
  - Everything runs on the UI thread with `transform` only. Leaves are cached as hardware textures on Android (`renderToHardwareTextureAndroid`), so the animation stays smooth.
  - **Depth / parallax:** every leaf has a `depth`. Far leaves are smaller, slower and fainter, and are drawn behind near ones.
  - The layout is seeded and deterministic, so the scene is the same on every launch.
  - With the system's **Reduce Motion** setting on, leaves stay still.
- **Web: `FallingLeaves.web.tsx`** draws the same shapes, colors and motion settings on a canvas. It also respects `prefers-reduced-motion`.

### Customising

Most tweaks live in **`src/components/falling-leaves-config.ts`** and apply to both platforms:

```ts
export const FALLING_LEAVES_CONFIG = {
  count: 36,                 // leaves on screen
  size: [20, 40],            // px
  speed: [0.6, 1.5],         // px per frame at 60fps
  wind: [-0.4, 0.7],         // sideways drift, negative = left
  sway: [0.4, 1.4],
  rotationSpeed: [-1.5, 1.5],// degrees per frame
  opacity: 0.92,
  shapes: ['maple', 'oak', 'birch', 'ginkgo'],
  colors: ['#d9480f', '#e8590c', '#f08c00', ...],
};
```

- Background colors and hills: `src/components/AutumnScenery.tsx`
- Text, fonts and entrance timing: `src/app/index.tsx`
- Leaf artwork (native): `src/components/leaf-shapes.ts`

## Building & releasing

Builds run in the cloud with [EAS](https://docs.expo.dev/eas/). The profiles are in `eas.json`:

| Profile | Use |
| --- | --- |
| `development` | Dev client for day-to-day work, internal distribution |
| `preview` | Installable test build (APK / ad-hoc) for testers |
| `production` | Store build; the build number increments automatically |

```bash
npx eas-cli@latest build --profile preview --platform android
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform android
```

> **Android package name:** `app.json` does not set `android.package` yet. Add `"package": "com.khanfazal.app"` to the `android` section of `app.json` before your first Android build. The stray `android.package` file in the repo root has the intended value and can then be deleted.

The web version is server-rendered (`web.output: "server"`). Export it with `npx expo export --platform web`.

## Notes

- `ios/` and `android/` are generated by Expo prebuild (Continuous Native Generation). Don't edit them by hand; configure native settings in `app.json`.
- Some starter-template files (`themed-text`, `themed-view`, `collapsible`, `animated-icon`, `hint-row`, `web-badge`, `external-link`, `use-theme`, `constants/theme.ts`) aren't used by the current screen.

## License

See [LICENSE](LICENSE).
