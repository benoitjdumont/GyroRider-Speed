/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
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
  Sparkles,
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
  { id: 'clean', name: 'Clean', bg: '#f1f5f9', accent: 'emerald' },
  { id: 'midnight', name: 'Minuit', bg: '#131622', accent: 'amber' },
  { id: 'cyber', name: 'Cyber', bg: '#0b1329', accent: 'cyan' },
  { id: 'sunset', name: 'Sunset', bg: '#251322', accent: 'rose' },
  { id: 'forest', name: 'Forêt', bg: '#0f231c', accent: 'emerald' },
  { id: 'stealth', name: 'Furtif', bg: '#090a0f', accent: 'violet' },
];

const CONDENSED_SWATCHES = [
  '#f1f5f9',
  '#131622',
  '#0b1329',
  '#251322',
  '#0f231c',
  '#1e1b4b',
  '#090a0f',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-150">
      {/* Modal Dialog with global theme background support */}
      <div
        className="relative w-full max-w-xl backdrop-blur-2xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: theme.bgColor && theme.bgColor !== '#f1f5f9' ? `${theme.bgColor}f0` : 'rgba(19, 22, 34, 0.96)',
        }}
      >
        {/* Optional Custom User Background Image inside Modal */}
        {theme.bgImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-300 opacity-20 pointer-events-none"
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

        {/* Clean Professional Header */}
        <div className="relative z-10 flex items-center justify-between px-5 py-3.5 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            {/* Standard Android APK Application Icon (Squircle shape from /logo.png) */}
            <div className="relative w-10 h-10 rounded-2xl overflow-hidden bg-white/10 shadow-sm border border-white/20 shrink-0 p-0.5">
              <img
                src="/logo.png"
                alt="GyroRyder App Icon"
                className="w-full h-full object-contain"
              />
            </div>

            <div>
              <h2 className="text-base font-black text-white tracking-tight leading-tight font-sans">
                GyroRyder Studio
              </h2>
              <p className="text-[10.5px] text-slate-300 font-medium">
                {t('studio_subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-transform active:scale-90 cursor-pointer shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Continuous Professional Vertical Flow (All sections one after the other, NO share option) */}
        <div className="relative z-10 flex-1 overflow-y-auto space-y-4 p-4 text-xs overscroll-contain">
          {/* =========================================================================
              SECTION 1: TON SON (SHOWS ONLY CHOSEN SOUND, NO HISTORY LIST)
              ========================================================================= */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-purple-300/20 text-purple-300 flex items-center justify-center">
                  <Music className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">
                    {t('your_sound')}
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    {t('active_horn_sound_title')}
                  </p>
                </div>
              </div>

              <button
                onClick={() => soundInputRef.current?.click()}
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 text-[10.5px] font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-slate-950" />
                <span>{activeSound ? t('change_sound') : t('choose_sound_file')}</span>
              </button>
            </div>

            {/* Single Chosen Sound Card (No History Grid) */}
            {activeSound ? (
              <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-950/50 to-slate-900 border border-purple-300/40 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-purple-300/20 text-purple-300 flex items-center justify-center shrink-0">
                    <FileAudio className="w-4 h-4 text-purple-300" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-white truncate">
                      {activeSound.name}
                    </div>
                    <div className="text-[10px] text-purple-200/80 font-medium flex items-center gap-2">
                      <span>{activeSound.loopOnHold ? t('loop_mode_continuous') : t('one_time_mode')}</span>
                      <span>•</span>
                      <span className="text-emerald-300 font-bold">{t('active_status')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={onToggleLoop}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                      activeSound.loopOnHold
                        ? 'bg-purple-300 text-purple-950 font-black'
                        : 'bg-white/10 text-slate-300 hover:bg-white/15'
                    }`}
                    title="Activer ou désactiver la boucle"
                  >
                    <Repeat className="w-3 h-3" />
                    <span>{activeSound.loopOnHold ? t('loop') : t('one_shot')}</span>
                  </button>

                  <button
                    onClick={onDeleteActiveSound}
                    className="p-1.5 rounded-xl bg-rose-500/80 hover:bg-rose-500 text-white transition-all cursor-pointer"
                    title={t('delete_sound')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => soundInputRef.current?.click()}
                className="p-3.5 bg-white/5 border border-dashed border-white/20 rounded-2xl text-center cursor-pointer hover:bg-white/10 transition-colors"
              >
                <p className="text-xs text-emerald-300 font-bold mb-0.5">
                  {t('default_horn_active')}
                </p>
                <p className="text-[10px] text-slate-300">
                  {t('tap_to_upload_sound')}
                </p>
              </div>
            )}
          </div>

          {/* =========================================================================
              SECTION 2: COMMANDES DE CONDUITE (CONTROLS)
              ========================================================================= */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-amber-300/20 text-amber-300 flex items-center justify-center">
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </div>
              <h3 className="font-bold text-xs text-white">
                {t('controls_title')}
              </h3>
            </div>

            {/* Volume Outdoor Boost Slider */}
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-200">
                  {volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-rose-300" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                  )}
                  <span>{t('volume_gain')}</span>
                </div>
                <span className="font-mono font-bold text-amber-200 text-xs bg-white/10 px-2 py-0.5 rounded-full border border-white/15">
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
                  className="flex-1 accent-amber-300 cursor-pointer h-2 bg-white/10 rounded-full"
                />
                <button
                  onClick={() => onVolumeChange(1.0)}
                  className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/15 text-[9.5px] font-bold text-slate-200 cursor-pointer"
                >
                  100%
                </button>
                <button
                  onClick={() => onVolumeChange(2.2)}
                  className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-200 to-rose-200 text-[9.5px] font-bold text-slate-950 cursor-pointer"
                >
                  MAX
                </button>
              </div>
            </div>

            {/* Switches */}
            <div className="space-y-1.5">
              {/* Vibration */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('vibration_label')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('vibration_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleHaptics}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    hapticsEnabled ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      hapticsEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Flash de nuit */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('night_flash_label')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('night_flash_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleNightFlash}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    nightFlash ? 'bg-amber-300' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      nightFlash ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toutes les touches */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('all_keys_label')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('all_keys_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleAllKeys}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    allKeysMode ? 'bg-amber-300' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      allKeysMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Verrou du pad */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('pocket_lock_label')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('pocket_lock_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTogglePocketLock}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    pocketLock ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      pocketLock ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Écran allumé */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('screen_awake_label')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('screen_awake_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleWakeLock}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    keepScreenAwake ? 'bg-emerald-400' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      keepScreenAwake ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Secouer pour klaxonner */}
              <div className="flex items-center justify-between p-2 rounded-2xl bg-white/5 border border-white/10">
                <div className="pr-2">
                  <div className="font-bold text-xs text-white">
                    {t('settings_shake')}
                  </div>
                  <div className="text-[10px] text-slate-300">
                    {t('settings_shake_desc')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleShake}
                  className={`w-11 h-6 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    shakeToHonk ? 'bg-amber-300' : 'bg-slate-700'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-slate-950 transition-transform ${
                      shakeToHonk ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Live Shake Sensor Indicator */}
            {shakeToHonk && (
              <div
                className={`p-2 rounded-2xl border text-center transition-all ${
                  shakeDetectedLive
                    ? 'bg-amber-400/30 border-amber-300 text-amber-200 font-black animate-pulse'
                    : 'bg-white/5 border-white/10 text-slate-400'
                }`}
              >
                <div className="text-[10px] font-bold">
                  {shakeDetectedLive ? `⚡ ${t('shake_detected')}` : `📱 ${t('shake_idle')}`}
                </div>
              </div>
            )}
          </div>

          {/* =========================================================================
              SECTION 3: BOUTON À DISTANCE (REMOTE SETUP)
              ========================================================================= */}
          <div className="p-4 bg-white/5 border border-white/10 rounded-3xl space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-cyan-300/20 text-cyan-300 flex items-center justify-center">
                  <Radio className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">
                    {t('remote_card_title')}
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    {t('remote_card_desc')}
                  </p>
                </div>
              </div>

              <span
                className={`text-[9.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                  remoteState.connected
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                    : 'bg-white/10 text-slate-300 border-white/15'
                }`}
              >
                {remoteState.connected ? t('remote_connected') : t('standby')}
              </span>
            </div>

            {/* Key Assignment Card */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 uppercase font-semibold">
                  {t('assigned_key_label')}
                </div>
                <div className="font-mono font-bold text-xs text-cyan-300 truncate mt-0.5">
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
                  className={`px-3 py-1.5 rounded-xl text-[10.5px] font-bold transition-all cursor-pointer ${
                    isLearningKey
                      ? 'bg-amber-300 text-slate-950 animate-pulse'
                      : 'bg-white/15 hover:bg-white/20 text-white'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 inline mr-1" />
                  <span>{isLearningKey ? t('press_to_learn') : t('assign_btn')}</span>
                </button>

                {learnedKey && (
                  <button
                    onClick={handleResetKey}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-slate-300 cursor-pointer"
                    title={t('reset_key')}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  onClick={onTestClicker}
                  className="px-3 py-1.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-[10.5px] transition-transform active:scale-95 cursor-pointer shadow-sm"
                >
                  {t('test_btn')}
                </button>
              </div>
            </div>

            {/* Quick 3-Step Guide */}
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-[10px] text-slate-300 space-y-1">
              <p className="font-bold text-amber-200 text-[10.5px]">
                ⚡ {t('mounting_guide')}:
              </p>
              <ol className="list-decimal list-inside space-y-0.5 leading-relaxed pl-1 text-slate-300">
                <li>{t('guide_step_1')}</li>
                <li>{t('guide_step_2')}</li>
                <li>{t('guide_step_3')}</li>
              </ol>
            </div>
          </div>

          {/* =========================================================================
              SECTION 4: THÈMES & COULEURS (CONDENSED & GLOBAL)
              ========================================================================= */}
          <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2.5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-rose-300/20 text-rose-300 flex items-center justify-center">
                  <Palette className="w-3.5 h-3.5" />
                </div>
                <h3 className="font-bold text-xs text-white">
                  {t('section_theme')}
                </h3>
              </div>

              <button
                onClick={onResetTheme}
                className="text-[10px] text-slate-400 hover:text-slate-200 underline cursor-pointer"
              >
                {t('reset_key')}
              </button>
            </div>

            {/* Condensed Theme Presets Row */}
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {CONDENSED_PRESETS.map((p) => {
                const isSelected = theme.bgColor === p.bg && theme.accentColor === p.accent;
                return (
                  <button
                    key={p.id}
                    onClick={() => onUpdateTheme({ bgColor: p.bg, accentColor: p.accent as any })}
                    className={`py-1.5 px-1 rounded-xl text-center border text-[10px] font-bold transition-transform active:scale-95 cursor-pointer truncate ${
                      isSelected
                        ? 'border-emerald-300 bg-white/15 text-white ring-1 ring-emerald-300'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>

            {/* Condensed Swatches & Accent selection strip */}
            <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                {CONDENSED_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    onClick={() => onUpdateTheme({ bgColor: hex })}
                    style={{ backgroundColor: hex }}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      theme.bgColor === hex ? 'border-emerald-300 scale-110 ring-2 ring-white/50' : 'border-white/20'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => wallpaperInputRef.current?.click()}
                className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-[10px] font-bold text-slate-200 border border-white/10 active:scale-95 transition-transform cursor-pointer"
              >
                + Photo fond
              </button>
            </div>
          </div>

          {/* =========================================================================
              SECTION 5: LANGUE (COMPACT GRID)
              ========================================================================= */}
          <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl space-y-2 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-emerald-300/20 text-emerald-300 flex items-center justify-center">
                <Globe className="w-3.5 h-3.5" />
              </div>
              <h3 className="font-bold text-xs text-white">
                {t('section_language')}
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
              {SUPPORTED_LANGUAGES.map((item) => {
                const isSelected = item.code === lang;
                return (
                  <button
                    key={item.code}
                    onClick={() => onSelectLang(item.code)}
                    className={`py-1.5 px-2 rounded-xl text-left border flex items-center gap-1.5 text-[10.5px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-300 bg-emerald-400/20 text-emerald-200 shadow-sm'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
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
              SECTION 6: À PROPOS & CRÉDITS (BENOÎT DUMONT PROMINENTLY HONORED INSIDE BUBBLE)
              ========================================================================= */}
          <div className="p-4 bg-gradient-to-br from-slate-900 via-slate-950 to-black border border-white/15 rounded-3xl space-y-3.5 shadow-md">
            {/* Top Logo and App title */}
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-2xl overflow-hidden bg-white/10 shadow-sm border border-white/20 p-1 shrink-0">
                <img
                  src="/logo.png"
                  alt="GyroRyder Logo"
                  className="w-full h-full object-contain"
                />
              </div>

              <div>
                <h3 className="font-black text-sm text-white tracking-wide">
                  GyroRyder
                </h3>
                <p className="text-[10.5px] text-slate-300 font-medium">
                  {t('app_subtitle')}
                </p>
              </div>
            </div>

            {/* Dedicated Benoît Dumont card placed comfortably lower inside the bubble */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-400/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
                <span>⚜️ Québec</span>
                <span>•</span>
                <span>{t('rider_credit_badge')}</span>
              </div>
              <div className="text-sm font-black text-white mt-1">
                Benoît Dumont
              </div>
              <p className="text-[10.5px] text-slate-300 font-medium max-w-sm leading-relaxed px-1">
                {t('rider_credit_sub')}
              </p>
            </div>

            {/* Detailed Description */}
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-[10.5px] text-slate-200 leading-relaxed font-medium space-y-1">
              <p>{t('app_description_detailed')}</p>
              <p className="text-slate-400 text-[10px]">{t('app_vision_note')}</p>
            </div>

            {/* Feature Badges */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-[9px] font-bold text-slate-300 pt-0.5">
              <span className="bg-white/10 border border-white/10 px-2 py-0.5 rounded-full">
                SANS PUBLICITÉ
              </span>
              <span className="bg-white/10 border border-white/10 px-2 py-0.5 rounded-full">
                SANS COMPTE
              </span>
              <span className="bg-white/10 border border-white/10 px-2 py-0.5 rounded-full">
                100% GRATUIT
              </span>
              <span className="bg-white/10 border border-white/10 px-2 py-0.5 rounded-full text-emerald-300">
                AVEC L'AIDE DE L'IA
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="relative z-10 px-5 py-3 bg-white/5 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-400 font-medium">
            GyroRyder v1.0 • <span className="text-slate-300 font-semibold">Benoît Dumont</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-transform active:scale-95 cursor-pointer shadow-sm"
          >
            {t('done')}
          </button>
        </div>
      </div>
    </div>
  );
};
