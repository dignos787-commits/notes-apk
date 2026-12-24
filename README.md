<p align="center">
  <img src="./android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="120" alt="Inkless icon">
</p>

# Inkless

**A simple, offline notes app for Android.**

No account. No sync. No tracking. Your notes stay on your phone.

## Screenshots

<p align="center">
  <img src="https://github.com/user-attachments/assets/dbb9727c-172f-4722-9c10-88f5aa02bf10" width="45%" alt="Home screen">
  <img src="https://github.com/user-attachments/assets/cf6b2df8-ba8c-4bb4-bb48-9996716463a6" width="45%" alt="Folders">
</p>

<p align="center">
  <img src="https://github.com/user-attachments/assets/debcb951-3fa0-4d12-a9b0-c5bc4477db9a" width="45%" alt="Note editor">
  <img src="https://github.com/user-attachments/assets/abdda6dc-4d52-47e2-ae88-6b80a430892d" width="45%" alt="Dark mode">
</p>

<p align="center">
  <img src="https://github.com/user-attachments/assets/480641e9-fe7d-444a-96e1-e92c8fd1ab8d" width="45%" alt="Graph view">
</p>

## What is Inkless?

Inkless is a notes app that lives entirely on your phone. There is nothing to sign up for, nothing to sync, and nothing sent anywhere. Open it, write, close it. Your notes are there next time, whether or not you have internet.

It is built for people who want a fast, quiet place to keep their thoughts: shopping lists, meeting notes, ideas, recipes, anything.

## Features

### Write and organize

- **Notes**: a title and as much text as you need. Notes save as you type.
- **Colours**: give each note one of six colours so you can spot it at a glance.
- **Folders**: group notes into folders, each with its own icon and colour. Long-press a note to move it into a folder.
- **Pin**: keep the notes you use every day at the top, in their own PINNED section.
- **Grid or list view**: switch how the home screen shows your notes.
- **Search**: search across every note from the home screen.

### Link your notes

- **Linked notes**: connect one note to another from the editor. The link works both ways, so you can jump from a note to the ideas it belongs with.
- **Graph view**: see all your folders and notes as a map, with folders as squares and notes as circles. Pinch to zoom, drag to move around, and tap any dot to open it. Choose whether to show folders, notes or both, and pick a dots or mind-map style.

### Keep your notes safe

- **Trash**: deleting a note moves it to Trash, where you can restore it or delete it forever.
- **Backup**: save all your notes to a single file wherever you like, and restore from that file on the same phone or a new one.

### Look

- **Light and dark**: switch between a light and a dark theme any time.

## How to use it

1. Tap **+** to write a new note.
2. Tap a note to open and edit it. Tap **Done** when you finish.
3. To move a note into a folder, long-press the note and choose the folder.
4. Tap the folder tab at the bottom to see your folders, and the graph tab to see the map.
5. Open the **More** menu for Trash, backup and the About screen.

## Privacy

Inkless collects nothing.

- No account and no sign-up
- No analytics, no ads, no tracking
- No third-party SDKs
- Notes are stored only inside the app, on your device
- Nothing leaves your phone unless you export a backup file yourself

The Android manifest declares the `INTERNET` permission because Capacitor adds it by default. The app itself makes no network requests and stores everything locally.

## Install

- **APK**: download the latest release from the [Releases page](https://github.com/dignos787-commits/notes-apk/releases). If there is no release yet, you can build one yourself from the **Actions** tab: choose **Build APK**, then **Run workflow**. When it finishes, download the `notes-apk-XX` artifact and install it on your phone.
- **F-Droid**: submission in progress, [issue #5088](https://gitlab.com/fdroid/rfp/-/issues/5088)

Android may warn you about installing an app from outside the Play Store. That is normal for open source apps; allow installs from your browser or file manager when it asks.

## Backup and restore

Your notes live inside the app, so uninstalling the app removes them. Before you uninstall, move to a new phone, or install a build signed with a different key:

1. Open **More** and choose **Save backup file**.
2. Save the file somewhere you will keep it.
3. After installing, open **More** and choose **Restore from backup**.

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
