# 📱 Flick Journal — Android APK Build Guide

Because the app uses native features (such as **Google Sign-in**), it must be compiled into a custom client (development build) or a standalone APK to test all functionalities.

Choose one of the two methods below to build the APK and install it on your phone:

---

## Method 1: EAS Cloud Build (Recommended)
This is the easiest method and does **not** require you to install Android Studio or the Android SDK on your computer.

We can run it using `npx` to execute EAS CLI without installing it globally (avoiding permission issues):

### Step 1: Log in to your Expo account
If you don't have an Expo account, create one at [expo.dev](https://expo.dev) first.
```bash
npx eas-cli login
```

### Step 2: Trigger the APK Build
Run the preview profile build command. We have configured the `preview` profile in [eas.json](file:///home/madan/Documents/movie-journal-app/eas.json) to output a downloadable `.apk` file:
```bash
npx eas-cli build --platform android --profile preview
```

### Step 4: Install on your phone
1. Once the EAS build completes, it will print a URL and a **QR Code** in the terminal.
2. Scan the QR code with your phone or visit the download link to download the compiled `.apk`.
3. Open the downloaded file on your phone and install it (you may need to allow installations from unknown sources in your browser settings).

---

## Method 2: Local Native Build (Offline/Free)
Use this if you have Android Studio and the Android SDK configured on your computer and want to build the APK locally.

### Step 1: Connect your phone
1. Enable **USB Debugging** on your Android phone (Settings → Developer Options → USB Debugging).
2. Connect your phone to your computer using a USB cable.
3. Confirm that the computer recognizes the device by running `adb devices`.

### Step 2: Run the local build command
Run the following command to generate the Android project files locally and compile the debug APK directly onto your phone:
```bash
npx expo run:android
```
*Note: This command will generate a local `/android` directory and compile the app.*

### Step 3: Build a Release APK (Optional)
If you want to compile a standalone release APK to share, run:
```bash
npx expo run:android --variant release
```
The compiled APK will be located inside the folder:
`android/app/build/outputs/apk/release/app-release.apk`
