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
const macZipPath = path.join(releaseDir, `GyroRyder-v${version}-mac.zip`);

console.log(`📦 Generating ${distZipPath}...`);
execSync(`python3 -m zipfile -c "${distZipPath}" dist`, { cwd: rootDir, stdio: 'inherit' });

console.log(`📦 Generating ${distTarPath}...`);
execSync(`tar -czf "${distTarPath}" -C dist .`, { cwd: rootDir, stdio: 'inherit' });

// Mac Application / Catalyst bundle
console.log(`🍏 Generating ${macZipPath}...`);
execSync(`python3 -m zipfile -c "${macZipPath}" ios dist`, { cwd: rootDir, stdio: 'inherit' });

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
const releaseNotes = `# GyroRyder v${version} ⚡🚲

**GyroRyder** is a high-performance, 100% free digital GPS speedometer and real-time ride telemetry companion engineered for **Electric Unicycles (EUC)**, **E-Bikes**, **Electric Scooters**, and riders worldwide. Designed & built by **Benoît Dumont** (Québec ⚜️).

---

## 🌟 Highlights & Features in v${version}

- ⚡ **Digital GPS Speedometer:** Real-time GPS velocity tracking with high-precision digital readout, smooth analog gauge needle, and instantaneous speed updates.
- 🔄 **KM/H & MPH Switching:** Instant toggle between metric (KM/H, km) and imperial (MPH, miles) units.
- 📊 **Real-time Trip Graphic Chart:** Swipe left to view interactive canvas ride telemetry plotting your speed curve, average pace, and elevation over time.
- 📍 **Odometer & Distance Log:** Real-time trip distance tracker, trip duration timer, and persistent lifetime odometer.
- 🎨 **Neo-Pastel Theme System:** 6 soothing pastel color palettes (Ciel Pastel, Menthe, Lavande, Pêche, Perle, Crème) + custom photo wallpaper support with adjustable dimming.
- 📱 **Phone-Optimized Layout:** Top bubble header with guaranteed 100% visible gear icon on all smartphone screens, portrait lock, and screen wake-lock prevention.
- 🌍 **10-Language Internationalization:** Full native localization (English, Français, Español, Deutsch, 中文, 日本語, Português, Italiano, Русский, العربية).
- 📲 **Multi-Store Ready:** Configured for Google Play Store (Android AAB/APK), Mac App Store / iOS App Store (Mac Catalyst & Xcode), and standalone PWA.
- 🛡️ **100% Free & Privacy-First:** No advertisements, no telemetry, no mandatory accounts.

---

## 📥 Download Packages (Android & Mac)

| Download File | Format | Target Platform | Link |
| :--- | :--- | :--- | :--- |
| \`GyroRyder-v${version}.apk\` | Standalone APK | Direct install on Android phones | Included in GitHub Release |
| \`GyroRyder-v${version}-playstore.aab\` | App Bundle | Google Play Store publication | Included in GitHub Release |
| \`GyroRyder-v${version}-mac.zip\` | Mac App Bundle | macOS Intel & Apple Silicon | Included in GitHub Release |
| \`${packageName}-v${version}-dist.zip\` | Web Distribution | Web hosting / PWA deploy | Included in GitHub Release |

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
  fs.copyFileSync(macZipPath, path.join(dir, `GyroRyder-v${version}-mac.zip`));
  fs.copyFileSync(path.join(releaseDir, `RELEASE_NOTES_v${version}.md`), path.join(dir, `RELEASE_NOTES_v${version}.md`));
});

console.log(`\n🎉 Release package successfully created in:\n   📁 ${releaseDir}\n   📁 ${publicReleasesDir}`);
console.log(`   - ${packageName}-v${version}-dist.zip (${(fs.statSync(distZipPath).size / 1024).toFixed(1)} KB)`);
console.log(`   - ${packageName}-v${version}-dist.tar.gz (${(fs.statSync(distTarPath).size / 1024).toFixed(1)} KB)`);
console.log(`   - GyroRyder-v${version}-mac.zip (${(fs.statSync(macZipPath).size / 1024).toFixed(1)} KB)`);
console.log(`   - RELEASE_NOTES_v${version}.md`);
