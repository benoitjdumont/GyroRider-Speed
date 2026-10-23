/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from 'react';
import {
  X,
  Palette,
  Image as ImageIcon,
  Trash2,
  Check,
  Sun,
  Smartphone,
  Sparkles,
  Vibrate,
  Globe,
  Download,
  Package,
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

const PASTEL_BG_COLORS = [
  '#131622', // Soft Slate Navy (Default)
  '#2a1b4e', // Pastel Midnight Lilac
  '#1b332c', // Pastel Deep Pine
  '#3d1f2e', // Pastel Soft Rosewood
  '#1e293b', // Muted Denim
  '#312e81', // Gentle Indigo
  '#1c1917', // Warm Charcoal
  '#0b0f19', // Pure Deep Night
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Pastel Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-200 text-purple-950 flex items-center justify-center text-base shadow-sm">
              ⚙️
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5 leading-none">
                <span>{t('settings_title')}</span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {t('settings_subtitle')}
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

        {/* Scrollable Settings Body */}
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* PWA Installation */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-amber-300" />
                  <span>{t('install_app')}</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 font-medium">
                  {t('install_desc')}
                </div>
              </div>

              {isInstalled ? (
                <span className="text-[10px] bg-emerald-300/30 text-emerald-200 border border-emerald-300/40 font-bold px-3 py-1 rounded-full">
                  {t('installed')}
                </span>
              ) : isInstallable ? (
                <button
                  onClick={install}
                  className="px-4 py-1.5 bg-gradient-to-r from-amber-200 to-rose-200 hover:brightness-105 text-slate-900 font-bold rounded-full text-xs shadow-sm active:scale-95 cursor-pointer"
                >
                  {t('install')}
                </button>
              ) : (
                <span className="text-[10px] text-slate-400 font-medium">
                  {t('standby')}
                </span>
              )}
            </div>
          </div>

          {/* GitHub Release Package */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
                  <Package className="w-4 h-4 text-purple-300" />
                  <span>GitHub Release Package (v1.0.0)</span>
                </div>
                <div className="text-[11px] text-slate-300 mt-0.5 font-medium">
                  Download production bundle (.ZIP) &amp; PWA manifest for GitHub
                </div>
              </div>
              <span className="text-[9px] bg-purple-200 text-purple-950 px-2 py-0.5 rounded-full font-bold">
                READY
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href="/releases/ridehorn-free-v1.0.0-dist.zip"
                download="ridehorn-free-v1.0.0-dist.zip"
                className="py-2 px-3 bg-gradient-to-r from-purple-200 via-rose-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-transform"
              >
                <Download className="w-3.5 h-3.5 text-slate-900" />
                <span>Download .ZIP</span>
              </a>

              <a
                href="/manifest.json"
                download="manifest.json"
                className="py-2 px-3 bg-white/10 hover:bg-white/15 text-slate-200 rounded-2xl font-semibold text-xs flex items-center justify-center gap-1.5 border border-white/10"
              >
                <Download className="w-3.5 h-3.5 text-sky-300" />
                <span>Manifest.json</span>
              </a>
            </div>
          </div>

          {/* Background Customization */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-200 text-xs flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-purple-300" />
                <span>{t('custom_background')}</span>
              </span>
              <button
                onClick={onResetTheme}
                className="text-[11px] font-semibold text-rose-300 hover:text-rose-200 cursor-pointer"
              >
                {t('reset_theme')}
              </button>
            </div>

            {/* Pastel Color Swatches */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                <span>{t('bg_color')}:</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-purple-200 font-mono text-[10px]">{theme.bgColor}</span>
                  <input
                    type="color"
                    value={theme.bgColor}
                    onChange={(e) => onUpdateTheme({ bgColor: e.target.value })}
                    className="w-5 h-5 rounded-full cursor-pointer border-0 bg-transparent"
                    title={t('bg_color')}
                  />
                </div>
              </div>

              {/* Preset Swatches */}
              <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1 scrollbar-none">
                {PASTEL_BG_COLORS.map((col) => (
                  <button
                    key={col}
                    onClick={() => onUpdateTheme({ bgColor: col })}
                    className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer shrink-0 ${
                      theme.bgColor.toLowerCase() === col.toLowerCase()
                        ? 'border-purple-300 scale-110 shadow-md ring-2 ring-purple-400/50'
                        : 'border-white/20 hover:scale-105'
                    }`}
                    style={{ backgroundColor: col }}
                    title={col}
                  />
                ))}
              </div>
            </div>

            {/* Background Image Upload */}
            <div className="pt-2.5 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-slate-300 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-sky-300" />
                  <span>{t('bg_image')}</span>
                </span>
                {theme.bgImageUrl && (
                  <button
                    onClick={() => onUpdateTheme({ bgImageUrl: undefined })}
                    className="text-[10px] font-semibold text-rose-300 hover:text-rose-200 flex items-center gap-1 cursor-pointer"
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
                  className="w-full py-2.5 px-3 bg-white/5 hover:bg-white/10 border border-dashed border-purple-300/40 text-purple-200 rounded-2xl font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors text-xs"
                >
                  <ImageIcon className="w-4 h-4" />
                  <span>{t('upload_bg_image')}</span>
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 bg-white/10 p-2.5 rounded-2xl border border-white/10">
                    <img
                      src={theme.bgImageUrl}
                      alt="Background Preview"
                      className="w-12 h-12 object-cover rounded-xl border border-white/20 shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-xs text-emerald-300 flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>{t('image_active')}</span>
                      </div>
                      <button
                        onClick={() => bgImageInputRef.current?.click()}
                        className="text-[11px] text-sky-200 underline mt-0.5 cursor-pointer block"
                      >
                        {t('change_image')}
                      </button>
                    </div>
                  </div>

                  {/* Darkening / Dimming Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] mb-1 font-medium">
                      <span className="text-slate-300">{t('bg_dim')}:</span>
                      <span className="text-purple-200">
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
                      className="w-full accent-purple-300 cursor-pointer h-2 bg-white/10 rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Riding Controls & Sensors */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 shadow-sm">
            <div className="font-bold text-purple-200 text-xs mb-1">
              {t('riding_controls')}
            </div>

            {/* Keep Screen Awake */}
            <button
              onClick={onToggleWakeLock}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-colors ${
                keepScreenAwake
                  ? 'bg-emerald-300/20 border-emerald-300/40 text-emerald-200 font-bold'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-amber-200" />
                <span>{t('keep_awake')}</span>
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-black/30">
                {keepScreenAwake ? t('on') : t('off')}
              </span>
            </button>

            {/* Shake to Honk */}
            <button
              onClick={onToggleShake}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-colors ${
                shakeToHonk
                  ? 'bg-amber-300/20 border-amber-300/40 text-amber-200 font-bold'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-sky-200" />
                <span>{t('settings_shake')}</span>
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-black/30">
                {shakeToHonk ? t('on') : t('off')}
              </span>
            </button>

            {/* Tap Screen Anywhere */}
            <button
              onClick={onToggleTapScreen}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-colors ${
                tapScreenMode
                  ? 'bg-sky-300/20 border-sky-300/40 text-sky-200 font-bold'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-200" />
                <span>{t('settings_tap_screen')}</span>
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-black/30">
                {tapScreenMode ? t('on') : t('off')}
              </span>
            </button>

            {/* Haptic Vibration */}
            <button
              onClick={onToggleHaptics}
              className={`w-full p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-colors ${
                hapticsEnabled
                  ? 'bg-purple-300/20 border-purple-300/40 text-purple-200 font-bold'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <span className="flex items-center gap-2">
                <Vibrate className="w-4 h-4 text-rose-200" />
                <span>{t('settings_haptics')}</span>
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-black/30">
                {hapticsEnabled ? t('on') : t('off')}
              </span>
            </button>
          </div>

          {/* Multilingual Selection */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2.5 shadow-sm">
            <span className="font-bold text-purple-200 text-xs flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-sky-300" />
              <span>{t('settings_language')}</span>
            </span>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {SUPPORTED_LANGUAGES.map((item) => {
                const isSelected = item.code === lang;
                return (
                  <button
                    key={item.code}
                    onClick={() => onSelectLang(item.code)}
                    className={`p-2.5 rounded-2xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-purple-200 to-amber-200 text-slate-900 font-bold border-white/40 shadow-sm'
                        : 'bg-white/5 border-white/10 text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-base">{item.flag}</span>
                      <span className="text-xs truncate font-medium">{item.name}</span>
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-slate-900 shrink-0" />}
                  </button>
                );
              })}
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
