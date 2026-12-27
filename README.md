# hg-react-native

A clean, ready-to-use React Native starter built for real production apps. It gives you a solid architecture, a full UI kit with light and dark themes, SVG icons, live language switching, secure token handling, and a stateful mock backend so you can start building features right away.

## What is inside

- **React Native 0.89** (React 19.3) with New Architecture, Hermes, and strict TypeScript
- **Clean architecture** with clear layer boundaries enforced by ESLint
- **Dependency injection** (`src/app/container.ts`) so every service and storage adapter is easy to test or swap
- **Resilient networking** with Axios hidden behind `HttpClient`, 15s timeouts, single-flight rotating refresh tokens, GET retry with backoff, and typed `AppError`
- **Server & client state**: RTK Query for API data, Redux Toolkit for small client session/preference state
- **Fast storage**: Keychain for tokens, MMKV for settings (no heavy database)
- **Polished UI kit**: Light & dark semantic themes (system-aware), Lato typography, 28 consistent SVG icons via `react-native-svg`, zero emoji/unicode UI icons
- **Live i18n**: English and Vietnamese (`en` / `vi`) with typed keys and instant runtime switching
- **Navigation & deep linking**: Auth-gated root flow, nested tab stacks, and `hgapp://` URL scheme
- **Full mock backend**: Zero-dependency local stateful server (`npm run mock`), Postman Collection v2.1 + environments, and OpenAPI 3.1 contract

## Architecture

```
src/
├── app/            # DI container, providers, RootNavigator, Splash, BootstrapError
├── core/
│   ├── api/        # RTK Query baseApi (delegates to HttpClient)
│   ├── config/     # Validated env config and feature flags
│   ├── errors/     # Typed AppError model
│   ├── http/       # HttpClient interface, Axios adapter, single-flight refresh, TokenStore
│   ├── logger/     # Logger with secret redaction + CrashReporter adapter
│   ├── network/    # Network status monitor
│   ├── services/   # Framework-free AuthService
│   ├── session/    # Multi-listener session events
│   ├── settings/   # SettingsRepository (appearance, locale, onboarding, lastEmail)
│   └── storage/    # SecureStorage (Keychain) & KeyValueStorage (MMKV) + memory fakes
├── shared/
│   ├── i18n/       # Typed keys, en/vi translations, live I18nProvider
│   ├── theme/      # Semantic light/dark tokens, ThemeProvider, useTheme
│   └── ui/         # Screen, Text, Button, TextInput, Card, Icon (SVG), HeaderBar, ErrorBoundary
├── features/       # Self-contained modules: auth, home (items), notifications, profile, settings
├── navigation/     # AuthStack, AppTabs (with nested stacks), typed routes, deep linking
├── redux/          # Store factory + session and preferences slices
└── hooks/          # useBootstrap
```

Layer rules (enforced by ESLint):
- `src/features/**` cannot import `axios`, `react-native-keychain`, `react-native-mmkv`, or another feature's internal files.
- `src/core/services/**` cannot import `axios` or `formik`.
- `src/shared/**` cannot import from `src/features/**` or `src/app/**`.

## Quick start

### Requirements

- **Node.js 24** (or Node 22.13+, matching `.nvmrc`)
- **iOS**: Xcode (current stable) and CocoaPods (kept as the default iOS dependency manager; Swift Package Manager is optional via `npx react-native spm add --deintegrate`)
- **Android**: JDK 17 and Android SDK 37 (Kotlin 2.3.21, Gradle 9.4.1)

### 1. Install dependencies

```bash
npm install
cd ios && pod install && cd ..
```

### 2. Set up your environment file

```bash
cp .env.development.example .env
```

Other templates are available: `.env.staging.example` and `.env.production.example`. Never commit `.env` files to git.

> **Android emulator note:** `localhost` on Android points to the emulator itself. Set `API_BASE_URL=http://10.0.2.2:4106` in `.env` when running on Android against the local mock server.

### 3. Start the local mock backend

```bash
npm run mock
```

The stateful mock server runs on `http://localhost:4106`.

Seeded demo accounts:
- `demo@example.com` / `Password123!`: normal account with sample items and notifications
- `locked@example.com` / `Password123!`: returns `403 ACCOUNT_LOCKED`
- `empty@example.com` / `Password123!`: signed-in account with empty lists

You can also simulate failures with request headers: `x-mock-status`, `x-mock-delay-ms`, `x-mock-retry-after`, and `x-mock-error: invalid_json`.

### 4. Run the app

```bash
npm run ios
npm run android
```

## Postman & OpenAPI

Everything for API testing and Postman Cloud mocks lives in `postman/`:
- `postman/HG-React-Native.postman_collection.json`: Postman v2.1 collection with saved examples and token scripts
- `postman/environments/local.postman_environment.json`: points to `http://localhost:4106`
- `postman/environments/mock.postman_environment.json`: ready for a Postman Cloud Mock URL
- `postman/environments/staging.postman_environment.json`: staging template
- `postman/openapi.yaml`: OpenAPI 3.1 contract

