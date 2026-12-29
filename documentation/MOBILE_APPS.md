# EthioEstate mobile apps (Android + iOS)

The marketplace ships as one Next.js codebase plus two native shells generated with
Capacitor 9. Both shells load the hosted web app, so every feature — search, favourites,
inquiries, viewing requests, offers, leases and rent payments — stays in sync
with the website without a second UI implementation.

| Item | Value |
| --- | --- |
| App ID / bundle ID | `et.ethioestate.app` |
| Android package | `et.ethioestate.app` (min SDK 26 / Android 8.0) |
| iOS deployment target | iOS 15+ (Swift Package Manager, no CocoaPods) |
| Custom URL scheme | `ethioestate://` |
| Universal / App Links host | `ethioestate.vercel.app` (override in `capacitor.config.ts`) |

## Layout

```
capacitor.config.ts        app id, hosted URL, splash/keyboard plugins
assets/icon.png            source icon used by `npm run mobile:assets`
assets/icon-foreground.png adaptive/maskable source
android/                   Android Studio project (Gradle, app/src/main/AndroidManifest.xml)
ios/App/                   Xcode project (Info.plist, Assets.xcassets, Package.swift)
src/components/ee/native-shell.tsx   native-only bridge (splash, back button, deep links, network)
src/app/api/mobile/        /.well-known files for App Links and Universal Links
```

## Commands

```bash
npm run mobile:sync         # copy config + plugins into both native projects
npm run mobile:assets       # regenerate launcher icons and splash screens from assets/
npm run mobile:open:android # open the Android project in Android Studio
npm run mobile:open:ios     # open the iOS project in Xcode (macOS only)
```

Requires JDK 21 + Android Studio (Android) and Xcode 16+ (iOS). Neither toolchain runs in
the v0 sandbox, so the native projects are scaffolded, configured and synced here, and the
final store builds happen on a workstation or CI (Codemagic, Bitrise, GitHub Actions).

## Pointing a shell at a deployment

`capacitor.config.ts` reads `CAPACITOR_SERVER_URL` (default `https://ethioestate.vercel.app`).
Use the preview URL for QA builds, then re-run `npm run mobile:sync`:

```bash
CAPACITOR_SERVER_URL=https://<preview>.vercel.app npm run mobile:sync
```

For a release build that does not depend on a remote URL, ship the same Next.js app on the
store build lane with a static export of the public pages and keep the authenticated areas
server-rendered — see "Release checklist" below.

## Native behaviour wired in this repository

- **Splash screen** — brand green `#0e3b2c`, auto-hides, then `NativeShell` calls `SplashScreen.hide()` once React is ready.
- **Android back button** — walks web history and exits only at the app root.
- **Deep links** — `App.addListener("appUrlOpen")` maps `https://<host>/path` and `ethioestate://path` onto in-app routes.
- **Connectivity** — `@capacitor/network` shows offline / back-online toasts.
- **Keyboard + safe areas** — native resize mode, `viewport-fit=cover`, and `env(safe-area-inset-bottom)` padding on the mobile tab bar and sticky property panel.

## Deep link verification (needed for production)

1. **Android App Links** — set `ANDROID_SHA256_CERT_FINGERPRINTS` (comma separated, Play App
   Signing *and* upload key) and optionally `ANDROID_PACKAGE_NAME`. The app then serves
   `https://<host>/.well-known/assetlinks.json`, and the manifest's `autoVerify` intent
   filter (host in `android/app/src/main/res/values/strings.xml` → `deep_link_host`) opens
   the app instead of Chrome. Without the variable the endpoint returns 404.
2. **iOS Universal Links** — set `APPLE_TEAM_ID` (and `APPLE_BUNDLE_ID` if it differs).
   `https://<host>/.well-known/apple-app-site-association` is then served with
   `Content-Type: application/json`. Also add the *Associated Domains* capability
   (`applinks:<host>`) in Xcode, which requires a signing team.
3. Update `deep_link_host` in `strings.xml` and `CAPACITOR_SERVER_URL` whenever the host changes.

## Local Android debug build (29 December 2026)

A debug APK was built on this workstation with:

- Android SDK Platform 37.0 (`%LOCALAPPDATA%\Android\Sdk\platforms\android-37.0`) and build-tools 36.0.0 / 37.0.0
- JDK 21 (Zulu) and Gradle 9.8.2
- `android/capacitor.settings.gradle` resolves Capacitor plugins from npm
  `node_modules` first and falls back to the pnpm store (commit `2a0da2e`)

```bash
cd android
export JAVA_HOME=<path to JDK 21>
<gradle-9.8.2>/bin/gradle assembleDebug --no-daemon
```

Result: `BUILD SUCCESSFUL`, APK at `android/app/build/outputs/apk/debug/app-debug.apk`
(5.8 MB, `et.ethioestate.app`, version 1.0, compileSdk/targetSdk 37).
This is a debug-signed build that loads `CAPACITOR_SERVER_URL`; a store release
still needs a release keystore and `assembleRelease` / Xcode signing.

## Store release checklist

- [ ] `CAPACITOR_SERVER_URL` set to the production domain, `npm run mobile:sync` re-run.
- [ ] Version bumped (`android/app/build.gradle`, `ios/App/App.xcodeproj` `MARKETING_VERSION`).
- [ ] Privacy policy + data-safety answers (accounts, photos, messages, location are collected).
- [ ] Signing keys stored in CI secrets; Play App Signing and App Store Connect app created.
- [ ] Deep link endpoints verified with `curl -I https://<host>/.well-known/assetlinks.json`.
- [ ] Smoke test on device: sign in, search, save, inquiry, viewing request, offer.
