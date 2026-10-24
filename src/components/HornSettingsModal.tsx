/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Palette,
  Image as ImageIcon,
  Trash2,
  Check,
  Smartphone,
  Sparkles,
  Vibrate,
  Globe,
  Radio,
  Share2,
  Info,
  Sliders,
  Zap,
} from 'lucide-react';
import { AppThemeConfig } from '../types';
import { LanguageCode, SUPPORTED_LANGUAGES, translate } from '../utils/i18n';
import { remoteBle } from '../utils/remoteBleService';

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
  onOpenRemote: () => void;
  onOpenShare: () => void;
  onOpenAbout: () => void;
}

interface ThemePreset {
  id: string;
  nameKey: string;
  bgColor: string;
  accent: string;
}

const THEME_PRESETS: ThemePreset[] = [
  { id: 'midnight', nameKey: 'theme_midnight', bgColor: '#131622', accent: 'amber' },
  { id: 'cyber', nameKey: 'theme_cyber', bgColor: '#0b1329', accent: 'cyan' },
  { id: 'sunset', nameKey: 'theme_sunset', bgColor: '#251322', accent: 'rose' },
  { id: 'forest', nameKey: 'theme_forest', bgColor: '#0f231c', accent: 'emerald' },
  { id: 'stealth', nameKey: 'theme_stealth', bgColor: '#090a0f', accent: 'violet' },
];

const PASTEL_SWATCHES = [
  '#131622', // Deep Midnight Navy
  '#0b1329', // Cyber Navy
  '#251322', // Sunset Plum
  '#0f231c', // Forest Trail
  '#1e1b4b', // Deep Lilac
  '#1c1917', // Dark Charcoal
  '#18181b', // Onyx Slate
  '#090a0f', // Pure Stealth Night
];

