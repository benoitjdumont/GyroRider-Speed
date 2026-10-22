/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import {
  X,
  Volume2,
  Globe,
  Smartphone,
  Vibrate,
  Sliders,
  Sparkles,
  Download,
  Palette,
  Image as ImageIcon,
  Trash2,
  FileText,
  ExternalLink,
  Check,
  Sun,
  Eye,
} from 'lucide-react';
import { AppThemeConfig } from '../types';
import { LanguageCode, SUPPORTED_LANGUAGES, translate } from '../utils/i18n';
import { usePWAInstall } from './usePWAInstall';

interface HornSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  onSelectLang: (lang: LanguageCode) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  shakeToHonk: boolean;
  onToggleShake: () => void;
  tapScreenMode: boolean;
  onToggleTapScreen: () => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  keepScreenAwake: boolean;
  onToggleWakeLock: () => void;
  theme: AppThemeConfig;
  onUpdateTheme: (partial: Partial<AppThemeConfig>) => void;
  onResetTheme: () => void;
}

const PRESET_BG_COLORS = [
  '#090d16', // Deep Space (Default)
  '#3b0764', // Electric Purple
  '#831843', // Candy Berry Pink
  '#0e7490', // Ocean Cyan
  '#14532d', // Forest Lime
  '#78350f', // Sunny Amber
  '#1e1b4b', // Midnight Indigo
  '#000000', // Pure OLED Black
];

