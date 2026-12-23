# Makefile for React Native (npm)

.PHONY: ios android clean reinstall pods start reset-cache format format-check mock contract-test new-feature rename-app ci

## Run the app on iOS simulator
ios:
	npx react-native run-ios

## Run the app on Android emulator/device
android:
	npx react-native run-android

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

## Same quality gate as GitHub Actions
ci:
	npm run lint
	npm run format:check
	npm run typecheck
	npm run test:ci
	npm run contract-test