To run the collection from the command line with Newman (optional):

```bash
npx newman run postman/HG-React-Native.postman_collection.json -e postman/environments/local.postman_environment.json
```

## Helper scripts

Create a new feature folder with API, model, hook, screen, and test files:

```bash
npm run new-feature -- orders
```

Rename the template for a brand-new project (preview first with `--dry-run`):

```bash
npm run rename-app -- --name "My App" --bundle-id "com.acme.myapp" --scheme "myapp" --dry-run
```

## Quality checks

Run the exact same checks as CI:

```bash
make ci
```

This runs:
- `npm run lint` (ESLint 9 flat config + layer boundary rules)
- `npm run format:check` (Prettier 3)
- `npm run typecheck` (TypeScript strict mode)
- `npm run test:ci` (Jest unit, component, and integration tests with coverage)
- `npm run contract-test` (Mock server + Postman + OpenAPI contract suite)

## Native setup checklist before shipping

1. **iOS `Config.xcconfig` check:** Open `ios/HGReactNative.xcworkspace` in Xcode and confirm `ios/Config.xcconfig` is set as the configuration file for Debug and Release (not only listed in Copy Bundle Resources) so `react-native-config` values load reliably on iOS.
2. **iOS Pods after upgrading to RN 0.89:** Run `cd ios && pod install` on macOS to link the updated native modules (`react-native-mmkv` v4 + `react-native-nitro-modules`, `react-native-keychain` v11, `react-native-screens` 4.31, `react-native-gesture-handler` 3.5, `react-native-svg`) and verify `SceneDelegate.swift` deep links.
3. **Android release signing:** Replace `signingConfigs.debug` in `android/app/build.gradle` release builds with a real upload keystore stored outside the repo, and enable Proguard/R8 for store builds.

## License

MIT. See [LICENSE](./LICENSE).

## Environment Flavors & Release Signing

Use the `Makefile` shortcuts to run each environment flavor:

- **iOS:** `make ios-dev`, `make ios-staging`, `make ios-prod` (wired through `ios/Config.debug.xcconfig`, `ios/Config.release.xcconfig`, and `ios/Configs/{Dev,Staging,Prod}.xcconfig`)
- **Android:** `make android-dev`, `make android-staging`, `make android-prod` (wired via `productFlavors` in `android/app/build.gradle`)
- **App icons & launch logos:** `make generate-icons` regenerates all iOS and Android icon and launch assets from `src/assets/brand/hg-logo.svg`
- **Android release signing:** see [docs/android-release-keystore.md](docs/android-release-keystore.md) and `android/key.properties.example`, then build with `make android-bundle-prod`

## Core services and starter flows

- **Telemetry (`src/core/telemetry/`)**: decoupled crash reporting and analytics adapters with a 50-event in-memory ring buffer.
- **Remote config and version gate (`src/core/remoteConfig/`)**: fail-open `GET /v1/app/config` check supporting force update and maintenance screens.
- **Push notifications (`src/core/notifications/`)**: permission, token, deep-link open listener, and `/v1/devices` registration adapter.
- **Biometric app lock (`src/core/security/biometricLock.ts`)**: Keychain-backed Face ID / Touch ID lock toggle in Profile and foreground lock overlay.
- **First-run onboarding (`src/features/onboarding/`)**: 3-slide swipeable onboarding with custom SVG illustrations, localized in English and Vietnamese.
- **Account deletion**: `DELETE /v1/me` confirmation flow in Profile.
- **Hidden Developer Menu**: in `__DEV__`, tap the App Version row in Settings 5 times within 3 seconds to inspect API overrides, live feature flags, gate simulation, onboarding/push tools, telemetry, MMKV keys, and error boundary testing.

## Pagination, offline sync, E2E, and release

- **Cursor pagination and debounced search**: `GET /v1/items` and `GET /v1/notifications` support cursor pagination, search (`q`), and status filtering with `Idempotency-Key` deduplication on `POST /v1/items`.
- **Persistent offline mutation queue (`src/core/offline/`)**: MMKV-backed FIFO queue with temp-ID mapping, exponential backoff, dead-letter handling on permanent 4xx errors, pending sync status in `OfflineBanner`, and inspection/flush controls in the Developer Menu.
- **Maestro E2E tests (`.maestro/`)**: run `make e2e-ios` or `make e2e-android`. See [docs/e2e-maestro.md](docs/e2e-maestro.md).
- **CI/CD and Fastlane (`.github/workflows/`, `fastlane/`)**: automated quality checks, native compile smokes, and manual release workflow. See [docs/ci-and-release.md](docs/ci-and-release.md).
