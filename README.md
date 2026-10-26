<div align="center">

# ⚡ GyroRyder 🚲

**The Universal GPS Speedometer & Trip Computer for Electric Unicycles (EUC), E-Bikes, Scooters, and Personal Electric Vehicles**

Designed & Created by **Benoît Dumont** (Québec ⚜️)

[![Release](https://img.shields.io/badge/Release-v1.0.0-0284c7.svg?style=for-the-badge)](https://github.com/bigbadbenqc/gyrorider/releases)
[![Android APK](https://img.shields.io/badge/Android-APK_Download-34a853.svg?style=for-the-badge&logo=android&logoColor=white)](https://github.com/bigbadbenqc/gyrorider/releases)
[![Mac App](https://img.shields.io/badge/macOS-Download-000000.svg?style=for-the-badge&logo=apple&logoColor=white)](https://github.com/bigbadbenqc/gyrorider/releases)
[![PWA](https://img.shields.io/badge/PWA-Installable-8b5cf6.svg?style=for-the-badge)](https://web.dev/progressive-web-apps/)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge)](LICENSE)

<br/>

<img src="public/logo.png" alt="GyroRyder Logo" width="140" height="140" style="border-radius: 28px;" />

<p align="center">
  <b>100% Free</b> • <b>No Advertisements</b> • <b>No Tracking</b> • <b>No Compulsory Accounts</b> • <b>Offline Ready</b>
</p>

</div>

---

## 📥 Download GyroRyder (Android & Mac)

Get GyroRyder directly on your Android phone, Mac, or install it as a lightweight Progressive Web App:

### 🤖 Android
| Download Asset | Type | Description | Link |
| :--- | :--- | :--- | :--- |
| **GyroRyder-v1.0.0.apk** | Standalone APK | Direct install for any Android phone / tablet | [⬇️ Download APK](https://github.com/bigbadbenqc/gyrorider/releases/download/v1.0.0/GyroRyder-v1.0.0.apk) |
| **GyroRyder-v1.0.0-playstore.aab** | App Bundle | Google Play Store publication bundle | [⬇️ Download AAB](https://github.com/bigbadbenqc/gyrorider/releases/download/v1.0.0/GyroRyder-v1.0.0-playstore.aab) |

> **Android Installation:** Download `GyroRyder-v1.0.0.apk` directly to your phone, tap the file in your downloads notification, and choose **Install**.

---

### 🍏 Mac (macOS)
| Download Asset | Type | Description | Link |
| :--- | :--- | :--- | :--- |
| **GyroRyder-v1.0.0-mac.zip** | Mac Application | Universal macOS application bundle (Intel & Apple Silicon) | [⬇️ Download Mac Zip](https://github.com/bigbadbenqc/gyrorider/releases/download/v1.0.0/GyroRyder-v1.0.0-mac.zip) |
| **Xcode Project (`./ios`)** | Native Source | Mac Catalyst & Mac App Store build project | Included in repo (`ios/App/App.xcodeproj`) |

> **Mac Installation:** Download `GyroRyder-v1.0.0-mac.zip`, double-click to unzip, and drag **GyroRyder** to your `Applications` folder. You can also run the web app in Safari and choose **File > Add to Dock**.

---

### 🌐 Web & PWA (Instant Launch)
- **Live Web App:** [https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app](https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app)
- **Install without App Store:** Open the link in Chrome or Safari on your phone and tap **Add to Home Screen** to install GyroRyder natively with full offline capability.

---

## 📖 Overview

**GyroRyder** is a digital GPS speedometer and real-time ride telemetry companion built specifically for riders of **Electric Unicycles (EUC)**, **E-Bikes**, **Electric Scooters**, and personal electric vehicles.

Engineered with a glare-resistant neo-pastel interface, GyroRyder provides high-visibility speed monitoring, swipe-accessible trip telemetry charts, maximum speed recall, and lifetime odometer tracking.

---

## 🌟 Key Features

| Feature | Description |
| :--- | :--- |
| ⚡ **Digital GPS Speedometer** | Real-time GPS velocity tracking with high-precision digital readout, smooth analog gauge needle, and instantaneous speed updates. |
| 🔄 **KM/H & MPH Switching** | Instant toggle between metric (KM/H, km) and imperial (MPH, miles) units with automatic scale re-indexing. |
| 📊 **Real-time Trip Graphic Chart** | Swipe left to reveal interactive canvas ride telemetry plotting your speed curve, average pace, and elevation over time. |
| 📍 **Odometer & Distance Log** | Trip distance tracker, trip stopwatch timer, and persistent lifetime odometer with reset protection. |
| 🎨 **Neo-Pastel Theme System** | 6 soothing pastel color palettes (Ciel Pastel, Menthe, Lavande, Pêche, Perle, Crème) + custom photo wallpaper support with adjustable dimming. |
| 📱 **Phone-Optimized Layout** | Top bubble header with guaranteed 100% visible gear icon on all smartphone screens, portrait lock, and screen wake-lock prevention. |
| 🌍 **10 Worldwide Languages** | English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية. |
| 🛡️ **100% Free & Family-Safe** | Zero advertisements, zero user tracking, zero telemetries, zero accounts required. |

---

## 📲 App Store Deployment Guide

### 🟢 1. Google Play Store (Android)

GyroRyder is pre-configured in `./android` with Application ID `com.gyroryder.app`.

#### Build Steps:
1. Compile and sync assets:
   ```bash
   npm run build:android
   ```
2. Build signed Android App Bundle (AAB):
   ```bash
   cd android
   ./gradlew bundleRelease
   ```
3. Locate the generated bundle at `android/app/build/outputs/bundle/release/app-release.aab` and upload it to the **Google Play Console**.

---

### 🍎 2. Mac App Store & iOS App Store

GyroRyder includes native Apple platform support via **Capacitor iOS & Mac Catalyst** in `./ios`.

#### Build Steps:
1. Sync web assets into Xcode:
   ```bash
   npm run build:ios
   npx cap open ios
   ```
2. In Xcode:
   - Select the `App` target.
   - Under **Supported Destinations**, ensure **Mac (Mac Catalyst)** and **iPhone** are checked.
   - Under **Signing & Capabilities**, select your Apple Developer Team and ensure `App Sandbox` is enabled.
3. Select **Product > Archive** and distribute directly to **App Store Connect** for the Mac App Store and iOS App Store.

---

## 👤 Author & Acknowledgements

- **Creator & Project Lead:** Benoît Dumont (Québec ⚜️)
- **Special Thanks:** The worldwide Electric Unicycle (EUC) and PEV rider community.

---

## 📄 License

This project is licensed under the **Apache License 2.0**. See the [LICENSE](LICENSE) file for full details.
