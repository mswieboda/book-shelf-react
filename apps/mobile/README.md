# Shelf mobile

The Android version of Shelf, built with React Native 0.88 (Community CLI) and TypeScript. The roadmap is in [PLAN.md](../../PLAN.md), under "Part 3: Mobile app".

## Setup

Based on the [React Native 0.88 environment setup](https://reactnative.dev/docs/0.88/set-up-your-environment).

| Tool | Version | Install |
|---|---|---|
| Node | 24 (`.node-version`) | fnm or similar |
| JDK | 17 (`.java-version`) | `brew install --cask zulu@17` |
| Watchman | latest | `brew install watchman` |
| Android SDK Platform | 37 | Android Studio → SDK Manager |
| Android SDK Build-Tools | 37.0.0 | Android Studio → SDK Manager |
| NDK | 27.1.12297006 | Android Studio → SDK Manager, or downloaded by the first build |
| CMake | 3.22.1 | Same as the NDK |
| Emulator | API 35, ARM 64 image on Apple Silicon | Android Studio → Device Manager |

The SDK, build tools and NDK versions are set in `android/build.gradle`.

Add these to your shell config:

```sh
export ANDROID_HOME=$HOME/Library/Android/sdk
export PATH=$PATH:$ANDROID_HOME/emulator
export PATH=$PATH:$ANDROID_HOME/platform-tools
```

[jenv](https://www.jenv.be) reads `.java-version` and sets `JAVA_HOME` to JDK 17 in this folder. With `eval "$(jenv init -)"` in your shell config, set it up once per machine:

```sh
jenv enable-plugin export
exec zsh
jenv add /Library/Java/JavaVirtualMachines/zulu-17.jdk/Contents/Home
```

Without jenv, set `JAVA_HOME` to that same path yourself.

Then install the dependencies:

```sh
cd apps/mobile
npm install
```

## Running the app

```sh
emulator -list-avds        # names of the available emulators
emulator -avd Pixel_9a     # start one
npm start                  # Metro, in its own terminal
npm run android            # build, install and launch, in another terminal
```

The first build is slow because Gradle downloads its dependencies. After that, JavaScript and TypeScript edits only need Metro: saving a file updates the app through Fast Refresh. Run `npm run android` again after changing anything in `android/` or adding a library with native code.

In the emulator, <kbd>Cmd</kbd> + <kbd>M</kbd> opens the dev menu and pressing <kbd>R</kbd> twice reloads the app.

## Scripts

- `npm start`: start Metro, the JavaScript bundler
- `npm run android`: build and run the app on an emulator or device
- `npm run typecheck`: type-check only
- `npm run lint`: run ESLint
- `npm test`: run the Jest tests

## Troubleshooting

- **Stale JavaScript:** `npm start -- --reset-cache`
- **Stale native build:** `cd android && ./gradlew clean`
- **No device found:** `adb devices` should list the emulator
- **Wrong Java version:** `cd android && ./gradlew --version` shows the JVM that Gradle uses. jenv updates `JAVA_HOME` at the next prompt, so `cd` into this folder before running a build, not on the same line
