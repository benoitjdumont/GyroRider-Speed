# GyroRyder v1.0.0 ⚡📣🚲

**GyroRyder** is a high-performance, 100% free digital horn and real-time GPS speedometer engineered for **Electric Unicycles (EUC)**, **E-Bikes**, **Electric Scooters**, and riders worldwide. Designed & built by **Benoît Dumont**.

---

## 🌟 Highlights & Features in v1.0.0

- 🔊 **Custom Sound Engine:** Upload any audio file (MP3, WAV, OGG, M4A, FLAC) with one-shot and loop-on-hold playback. Pure freedom to use your favorite horn or siren.
- ⚡ **Digital GPS Speedometer:** Live real-time GPS speed tracking with configurable speed alarms, maximum speed recall, and trip odometer.
- 🎛️ **Audio Equalizer & Visualizer:** Dynamic canvas spectrum visualizer connected directly to the Web Audio `AnalyserNode` with frequency bars and oscilloscope waveforms.
- 📡 **Bluetooth Handlebar Remote Integration:** Seamlessly pair any BLE camera shutter, media clicker, or gamepad to trigger the horn hands-free without releasing the handlebars.
- 📳 **Haptic Tactile Pulse:** Instant rhythmic vibration feedback for tactile certainty during rides.
- 🎨 **Pastel & Rounded Theme System:** Soft light pastel color palette (sky blue, mint, lavender, peach, pearl, cream) with custom photo wallpaper support.
- 📱 **Universal Phone Responsive Layout:** Custom viewport scaling designed specifically for mobile devices, pocket-lock protection, and screen wake-lock prevention.
- 🌍 **10-Language Internationalization:** Full native localization (English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية).
- 📲 **Multi-Store Ready:** Configured for Google Play Store (Android AAB/APK), Mac App Store / iOS App Store (Mac Catalyst & Xcode), and standalone PWA.
- 🛡️ **100% Free & Privacy-First:** No advertisements, no telemetry, no mandatory accounts.

---

## 📦 Public Release Packages

| Package Asset | Description | Size | Target Distribution |
| :--- | :--- | :--- | :--- |
| `gyroryder-v1.0.0-dist.zip` | Production Web App Bundle | ~33 MB | GitHub Release / Web Hosting / Netlify / Vercel |
| `gyroryder-v1.0.0-dist.tar.gz` | Production Web Archive | ~33 MB | Linux Server / Docker / Self-Hosting |
| `manifest-validation-report.json` | PWA Manifest Compliance Report | < 1 KB | App Store & PWA Verification |

---

## 🚀 Installation & Deployment

### Web & Mobile (PWA)
1. Visit the live URL in Chrome, Safari, Edge, or Firefox:
   `https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app`
2. Tap **"Add to Home Screen"** or **"Install App"** to install natively on Android or iOS.

### Google Play Store
- Native Android project is pre-configured in `./android` with `com.gyroryder.app`.
- Build release bundle:
  ```bash
  cd android && ./gradlew bundleRelease
  ```
- Upload `android/app/build/outputs/bundle/release/app-release.aab` to the Google Play Console.

### Mac App Store & iOS App Store
- Native iOS / macOS project is pre-configured in `./ios` with `com.gyroryder.app`.
- Open with Xcode:
  ```bash
  npx cap open ios
  ```
- Enable **Mac Catalyst** in Target Settings -> General -> Supported Destinations.
- Archive and submit via Xcode Organizer directly to the Mac App Store and App Store.

---

## 👤 Author & Acknowledgements
- **Author & Rider:** Benoît Dumont (Québec ⚜️)
- **License:** Apache License 2.0