export const HornSettingsModal: React.FC<HornSettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onSelectLang,
  volume,
  onVolumeChange,
  shakeToHonk,
  onToggleShake,
  tapScreenMode,
  onToggleTapScreen,
  hapticsEnabled,
  onToggleHaptics,
  keepScreenAwake,
  onToggleWakeLock,
  theme,
  onUpdateTheme,
  onResetTheme,
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const bgImageInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const t = (key: string) => translate(lang, key);

  // Upload custom background image
  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onUpdateTheme({
        bgImageUrl: dataUrl,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-purple-500/40 rounded-3xl p-4 sm:p-5 text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 text-white flex items-center justify-center shadow-md">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                <span>{t('settings_title')}</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full font-mono">
                  RideHorn
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">{t('free_unlocked')}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-4 py-3 pr-1 text-xs overscroll-contain">
          {/* ==============================================================
              FEATURE: BACKGROUND CUSTOMIZATION (Color Picker & Image Upload)
             ============================================================== */}
          <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white text-xs flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-pink-400" />
                <span>{t('theme_heading')}</span>
              </span>
              <button
                onClick={onResetTheme}
                className="text-[10px] text-purple-300 hover:text-white hover:underline cursor-pointer"
              >
                {t('reset_theme')}
              </button>
            </div>

            {/* Background Color Picker & Swatches */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-semibold">{t('bg_color')}:</span>
                <div className="flex items-center gap-1.5 font-mono text-[11px] text-purple-300">
                  <span
                    className="w-4 h-4 rounded-full border border-white/50"
                    style={{ backgroundColor: theme.bgColor }}
                  />
                  <span>{theme.bgColor}</span>
                </div>
              </div>

              {/* Color input for ANY color choice */}
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.bgColor}
                  onChange={(e) => onUpdateTheme({ bgColor: e.target.value })}
                  className="w-10 h-9 rounded-xl border border-slate-700 bg-transparent cursor-pointer"
                  title={t('pick_any_color')}
                />
                <input
                  type="text"
                  value={theme.bgColor}
                  onChange={(e) => onUpdateTheme({ bgColor: e.target.value })}
                  placeholder="#000000"
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 font-mono text-xs text-white"
                />
              </div>

              {/* Cheerful preset swatches */}
              <div className="flex items-center gap-1.5 pt-1 overflow-x-auto pb-1 scrollbar-none">
                {PRESET_BG_COLORS.map((col) => (
                  <button
                    key={col}
                    onClick={() => onUpdateTheme({ bgColor: col })}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer shrink-0 ${
                      theme.bgColor.toLowerCase() === col.toLowerCase()
                        ? 'border-white scale-110 shadow-md ring-2 ring-purple-400'
                        : 'border-white/30 hover:scale-105'
                    }`}
                    style={{ backgroundColor: col }}
                    title={col}
                  />
                ))}
              </div>
            </div>

            {/* Background Image Upload & Controls */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{t('bg_image')}</span>
                </span>
                {theme.bgImageUrl && (
                  <button
                    onClick={() => onUpdateTheme({ bgImageUrl: undefined })}
                    className="text-[10px] text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>{t('remove_bg_image')}</span>
                  </button>
                )}
              </div>

              <input
                ref={bgImageInputRef}
                type="file"
                accept="image/*"
                onChange={handleBgImageUpload}
                className="hidden"
              />

              {!theme.bgImageUrl ? (
                <button
                  onClick={() => bgImageInputRef.current?.click()}
                  className="w-full py-2 px-3 bg-slate-950 hover:bg-slate-800 border-2 border-dashed border-purple-500/40 text-purple-300 hover:text-white rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{t('upload_bg_image')}</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
                    <img
                      src={theme.bgImageUrl}
                      alt="Background Preview"
                      className="w-12 h-12 object-cover rounded-lg border border-slate-700"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-emerald-400 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Custom Image Active</span>
                      </div>
                      <button
                        onClick={() => bgImageInputRef.current?.click()}
                        className="text-[10px] text-cyan-300 underline mt-0.5 cursor-pointer block"
                      >
                        Change Image
                      </button>
                    </div>
                  </div>

                  {/* Darkening / Dimming Slider */}
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-slate-400">{t('bg_dim')}:</span>
                      <span className="font-mono text-purple-300 font-bold">
                        {Math.round(theme.bgDim * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="0.85"
                      step="0.05"
                      value={theme.bgDim}
                      onChange={(e) => onUpdateTheme({ bgDim: parseFloat(e.target.value) })}
                      className="w-full accent-purple-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ==============================================================
              RIDEHORN RIDING & REMOTE FEATURES
             ============================================================== */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2">
            <div className="font-bold text-white text-xs mb-1">Riding Controls & Remote</div>

            {/* Keep Screen Awake (RideHorn Screen Lock Feature) */}
            <button
              onClick={onToggleWakeLock}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                keepScreenAwake
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sun className="w-4 h-4" />
                <span>{t('keep_awake')}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold bg-black/30">
                {keepScreenAwake ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Shake to Honk */}
            <button
              onClick={onToggleShake}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                shakeToHonk
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" />
                <span>{t('settings_shake')}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold bg-black/30">
                {shakeToHonk ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Tap Screen Anywhere */}
            <button
              onClick={onToggleTapScreen}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                tapScreenMode
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>{t('settings_tap_screen')}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold bg-black/30">
                {tapScreenMode ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Haptic Vibration */}
            <button
              onClick={onToggleHaptics}
              className={`w-full p-2.5 rounded-xl border flex items-center justify-between cursor-pointer transition-colors ${
                hapticsEnabled
                  ? 'bg-purple-500/20 border-purple-400 text-purple-300 font-bold'
                  : 'bg-slate-950 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <Vibrate className="w-4 h-4" />
                <span>{t('settings_haptics')}</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md font-mono font-bold bg-black/30">
                {hapticsEnabled ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          {/* ==============================================================
              VOLUME & OUTDOOR BOOST SLIDER
             ============================================================== */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-bold text-white">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>{t('settings_volume')}</span>
              </span>
              <span className="font-mono font-bold text-amber-400 text-xs">
                {Math.round(volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.05"
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
            />
          </div>

          {/* ==============================================================
              WORLDWIDE MULTILINGUAL SELECTOR
             ============================================================== */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-white text-xs">
              <Globe className="w-4 h-4 text-purple-400" />
              <span>{t('settings_language')}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
              {SUPPORTED_LANGUAGES.map((l) => {
                const isSelected = lang === l.code;
                return (
                  <button
                    key={l.code}
                    onClick={() => onSelectLang(l.code)}
                    className={`p-2 rounded-xl border text-left font-bold flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-purple-500/20 border-purple-400 text-purple-300 shadow-sm'
                        : 'bg-slate-950 border-slate-800/80 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="text-base">{l.flag}</span>
                      <span className="text-[11px] truncate">{l.name}</span>
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1-Tap App Install (Google Play / WebAPK) */}
          {isInstallable && !isInstalled && (
            <div className="bg-gradient-to-r from-purple-950/80 to-pink-950/80 border border-purple-500/50 rounded-2xl p-3 space-y-2">
              <div className="text-[10px] font-bold text-purple-300 uppercase tracking-wider">
                1-Tap Phone Install
              </div>
              <button
                onClick={install}
                className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-transform active:scale-95"
              >
                <Download className="w-4 h-4" />
                <span>{t('settings_install_app')}</span>
              </button>
            </div>
          )}

          {/* Privacy Policy */}
          <div className="pt-1 text-center">
            <a
              href="/privacy-policy.html"
              target="_blank"
              className="text-[11px] text-slate-400 hover:text-purple-300 inline-flex items-center gap-1 underline"
            >
              <FileText className="w-3 h-3" />
              <span>{t('settings_privacy')}</span>
              <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>

        {/* Footer Credit & Close */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-500">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
          >
            {t('settings_close')}
          </button>
        </div>
      </div>
    </div>
  );
};
