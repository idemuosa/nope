# Mobile App APK Build Guide

Follow these steps to generate a production-ready Android APK for your multi-tenant chat app.

## Option 1: EAS Build (Recommended for Cloud)
This is the easiest way to build for production without a local setup.

1. Install EAS CLI: `npm install -g eas-cli`
2. Login: `eas login`
3. Configure: `eas build:configure`
4. Build: `eas build -p android --profile production`

## Option 2: Local Gradle Build
Requires Android Studio and SDK installed locally.

1. Generate a Keystone: `keytool -genkeypair -v -keystore my-upload-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000`
2. Bundle the app:
   ```bash
   cd mobile
   npx react-native bundle --platform android --dev false --entry-file index.js --bundle-output android/app/src/main/assets/index.android.bundle --assets-dest android/app/src/main/res
   ```
3. Run AssembleRelease:
   ```bash
   cd android
   ./gradlew assembleRelease
   ```
4. Find your APK: `mobile/android/app/build/outputs/apk/release/app-release.apk`
