# Inkless

A simple, offline notes app for Android. No account, no sync, no tracking. Your notes stay on your phone.

## Features

- **Offline by design**: notes are stored only on your device, inside the app
- Folders and note colours
- Pin important notes
- Search across all notes
- Dark mode
- Trash, with restore and delete forever
- Backup and restore to a file you choose

## Privacy

Inkless collects nothing. No analytics, no ads, no tracking, no third-party SDKs. Notes never leave the device unless you export a backup file yourself.

The Android manifest declares the `INTERNET` permission because Capacitor adds it by default; the app itself makes no network requests and stores all data locally.

## Install

- **F-Droid**: submission in progress, [issue #5088](https://gitlab.com/fdroid/rfp/-/issues/5088)
- **APK**: build it yourself from GitHub Actions. Open the **Actions** tab, choose **Build APK**, then **Run workflow**. When it finishes, download the `notes-apk-XX` artifact and install it on your phone.

## Build from source

Requirements: Node.js 20, JDK 17, Android SDK 34.

```
npm install
mkdir -p www && cp index.html app.css *.js www/
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APK ends up at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Tech

A plain HTML, CSS and JavaScript app wrapped with [Capacitor](https://capacitorjs.com) 6. No framework, no build step for the web code.

## License

MIT, see [LICENSE](LICENSE).
