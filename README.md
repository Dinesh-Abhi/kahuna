This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

### Testing on a Physical Android Device

If you want to run the Kahuna app on your physical Android phone, follow these steps:

1. **Enable Developer Options**: Go to **Settings > About phone** and tap **Build number** 7 times.
2. **Enable USB Debugging**: Go to **Settings > System > Developer options** and toggle **USB debugging** on.
3. **Connect via USB**: Plug your phone into your computer via a USB cable. When prompted on your phone, choose **"File Transfer"** (or MTP) and **"Allow USB Debugging from this computer"**.
4. **Verify Connection**: Run the following command in your terminal:
   ```bash
   adb devices
   ```
   *You should see a device ID listed. If the list is empty, your phone is not properly connected or USB debugging isn't allowed.*
5. **Run the App**: Once your device shows up in `adb devices`, simply start the Metro bundler (`npm start`) and then run the Android build command:
   ```bash
   npm run android
   ```
   *The app will be installed and launched directly on your phone.*

### Development Build vs Production Build Commands

If you ever need to generate a specific release payload for testing or production deployment, you can use the following commands directly from your terminal:

**Development Build (Debug / Testing)**
Compiles a rapid testing build with Metro connected so you can hot-reload.
```bash
npx react-native run-android --mode=debug
```

**Production Build (Release APK)**
Compiles a highly optimized, minified, Hermes-enabled executable APK that runs completely offline and disconnected from Metro. The final APK output will be located in `android/app/build/outputs/apk/release/app-release.apk`.
```bash
cd android && ./gradlew assembleRelease
```

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
