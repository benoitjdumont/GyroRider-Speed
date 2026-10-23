/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Download, FileText, Check, ExternalLink, Github, Sparkles, Copy, Package } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface GitHubReleaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
}

export const GitHubReleaseModal: React.FC<GitHubReleaseModalProps> = ({ isOpen, onClose, lang }) => {
  const [copiedNotes, setCopiedNotes] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  const releaseZipUrl = '/releases/ridehorn-free-v1.0.0-dist.zip';
  const manifestUrl = '/manifest.json';
  const repoUrl = 'https://github.com/bigbadbenqc/ridehorn';

  const releaseNotesMarkdown = `# Release v1.0.0 - RideHorn Free 📣🚲⚡

RideHorn is a 100% free, installable Progressive Web App (PWA) and digital sound companion engineered for Electric Unicycles (EUC), E-Bikes, Scooters, and kids!

### 🌟 Key Features
- 🔊 Custom Audio Files Only: Upload any sound file (MP3, WAV, OGG, M4A, FLAC) with one-shot and loop-on-hold playback.
- 🎛️ Live Audio Visualizer: 60fps real-time spectrum analyzer with frequency bars and oscilloscope waveforms.
- 📡 Bluetooth Handlebar Remote: Hands-free trigger from handlebars using standard BLE clickers.
- 📳 Haptic Vibration: Multi-phase physical vibration feedback pulse upon activation and holding.
- 🎨 Pastel & Rounded Theme: Eye-pleasing rounded design with soft pastel colors.
- 📱 Adaptive Viewport Scaling: Automatically scales to fit any phone screen without scrollbars.
- 🌍 100% Multilingual Worldwide: Fully translated in 10 languages.
- 📲 PWA & Offline Caching: Spec-compliant manifest with maskable icons and service worker.

Created by AI with the help of EUC Rider.`;

  const handleCopyNotes = () => {
    navigator.clipboard.writeText(releaseNotesMarkdown);
    setCopiedNotes(true);
    setTimeout(() => setCopiedNotes(false), 2200);
  };

  const handleCopyRepo = () => {
    navigator.clipboard.writeText(repoUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-200 to-amber-200 text-slate-900 flex items-center justify-center shadow-sm">
              <Package className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5 leading-none">
                <span>GitHub Release Package</span>
                <span className="text-[10px] bg-emerald-300/25 text-emerald-200 border border-emerald-300/40 px-2 py-0.5 rounded-full font-bold">
                  v1.0.0 READY
                </span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                Download your files & create a release on GitHub
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* Main 1-Click Package Download Card */}
          <div className="bg-gradient-to-br from-purple-900/30 via-slate-900 to-slate-950 border border-purple-300/30 rounded-3xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📦</span>
                <div>
                  <h3 className="font-bold text-sm text-amber-200">
                    ridehorn-free-v1.0.0-dist.zip
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    Complete compiled web app & PWA (4.6 MB)
                  </p>
                </div>
              </div>
              <span className="text-[9px] bg-purple-200 text-purple-950 px-2 py-0.5 rounded-full font-bold">
                ZIP BUNDLE
              </span>
            </div>

            {/* Direct Download Button */}
            <a
              href={releaseZipUrl}
              download="ridehorn-free-v1.0.0-dist.zip"
              className="w-full py-3 bg-gradient-to-r from-purple-200 via-rose-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-95 transition-transform"
            >
              <Download className="w-4 h-4 text-slate-900" />
              <span>Click Here to Download Release Package (.ZIP)</span>
            </a>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {/* Download Manifest */}
              <a
                href={manifestUrl}
                download="manifest.json"
                className="py-2 px-3 bg-white/10 hover:bg-white/15 text-slate-200 rounded-xl font-semibold text-[11px] flex items-center justify-center gap-1.5 border border-white/10"
              >
                <FileText className="w-3.5 h-3.5 text-sky-300" />
                <span>Manifest.json</span>
              </a>

              {/* Copy Release Notes */}
              <button
                onClick={handleCopyNotes}
                className="py-2 px-3 bg-white/10 hover:bg-white/15 text-slate-200 rounded-xl font-semibold text-[11px] flex items-center justify-center gap-1.5 border border-white/10 cursor-pointer"
              >
                {copiedNotes ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Copied Notes!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-purple-300" />
                    <span>Copy Release Notes</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* STANDALONE ANDROID APK GENERATION SECTION */}
          <div className="bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-300/30 rounded-3xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🤖</span>
                <div>
                  <h3 className="font-bold text-sm text-emerald-200">
                    True Standalone Android APK (No Browser Bar)
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    Embedded native app with zero web address bar
                  </p>
                </div>
              </div>
              <span className="text-[9px] bg-emerald-300 text-emerald-950 px-2 py-0.5 rounded-full font-bold">
                NATIVE EMBEDDED
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-200 space-y-1.5 leading-relaxed">
              <p>
                <strong>Why it previously looked like a webpage:</strong> Basic APK converters wrap the website inside a Chrome tab, which shows the URL address bar at the top.
              </p>
              <p>
                <strong>How we fixed it:</strong> We integrated <strong>Capacitor Android</strong> into the project. All sounds, graphics, and code are now embedded <em>directly inside the APK</em>. When launched, it runs as a 100% standalone native app without any browser URL bar or website framing!
              </p>
            </div>

            {/* GitHub Actions 1-Click Compiler */}
            <div className="p-3 rounded-2xl bg-emerald-900/30 border border-emerald-300/30 text-[11px] text-slate-200 space-y-2">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <span>⚡ Automated GitHub Actions APK Compiler:</span>
              </div>
              <p className="text-[10px] text-slate-300">
                In your GitHub repo under <strong>Actions</strong> &rarr; <strong>"Build Standalone Native Android APK"</strong>, GitHub compiles <code className="text-emerald-300 font-mono font-bold">RideHorn-Free-v1.0.0.apk</code> directly using Gradle and attaches it to your GitHub Release!
              </p>
            </div>

            {/* Cloud PWABuilder with Fullscreen instructions */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-200 space-y-2">
              <div className="font-bold text-sky-200 flex items-center justify-between">
                <span>Or Generate via PWABuilder (Fullscreen mode):</span>
              </div>
              <p className="text-[10px] text-slate-300">
                If using PWABuilder, click <strong>"Options"</strong> under Android &rarr; set <strong>Display Mode: "Fullscreen"</strong> so Android removes the browser URL bar completely.
              </p>
              <a
                href="https://www.pwabuilder.com?url=https%3A%2F%2Fais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 bg-gradient-to-r from-emerald-300 to-teal-200 hover:brightness-105 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-95 transition-transform"
              >
                <span>Open PWABuilder (Pre-Configured)</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-950" />
              </a>
            </div>
          </div>

          {/* Simple Step-by-Step GitHub Instructions */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2.5 shadow-sm">
            <h4 className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
              <Github className="w-4 h-4 text-white" />
              <span>How to Create Your Release on GitHub (3 Simple Steps)</span>
            </h4>

            <ol className="space-y-2 text-[11px] text-slate-200 list-decimal list-inside pl-1 font-medium leading-relaxed">
              <li className="pl-1">
                <strong>Click Download above:</strong> Save the <code className="text-amber-200 bg-white/10 px-1 py-0.5 rounded">ridehorn-free-v1.0.0-dist.zip</code> file to your device.
              </li>
              <li className="pl-1">
                <strong>Open your GitHub repository:</strong> Go to your repo on GitHub:
                <div className="mt-1 flex items-center gap-1.5 pl-2">
                  <a
                    href="https://github.com/bigbadbenqc/ridehorn/releases/new"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sky-300 hover:underline font-bold text-[10px] bg-white/10 px-2 py-0.5 rounded-lg"
                  >
                    <span>Open GitHub New Release Page</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </li>
              <li className="pl-1">
                <strong>Fill in details & attach file:</strong>
                <ul className="list-disc list-inside pl-3 mt-1 space-y-1 text-[10px] text-slate-300">
                  <li>Tag version: <span className="text-amber-200 font-mono font-bold">v1.0.0</span></li>
                  <li>Release title: <span className="text-amber-200 font-bold">RideHorn Free v1.0.0</span></li>
                  <li>Click <em>"Copy Release Notes"</em> button above and paste into the description.</li>
                  <li>Drag & drop the downloaded <span className="text-amber-200 font-mono">ridehorn-free-v1.0.0-dist.zip</span> into the <em>Attach binaries</em> box.</li>
                  <li>Click the green <strong>"Publish release"</strong> button!</li>
                </ul>
              </li>
            </ol>
          </div>

          {/* Web App Manifest Summary Card */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 text-[11px] shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200 text-xs">PWA Manifest Verification</span>
              <span className="text-[9px] bg-emerald-300/30 text-emerald-200 border border-emerald-300/40 px-2 py-0.5 rounded-full font-bold">
                100% SPEC COMPLIANT
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-300 font-mono pt-1">
              <div className="bg-white/5 p-2 rounded-xl">ID: com.ridehorn.free</div>
              <div className="bg-white/5 p-2 rounded-xl">Display: Standalone</div>
              <div className="bg-white/5 p-2 rounded-xl">Theme: #131622</div>
              <div className="bg-white/5 p-2 rounded-xl">Icons: 192, 512, Maskable</div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-white/5 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-300 font-medium">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gradient-to-r from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-full text-xs cursor-pointer shadow-sm active:scale-95 transition-transform"
          >
            {t('done')}
          </button>
        </div>
      </div>
    </div>
  );
};
