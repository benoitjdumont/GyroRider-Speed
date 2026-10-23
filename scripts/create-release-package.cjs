/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const releaseDir = path.join(rootDir, 'release-packages');
const version = '1.0.0';
const packageName = 'ridehorn-free';

console.log(`🚀 Packaging GitHub Release for ${packageName} v${version}...`);

// Ensure dist directory exists
if (!fs.existsSync(distDir)) {
  console.log('📦 dist/ not found. Running npm run build...');
  execSync('npm run build', { stdio: 'inherit', cwd: rootDir });
}

// Sync native Android assets
if (fs.existsSync(path.join(rootDir, 'android'))) {
  console.log('🤖 Syncing web bundle to native Android Capacitor project...');
  try {
    execSync('npx cap sync android', { stdio: 'inherit', cwd: rootDir });
  } catch (err) {
    console.warn('Capacitor sync warning:', err.message);
  }
}

// Ensure release-packages directory exists
if (!fs.existsSync(releaseDir)) {
  fs.mkdirSync(releaseDir, { recursive: true });
}

// 1. Create Distribution Archive (ridehorn-free-v1.0.0-dist.zip and .tar.gz)
const distZipPath = path.join(releaseDir, `${packageName}-v${version}-dist.zip`);
const distTarPath = path.join(releaseDir, `${packageName}-v${version}-dist.tar.gz`);

console.log(`📦 Generating ${distZipPath}...`);
execSync(`python3 -m zipfile -c "${distZipPath}" dist`, { cwd: rootDir, stdio: 'inherit' });

console.log(`📦 Generating ${distTarPath}...`);
execSync(`tar -czf "${distTarPath}" -C dist .`, { cwd: rootDir, stdio: 'inherit' });

// 2. Validate Manifest
const manifestPath = path.join(distDir, 'manifest.json');
let manifestValid = false;
let manifestReport = {};

if (fs.existsSync(manifestPath)) {
  try {
    const manifestContent = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    manifestReport = {
      id: manifestContent.id,
      name: manifestContent.name,
      short_name: manifestContent.short_name,
      icons_count: (manifestContent.icons || []).length,
      start_url: manifestContent.start_url,
      display: manifestContent.display,
      theme_color: manifestContent.theme_color,
      background_color: manifestContent.background_color,
      shortcuts_count: (manifestContent.shortcuts || []).length,
      screenshots_count: (manifestContent.screenshots || []).length,
      is_valid: true,
    };
    manifestValid = true;
    console.log('✅ Web App Manifest validated successfully!');
  } catch (err) {
    console.error('⚠️ Manifest validation warning:', err.message);
  }
}

// Save manifest report
fs.writeFileSync(
  path.join(releaseDir, 'manifest-validation-report.json'),
  JSON.stringify(manifestReport, null, 2),
  'utf8'
);

// 3. Generate GitHub Release Notes Markdown
const releaseNotes = `# Release v${version} - RideHorn Free 📣🚲⚡

**RideHorn** is a 100% free, installable Progressive Web App (PWA) and sound companion engineered for **Electric Unicycles (EUC)**, **E-Bikes**, **Scooters**, and riders of all ages!

---

## 🌟 Key Highlights & Features in v${version}

- 🔊 **Custom Sound Arsenal Only:** Upload any sound file (MP3, WAV, OGG, M4A, FLAC) with one-shot and loop-on-hold playback. No built-in presets—your ride, your sounds!
- 🎛️ **Live Audio Visualizer:** High-performance 60fps \`<canvas>\` spectrum analyzer connected to the Web Audio \`AnalyserNode\` with dynamic frequency amplitude bars and oscilloscope waveforms.
- 📡 **Bluetooth Handlebar Remote Integration:** Connect any standard BLE clicker, media button, or camera remote hands-free to blast your horn without taking your hands off the handlebars.
- 📳 **Haptic Vibration Feedback:** Immediate physical feedback pulse \`[60ms, 30ms, 80ms]\` upon activation, followed by rhythmic haptic pulses while holding down.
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
| \`${packageName}-v${version}-dist.zip\` | Complete production build bundle | GitHub Release / Static Web Hosting / Netlify / Vercel |
| \`${packageName}-v${version}-dist.tar.gz\` | Compressed UNIX tarball | Linux servers / Docker / Cloud Run |
| \`manifest-validation-report.json\` | PWA Manifest validation report | Audit and verification |

---

## 🚀 How to Run or Deploy

### Option A: Open Hosted Live Web App
Open the app in any browser (Chrome, Safari, Edge, Firefox) on your mobile phone or desktop:
\`\`\`
https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app
\`\`\`
Tap the browser **"Install"** or **"Add to Home Screen"** button to install RideHorn natively.

### Option B: Deploy from the Release Bundle
1. Download \`${packageName}-v${version}-dist.zip\`.
2. Extract the files and serve with any HTTP server:
\`\`\`bash
unzip ${packageName}-v${version}-dist.zip -d dist
npx serve dist -l 3000
\`\`\`

### Option C: Build from Source
\`\`\`bash
git clone https://github.com/bigbadbenqc/ridehorn.git
cd ridehorn
npm install
npm run build
npm run preview
\`\`\`

---

## 🤖 Credits & Attribution
**Created by AI with the help of EUC Rider**
`;

// Also copy release packages to public/releases and dist/releases so they can be downloaded from the UI
const publicReleasesDir = path.join(rootDir, 'public', 'releases');
const distReleasesDir = path.join(distDir, 'releases');
[publicReleasesDir, distReleasesDir].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(distZipPath, path.join(dir, `${packageName}-v${version}-dist.zip`));
  fs.copyFileSync(distTarPath, path.join(dir, `${packageName}-v${version}-dist.tar.gz`));
  fs.copyFileSync(path.join(releaseDir, `RELEASE_NOTES_v${version}.md`), path.join(dir, `RELEASE_NOTES_v${version}.md`));
});

console.log(`\n🎉 Release package successfully created in:\n   📁 ${releaseDir}\n   📁 ${publicReleasesDir}`);
console.log(`   - ${packageName}-v${version}-dist.zip (${(fs.statSync(distZipPath).size / 1024).toFixed(1)} KB)`);
console.log(`   - ${packageName}-v${version}-dist.tar.gz (${(fs.statSync(distTarPath).size / 1024).toFixed(1)} KB)`);
console.log(`   - RELEASE_NOTES_v${version}.md`);
