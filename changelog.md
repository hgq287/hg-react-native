# Changelog

All notable changes to this project are listed here.

## [Unreleased]

### Changed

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
