# Changelog

All notable changes to this project are listed here.

## [Unreleased]

### Changed

- Upgraded React Native from `0.83.1` to `0.89.1` and React to `19.3.1` (Node `>= 22.11.0`, `.nvmrc` set to `24`)
- Adopted iOS `SceneDelegate` lifecycle (keeping CocoaPods) and updated Android to `compileSdk`/`targetSdk` 37, Kotlin `2.3.21`, NDK `28.2.13676358`, Gradle `9.4.1`, and edge-to-edge enabled
- Added `@react-native/community-cli-plugin` and `@react-native/jest-preset`, upgraded `@react-native-community/cli` to `21.1.2` and TypeScript to `6.0.x`
- Upgraded native libraries for RN 0.89 New Architecture compatibility (`react-native-mmkv` v4 + `react-native-nitro-modules`, `react-native-keychain` v11, `react-native-screens` 4.31, `react-native-gesture-handler` 3.5, `react-native-config` 1.7, `react-native-safe-area-context` 5.11, `react-native-localize` 3.8)

- Rebuilt architecture with clean layer boundaries, DI container, and RTK Query
- Replaced Realm with MMKV behind `KeyValueStorage` and `SettingsRepository`
- Rebuilt HTTP client with 15s timeouts, single-flight rotating refresh tokens, GET retry, and typed `AppError`
- Merged `src/styles` into `src/shared/theme` with refined light/dark semantic tokens and shared UI kit
- Added 28-icon `react-native-svg` icon system (zero unicode/emoji UI icons)
- Upgraded auth flow (Welcome, Sign In, Sign Up, Forgot Password), live items CRUD, paginated notifications, editable profile, and settings screen
- Added live runtime language switching (`en` / `vi`) and system-aware dark mode
- Added deep linking (`hgapp://`), ESLint 9 flat config, Prettier 3, Husky hooks, `new-feature` and `rename-app` scripts
- Added stateful local mock server (`scripts/mock-server.mjs`), Postman v2.1 collection + environments, OpenAPI 3.1 contract, and automated contract tests
- Untracked `.env` and `.env.local`, added environment example templates and MIT `LICENSE`

## [0.83.1] - 2025-12-20

### Changed

- Upgraded `react-native` to `0.83.1` and aligned dependencies
