/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Share2,
  Copy,
  Check,
  Download,
  Twitter,
  Instagram,
  MessageCircle,
  ExternalLink,
  Sparkles,
  X,
  Smartphone,
  Square,
  RectangleHorizontal,
} from 'lucide-react';
import { ActivityMetadata, HistoricalWeatherData } from '../types';
import { generateShareCard, ShareCardFormat } from '../utils/shareCardGenerator';

interface ShareAdventureModalProps {
  isOpen: boolean;
  activity: ActivityMetadata;
  weatherData: HistoricalWeatherData | null;
  canvasElement: HTMLCanvasElement | null;
  onClose: () => void;
}

export const ShareAdventureModal: React.FC<ShareAdventureModalProps> = ({
  isOpen,
  activity,
  weatherData,
  canvasElement,
  onClose,
}) => {
  const [format, setFormat] = useState<ShareCardFormat>('story');
  const [includeStats, setIncludeStats] = useState(true);
  const [includeWeather, setIncludeWeather] = useState(true);
  const [customCaption, setCustomCaption] = useState('');

  const [previewBlob, setPreviewBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);

  // Generate shareable URL
  const shareableUrl = `${window.location.origin}${window.location.pathname}?adv=${encodeURIComponent(activity.id)}`;

  // Re-generate card whenever options change
  useEffect(() => {
    if (!isOpen || !canvasElement) return;

    let isSubscribed = true;
    setIsGenerating(true);

    generateShareCard(canvasElement, activity, weatherData, {
      format,
      includeStats,
      includeWeather,
      customNote: customCaption || undefined,
    })
      .then((blob) => {
        if (!isSubscribed) return;
        setPreviewBlob(blob);
        const url = URL.createObjectURL(blob);
        setPreviewUrl(url);
        setIsGenerating(false);
      })
      .catch((err) => {
        console.error('Failed to generate share card', err);
        setIsGenerating(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [isOpen, canvasElement, activity, weatherData, format, includeStats, includeWeather, customCaption]);

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownloadImage = () => {
    if (!previewBlob) return;
    const url = URL.createObjectURL(previewBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activity.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_${format}_card.png`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  };

  const handleCopyImage = async () => {
    if (!previewBlob || !navigator.clipboard) return;
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          [previewBlob.type]: previewBlob,
        }),
      ]);
      setCopiedImage(true);
      setTimeout(() => setCopiedImage(false), 2000);
    } catch {
      // Some browsers block ClipboardItem
      handleDownloadImage();
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    try {
      const shareData: ShareData = {
        title: `${activity.title} - 3D Replay`,
        text: `Check out my 3D adventure flyover on VividTrail 3D! ${activity.totalDistanceKm}km with +${activity.totalElevationGainM}m elevation gain.`,
        url: shareableUrl,
      };

      if (previewBlob && navigator.canShare && navigator.canShare({ files: [new File([previewBlob], 'share.png', { type: 'image/png' })] })) {
        shareData.files = [new File([previewBlob], 'recap.png', { type: 'image/png' })];
      }

      await navigator.share(shareData);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        console.error('Native share failed', err);
      }
    }
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(
      `Conquered ${activity.title} in 3D! 🏔️ ${activity.totalDistanceKm} km with +${activity.totalElevationGainM}m elevation gain. Created 100% free with VividTrail 3D:`
    );
    const url = encodeURIComponent(shareableUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `Check out my 3D route flyover: ${activity.title} (${activity.totalDistanceKm}km, +${activity.totalElevationGainM}m) 🚀 ${shareableUrl}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/85">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-7 text-white shadow-2xl max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">Share Your 3D Flyover</h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">
                High-impact social preview cards & shareable links for Instagram, Twitter, and friends
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body: Two columns (Live Preview + Controls) */}
        <div className="flex-1 overflow-y-auto py-3 sm:py-5 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 items-center">
          {/* Column 1: Live Card Preview */}
          <div className="flex flex-col items-center justify-center bg-slate-950/70 border border-slate-800/80 rounded-2xl p-2.5 sm:p-6 min-h-[200px] sm:min-h-[380px]">
            {isGenerating ? (
              <div className="flex flex-col items-center gap-2 text-slate-400 text-xs py-8">
                <Sparkles className="w-6 h-6 text-amber-400 animate-spin" />
                <span>Rendering High-Res Story Card...</span>
              </div>
            ) : previewUrl ? (
              <div
                className={`relative rounded-xl overflow-hidden shadow-2xl border border-slate-700/60 max-h-[220px] sm:max-h-[440px] flex items-center justify-center ${
                  format === 'story'
                    ? 'aspect-[9/16]'
                    : format === 'landscape'
                    ? 'aspect-[16/9] w-full'
                    : 'aspect-square w-full max-w-[220px] sm:max-w-[320px]'
                }`}
              >
                <img
                  src={previewUrl}
                  alt="Adventure Social Preview"
                  className="w-full h-full object-contain bg-slate-900"
                />
              </div>
            ) : (
              <div className="text-xs text-slate-500">Preview not available</div>
            )}
          </div>

          {/* Column 2: Format & Sharing Options */}
          <div className="space-y-3 sm:space-y-4">
            {/* Format Selector */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-2">
                Card Format
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setFormat('story')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    format === 'story'
                      ? 'bg-amber-500/20 border-amber-500 text-white font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4 mx-auto mb-1 text-amber-400" />
                  <div className="text-xs">Story / Reels</div>
                  <div className="text-[10px] text-slate-500">9:16 Vertical</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormat('landscape')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    format === 'landscape'
                      ? 'bg-amber-500/20 border-amber-500 text-white font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <RectangleHorizontal className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
                  <div className="text-xs">Twitter / Feed</div>
                  <div className="text-[10px] text-slate-500">16:9 Landscape</div>
                </button>

                <button
                  type="button"
                  onClick={() => setFormat('square')}
                  className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                    format === 'square'
                      ? 'bg-amber-500/20 border-amber-500 text-white font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Square className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
                  <div className="text-xs">Post / Square</div>
                  <div className="text-[10px] text-slate-500">1:1 Square</div>
                </button>
              </div>
            </div>

            {/* Custom Caption */}
            <div>
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
                Custom Story Note
              </label>
              <input
                type="text"
                placeholder="e.g. Conquered the mountain pass at golden hour!"
                value={customCaption}
                onChange={(e) => setCustomCaption(e.target.value)}
                maxLength={60}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-amber-400 focus:outline-none"
              />
            </div>

            {/* Toggle Switches */}
            <div className="space-y-2 pt-1">
              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Display Telemetry Grid (Distance, Elevation, Speed)</span>
                <input
                  type="checkbox"
                  checked={includeStats}
                  onChange={(e) => setIncludeStats(e.target.checked)}
                  className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between text-xs text-slate-300 cursor-pointer">
                <span>Include Historical Weather Condition</span>
                <input
                  type="checkbox"
                  checked={includeWeather}
                  onChange={(e) => setIncludeWeather(e.target.checked)}
                  className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                />
              </label>
            </div>

            {/* Shareable Link Box */}
            <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl">
              <div className="text-[11px] text-slate-400 mb-1 font-medium">Interactive 3D Replay Link:</div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareableUrl}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono text-slate-300 truncate"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* 1-Click Social Sharing Targets */}
            <div>
              <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Share Directly
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleShareTwitter}
                  className="py-2 px-3 bg-[#1DA1F2]/15 hover:bg-[#1DA1F2]/25 border border-[#1DA1F2]/40 text-[#1DA1F2] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Twitter className="w-3.5 h-3.5" />
                  <span>Twitter / X</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyImage}
                  className="py-2 px-3 bg-[#E1306C]/15 hover:bg-[#E1306C]/25 border border-[#E1306C]/40 text-[#E1306C] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  title="Copy image to paste into Instagram"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>{copiedImage ? 'Copied Image!' : 'Instagram'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="py-2 px-3 bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/40 text-[#25D366] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          {typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
              <span>More Sharing Options...</span>
            </button>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={!previewBlob}
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Download High-Res Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
