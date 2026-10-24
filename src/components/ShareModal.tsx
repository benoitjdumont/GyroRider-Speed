/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Share2, Copy, Check, QrCode, Download, ExternalLink, Github } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, lang }) => {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  // User specifically requested the address link to the downloadable APK on GitHub
  const githubReleaseUrl = 'https://github.com/bigbadbenqc/ridehorn/releases';
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(githubReleaseUrl)}&color=0f172a&bgcolor=fde68a`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('app_title'),
          text: t('app_subtitle'),
          url: githubReleaseUrl,
        });
        return;
      } catch {
        // user cancelled
      }
    }
    handleCopy();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(githubReleaseUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Pastel Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-200 text-sky-950 flex items-center justify-center shadow-sm">
              <Share2 className="w-4 h-4 text-sky-950" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5 leading-none">
                <span>{t('share_title')}</span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {t('share_subtitle')}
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* Main Download APK Button */}
          <a
            href={githubReleaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-200 hover:brightness-105 text-slate-950 font-black rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-transform"
          >
            <Download className="w-4 h-4 text-slate-950" />
            <span>{t('download_apk_github')}</span>
            <ExternalLink className="w-3.5 h-3.5 text-slate-950 opacity-70" />
          </a>

          {/* Native Share Button */}
          <button
            onClick={handleNativeShare}
            className="w-full py-2.5 bg-white/10 hover:bg-white/15 text-slate-200 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer border border-white/10 active:scale-95 transition-transform"
          >
            <Share2 className="w-4 h-4 text-amber-300" />
            <span>Share Link with Friends</span>
          </button>

          {/* Copy GitHub Release URL Box */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-slate-300 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <Github className="w-3.5 h-3.5 text-white" />
                <span>GitHub APK Releases:</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={githubReleaseUrl}
                className="flex-1 bg-white/10 border border-white/15 rounded-2xl px-3 py-2 font-mono text-[11px] text-amber-200 truncate outline-none select-all"
              />
              <button
                onClick={handleCopy}
                className="px-3.5 py-2 bg-gradient-to-r from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-2xl text-xs flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95 shrink-0 transition-transform"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-slate-900" /> : <Copy className="w-3.5 h-3.5 text-slate-900" />}
                <span>{copied ? t('copied') : t('copy')}</span>
              </button>
            </div>
          </div>

          {/* QR Code Section */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 text-center shadow-sm">
            <button
              onClick={() => setShowQr(!showQr)}
              className="text-xs font-bold text-sky-300 hover:text-sky-200 flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
            >
              <QrCode className="w-4 h-4" />
              <span>{showQr ? t('hide_qr') : t('show_qr')}</span>
            </button>

            {showQr && (
              <div className="pt-2 animate-in fade-in">
                <div className="inline-block p-3 bg-amber-100 rounded-2xl shadow-md border border-amber-300/40">
                  <img
                    src={qrCodeUrl}
                    alt="RideHorn APK QR Code"
                    className="w-44 h-44 object-contain rounded-xl"
                  />
                </div>
                <p className="text-[11px] text-slate-300 mt-2 font-medium">
                  {t('scan_qr_desc')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-white/5 border-t border-white/10 flex items-center justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gradient-to-r from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-full text-xs cursor-pointer shadow-sm active:scale-95 transition-transform"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
