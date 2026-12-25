# Android Release Keystore Guide

Google Play requires every release build to be signed with an upload key. Keep your keystore and passwords out of Git.

## 1. Generate a new upload keystore

Run `keytool` (included with JDK 17+) from the `android/app/` folder:

```bash
cd android/app
keytool -genkeypair -v \
  -storetype PKCS12 \
  -keystore upload-keystore.jks \
  -alias upload \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Store `upload-keystore.jks` and its passwords in a password manager or secret vault. If you lose the upload key, you will need to request a key reset in Google Play Console.

## 2. Configure local signing

Copy `android/key.properties.example` to `android/key.properties` (already listed in `.gitignore`):

```properties
storeFile=upload-keystore.jks
storePassword=YOUR_STORE_PASSWORD
keyAlias=upload
keyPassword=YOUR_KEY_PASSWORD
```

`storeFile` is resolved relative to `android/app/`. If you keep the keystore outside the repo, use an absolute path.

## 3. Configure CI signing with environment variables

Instead of writing `android/key.properties` on a CI runner, decode your base64 keystore to a file and set these four environment variables:

- `MYAPP_UPLOAD_STORE_FILE`
- `MYAPP_UPLOAD_STORE_PASSWORD`
- `MYAPP_UPLOAD_KEY_ALIAS`
- `MYAPP_UPLOAD_KEY_PASSWORD`

`android/app/build.gradle` reads `android/key.properties` first, then falls back to those environment variables. If neither is set, release builds fall back to the debug keystore so local clones still sync without errors.

## 4. Build the production App Bundle (AAB)

```bash
make android-bundle-prod
```

The signed bundle is written to:

```text
android/app/build/outputs/bundle/prodRelease/app-prod-release.aab
```

## 5. Verify the signature before uploading

```bash
jarsigner -verify -verbose -certs android/app/build/outputs/bundle/prodRelease/app-prod-release.aab
```

## 6. Play App Signing note

When you upload your first AAB to Google Play Console, enable Play App Signing so Google manages the final app signing key while you sign uploads with this upload key.
