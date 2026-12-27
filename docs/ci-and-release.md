# CI/CD and Store Release Guide

## Continuous Integration

`.github/workflows/ci.yml` runs on every pull request and push to `main`:

1. **Quality job**: checks formatting, em-dash hygiene, ESLint, TypeScript, Jest unit tests with coverage, and mock server contract tests.
2. **Native compile smokes** (on `main`): builds Android `assembleDevDebug` and iOS Simulator `Debug` in parallel.

## Store Releases with Fastlane

`.github/workflows/release.yml` provides a manual `workflow_dispatch` trigger with two inputs:

- `flavor`: `dev`, `staging`, or `prod`
- `platform`: `ios`, `android`, or `both`

### Required GitHub Secrets

#### iOS (TestFlight)
- `APP_STORE_CONNECT_API_KEY_ID`
- `APP_STORE_CONNECT_ISSUER_ID`
- `APP_STORE_CONNECT_API_KEY_CONTENT` (base64-encoded `.p8` key)
- `MATCH_GIT_URL` and `MATCH_PASSWORD`
- `IOS_BUNDLE_ID`

#### Android (Google Play)
- `MYAPP_UPLOAD_STORE_FILE`, `MYAPP_UPLOAD_KEY_ALIAS`, `MYAPP_UPLOAD_STORE_PASSWORD`, `MYAPP_UPLOAD_KEY_PASSWORD`
- `PLAY_STORE_JSON_KEY_DATA` (service account JSON)
- `ANDROID_PACKAGE_NAME`

### Local Fastlane commands

```bash
make release-ios-staging
make release-android-staging
```
