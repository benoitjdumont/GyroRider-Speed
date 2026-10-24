# RideHorn Free 📣🚲⚡

[![License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![PWA](https://img.shields.io/badge/PWA-Installable-purple.svg)](https://web.dev/progressive-web-apps/)
[![Release](https://img.shields.io/badge/Release-v1.0.0-emerald.svg)](https://github.com/bigbadbenqc/gyrorider/releases)

**RideHorn** is a 100% free, installable Progressive Web App (PWA) and digital sound companion created for **Electric Unicycles (EUC)**, **E-Bikes**, **Scooters**, and riders of all ages.

> **Created by AI with the help of EUC Rider**

---

## 🚀 Live Demo & Web App

- **Live Web App:** [https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app](https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app)

---

## ✨ Features

- 🎵 **User-Uploaded Audio Only:** Upload any sound file of your choice (MP3, WAV, OGG, M4A, FLAC). No built-in sound presets—pure freedom to customize your sound arsenal!
- 🎛️ **Canvas Sound Visualizer:** Real-time 60fps `<canvas>` equalizer reacting dynamically to audio amplitudes, frequency bands, and oscilloscope waveform oscillations.
- 📡 **Bluetooth Remote Trigger:** Pair any standard Bluetooth media button, shutter clicker, or gamepad to trigger the horn hands-free from your handlebars.
- 📳 **Haptic Vibration Feedback:** Feel an authentic pulse on your phone whenever the horn is activated, with rhythmic pulsing during continuous holding.
- 🎨 **Pastel & Rounded Theme:** Eye-pleasing rounded design with soft pastel colors (lavender, buttercup, powder sky, mint, coral).
- 🖼️ **Theme & Wallpaper Customization:** Choose any background color or upload custom photos/wallpapers with dimming controls.
- 📱 **Adaptive Viewport Scaling:** Automatically scales to fit any phone screen (iPhone, Android, small or large) without vertical scrollbars.
- 🔊 **Outdoor Volume Boost:** Main screen slider boosting volume up to 250% for loud streets.
- 🌐 **100% Multilingual:** Fully translated across 10 world languages (English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية).
- 📲 **PWA & Offline Capability:** Installable on Android, iOS, Windows, macOS, and Linux with full offline Service Worker caching.
- 🛡️ **100% Free & Family-Safe:** No ads, no in-app purchases, no user tracking.

---

## 🛠️ How RideHorn Works On Your Ride

```
[ Handlebar BLE Clicker ] 
           │
           ▼ (Bluetooth Low Energy)
   [ Smartphone App ] ─── (Real-time Visualizer & Audio Engine)
           │
           ▼ (Bluetooth Audio Stream)
[ Loud External Wheel / Bike Speaker ] ─── 🔊 BLAST!
```

---

## 📱 Web App Manifest Specifications

The app contains a complete, spec-compliant PWA manifest at `/public/manifest.json`:
- **App ID:** `com.ridehorn.free`
- **Display Mode:** `standalone` with `display_override` (`["window-controls-overlay", "standalone", "minimal-ui"]`)
- **Theme Color:** `#131622`
- **Background Color:** `#131622`
- **Icons:** Includes `192x192` (`any`), `512x512` (`any`), and `512x512` (`maskable`)
- **Screenshots:** Narrow mobile form-factor screenshots
- **Shortcuts:** Quick actions for `Blast Horn`, `Bluetooth Remote`, and `Upload Sound`

---

## 📦 GitHub Release Package

To generate the GitHub release bundle:
```bash
npm run package:release
```
This produces:
- `release-packages/ridehorn-free-v1.0.0-dist.zip` (Complete web application production bundle)
- `release-packages/ridehorn-free-v1.0.0-dist.tar.gz` (Compressed tarball)
- `release-packages/manifest-validation-report.json` (PWA Manifest compliance audit)
- `RELEASE.md` (Release notes formatted for GitHub Releases)

---

## 💻 Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Start development server:**
   ```bash
   npm run dev
   ```
3. **Build for production:**
   ```bash
   npm run build
   ```
4. **Preview production build:**
   ```bash
   npm run preview
   ```

---

## 📄 License

Apache License 2.0.
