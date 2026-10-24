/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Upload,
  Plus,
  Volume2,
  VolumeX,
  FileAudio,
  Repeat,
  Trash2,
  Check,
  Lock,
  Unlock,
  Zap,
  Moon,
  Sparkles,
  KeyRound,
  Vibrate,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { UploadedSound, AppThemeConfig, LanguageCode } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { getInitialLanguage, translate } from '../utils/i18n';
import { remoteBle, RemoteDeviceState } from '../utils/remoteBleService';
import { SoundVisualizer } from './SoundVisualizer';
import { HornSettingsModal } from './HornSettingsModal';
import { AboutModal } from './AboutModal';
import { ShareModal } from './ShareModal';
import { BluetoothRemoteModal } from './BluetoothRemoteModal';

export const RideHornDashboard: React.FC = () => {
  // Multilingual state
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isRemoteModalOpen, setIsRemoteModalOpen] = useState(false);

  // Background Theme configuration
  const [theme, setTheme] = useState<AppThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_theme');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      bgColor: '#131622',
      bgImageUrl: undefined,
      bgDim: 0.35,
      accentColor: 'amber',
    };
  });

  // User-Uploaded Custom Sounds list
  const [uploadedSounds, setUploadedSounds] = useState<UploadedSound[]>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_user_sounds');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Active Selected Sound ID
  const [activeSoundId, setActiveSoundId] = useState<string | null>(() => {
    try {
      const savedId = localStorage.getItem('ridehorn_active_sound_id');
      if (savedId) return savedId;
    } catch {
      // fallback
    }
    return null;
  });

  // Main Page Volume Slider (Outdoor boost up to 250%)
  const [volume, setVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_volume');
      if (saved) return parseFloat(saved);
    } catch {
      // fallback
    }
    return 1.4;
  });

  // Controls State matching Image 2
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_haptics');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const [nightFlash, setNightFlash] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_night_flash');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const [allKeysMode, setAllKeysMode] = useState<boolean>(() => remoteBle.getAllKeysMode());

  const [pocketLock, setPocketLock] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_pocket_lock');
      return saved !== null ? saved === 'true' : false;
    } catch {
      return false;
    }
  });

  const [keepScreenAwake, setKeepScreenAwake] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_wakelock');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const [shakeToHonk, setShakeToHonk] = useState<boolean>(false);
  const [tapScreenMode, setTapScreenMode] = useState<boolean>(false);
  const [isLearningKey, setIsLearningKey] = useState<boolean>(false);
  const [learnedKey, setLearnedKey] = useState<string | null>(() => remoteBle.getCustomTriggerKey());
  const [lockedPadNotice, setLockedPadNotice] = useState<boolean>(false);

  const wakeLockRef = useRef<any>(null);

  // Bluetooth remote connection state
  const [remoteState, setRemoteState] = useState<RemoteDeviceState>(() => remoteBle.getState());

  // Visual Blasting States
  const [isHonking, setIsHonking] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isHoldingRef = useRef(false);
  const hapticIntervalRef = useRef<number | null>(null);

  const t = (key: string) => translate(lang, key);

  // Active sound object
  const activeSound = uploadedSounds.find((s) => s.id === activeSoundId) || uploadedSounds[0] || null;

  // Sync active sound ID if list updates
  useEffect(() => {
    if (!activeSoundId && uploadedSounds.length > 0) {
      setActiveSoundId(uploadedSounds[0].id);
    }
  }, [uploadedSounds, activeSoundId]);

  // Preload active sound
  useEffect(() => {
    if (activeSound) {
      audioEngine.preloadAudio(activeSound.dataUrl, activeSound.dataUrl);
    }
  }, [activeSound]);

  // Remote connection & press listener
  useEffect(() => {
    const unsubConn = remoteBle.onConnectionChange((s) => setRemoteState({ ...s }));
    const unsubPress = () => triggerHonkStart(true);
    const unsubRelease = () => triggerHonkEnd();
    const unsubP = remoteBle.onPress(unsubPress);
    const unsubR = remoteBle.onRelease(unsubRelease);
    return () => {
      unsubConn();
      unsubP();
      unsubR();
    };
  }, [activeSound, volume, hapticsEnabled]);

  // Cleanup haptic interval on unmount
  useEffect(() => {
    return () => {
      if (hapticIntervalRef.current) {
        window.clearInterval(hapticIntervalRef.current);
      }
    };
  }, []);

  // Setup Media Session API
  useEffect(() => {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: t('app_title'),
          artist: activeSound ? activeSound.name : t('no_sound_loaded'),
          album: t('app_subtitle'),
          artwork: [{ src: '/src/assets/images/euc_cartoon_rider_1792785164861.jpg', sizes: '512x512', type: 'image/jpeg' }],
        });

        const triggerAction = () => {
          triggerHonkStart(true);
          setTimeout(triggerHonkEnd, 450);
        };

        navigator.mediaSession.setActionHandler('play', triggerAction);
        navigator.mediaSession.setActionHandler('pause', triggerAction);
        navigator.mediaSession.setActionHandler('nexttrack', triggerAction);
        navigator.mediaSession.setActionHandler('previoustrack', triggerAction);
      } catch {
        // media session fallback
      }
    }
  }, [activeSound, volume, lang]);

  // Screen WakeLock
  useEffect(() => {
    const handleWakeLock = async () => {
      if ('wakeLock' in navigator && keepScreenAwake) {
        try {
          wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        } catch {
          // ignore
        }
      } else if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
        wakeLockRef.current = null;
      }
    };
    handleWakeLock();
    return () => {
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, [keepScreenAwake]);

  // Toggle helpers
  const handleToggleHaptics = () => {
    const next = !hapticsEnabled;
    setHapticsEnabled(next);
    localStorage.setItem('gyroryder_haptics', String(next));
  };

  const handleToggleNightFlash = () => {
    const next = !nightFlash;
    setNightFlash(next);
    localStorage.setItem('gyroryder_night_flash', String(next));
  };

  const handleToggleAllKeys = () => {
    const next = !allKeysMode;
    setAllKeysMode(next);
    remoteBle.setAllKeysMode(next);
  };

  const handleTogglePocketLock = () => {
    const next = !pocketLock;
    setPocketLock(next);
    localStorage.setItem('gyroryder_pocket_lock', String(next));
    if (next) {
      setLockedPadNotice(false);
    }
  };

  const handleToggleWakeLock = () => {
    const next = !keepScreenAwake;
    setKeepScreenAwake(next);
    localStorage.setItem('gyroryder_wakelock', String(next));
  };

  // Save theme
  const handleUpdateTheme = (partial: Partial<AppThemeConfig>) => {
    setTheme((prev) => {
      const updated = { ...prev, ...partial };
      try {
        localStorage.setItem('ridehorn_theme', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const handleResetTheme = () => {
    const defaultTheme: AppThemeConfig = {
      bgColor: '#131622',
      bgImageUrl: undefined,
      bgDim: 0.35,
      accentColor: 'amber',
    };
    setTheme(defaultTheme);
    try {
      localStorage.setItem('ridehorn_theme', JSON.stringify(defaultTheme));
    } catch {
      // ignore
    }
  };

  // Save language
  const handleSelectLang = (newLang: LanguageCode) => {
    setLang(newLang);
    try {
      localStorage.setItem('ridehorn_language', newLang);
    } catch {
      // ignore
    }
  };

  // Main Page Volume Slider Change
  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    audioEngine.setVolume(vol);
    try {
      localStorage.setItem('ridehorn_volume', vol.toString());
    } catch {
      // ignore
    }
  };

  // Sound File Upload
  const handleSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const newSound: UploadedSound = {
        id: `sound_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: cleanName || 'Custom Horn',
        dataUrl,
        sizeBytes: file.size,
        loopOnHold: true,
      };

      const updated = [newSound, ...uploadedSounds];
      setUploadedSounds(updated);
      setActiveSoundId(newSound.id);
      audioEngine.preloadAudio(dataUrl, dataUrl);

      try {
        localStorage.setItem('ridehorn_user_sounds', JSON.stringify(updated));
        localStorage.setItem('ridehorn_active_sound_id', newSound.id);
      } catch {
        // storage fallback
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Delete sound
  const handleDeleteSound = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = uploadedSounds.filter((s) => s.id !== idToDelete);
    setUploadedSounds(updated);
    try {
      localStorage.setItem('ridehorn_user_sounds', JSON.stringify(updated));
    } catch {
      // ignore
    }
    if (activeSoundId === idToDelete) {
      const nextId = updated.length > 0 ? updated[0].id : null;
      setActiveSoundId(nextId);
      if (nextId) localStorage.setItem('ridehorn_active_sound_id', nextId);
      else localStorage.removeItem('ridehorn_active_sound_id');
    }
  };

  // Toggle loop mode
  const handleToggleLoop = (soundId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = uploadedSounds.map((s) => (s.id === soundId ? { ...s, loopOnHold: !s.loopOnHold } : s));
    setUploadedSounds(updated);
    try {
      localStorage.setItem('ridehorn_user_sounds', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Trigger Horn Start (isFromRemote allows triggering even when pad is locked)
  const triggerHonkStart = (isFromRemote: boolean = false) => {
    // If pocket lock is active and trigger comes from touching the screen pad, block it
    if (pocketLock && !isFromRemote) {
      setLockedPadNotice(true);
      setTimeout(() => setLockedPadNotice(false), 2200);
      if (hapticsEnabled && 'vibrate' in navigator) {
        try {
          navigator.vibrate(30);
        } catch {}
      }
      return;
    }

    if (isHoldingRef.current) return;
    isHoldingRef.current = true;
    setIsHonking(true);
    setSparkleKey((k) => k + 1);

    if (activeSound) {
      audioEngine.startSound(activeSound.dataUrl, !!activeSound.loopOnHold, volume);
    } else {
      audioEngine.startSound('', false, volume);
    }

    // Physical Vibration Haptic Feedback Pulse
    if (hapticsEnabled && 'vibrate' in navigator) {
      try {
        navigator.vibrate([60, 30, 80]);

        if (hapticIntervalRef.current) {
          window.clearInterval(hapticIntervalRef.current);
        }
        hapticIntervalRef.current = window.setInterval(() => {
          if (isHoldingRef.current && 'vibrate' in navigator) {
            navigator.vibrate(40);
          }
        }, 180);
      } catch {
        // ignore
      }
    }
  };

  // Trigger Horn End
  const triggerHonkEnd = () => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;

    if (hapticIntervalRef.current) {
      window.clearInterval(hapticIntervalRef.current);
      hapticIntervalRef.current = null;
    }

    if (hapticsEnabled && 'vibrate' in navigator) {
      try {
        navigator.vibrate(25);
      } catch {
        // ignore
      }
    }

    audioEngine.stopSound();
    setTimeout(() => {
      setIsHonking(false);
    }, 120);
  };

  // Learn button listener inline
  const handleStartLearning = () => {
    setIsLearningKey(true);
    remoteBle.setListeningForLearnKey((capturedKey) => {
      setLearnedKey(capturedKey);
      setIsLearningKey(false);
    });
  };

  // Test clicker trigger
  const handleTestClicker = () => {
    triggerHonkStart(true);
    setTimeout(triggerHonkEnd, 450);
  };

  // Accent gradient classes
  const getAccentGradient = () => {
    switch (theme.accentColor) {
      case 'cyan':
        return 'from-cyan-200 via-sky-300 to-indigo-300';
      case 'rose':
        return 'from-rose-300 via-pink-200 to-amber-200';
      case 'emerald':
        return 'from-emerald-300 via-teal-200 to-cyan-200';
      case 'violet':
        return 'from-purple-300 via-indigo-200 to-pink-200';
      case 'amber':
      default:
        return 'from-amber-200 via-rose-200 to-indigo-200';
    }
  };

  return (
    <div
      onClick={(e) => {
        if (tapScreenMode && !(e.target as HTMLElement).closest('button, input, select, a')) {
          triggerHonkStart(false);
          setTimeout(triggerHonkEnd, 380);
        }
      }}
      className={`relative w-full min-h-[100dvh] flex flex-col justify-between overflow-x-hidden text-white select-none transition-colors duration-300 pt-[max(env(safe-area-inset-top),8px)] pb-[max(env(safe-area-inset-bottom),10px)] ${
        tapScreenMode ? 'cursor-pointer' : ''
      }`}
      style={{
        backgroundColor: theme.bgColor || '#131622',
      }}
    >
      {/* Night Flash Fullscreen Strobe Effect */}
      {isHonking && nightFlash && (
        <div className="fixed inset-0 bg-white z-[999] pointer-events-none transition-opacity duration-75 animate-pulse" />
      )}

      {/* Optional Custom User Background Image */}
      {theme.bgImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-300 pointer-events-none"
          style={{ backgroundImage: `url(${theme.bgImageUrl})` }}
        />
      )}

      {/* Background Dimmer Overlay */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          backgroundColor: '#000000',
          opacity: theme.bgImageUrl ? theme.bgDim : 0.0,
        }}
      />

      {/* Hidden sound file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.webm,.flac"
        onChange={handleSoundUpload}
        className="hidden"
      />

      {/* =========================================================================
          TOP BUBBLE (CLEAN, SAFE FROM PHONE OS STATUS BAR)
          - Enlarged cartoon EUC rider logo (bigger)
          - GyroRyder app title
          - NO click handler on the logo (does nothing, no link)
          - REMOVED: PRO FREE badge, filename text, and radio pill
          - Settings gear button on the right
          ========================================================================= */}
      <header className="relative z-10 shrink-0 mx-3 sm:mx-6 mt-1.5 sm:mt-2 px-4 py-2.5 bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl shadow-xl flex items-center justify-between text-white">
        {/* Enlarged Cartoon EUC Rider Logo & GyroRyder Title (No click handler, no link) */}
        <div className="flex items-center gap-3 select-none pointer-events-none">
          <div className="relative shrink-0">
            <img
              src="/src/assets/images/euc_cartoon_rider_1792785164861.jpg"
              alt="GyroRyder Cartoon EUC Rider"
              className="w-13 h-13 sm:w-14 sm:h-14 rounded-full object-cover ring-2 ring-purple-300/40 shadow-md bg-slate-900"
            />
            <span className="absolute -bottom-0.5 -right-0.5 bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 text-[8.5px] font-black px-1.5 py-0.2 rounded-full shadow-sm">
              EUC
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight font-sans">
              GyroRyder
            </h1>
          </div>
        </div>

        {/* Right Header: Single Clean Settings Gear Button */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 flex items-center justify-center shadow-md active:scale-90 transition-transform cursor-pointer"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-5 h-5 text-slate-900" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN STAGE: MATCHING IMAGE 2 TEMPLATE
          Responsive 2-column or clean stacked cards
          ========================================================================= */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col gap-3.5 overflow-y-auto overflow-x-hidden">
        {/* Hero Status Bar matching Image 2 */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h2 className="text-xl sm:text-2xl font-black tracking-wide text-white uppercase drop-shadow-sm">
            {t('ready_to_honk')}
          </h2>

          <div className="flex items-center gap-2">
            {/* PRÊT Pill */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>{t('ready_badge')}</span>
            </span>

            {/* DÉVERROUILLÉ / VERROUILLÉ Pill */}
            <button
              onClick={handleTogglePocketLock}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black border transition-all cursor-pointer shadow-sm ${
                pocketLock
                  ? 'bg-rose-400/20 text-rose-300 border-rose-400/40 hover:bg-rose-400/30'
                  : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
              }`}
              title={t('pocket_lock_desc')}
            >
              {pocketLock ? (
                <>
                  <Lock className="w-3.5 h-3.5 text-rose-300" />
                  <span>{t('locked_badge')}</span>
                </>
              ) : (
                <>
                  <Unlock className="w-3.5 h-3.5 text-slate-300" />
                  <span>{t('unlocked_badge')}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Dashboard Grid Container: 2 Columns on desktop / stacked on mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* LEFT COLUMN: Horn Pad + Ton Son Card (Lg: 6 or 7 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-3.5">
            {/* Center Giant Blast Pad Card */}
            <div className="relative bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl p-5 shadow-xl flex flex-col items-center justify-center min-h-[290px] overflow-hidden">
              {/* Pocket Lock Notice Banner */}
              {lockedPadNotice && (
                <div className="absolute top-3 inset-x-4 z-20 bg-rose-500/90 text-white text-xs font-bold py-1.5 px-3 rounded-2xl text-center shadow-lg animate-bounce">
                  🔒 {t('pad_is_locked_hint')}
                </div>
              )}

              {/* Animated Waves when Blasting */}
              {isHonking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-[min(65vw,260px)] h-[min(65vw,260px)] rounded-full border-4 border-amber-300/60 animate-ping" />
                  <div className="w-[min(80vw,310px)] h-[min(80vw,310px)] rounded-full border-2 border-rose-300/50 animate-ping delay-75" />
                </div>
              )}

              {/* Action Sparkle */}
              {isHonking && (
                <div
                  key={sparkleKey}
                  className="absolute top-4 right-4 bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 font-black text-xs px-3 py-1 rounded-full shadow-md animate-bounce pointer-events-none"
                >
                  ✨ {t('blasting')}
                </div>
              )}

              {/* Giant Circular Horn Pad */}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerHonkStart(false);
                }}
                onPointerUp={(e) => {
                  e.preventDefault();
                  triggerHonkEnd();
                }}
                onPointerLeave={triggerHonkEnd}
                onPointerCancel={triggerHonkEnd}
                onTouchStart={(e) => {
                  e.preventDefault();
                  triggerHonkStart(false);
                }}
                onTouchEnd={(e) => {
                  e.preventDefault();
                  triggerHonkEnd();
                }}
                onTouchCancel={triggerHonkEnd}
                className={`relative w-[min(56vw,220px)] h-[min(56vw,220px)] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer select-none border-4 border-white/60 shadow-[0_12px_40px_rgba(253,186,116,0.3)] active:scale-95 ${
                  isHonking
                    ? 'scale-95 bg-gradient-to-tr from-rose-300 via-amber-200 to-pink-200 ring-8 ring-amber-300/40 text-rose-950 shadow-2xl'
                    : pocketLock
                    ? 'bg-slate-800 text-slate-400 border-white/20'
                    : `bg-gradient-to-tr ${getAccentGradient()} text-slate-900 hover:brightness-105`
                }`}
              >
                {/* Inner Glow Ring */}
                <div className="absolute inset-3 rounded-full border-2 border-white/40 pointer-events-none" />

                {/* Emoji / Icon */}
                <div className="text-5xl sm:text-6xl mb-1 drop-shadow-sm">
                  {pocketLock ? '🔒' : isHonking ? '✨' : '📣'}
                </div>

                {/* Action Text */}
                <span className="text-xl sm:text-2xl font-black tracking-wide uppercase text-slate-900 text-center px-2 leading-tight">
                  {pocketLock ? t('locked_badge') : isHonking ? t('blasting') : t('sound_horn')}
                </span>

                <span className="text-[10px] font-bold bg-white/75 backdrop-blur-sm text-slate-900 px-3 py-0.5 rounded-full mt-1 border border-white/50 shadow-sm">
                  {pocketLock ? t('pad_is_locked_hint') : t('press_pad_hint')}
                </span>
              </button>

              {/* Sound visualizer preview underneath pad */}
              <div className="w-full mt-4">
                <SoundVisualizer isHonking={isHonking} lang={lang} />
              </div>
            </div>

            {/* "Ton son" Card matching Image 2 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-black text-white tracking-wide">
                    {t('your_sound')}
                  </h3>
                  <p className="text-[11px] text-slate-300 font-medium">
                    {activeSound ? activeSound.name : t('no_sound_loaded')}
                  </p>
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold text-amber-200 border border-white/15 flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t('choose_sound_file')}</span>
                </button>
              </div>

              {/* Up to 3 Sounds in Quick Arsenal */}
              {uploadedSounds.length === 0 ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="p-3 bg-white/5 border border-dashed border-white/20 rounded-2xl text-center cursor-pointer hover:bg-white/10 transition-colors"
                >
                  <p className="text-xs text-purple-200 font-bold mb-0.5">
                    {t('upload_prompt_title')}
                  </p>
                  <p className="text-[10.5px] text-slate-300">
                    {t('upload_prompt_desc')}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {uploadedSounds.slice(0, 3).map((sound) => {
                    const isSelected = sound.id === (activeSound?.id || '');
                    return (
                      <div
                        key={sound.id}
                        onClick={() => {
                          setActiveSoundId(sound.id);
                          localStorage.setItem('ridehorn_active_sound_id', sound.id);
                        }}
                        className={`relative flex flex-col justify-between p-2 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-purple-100 text-purple-950 border-purple-300 shadow-md font-bold'
                            : 'bg-white/5 text-slate-200 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <FileAudio className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-purple-950' : 'text-purple-300'}`} />
                          <div className="flex items-center gap-1">
                            <button
                              onClick={(e) => handleToggleLoop(sound.id, e)}
                              className={`p-1 rounded-full text-[8px] cursor-pointer transition-colors ${
                                sound.loopOnHold
                                  ? 'bg-purple-300 text-purple-950'
                                  : 'bg-white/10 text-slate-300'
                              }`}
                              title={t('loop_on_hold')}
                            >
                              <Repeat className="w-2.5 h-2.5" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteSound(sound.id, e)}
                              className="p-1 rounded-full bg-rose-400/80 hover:bg-rose-400 text-white text-[8px] cursor-pointer"
                              title={t('delete_sound')}
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>

                        <div className="font-bold text-[11px] truncate leading-tight">
                          {sound.name}
                        </div>

                        <div className="flex items-center justify-between text-[8.5px] mt-1 pt-0.5">
                          <span className={isSelected ? 'text-purple-900 font-medium' : 'text-slate-400'}>
                            {sound.loopOnHold ? t('loop') : t('one_shot')}
                          </span>
                          {isSelected && (
                            <span className="bg-purple-950 text-purple-200 px-1.5 py-0.2 rounded-full font-black text-[7.5px]">
                              {t('active')}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Controls Card + Bouton à distance Card (Lg: 6 cols) */}
          <div className="lg:col-span-6 flex flex-col gap-3.5">
            {/* "Contrôles" Card matching Image 2 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3.5">
              <h3 className="text-base font-black text-white tracking-wide">
                {t('controls_title')}
              </h3>

              {/* Volume Outdoor Boost Slider */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-slate-200">
                    {volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-rose-300" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-amber-300" />
                    )}
                    <span>{t('volume_gain')}</span>
                  </div>

                  <span className="font-mono font-bold text-amber-200 text-xs bg-white/10 px-2 py-0.5 rounded-full border border-white/15">
                    {Math.round(volume * 100)}%
                  </span>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="range"
                    min="0.2"
                    max="2.5"
                    step="0.05"
                    value={volume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="flex-1 accent-amber-300 cursor-pointer h-2 bg-white/10 rounded-full"
                  />
                  <button
                    onClick={() => handleVolumeChange(1.0)}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/15 text-[10px] font-bold text-slate-200 active:scale-95 cursor-pointer"
                  >
                    100%
                  </button>
                  <button
                    onClick={() => handleVolumeChange(2.2)}
                    className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-200 to-rose-200 text-[10px] font-bold text-slate-900 active:scale-95 cursor-pointer"
                  >
                    MAX
                  </button>
                </div>
              </div>

              {/* Toggle Switches matching Image 2 */}
              <div className="space-y-2">
                {/* 1. Vibration */}
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="pr-2">
                    <div className="font-bold text-xs text-white">
                      {t('vibration_label')}
                    </div>
                    <div className="text-[10.5px] text-slate-300 font-medium leading-tight">
                      {t('vibration_desc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleHaptics}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      hapticsEnabled ? 'bg-amber-300' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform ${
                        hapticsEnabled ? 'translate-x-5.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 2. Flash de nuit */}
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="pr-2">
                    <div className="font-bold text-xs text-white">
                      {t('night_flash_label')}
                    </div>
                    <div className="text-[10.5px] text-slate-300 font-medium leading-tight">
                      {t('night_flash_desc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleNightFlash}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      nightFlash ? 'bg-amber-300' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform ${
                        nightFlash ? 'translate-x-5.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 3. Toutes les touches */}
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="pr-2">
                    <div className="font-bold text-xs text-white">
                      {t('all_keys_label')}
                    </div>
                    <div className="text-[10.5px] text-slate-300 font-medium leading-tight">
                      {t('all_keys_desc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleAllKeys}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      allKeysMode ? 'bg-amber-300' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform ${
                        allKeysMode ? 'translate-x-5.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 4. Verrou du pad */}
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="pr-2">
                    <div className="font-bold text-xs text-white">
                      {t('pocket_lock_label')}
                    </div>
                    <div className="text-[10.5px] text-slate-300 font-medium leading-tight">
                      {t('pocket_lock_desc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTogglePocketLock}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      pocketLock ? 'bg-rose-400' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform ${
                        pocketLock ? 'translate-x-5.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 5. Écran allumé */}
                <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/5 border border-white/10">
                  <div className="pr-2">
                    <div className="font-bold text-xs text-white">
                      {t('screen_awake_label')}
                    </div>
                    <div className="text-[10.5px] text-slate-300 font-medium leading-tight">
                      {t('screen_awake_desc')}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleWakeLock}
                    className={`w-12 h-6.5 rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                      keepScreenAwake ? 'bg-amber-300' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4.5 h-4.5 rounded-full bg-slate-950 transition-transform ${
                        keepScreenAwake ? 'translate-x-5.5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* "Bouton à distance" Card matching Image 2 */}
            <div className="bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl p-4 sm:p-5 shadow-xl space-y-3">
              <div>
                <h3 className="text-base font-black text-white tracking-wide">
                  {t('remote_card_title')}
                </h3>
                <p className="text-[11px] text-slate-300 font-medium mt-0.5 leading-relaxed">
                  {t('remote_card_desc')}
                </p>
              </div>

              {/* Status & Assigned key pill */}
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium text-[11px]">
                  {t('assigned_key_label')}:
                </span>
                <span className="font-bold font-mono text-emerald-300 bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-[10.5px]">
                  {isLearningKey
                    ? t('press_to_learn')
                    : learnedKey
                    ? learnedKey
                    : allKeysMode
                    ? t('all_keys_active')
                    : t('default_keys')}
                </span>
              </div>

              {/* Action Buttons: Assigner + Tester */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={handleStartLearning}
                  className={`py-2 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-sm ${
                    isLearningKey
                      ? 'bg-amber-300 text-slate-950 animate-pulse'
                      : 'bg-white/10 hover:bg-white/15 text-slate-100 border border-white/15'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isLearningKey ? t('press_to_learn') : t('assign_btn')}</span>
                </button>

                <button
                  onClick={handleTestClicker}
                  className="py-2 px-3 rounded-2xl bg-gradient-to-r from-amber-200 to-rose-200 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 hover:brightness-105 active:scale-95 transition-transform cursor-pointer shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                  <span>{t('test_btn')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Pills matching Image 2 */}
        <footer className="mt-2 flex flex-col sm:flex-row flex-wrap items-center justify-center gap-2 text-center text-[10.5px] font-bold text-slate-300 select-none pb-2">
          <div className="px-3.5 py-1 rounded-full bg-slate-900/80 border border-white/15 shadow-sm text-sky-200">
            💙 {t('footer_tagline')}
          </div>
          <div className="px-3.5 py-1 rounded-full bg-slate-900/80 border border-white/15 shadow-sm text-amber-200">
            {t('footer_badges')}
          </div>
          <div className="px-3.5 py-1 rounded-full bg-slate-900/80 border border-white/15 shadow-sm text-purple-200">
            {t('footer_ai')}
          </div>
        </footer>
      </main>

      {/* =========================================================================
          MODALS
          ========================================================================= */}
      <HornSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        onSelectLang={handleSelectLang}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        shakeToHonk={shakeToHonk}
        onToggleShake={() => setShakeToHonk(!shakeToHonk)}
        tapScreenMode={tapScreenMode}
        onToggleTapScreen={() => setTapScreenMode(!tapScreenMode)}
        hapticsEnabled={hapticsEnabled}
        onToggleHaptics={handleToggleHaptics}
        keepScreenAwake={keepScreenAwake}
        onToggleWakeLock={handleToggleWakeLock}
        theme={theme}
        onUpdateTheme={handleUpdateTheme}
        onResetTheme={handleResetTheme}
        onOpenRemote={() => setIsRemoteModalOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        onOpenAbout={() => setIsAboutOpen(true)}
      />

      <AboutModal
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
        lang={lang}
      />

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        lang={lang}
      />

      <BluetoothRemoteModal
        isOpen={isRemoteModalOpen}
        onClose={() => setIsRemoteModalOpen(false)}
        lang={lang}
      />
    </div>
  );
};
