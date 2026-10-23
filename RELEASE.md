# Release v1.0.0 - RideHorn Free 📣🚲⚡

**RideHorn** is a 100% free, installable Progressive Web App (PWA) and sound companion engineered for **Electric Unicycles (EUC)**, **E-Bikes**, **Scooters**, and riders of all ages!

---

## 🌟 Key Highlights & Features in v1.0.0

- 🔊 **Custom Sound Arsenal Only:** Upload any sound file (MP3, WAV, OGG, M4A, FLAC) with one-shot and loop-on-hold playback. No built-in presets—your ride, your sounds!
- 🎛️ **Live Audio Visualizer:** High-performance 60fps `<canvas>` spectrum analyzer connected to the Web Audio `AnalyserNode` with dynamic frequency amplitude bars and oscilloscope waveforms.
- 📡 **Bluetooth Handlebar Remote Integration:** Connect any standard BLE clicker, media button, or camera remote hands-free to blast your horn without taking your hands off the handlebars.
- 📳 **Haptic Vibration Feedback:** Immediate physical feedback pulse `[60ms, 30ms, 80ms]` upon activation, followed by rhythmic haptic pulses while holding down.
- 🎨 **Pastel & Rounded Visual Style:** Soft pastel color palette (pastel buttercup, lavender, powder blue, soft mint, and coral) with pill-like rounded controls.
- 📱 **Adaptive Viewport Scaling:** Automatically scales to fit any phone screen size (iPhone SE, compact Android, or large displays) without scrollbars.
- 🌍 **100% Multilingual Worldwide:** Fully localized in 10 world languages (English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية).
- 📲 **Complete Web App Manifest & Offline PWA:** Spec-compliant manifest with maskable icons, shortcuts, screenshots, and Service Worker offline caching.
- 🔊 **External Speaker Stream:** Routes loud blasts to your bike or wheel external Bluetooth speaker.
- 🛡️ **100% Free & Kid-Safe:** Zero ads, zero tracking, zero telemetries.

---

## 📦 Release Assets

| Asset File | Description | Target Use |
| :--- | :--- | :--- |
| `ridehorn-free-v1.0.0-dist.zip` | Complete production build bundle | GitHub Release / Static Web Hosting / Netlify / Vercel |
| `ridehorn-free-v1.0.0-dist.tar.gz` | Compressed UNIX tarball | Linux servers / Docker / Cloud Run |
| `manifest-validation-report.json` | PWA Manifest validation report | Audit and verification |

---

## 🚀 How to Run or Deploy

### Option A: Open Hosted Live Web App
Open the app in any browser (Chrome, Safari, Edge, Firefox) on your mobile phone or desktop:
```
https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app
```
Tap the browser **"Install"** or **"Add to Home Screen"** button to install RideHorn natively.

### Option B: Deploy from the Release Bundle
1. Download `ridehorn-free-v1.0.0-dist.zip`.
2. Extract the files and serve with any HTTP server:
```bash
unzip ridehorn-free-v1.0.0-dist.zip -d dist
npx serve dist -l 3000
```

### Option C: Build from Source
```bash
git clone https://github.com/bigbadbenqc/ridehorn.git
cd ridehorn
npm install
npm run build
npm run preview
```

---

## 🤖 Credits & Attribution
**Created by AI with the help of EUC Rider**
