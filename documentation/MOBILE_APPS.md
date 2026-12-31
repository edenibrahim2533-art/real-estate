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

## Environment variables

The mobile shells read these variables at build time (`npm run mobile:sync`).

| Variable | Required in | Default | Effect |
| --- | --- | --- | --- |
| `CAPACITOR_SERVER_URL` | All builds | `https://ethioestate.vercel.app` | URL the native shell loads. Use the production domain in release builds. |
| `CAPACITOR_CLEARTEXT` | Development / QA only | `false` (release) | Set to `true` only for a local or staging HTTP server. Never set in a release build. |
| `ANDROID_SHA256_CERT_FINGERPRINTS` | Production Android (optional) | — | Comma‑separated SHA‑256 fingerprints for Android App Links. |
| `ANDROID_PACKAGE_NAME` | Production Android (optional) | `et.ethioestate.app` | Override the package name used in `assetlinks.json`. |
| `APPLE_TEAM_ID` | Production iOS (optional) | — | Team ID for Universal Links. |
| `APPLE_BUNDLE_ID` | Production iOS (optional) | `et.ethioestate.app` | Override the bundle ID used in `apple-app-site-association`. |

**Production release rule:** `CAPACITOR_SERVER_URL` must start with `https://` and `CAPACITOR_CLEARTEXT` must be `false` or unset. The release build then has no cleartext HTTP access (Android `network_security_config.xml` sets `cleartextTrafficPermitted="false"`).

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

## Local iOS project status (31 December 2026)

The iOS shell exists and is configured. Files:
`ios/App/App.xcodeproj`, `ios/App/App/Info.plist`, `ios/App/CapApp-SPM/Package.swift`,
`ios/App/App/Assets.xcassets`, `ios/App/App/Base.lproj/LaunchScreen.storyboard`,
`AppDelegate.swift`, `SceneDelegate.swift`, `App.swift`, `CapacitorView.swift`.

| Setting | Value |
| --- | --- |
| Bundle ID | `et.ethioestate.app` |
| Display name | EthioEstate |
| Minimum iOS | 15.0 |
| URL scheme | `ethioestate://` |
| Launch colour | `#0e3b2c` |
| Dependency manager | Swift Package Manager (`CapApp-SPM`), no CocoaPods files |
| Encryption declaration | `ITSAppUsesNonExemptEncryption = false` (HTTPS only) |
| App icon / splash | `Assets.xcassets` + `LaunchScreen.storyboard` from `assets/` |

**No iOS build was run.** Xcode and the iOS SDK do not run on Windows. The files are
ready for a Mac or a cloud macOS runner.

### iOS build and App Store steps (on a Mac or cloud Mac)

1. Install Xcode 16+, accept the licence, run `sudo xcodebuild -runFirstLaunch`.
2. Set `CAPACITOR_SERVER_URL=https://<production-domain>` and run `npm run mobile:sync`.
3. Run `npm run mobile:open:ios` (or `npx cap open ios`).
4. In Xcode open target **App → Signing & Capabilities**: pick the Apple team, confirm
   bundle ID `et.ethioestate.app`, add **Associated Domains** →
   `applinks:<production-domain>`.
5. Confirm `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION`.
6. Set the host in `ios/App/App/Info.plist` universal-link setup if it differs.
7. Select **Any iOS Device**, then **Product → Archive**. Validate and upload to
   App Store Connect / TestFlight.
8. Add internal testers and smoke test on a device (sign in, search, save, inquiry,
   viewing request, offer, call).
9. Submit for App Store review with privacy answers (account, photos, messages,
   location) and the privacy policy URL.

Requires an Apple Developer Program membership (99 USD/year).

## Android release signing and Play Store steps

Current artefact: debug-signed APK at
`android/app/build/outputs/apk/debug/app-debug.apk` (5.8 MB, `et.ethioestate.app`,
versionCode 1, versionName 1.0, compileSdk/targetSdk 37, minSdk 26).
The debug APK is for device testing only. Play Store rejects it.

1. Create a release keystore once and keep it in a password manager and CI secrets:
   ```bash
   keytool -genkeypair -v -keystore ethioestate-release.keystore \
     -alias ethioestate -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Add signing to `android/app/build.gradle` (or `android/keystore.properties` read by
   Gradle) with `storeFile`, `storePassword`, `keyAlias`, `keyPassword`. Never commit
   the keystore or passwords.
3. Bump `versionCode` and `versionName` in `android/app/build.gradle`.
4. Set `CAPACITOR_SERVER_URL=https://<production-domain>` and run `npm run mobile:sync`.
5. Build the bundle:
   ```bash
   cd android
   export JAVA_HOME=<JDK 21>
   <gradle>/bin/gradle bundleRelease --no-daemon
   ```
   Output: `android/app/build/outputs/bundle/release/app-release.aab`.
6. In Google Play Console create the app (`et.ethioestate.app`), enable **Play App
   Signing**, upload the `.aab` to internal testing, then production.
7. Fill the Data safety form (account, photos, messages, location) and the privacy
   policy URL.
8. Add the Play App Signing SHA-256 and upload-key SHA-256 to
   `ANDROID_SHA256_CERT_FINGERPRINTS` on the server so `assetlinks.json` resolves.
9. Install from the internal test track and smoke test the same flow as iOS.

## Store release checklist

- [ ] `CAPACITOR_SERVER_URL` set to the production domain, `npm run mobile:sync` re-run.
- [ ] Version bumped (`android/app/build.gradle`, iOS `MARKETING_VERSION`).
- [ ] Privacy policy + data-safety answers (accounts, photos, messages, location are collected).
- [ ] Android release keystore created and stored in CI secrets; Play App Signing on.
- [ ] Apple Developer account, App Store Connect app and signing team set.
- [ ] Deep link endpoints verified with `curl -I https://<host>/.well-known/assetlinks.json`
      and `https://<host>/.well-known/apple-app-site-association`.
- [ ] Smoke test on device: sign in, search, save, inquiry, viewing request, offer.

## What is done here vs external

| Item | State |
| --- | --- |
| App ID, icons, splash, deep link scheme, universal/App Links endpoints | Done in repo |
| Android debug build | Done (APK exists) |
| Android release signing + `.aab` | Needs keystore and Play Console account |
| iOS project and configuration | Done in repo |
| iOS build, TestFlight, App Store | Needs macOS/Xcode and Apple account |
| Store listings, privacy forms, device smoke tests | Needs client accounts and devices |