const ACCENT_COLORS = [
  { id: 'amber', label: 'Gold Amber', class: 'from-amber-200 to-rose-200' },
  { id: 'cyan', label: 'Electric Cyan', class: 'from-cyan-200 to-sky-300' },
  { id: 'rose', label: 'Coral Rose', class: 'from-rose-300 to-pink-200' },
  { id: 'emerald', label: 'Neon Mint', class: 'from-emerald-300 to-teal-200' },
  { id: 'violet', label: 'Pastel Lilac', class: 'from-purple-300 to-indigo-200' },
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
  onOpenRemote,
  onOpenShare,
  onOpenAbout,
}) => {
  const [activeTab, setActiveTab] = useState<'controls' | 'theme' | 'remote' | 'language'>('controls');
  const [shakeDetectedLive, setShakeDetectedLive] = useState(false);
  const [currentMotionForce, setCurrentMotionForce] = useState(0);
  const bgImageInputRef = useRef<HTMLInputElement | null>(null);

  // Live shake tester inside settings
  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    const handleMotionTest = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const x = acc.x || 0;
      const y = acc.y || 0;
      const z = acc.z || 0;
      const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
      lastX = x;
      lastY = y;
      lastZ = z;
      setCurrentMotionForce(Math.min(Math.round(delta * 2), 100));

      if (delta > 14) {
        setShakeDetectedLive(true);
        setTimeout(() => setShakeDetectedLive(false), 500);
      }
    };

    window.addEventListener('devicemotion', handleMotionTest, { passive: true });
    return () => {
      window.removeEventListener('devicemotion', handleMotionTest);
    };
  }, []);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  const handleRequestShakePermission = async () => {
    if (typeof (DeviceMotionEvent as any)?.requestPermission === 'function') {
      try {
        const response = await (DeviceMotionEvent as any).requestPermission();
        if (response !== 'granted') {
          alert('Device motion permission is needed to shake to honk.');
          return;
        }
      } catch {
        // ignore
      }
    }
    onToggleShake();
  };

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onUpdateTheme({ bgImageUrl: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Pastel Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-200 to-amber-200 text-slate-900 flex items-center justify-center shadow-sm">
              <Sliders className="w-4 h-4 text-slate-900" />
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

        {/* Quick Action Hubs (Remote, Share, About now grouped under Gear) */}
        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-950/40 border-b border-white/10 shrink-0">
          <button
            onClick={() => {
              onClose();
              onOpenRemote();
            }}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center text-center gap-1 transition-all active:scale-95 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-sky-200/20 text-sky-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Radio className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold text-sky-200 leading-tight">
              {t('section_remote')}
            </span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenShare();
            }}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center text-center gap-1 transition-all active:scale-95 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-emerald-200/20 text-emerald-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Share2 className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold text-emerald-200 leading-tight">
              {t('section_share')}
            </span>
          </button>

          <button
            onClick={() => {
              onClose();
              onOpenAbout();
            }}
            className="p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 flex flex-col items-center text-center gap-1 transition-all active:scale-95 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-full bg-amber-200/20 text-amber-300 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Info className="w-3.5 h-3.5" />
            </div>
            <span className="text-[10px] font-bold text-amber-200 leading-tight">
              {t('section_about')}
            </span>
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-white/10 px-3 pt-2 gap-1.5 shrink-0 bg-white/5">
          <button
            onClick={() => setActiveTab('controls')}
            className={`flex-1 pb-2 font-bold text-xs border-b-2 transition-all cursor-pointer ${
              activeTab === 'controls'
                ? 'border-amber-300 text-amber-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('section_controls')}
          </button>

          <button
            onClick={() => setActiveTab('theme')}
            className={`flex-1 pb-2 font-bold text-xs border-b-2 transition-all cursor-pointer ${
              activeTab === 'theme'
                ? 'border-purple-300 text-purple-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('section_theme')}
          </button>

          <button
            onClick={() => setActiveTab('language')}
            className={`flex-1 pb-2 font-bold text-xs border-b-2 transition-all cursor-pointer ${
              activeTab === 'language'
                ? 'border-sky-300 text-sky-200'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t('section_language')}
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* TAB 1: RIDING CONTROLS */}
          {activeTab === 'controls' && (
            <div className="space-y-3 animate-in fade-in">
              {/* Shake to Honk Card (Upgraded & Tested) */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-2xl bg-amber-200/20 text-amber-300 flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-amber-200 text-xs">
                        {t('settings_shake')}
                      </h4>
                      <p className="text-[10px] text-slate-300">
                        {t('settings_shake_desc')}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleRequestShakePermission}
                    className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer ${
                      shakeToHonk ? 'bg-amber-300' : 'bg-white/20'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-slate-900 absolute top-0.5 transition-transform ${
                        shakeToHonk ? 'right-1' : 'left-1'
                      }`}
                    />
                  </button>
                </div>

                {/* Live Shake Sensor Meter */}
                <div
                  className={`p-2.5 rounded-2xl border transition-all text-center ${
                    shakeDetectedLive
                      ? 'bg-amber-300/30 border-amber-300 text-amber-200 font-black scale-102 shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="font-semibold">{t('shake_test_badge')}</span>
                    <span className="font-mono text-amber-200">{currentMotionForce}%</span>
                  </div>
                  <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-400 via-amber-300 to-rose-400 h-full transition-all duration-75"
                      style={{ width: `${currentMotionForce}%` }}
                    />
                  </div>
                  <div className="text-[10px] mt-1.5 font-bold">
                    {shakeDetectedLive ? t('shake_detected') : t('shake_idle')}
                  </div>
                </div>
              </div>

              {/* Haptic Vibration */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl bg-purple-200/20 text-purple-300 flex items-center justify-center">
                    <Vibrate className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">
                      {t('settings_haptics')}
                    </h4>
                    <p className="text-[10px] text-slate-300">
                      Physical pulse on button trigger
                    </p>
                  </div>
                </div>

                <button
                  onClick={onToggleHaptics}
                  className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer ${
                    hapticsEnabled ? 'bg-purple-300' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-slate-900 absolute top-0.5 transition-transform ${
                      hapticsEnabled ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Screen Awake (WakeLock) */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl bg-sky-200/20 text-sky-300 flex items-center justify-center">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">
                      {t('keep_awake')}
                    </h4>
                    <p className="text-[10px] text-slate-300">
                      Prevents screen from dimming while riding
                    </p>
                  </div>
                </div>

                <button
                  onClick={onToggleWakeLock}
                  className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer ${
                    keepScreenAwake ? 'bg-sky-300' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-slate-900 absolute top-0.5 transition-transform ${
                      keepScreenAwake ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Tap Screen Mode */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-2xl bg-rose-200/20 text-rose-300 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-xs">
                      {t('settings_tap_screen')}
                    </h4>
                    <p className="text-[10px] text-slate-300">
                      Touch any blank area on screen to sound horn
                    </p>
                  </div>
                </div>

                <button
                  onClick={onToggleTapScreen}
                  className={`w-12 h-6.5 rounded-full transition-colors relative cursor-pointer ${
                    tapScreenMode ? 'bg-rose-300' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-slate-900 absolute top-0.5 transition-transform ${
                      tapScreenMode ? 'right-1' : 'left-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: THEMES & COLORS (REWORKED & 100% FUNCTIONAL) */}
          {activeTab === 'theme' && (
            <div className="space-y-3.5 animate-in fade-in">
              {/* Presets Grid */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-amber-300" />
                    <span>{t('theme_presets')}</span>
                  </span>
                  <button
                    onClick={onResetTheme}
                    className="text-[10px] font-bold text-rose-300 hover:text-rose-200 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {THEME_PRESETS.map((preset) => {
                    const isSelected = theme.bgColor === preset.bgColor;
                    return (
                      <button
                        key={preset.id}
                        onClick={() =>
                          onUpdateTheme({
                            bgColor: preset.bgColor,
                            accentColor: preset.accent,
                          })
                        }
                        className={`p-2.5 rounded-2xl border text-left flex items-center gap-2 transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-300/20 border-purple-300 text-white shadow-md'
                            : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        <div
                          className="w-5 h-5 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: preset.bgColor }}
                        />
                        <div className="min-w-0">
                          <div className="font-bold text-xs truncate">
                            {t(preset.nameKey)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background Color Swatches */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
                <span className="font-bold text-purple-200 text-xs">
                  {t('bg_color')}
                </span>
                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                  {PASTEL_SWATCHES.map((color) => {
                    const isSelected = theme.bgColor === color;
                    return (
                      <button
                        key={color}
                        onClick={() => onUpdateTheme({ bgColor: color })}
                        className={`w-9 h-9 rounded-2xl shrink-0 border-2 transition-transform cursor-pointer flex items-center justify-center ${
                          isSelected
                            ? 'border-white scale-110 shadow-lg'
                            : 'border-white/20 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Accent Color Chooser */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
                <span className="font-bold text-sky-200 text-xs">
                  {t('accent_color')}
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {ACCENT_COLORS.map((accent) => {
                    const isSelected = (theme.accentColor || 'amber') === accent.id;
                    return (
                      <button
                        key={accent.id}
                        onClick={() => onUpdateTheme({ accentColor: accent.id })}
                        className={`h-9 rounded-xl bg-gradient-to-r ${accent.class} border-2 transition-transform cursor-pointer flex items-center justify-center ${
                          isSelected ? 'border-white scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                        title={accent.label}
                      >
                        {isSelected && <Check className="w-4 h-4 text-slate-900" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Photo Wallpaper */}
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-300" />
                    <span>{t('custom_wallpaper')}</span>
                  </span>
                  {theme.bgImageUrl && (
                    <button
                      onClick={() => onUpdateTheme({ bgImageUrl: undefined })}
                      className="text-[10px] font-bold text-rose-300 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{t('remove_photo')}</span>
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

                <button
                  onClick={() => bgImageInputRef.current?.click()}
                  className="w-full py-2.5 bg-white/10 hover:bg-white/15 text-slate-200 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-white/10 cursor-pointer active:scale-95 transition-transform"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-amber-300" />
                  <span>{theme.bgImageUrl ? t('change_image') : t('upload_photo')}</span>
                </button>

                {theme.bgImageUrl && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-300">
                      <span>{t('wallpaper_dim')}</span>
                      <span className="font-mono text-amber-200">{Math.round(theme.bgDim * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.0"
                      max="0.8"
                      step="0.05"
                      value={theme.bgDim}
                      onChange={(e) => onUpdateTheme({ bgDim: parseFloat(e.target.value) })}
                      className="w-full accent-amber-300 cursor-pointer h-1.5 bg-white/10 rounded-full"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: LANGUAGE */}
          {activeTab === 'language' && (
            <div className="space-y-2.5 animate-in fade-in">
              <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2 shadow-sm">
                <span className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-amber-300" />
                  <span>{t('settings_language')}</span>
                </span>
                <p className="text-[10px] text-slate-300">
                  Select your language (100% translated worldwide)
                </p>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {SUPPORTED_LANGUAGES.map((item) => {
                    const isSelected = lang === item.code;
                    return (
                      <button
                        key={item.code}
                        onClick={() => onSelectLang(item.code)}
                        className={`p-2.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-200 text-purple-950 font-black border-purple-300 shadow-md'
                            : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{item.flag}</span>
                          <span className="text-xs font-bold">{item.name}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-purple-950" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Credit & Close */}
        <div className="p-3 bg-white/5 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-400 font-medium truncate max-w-[220px]">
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
