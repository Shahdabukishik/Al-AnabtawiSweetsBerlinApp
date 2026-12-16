# Al-Anabtawi Sweets Berlin App

React Native foundation for a mobile application built with Expo, TypeScript, Expo Router, and NativeWind. This repository currently contains architecture and reusable primitives only; product screens and business features are intentionally not implemented.

## Requirements

- Node.js 22.13 or newer (required by Expo SDK 58)
- npm
- Expo Go or an iOS/Android development environment

## Getting started

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL` when an API is available. Public Expo variables are bundled into the client and must not contain secrets.
3. Run `npx expo start` (or `npm start`).

Use `npm run android`, `npm run ios`, or `npm run web` for a platform-specific start.

## Development commands

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint |
| `npm run format` | Format source files |
| `npm run format:check` | Check formatting |
| `npm run typecheck` | Run strict TypeScript checking |

## Architecture

```text
src/
  app/                 Expo Router layouts and route composition
    (auth)/            Authentication route group
    (tabs)/            Main tab route group
  components/          Shared UI and layout primitives
  config/              Runtime configuration
  features/            Feature modules added when needed
  services/            API and storage integrations
  theme/               Central design tokens
```

Route files should stay focused on navigation and screen composition. Keep feature behavior in feature hooks and services. Use component-local state by default; Zustand is available for genuinely shared client state and TanStack Query owns remote state and caching.

## Foundation choices

- Expo SDK 58 with React Native 0.88.1 and React 19.3.0.
- Expo Router for file-based routes, nested layouts, and typed routes.
- NativeWind 5 RC with its matching `react-native-css` RC and Tailwind CSS 4 toolchain. The styling library is currently pre-release; versions are pinned as an exact compatible set.
- Reanimated, Gesture Handler, Safe Area Context, and Expo Vector Icons for native UI foundations.
- Zustand, TanStack Query, Axios, React Hook Form, and Zod for state and data workflows when required.
- AsyncStorage is intentionally omitted until a non-sensitive persistence use case exists. SecureStore is configured for sensitive values.
- Theme tokens include light and dark palettes and system font fallbacks, including an Arabic-ready font slot. Foundation components follow the system color scheme and NativeWind utilities use the shared palette.

## Dependency compatibility

Expo SDK 58 targets React Native 0.88 and React 19.3. NativeWind's current SDK 58 release-candidate pairing is `nativewind@5.0.0-rc.2` with `react-native-css@4.0.0-rc.1`; Tailwind CSS, its PostCSS integration, and Lightning CSS are pinned to the matching versions. Native package versions should be checked with `npx expo install --check` after dependencies are installed.
