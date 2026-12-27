# End-to-End Testing with Maestro

This project includes modular Maestro E2E flows in `.maestro/flows/` covering onboarding, sign-in, items search/CRUD, notifications, profile, and settings.

## Prerequisites

1. Install the Maestro CLI:
   ```bash
   curl -Ls "https://get.maestro.mobile.dev" | bash
   ```
2. Start the local mock backend and Metro bundler:
   ```bash
   make mock
   make start
   ```
3. Launch the app on an iOS simulator or Android emulator.

## Running the suite

```bash
# iOS simulator (default bundle ID org.reactjs.native.example.HGReactNative)
make e2e-ios

# Android emulator (default dev flavor com.hgreactnative.dev)
make e2e-android
```

Override the target app ID if you renamed the bundle identifier:

```bash
MAESTRO_APP_ID=com.example.myapp maestro test .maestro/flows/smoke.yaml
```
