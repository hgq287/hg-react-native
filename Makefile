# Makefile for React Native (npm)

.PHONY: e2e-ios e2e-android release-ios-staging release-android-staging ios ios-dev ios-staging ios-prod android android-dev android-staging android-prod android-bundle-prod generate-icons clean reinstall pods start reset-cache format format-check mock contract-test new-feature rename-app check ci

## Run the app on iOS simulator (default env)
ios:
	npx react-native run-ios

## Run iOS with development env (.env.local if present, otherwise .env.development)
ios-dev:
	ENVFILE=$${ENVFILE:-$$(test -f .env.local && echo .env.local || echo .env.development)} npx react-native run-ios

## Run iOS with staging env (.env.staging)
ios-staging:
	ENVFILE=.env.staging npx react-native run-ios

## Run iOS with production env (.env.production)
ios-prod:
	ENVFILE=.env.production npx react-native run-ios

## Run the app on Android emulator/device (default dev flavor)
android: android-dev

## Run Android dev flavor (.env.development)
android-dev:
	npx react-native run-android --mode=devDebug

## Run Android staging flavor (.env.staging)
android-staging:
	npx react-native run-android --mode=stagingDebug

## Run Android prod flavor (.env.production)
android-prod:
	npx react-native run-android --mode=prodDebug

## Build a signed production Android App Bundle (AAB)
android-bundle-prod:
	cd android && ./gradlew bundleProdRelease

## Regenerate iOS and Android app icons and launch logos from src/assets/brand/hg-logo.svg
generate-icons:
	node scripts/generate-app-icons.mjs

## Clear Metro bundler cache
reset-cache:
	npx react-native start --reset-cache

## Start the Metro bundler only
start:
	npx react-native start

## Clean installed dependencies (keeps lockfiles)
clean:
	rm -rf node_modules
	rm -rf ios/Pods

## Clean and reinstall dependencies using lockfiles
reinstall: clean
	npm ci
	cd ios && pod install

## Run pod install for iOS
pods:
	cd ios && pod install

## Format source files with Prettier
format:
	npm run format

## Check formatting without editing files
format-check:
	npm run format:check

## Run the local stateful mock API server on port 4106
mock:
	npm run mock

## Run the mock API contract test suite
contract-test:
	npm run contract-test

## Scaffold a new feature: make new-feature NAME=orders
new-feature:
	npm run new-feature -- $(NAME)

## Rename the template app: make rename-app ARGS='--name "My App" --bundle-id com.acme.app --scheme myapp --dry-run'
rename-app:
	npm run rename-app -- $(ARGS)

## Run all local quality checks
check: ci

## Same quality gate as GitHub Actions
ci:
	npm run lint
	npm run format:check
	npm run typecheck
	npm run test:ci
	npm run contract-test

## Run Maestro E2E smoke suite on iOS simulator
e2e-ios:
	MAESTRO_APP_ID=$${MAESTRO_APP_ID:-org.reactjs.native.example.HGReactNative} maestro test .maestro/flows/smoke.yaml

## Run Maestro E2E smoke suite on Android emulator
e2e-android:
	MAESTRO_APP_ID=$${MAESTRO_APP_ID:-com.hgreactnative.dev} maestro test .maestro/flows/smoke.yaml

## Run Fastlane iOS staging TestFlight lane
release-ios-staging:
	bundle exec fastlane ios beta_staging

## Run Fastlane Android staging internal track lane
release-android-staging:
	bundle exec fastlane android internal_staging
