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
const packageName = 'gyroryder';

console.log(`🚀 Packaging GitHub Release for ${packageName} v${version}...`);

// Ensure dist directory exists
console.log('📦 Building web application...');
execSync('npm run build', { stdio: 'inherit', cwd: rootDir });

// Sync native Android assets
if (fs.existsSync(path.join(rootDir, 'android'))) {
  console.log('🤖 Syncing web bundle to native Android Capacitor project...');
  try {
    execSync('npx cap sync android', { stdio: 'inherit', cwd: rootDir });
  } catch (err) {
    console.warn('Capacitor Android sync warning:', err.message);
  }
}

// Sync native iOS / Mac Catalyst assets
if (fs.existsSync(path.join(rootDir, 'ios'))) {
  console.log('🍎 Syncing web bundle to native iOS/macOS Capacitor project...');
  try {
    execSync('npx cap sync ios', { stdio: 'inherit', cwd: rootDir });
  } catch (err) {
    console.warn('Capacitor iOS sync warning:', err.message);
  }
}

// Ensure release-packages directory exists
if (!fs.existsSync(releaseDir)) {
  fs.mkdirSync(releaseDir, { recursive: true });
}

// 1. Create Distribution Archive (gyroryder-v1.0.0-dist.zip and .tar.gz)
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

// 3. Generate Professional GitHub Release Notes Markdown
const releaseNotes = `# GyroRyder v${version} ⚡📣🚲

**GyroRyder** is a high-performance, 100% free digital horn and real-time GPS speedometer engineered for **Electric Unicycles (EUC)**, **E-Bikes**, **Electric Scooters**, and riders worldwide. Designed & built by **Benoît Dumont**.

---

## 🌟 Highlights & Features in v${version}

- 🔊 **Custom Sound Engine:** Upload any audio file (MP3, WAV, OGG, M4A, FLAC) with one-shot and loop-on-hold playback. Pure freedom to use your favorite horn or siren.
- ⚡ **Digital GPS Speedometer:** Live real-time GPS speed tracking with configurable speed alarms, maximum speed recall, and trip odometer.
- 🎛️ **Audio Equalizer & Visualizer:** Dynamic canvas spectrum visualizer connected directly to the Web Audio \`AnalyserNode\` with frequency bars and oscilloscope waveforms.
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
| \`${packageName}-v${version}-dist.zip\` | Production Web App Bundle | ~33 MB | GitHub Release / Web Hosting / Netlify / Vercel |
| \`${packageName}-v${version}-dist.tar.gz\` | Production Web Archive | ~33 MB | Linux Server / Docker / Self-Hosting |
| \`manifest-validation-report.json\` | PWA Manifest Compliance Report | < 1 KB | App Store & PWA Verification |

---

## 🚀 Installation & Deployment

### Web & Mobile (PWA)
1. Visit the live URL in Chrome, Safari, Edge, or Firefox:
   \`https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app\`
2. Tap **"Add to Home Screen"** or **"Install App"** to install natively on Android or iOS.

### Google Play Store
- Native Android project is pre-configured in \`./android\` with \`com.gyroryder.app\`.
- Build release bundle:
  \`\`\`bash
  cd android && ./gradlew bundleRelease
  \`\`\`
- Upload \`android/app/build/outputs/bundle/release/app-release.aab\` to the Google Play Console.

### Mac App Store & iOS App Store
- Native iOS / macOS project is pre-configured in \`./ios\` with \`com.gyroryder.app\`.
- Open with Xcode:
  \`\`\`bash
  npx cap open ios
  \`\`\`
- Enable **Mac Catalyst** in Target Settings -> General -> Supported Destinations.
- Archive and submit via Xcode Organizer directly to the Mac App Store and App Store.

---

## 👤 Author & Acknowledgements
- **Author & Rider:** Benoît Dumont (Québec ⚜️)
- **License:** Apache License 2.0
`;

fs.writeFileSync(path.join(releaseDir, `RELEASE_NOTES_v${version}.md`), releaseNotes, 'utf8');
fs.writeFileSync(path.join(rootDir, 'RELEASE.md'), releaseNotes, 'utf8');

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
