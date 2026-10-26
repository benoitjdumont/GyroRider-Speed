/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  SlidersHorizontal,
  Volume2,
  VolumeX,
  Music,
  Plus,
  Repeat,
  Trash2,
  FileAudio,
  Radio,
  Palette,
  Globe,
  KeyRound,
  Check,
} from 'lucide-react';
import { AppThemeConfig, UploadedSound } from '../types';
import { LanguageCode, SUPPORTED_LANGUAGES, translate } from '../utils/i18n';
import { remoteBle, RemoteDeviceState } from '../utils/remoteBleService';

interface HornSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
  onSelectLang: (lang: LanguageCode) => void;
  volume: number;
  onVolumeChange: (vol: number) => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  nightFlash: boolean;
  onToggleNightFlash: () => void;
  allKeysMode: boolean;
  onToggleAllKeys: () => void;
  pocketLock: boolean;
  onTogglePocketLock: () => void;
  keepScreenAwake: boolean;
  onToggleWakeLock: () => void;
  shakeToHonk: boolean;
  onToggleShake: () => void;
  activeSound: UploadedSound | null;
  onUploadSound: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDeleteActiveSound: () => void;
  onToggleLoop: () => void;
  theme: AppThemeConfig;
  onUpdateTheme: (partial: Partial<AppThemeConfig>) => void;
  onResetTheme: () => void;
  onTestClicker: () => void;
}

const CONDENSED_PRESETS = [
  { id: 'ciel', name: 'Ciel Pastel', bg: '#e0f2fe', accent: 'cyan' },
  { id: 'menthe', name: 'Menthe Pastel', bg: '#dcfce7', accent: 'cyan' },
  { id: 'lavande', name: 'Lavande', bg: '#f3e8ff', accent: 'violet' },
  { id: 'peche', name: 'Pêche Pastel', bg: '#ffe4e6', accent: 'rose' },
  { id: 'perle', name: 'Perle Gris', bg: '#f1f5f9', accent: 'cyan' },
  { id: 'creme', name: 'Crème Soleil', bg: '#fef9c3', accent: 'amber' },
];

const CONDENSED_SWATCHES = [
  '#e0f2fe',
  '#dcfce7',
  '#f3e8ff',
  '#ffe4e6',
  '#f1f5f9',
  '#fef9c3',
  '#ffffff',
];

