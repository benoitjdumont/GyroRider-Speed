/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Share2, Copy, Check, QrCode, Smartphone, ExternalLink } from 'lucide-react';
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

  const shareUrl = 'https://ais-pre-xkfcw6m7dax6d3fitby4aa-333101672508.us-east1.run.app';
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(shareUrl)}&color=a855f7&bgcolor=0f172a`;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'RideHorn - Free Kids & Rider Horn',
          text: 'Check out RideHorn! A 100% free horn app with Bluetooth handlebar remote support for electric unicycles, bikes, and scooters.',
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or share failed
      }
    }
    // Fallback: copy
    handleCopy();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-purple-500/40 rounded-3xl p-4 sm:p-5 text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 text-slate-950 flex items-center justify-center shadow-md">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white tracking-tight">
                Share RideHorn
              </h2>
              <p className="text-[10px] text-slate-400">Share with riders, friends & family</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-3.5 py-3 pr-1 text-xs overscroll-contain">
          {/* Main 1-Tap Share Button */}
          <button
            onClick={handleNativeShare}
            className="w-full py-3 bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 hover:from-purple-400 text-slate-950 font-black rounded-2xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg transition-transform active:scale-95"
          >
            <Share2 className="w-4 h-4" />
            <span>Share RideHorn App Link</span>
          </button>

          {/* Copy URL Box */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-1.5">
            <span className="font-bold text-white text-xs">Direct Link:</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-2 font-mono text-[10px] text-purple-300 truncate"
              />
              <button
                onClick={handleCopy}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* QR Code for Nearby Friends Scanning */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 text-center space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-purple-400" />
                <span>Instant Phone Camera Scan</span>
              </span>
              <button
                onClick={() => setShowQr(!showQr)}
                className="text-[10px] text-purple-300 hover:underline cursor-pointer"
              >
                {showQr ? 'Hide QR' : 'Show QR'}
              </button>
            </div>

            {showQr && (
              <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800 inline-block mx-auto">
                <img
                  src={qrCodeUrl}
                  alt="Scan RideHorn QR"
                  className="w-44 h-44 rounded-xl mx-auto"
                />
                <p className="text-[9px] text-slate-400 mt-2">
                  Point phone camera at this QR code to launch RideHorn
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Credit & Close */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-400 font-medium">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
