<div align="center">

# ⚡ GyroRyder 📣

**The Universal Digital Horn & GPS Speedometer for Electric Unicycles (EUC), E-Bikes, Scooters, and Personal Electric Vehicles**

Designed & Created by **Benoît Dumont** (Québec ⚜️)

[![Release](https://img.shields.io/badge/Release-v1.0.0-0284c7.svg?style=for-the-badge)](https://github.com/bigbadbenqc/gyrorider/releases)
[![Google Play](https://img.shields.io/badge/Google_Play-Ready-34a853.svg?style=for-the-badge&logo=googleplay&logoColor=white)](https://play.google.com)
[![Mac App Store](https://img.shields.io/badge/Mac_App_Store-Ready-000000.svg?style=for-the-badge&logo=apple&logoColor=white)](https://www.apple.com/app-store/)
[![PWA](https://img.shields.io/badge/PWA-Installable-8b5cf6.svg?style=for-the-badge)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge)](LICENSE)

<br/>

<img src="public/logo.png" alt="GyroRyder Logo" width="140" height="140" style="border-radius: 28px;" />

<p align="center">
  <b>100% Free</b> • <b>No Advertisements</b> • <b>No Tracking</b> • <b>No Compulsory Accounts</b> • <b>Offline Ready</b>
</p>

</div>

---

## 📖 Overview

**GyroRyder** is a high-performance digital horn, acoustic safety alert, and live GPS speedometer built specifically for riders of **Electric Unicycles (EUC)**, **E-Bikes**, **Electric Scooters**, and all personal mobility vehicles.

Standard bike bells and vehicle horns are either too quiet or difficult to access safely at speed. GyroRyder solves this by linking your smartphone to an **external Bluetooth speaker** and allowing you to blast custom audio horns hands-free via a **wireless handlebar clicker**, all while monitoring your speed and trip metrics.

---

## 🌟 Key Features

| Feature | Description |
| :--- | :--- |
| 📣 **Custom Audio Engine** | Upload any audio file (MP3, WAV, OGG, M4A, FLAC). Toggle between instantaneous one-shot blast or continuous loop while held down. |
| ⚡ **GPS Digital Speedometer** | Real-time GPS velocity tracking with instantaneous speed display, max speed recall, customizable speed warnings, and odometer. |
| 📡 **Wireless Handlebar Remote** | Connect any standard Bluetooth Low Energy (BLE) camera shutter, media clicker, or gamepad to trigger the horn hands-free without moving hands off the bars. |
| 🎛️ **Live Audio Visualizer** | 60 FPS dynamic spectrum analyzer powered by Web Audio `AnalyserNode` with live frequency amplitude bars and smooth oscilloscope waveforms. |
| 📳 **Haptic Tactile Feedback** | Rhythmic pulse vibrations confirm trigger activation and continuous hold directly through your smartphone. |
| 🔊 **Outdoor Volume Boost** | Dedicated output booster boosting up to 250% for maximum audibility in heavy urban traffic. |
| 🎨 **Neo-Pastel Visual Themes** | Soft, glare-free pastel palettes (Sky, Mint, Lavender, Peach, Pearl, Cream) + custom background photo support with adjustable dimming. |
| 📱 **Phone Pocket & Viewport Protection** | Adaptive viewport fitting any smartphone screen without clipping or overflow, pocket accidental-touch lockpad, and wake-lock to prevent sleep. |
| 🌐 **10 Worldwide Languages** | English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية. |

---

## 🛠️ System Architecture

```
 ┌───────────────────────────┐
 │   Handlebar BLE Clicker   │ (Camera shutter / Media button)
 └─────────────┬─────────────┘
               │  Bluetooth Low Energy (HID / BLE)
               ▼
 ┌───────────────────────────┐
 │   GyroRyder Mobile App    │ ─── [ Real-time Audio Visualizer ]
 │ (Android / macOS / iOS)   │ ─── [ Live GPS Speedometer ]
 └─────────────┬─────────────┘
               │  Bluetooth Audio A2DP
               ▼
 ┌───────────────────────────┐
 │  External Wheel / Bike    │ ─── 🔊 LOUD AUDIBLE BLAST!
 │      Loudspeaker          │
 └───────────────────────────┘
```

---

## 📦 Public GitHub Releases

Official pre-built distribution packages are available under [Releases](https://github.com/bigbadbenqc/gyrorider/releases):

| Package File | Format | Target Platform |
| :--- | :--- | :--- |
| `gyroryder-v1.0.0-dist.zip` | ZIP Archive | Web hosting, Netlify, Vercel, static servers |
| `gyroryder-v1.0.0-dist.tar.gz` | Tarball | Docker containers, Linux servers, Cloud Run |
| `GyroRyder-v1.0.0.apk` | Standalone APK | Direct Android sideloading / testing |
| `GyroRyder-v1.0.0-playstore.aab` | Android App Bundle | Google Play Store publication |

To build the release packages locally:
```bash
npm run package:release
```

---

## 📲 App Store Deployment Guide

### 🟢 1. Google Play Store (Android)

GyroRyder includes a production-grade native Android project in `./android` configured with Application ID `com.gyroryder.app`.

#### Build Steps:
1. Ensure the web application is built and synced:
   ```bash
   npm run build:android
   ```
2. Open the project in Android Studio or compile directly via Gradle:
   ```bash
   cd android
   # Build debug APK for testing:
   ./gradlew assembleDebug

   # Build signed Android App Bundle (AAB) for Google Play:
   ./gradlew bundleRelease
   ```
3. Locate the output bundle:
   `android/app/build/outputs/bundle/release/app-release.aab`
4. In the [Google Play Console](https://play.google.com/console):
   - Create an application named **GyroRyder**.
   - Navigate to **Production** > **Create new release**.
   - Upload `app-release.aab`.
   - Provide store listing details, screenshots, and privacy declaration.

---

### 🍎 2. Mac App Store & iOS App Store

GyroRyder includes native Apple platform support via **Capacitor iOS** & **Mac Catalyst** in `./ios`.

#### Build Steps:
1. Build and sync web assets into the Xcode workspace:
   ```bash
   npm run build:ios
   ```
2. Open the native project in Xcode:
   ```bash
   npx cap open ios
   ```
3. **Configure Targets in Xcode:**
   - Select the `App` project target.
   - Under **General** > **Supported Destinations**, ensure both **iPhone**, **iPad**, and **Mac (Mac Catalyst)** are checked.
   - Under **Signing & Capabilities**:
     - Select your Apple Developer Team.
     - Verify Bundle Identifier: `com.gyroryder.app`.
     - Ensure `App Sandbox` capability is enabled for Mac App Store distribution.
4. **Archive & Submit:**
   - Select destination **Any Mac (Apple Silicon, Intel)** for Mac App Store or **Any iOS Device** for App Store.
   - Go to **Product** > **Archive**.
   - In the Xcode Organizer window, select **Distribute App** > **App Store Connect** > **Upload**.
5. Finalize the submission in [App Store Connect](https://appstoreconnect.apple.com).

---

### 🌐 3. Progressive Web App (PWA)

GyroRyder is a fully compliant PWA that can be installed directly from modern browsers without an app store:

1. Open the application URL in **Google Chrome**, **Apple Safari**, or **Microsoft Edge**:
   ```
   https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app
   ```
2. Tap the browser menu and select:
   - **Android / Chrome:** "Add to Home screen" or "Install App".
   - **iOS / Safari:** Tap the **Share** button > "Add to Home Screen".
   - **macOS / Safari:** File > "Add to Dock".
3. GyroRyder will run full-screen, standalone, with complete offline support.

---

## 💻 Local Development

### Prerequisites
- Node.js 20+
- npm 10+
- (Optional for native mobile builds) Android Studio / Xcode

### Setup & Run
```bash
# Clone the repository
git clone https://github.com/bigbadbenqc/gyrorider.git
cd gyrorider

# Install dependencies
npm install

# Start local development server (port 3000)
npm run dev

# Run TypeScript typecheck & lint
npm run lint

# Compile production web build
npm run build

# Preview production build locally
npm run preview
```

---

## 📁 Repository Structure

```
├── android/                 # Native Android project (Capacitor / Gradle)
├── ios/                     # Native iOS & Mac Catalyst project (Xcode)
├── public/                  # Static assets (logo, high-res icons, audio, manifest)
├── release-packages/        # Distribution packages (ZIP, Tarball, audit report)
├── scripts/                 # Automated packaging and release scripts
├── src/
│   ├── components/          # React components (Dashboard, Speedometer, Visualizer, Modals)
│   ├── utils/               # Audio engine, Bluetooth BLE service, i18n
│   ├── types.ts             # TypeScript definitions
│   └── main.tsx             # Application bootstrap
├── capacitor.config.json    # Capacitor configuration
├── package.json             # Dependencies and scripts
└── vite.config.ts           # Vite bundler configuration
```

---

## 👤 Author & Acknowledgements

- **Creator & Project Lead:** Benoît Dumont (Québec ⚜️)
- **Special Thanks:** The global Electric Unicycle (EUC) and PEV rider community.

---

## 📄 License

This project is licensed under the **Apache License 2.0**. See the [LICENSE](LICENSE) file for full details.