export const HornSettingsModal: React.FC<HornSettingsModalProps> = ({
  isOpen,
  onClose,
  lang,
  onSelectLang,
  volume,
  onVolumeChange,
  hapticsEnabled,
  onToggleHaptics,
  nightFlash,
  onToggleNightFlash,
  allKeysMode,
  onToggleAllKeys,
  pocketLock,
  onTogglePocketLock,
  keepScreenAwake,
  onToggleWakeLock,
  shakeToHonk,
  onToggleShake,
  activeSound,
  onUploadSound,
  onDeleteActiveSound,
  onToggleLoop,
  theme,
  onUpdateTheme,
  onResetTheme,
  onTestClicker,
}) => {
  const [remoteState, setRemoteState] = useState<RemoteDeviceState>(() => remoteBle.getState());
  const [isLearningKey, setIsLearningKey] = useState(false);
  const [learnedKey, setLearnedKey] = useState<string | null>(() => remoteBle.getCustomTriggerKey());
  const [shakeDetectedLive, setShakeDetectedLive] = useState(false);

  const soundInputRef = useRef<HTMLInputElement | null>(null);
  const wallpaperInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const unsubConn = remoteBle.onConnectionChange((s) => setRemoteState({ ...s }));
    return () => unsubConn();
  }, []);

  // Motion sensor tester
  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const x = acc.x || 0, y = acc.y || 0, z = acc.z || 0;
      const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
      lastX = x; lastY = y; lastZ = z;
      if (delta > 14) {
        setShakeDetectedLive(true);
        setTimeout(() => setShakeDetectedLive(false), 500);
      }
    };
    window.addEventListener('devicemotion', handleMotion, { passive: true });
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, []);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  const handleStartLearnKey = () => {
    setIsLearningKey(true);
    remoteBle.setListeningForLearnKey((key) => {
      setLearnedKey(key);
      setIsLearningKey(false);
    });
  };

  const handleResetKey = () => {
    remoteBle.setCustomTriggerKey(null);
    setLearnedKey(null);
  };

  const handleWallpaperUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      onUpdateTheme({ bgImageUrl: dataUrl });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      {/* Modal Dialog with global theme background support & pale bubble cards */}
      <div
        className="relative w-full max-w-md border border-slate-200/90 rounded-3xl text-slate-900 shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: theme.bgColor || '#f1f5f9',
        }}
      >
        {/* Optional Custom User Background Image inside Modal */}
        {theme.bgImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-300 opacity-15 pointer-events-none"
            style={{ backgroundImage: `url(${theme.bgImageUrl})` }}
          />
        )}

        {/* Hidden inputs */}
        <input
          ref={soundInputRef}
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.webm,.flac"
          onChange={onUploadSound}
          className="hidden"
        />
        <input
          ref={wallpaperInputRef}
          type="file"
          accept="image/*"
          onChange={handleWallpaperUpload}
          className="hidden"
        />

        {/* Clean Professional Header (remove10 (X) close button removed cleanly) */}
        <div className="relative z-10 flex items-center justify-between px-4 sm:px-5 py-3 bg-white/90 backdrop-blur-md border-b border-slate-200/90 shrink-0">
          <div className="flex items-center gap-3">
            {/* Standard Android APK Application Icon (Matching w-14 h-14 sm:w-16 sm:h-16 squircle from /logo.png) */}
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#FBF3E4] shadow-sm border border-amber-200/80 shrink-0 flex items-center justify-center">
              <img
                src="/logo.png"
                alt="GyroRyder App Icon"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900 tracking-tight leading-tight font-sans">
                GyroRyder Studio
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                {t('studio_subtitle')}
              </p>
            </div>
          </div>

          <div className="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full shadow-sm">
            ⚙️ Paramètres
          </div>
        </div>

        {/* Continuous Professional Vertical Flow with Pale Bubbles & Visible Fonts */}
        <div className="relative z-10 flex-1 overflow-y-auto space-y-3.5 p-3 sm:p-4 text-xs overscroll-contain">
          {/* =========================================================================
              SECTION 1: TON SON (PALE BUBBLE CARD WITH DARK READABLE FONTS)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm">
                  <Music className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-xs text-slate-900">
                    {t('your_sound')}
                  </h3>
                  <p className="text-[10.5px] text-slate-500 font-medium">
                    {t('active_horn_sound_title')}
                  </p>
                </div>
              </div>

              <button
                onClick={() => soundInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{activeSound ? t('change_sound') : t('choose_sound_file')}</span>
              </button>
            </div>

            {/* Single Chosen Sound Card (No History Grid) */}
            {activeSound ? (
              <div className="p-3 rounded-2xl bg-sky-50/70 border border-sky-200 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <FileAudio className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-slate-900 truncate">
                      {activeSound.name}
                    </div>
                    <div className="text-[10px] text-slate-600 font-semibold flex items-center gap-2 mt-0.5">
                      <span>{activeSound.loopOnHold ? t('loop_mode_continuous') : t('one_time_mode')}</span>
                      <span>•</span>
                      <span className="text-sky-700 font-bold">{t('active_status')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={onToggleLoop}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      activeSound.loopOnHold
                        ? 'bg-sky-500 text-white font-black shadow-sm'
                        : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                    title="Activer ou désactiver la boucle"
                  >
                    <Repeat className="w-3 h-3" />
                    <span>{activeSound.loopOnHold ? t('loop') : t('one_shot')}</span>
                  </button>

                  <button
                    onClick={onDeleteActiveSound}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 transition-all cursor-pointer shadow-sm"
                    title={t('delete_sound')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => soundInputRef.current?.click()}
                className="p-3.5 bg-slate-50 border border-dashed border-slate-300 rounded-2xl text-center cursor-pointer hover:bg-slate-100 transition-colors"
              >
                <p className="text-xs text-sky-700 font-black mb-0.5">
                  {t('default_horn_active')}
                </p>
                <p className="text-[10px] text-slate-500 font-medium">
                  {t('tap_to_upload_sound')}
                </p>
              </div>
            )}
          </div>

          {/* =========================================================================
              SECTION 2: COMMANDES DE CONDUITE (PALE BUBBLES WITH CONTRASTED TEXT)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm">
                <SlidersHorizontal className="w-4 h-4" />
              </div>
              <h3 className="font-black text-xs text-slate-900">
                {t('controls_title')}
              </h3>
            </div>

            {/* Volume Outdoor Boost Slider */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  {volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-rose-500" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-sky-600" />
                  )}
                  <span>{t('volume_gain')}</span>
                </div>
                <span className="font-mono font-bold text-sky-700 text-xs bg-white px-2 py-0.5 rounded-full border border-slate-200 shadow-sm">
                  {Math.round(volume * 100)}%
                </span>
              </div>
              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="range"
                  min="0.2"
                  max="2.5"
                  step="0.05"
                  value={volume}
                  onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                  className="flex-1 accent-sky-500 cursor-pointer h-2 bg-slate-200 rounded-full"
                />
                <button
                  onClick={() => onVolumeChange(1.0)}
                  className="px-2.5 py-0.5 rounded-full bg-white hover:bg-slate-100 text-[10px] font-bold text-slate-700 border border-slate-200 shadow-sm cursor-pointer"
                >
                  100%
                </button>
                <button
                  onClick={() => onVolumeChange(2.2)}
                  className="px-2.5 py-0.5 rounded-full bg-sky-500 hover:bg-sky-600 text-[10px] font-bold text-white shadow-sm cursor-pointer"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Switches with Pale Bubble Styling and Dark Visible Fonts */}
            <div className="space-y-1.5">
              {/* Vibration */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('vibration_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('vibration_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleHaptics}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    hapticsEnabled ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Flash de nuit */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('night_flash_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('night_flash_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleNightFlash}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    nightFlash ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      nightFlash ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toutes les touches */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('all_keys_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('all_keys_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleAllKeys}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    allKeysMode ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      allKeysMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Verrou du pad */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('pocket_lock_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('pocket_lock_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePocketLock}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    pocketLock ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      pocketLock ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Écran allumé */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('screen_awake_label')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('screen_awake_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleWakeLock}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    keepScreenAwake ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      keepScreenAwake ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Secouer pour klaxonner */}
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                <div className="pr-2">
                  <div className="font-bold text-xs text-slate-900">
                    {t('settings_shake')}
                  </div>
                  <div className="text-[10px] text-slate-500 font-medium">
                    {t('settings_shake_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleShake}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    shakeToHonk ? 'bg-sky-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      shakeToHonk ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Live Shake Sensor Indicator */}
            {shakeToHonk && (
              <div
                className={`p-2.5 rounded-2xl border text-center transition-all ${
                  shakeDetectedLive
                    ? 'bg-sky-100 border-sky-300 text-sky-800 font-black animate-pulse'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="text-[10.5px] font-bold">
                  {shakeDetectedLive ? `⚡ ${t('shake_detected')}` : `📱 ${t('shake_idle')}`}
                </div>
              </div>
            )}
          </div>

          {/* =========================================================================
              SECTION 3: BOUTON À DISTANCE (REMOTE SETUP)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm">
                  <Radio className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-xs text-slate-900">
                    {t('remote_card_title')}
                  </h3>
                  <p className="text-[10.5px] text-slate-500 font-medium">
                    {t('remote_card_desc')}
                  </p>
                </div>
              </div>

              <span
                className={`text-[10px] font-bold px-3 py-0.5 rounded-full border shadow-sm ${
                  remoteState.connected
                    ? 'bg-sky-50 text-sky-700 border-sky-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200'
                }`}
              >
                {remoteState.connected ? t('remote_connected') : t('standby')}
              </span>
            </div>

            {/* Key Assignment Card */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-500 uppercase font-bold">
                  {t('assigned_key_label')}
                </div>
                <div className="font-mono font-bold text-xs text-sky-700 truncate mt-0.5">
                  {learnedKey
                    ? `Key: "${learnedKey}"`
                    : allKeysMode
                    ? t('all_keys_active')
                    : t('default_keys')}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleStartLearnKey}
                  className={`px-3 py-1.5 rounded-xl text-[10.5px] font-bold transition-all cursor-pointer shadow-sm ${
                    isLearningKey
                      ? 'bg-amber-400 text-slate-950 animate-pulse'
                      : 'bg-white hover:bg-slate-100 text-slate-800 border border-slate-200'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 inline mr-1 text-sky-600" />
                  <span>{isLearningKey ? t('press_to_learn') : t('assign_btn')}</span>
                </button>

                {learnedKey && (
                  <button
                    onClick={handleResetKey}
                    className="p-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 cursor-pointer shadow-sm"
                    title={t('reset_key')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={onTestClicker}
                  className="px-3 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-black text-[10.5px] transition-transform active:scale-95 cursor-pointer shadow-sm"
                >
                  {t('test_btn')}
                </button>
              </div>
            </div>

            {/* Quick 3-Step Guide */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[10px] text-slate-600 space-y-1">
              <p className="font-bold text-sky-800 text-[10.5px]">
                ⚡ {t('mounting_guide')}:
              </p>
              <ol className="list-decimal list-inside space-y-0.5 leading-relaxed pl-1 text-slate-600">
                <li>{t('guide_step_1')}</li>
                <li>{t('guide_step_2')}</li>
                <li>{t('guide_step_3')}</li>
              </ol>
            </div>
          </div>

          {/* =========================================================================
              SECTION 4: THÈMES & COULEURS PASTEL (GLOBAL CLAIR & PASTEL)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm">
                  <Palette className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-xs text-slate-900">
                    {t('section_theme')} (Clair & Pastel)
                  </h3>
                  <p className="text-[10px] text-slate-500">
                    S'applique à toutes les fenêtres de l'application
                  </p>
                </div>
              </div>

              <button
                onClick={onResetTheme}
                className="text-[10.5px] text-sky-700 font-bold hover:underline cursor-pointer"
              >
                {t('reset_key')}
              </button>
            </div>

            {/* Pastel Presets Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CONDENSED_PRESETS.map((p) => {
                const isSelected = theme.bgColor === p.bg;
                return (
                  <button
                    key={p.id}
                    onClick={() => onUpdateTheme({ bgColor: p.bg, accentColor: p.accent as any })}
                    style={{ backgroundColor: p.bg }}
                    className={`py-2 px-2.5 rounded-2xl text-left border flex items-center justify-between text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm ${
                      isSelected
                        ? 'border-sky-500 ring-2 ring-sky-400 text-slate-900'
                        : 'border-slate-200/90 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span className="truncate">{p.name}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-sky-600 shrink-0 ml-1" />}
                  </button>
                );
              })}
            </div>

            {/* Pastel Swatches & Wallpaper Button */}
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                {CONDENSED_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => onUpdateTheme({ bgColor: hex })}
                    style={{ backgroundColor: hex }}
                    className={`w-6 h-6 rounded-full border transition-transform cursor-pointer shadow-sm ${
                      theme.bgColor === hex
                        ? 'border-sky-500 scale-110 ring-2 ring-sky-300'
                        : 'border-slate-300'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => wallpaperInputRef.current?.click()}
                className="px-3 py-1 rounded-xl bg-white hover:bg-slate-50 text-[10.5px] font-bold text-slate-700 border border-slate-200 active:scale-95 transition-transform cursor-pointer shadow-sm"
              >
                + Photo de fond
              </button>
            </div>
          </div>

          {/* =========================================================================
              SECTION 5: LANGUE (MULTILINGUE AVEC BULLES PÂLES & FONTS VISIBLES)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-2.5 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center shadow-sm">
                <Globe className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-xs text-slate-900">
                  {t('section_language')}
                </h3>
                <p className="text-[10px] text-slate-500">
                  Traduction instantanée de tous les menus
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {SUPPORTED_LANGUAGES.map((item) => {
                const isSelected = item.code === lang;
                return (
                  <button
                    key={item.code}
                    onClick={() => onSelectLang(item.code)}
                    className={`py-1.5 px-2.5 rounded-xl text-left border flex items-center gap-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50 text-sky-900 shadow-sm ring-1 ring-sky-400'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.flag}</span>
                    <span className="truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* =========================================================================
              SECTION 6: À PROPOS & CRÉDITS (PALE BUBBLE, BENOÎT DUMONT, NO AI MENTION)
              ========================================================================= */}
          <div className="p-4 bg-white/95 border border-slate-200/90 rounded-3xl space-y-3.5 shadow-sm">
            {/* Top Logo and App title */}
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#FBF3E4] shadow-sm border border-amber-200/80 shrink-0 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="GyroRyder Logo"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <h3 className="font-black text-sm sm:text-base text-slate-900 tracking-wide">
                  GyroRyder
                </h3>
                <p className="text-[11px] text-slate-500 font-semibold">
                  {t('app_subtitle')}
                </p>
              </div>
            </div>

            {/* Dedicated Benoît Dumont card placed inside pale bubble with visible dark fonts */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col items-center text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-sky-100 border border-sky-200 text-sky-800 text-[10px] font-extrabold shadow-sm">
                <span>⚜️ Québec</span>
                <span>•</span>
                <span>{t('rider_credit_badge')}</span>
              </div>
              <div className="text-base font-black text-slate-900 mt-1">
                Benoît Dumont
              </div>
              <p className="text-[11px] text-slate-600 font-medium max-w-sm leading-relaxed px-1">
                {t('rider_credit_sub')}
              </p>
            </div>

            {/* Detailed Description */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-700 leading-relaxed font-medium space-y-1">
              <p>{t('app_description_detailed')}</p>
              <p className="text-slate-500 text-[10px]">{t('app_vision_note')}</p>
            </div>

            {/* Feature Badges (remove9: AVEC L'AIDE DE L'IA is completely removed) */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[9.5px] font-black text-slate-700 pt-0.5">
              <span className="bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full shadow-sm">
                SANS PUBLICITÉ
              </span>
              <span className="bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full shadow-sm">
                SANS COMPTE
              </span>
              <span className="bg-sky-50 border border-sky-200 text-sky-800 px-2.5 py-0.5 rounded-full shadow-sm">
                100% GRATUIT
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer with Single Clean "Terminé" Button */}
        <div className="relative z-10 px-4 sm:px-6 py-3 bg-white/90 backdrop-blur-md border-t border-slate-200/90 flex items-center justify-between shrink-0">
          <span className="text-[10.5px] text-slate-500 font-semibold">
            GyroRyder v1.0 • <span className="text-slate-800 font-bold">Benoît Dumont</span>
          </span>
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs shadow-md active:scale-95 transition-all cursor-pointer"
          >
            {t('done')}
          </button>
        </div>
      </div>
    </div>
  );
};
