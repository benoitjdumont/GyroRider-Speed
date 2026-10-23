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
  Share2,
  Info,
  Radio,
  FileAudio,
  Repeat,
  Trash2,
  Package,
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
import { GitHubReleaseModal } from './GitHubReleaseModal';

export const RideHornDashboard: React.FC = () => {
  // Multilingual state
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isRemoteModalOpen, setIsRemoteModalOpen] = useState(false);
  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState(false);

  // Background Theme configuration (Soft pastel midnight default)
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

  // Interactive modes
  const [shakeToHonk, setShakeToHonk] = useState<boolean>(false);
  const [tapScreenMode, setTapScreenMode] = useState<boolean>(false);
  const [hapticsEnabled, setHapticsEnabled] = useState<boolean>(true);
  const [keepScreenAwake, setKeepScreenAwake] = useState<boolean>(true);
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
    const unsubPress = () => triggerHonkStart();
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
          artwork: [{ src: '/src/assets/images/gyrorider_euc_logo_1792591558714.jpg', sizes: '512x512', type: 'image/jpeg' }],
        });

        const triggerAction = () => {
          triggerHonkStart();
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

  // Trigger Horn Start with Vibration Haptic Pulse Feedback
  const triggerHonkStart = () => {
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
        // Initial distinct pulse pattern
        navigator.vibrate([60, 30, 80]);

        // Continuous pulse while holding down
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

    // Release haptic pulse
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
    }, 150);
  };

  // Shake to Honk device motion
  useEffect(() => {
    let lastShake = 0;
    const handleMotion = (e: DeviceMotionEvent) => {
      if (!shakeToHonk) return;
      const acc = e.accelerationIncludingGravity;
      if (acc && acc.x && acc.y && acc.z) {
        const mag = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        if (mag > 20 && Date.now() - lastShake > 600) {
          lastShake = Date.now();
          triggerHonkStart();
          setTimeout(triggerHonkEnd, 400);
        }
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [shakeToHonk, activeSound, volume, hapticsEnabled]);

  return (
    <div
      onClick={(e) => {
        if (tapScreenMode && !(e.target as HTMLElement).closest('button, input, select')) {
          triggerHonkStart();
          setTimeout(triggerHonkEnd, 380);
        }
      }}
      className={`relative w-full h-[100dvh] max-h-[100dvh] flex flex-col justify-between overflow-hidden text-white select-none transition-colors duration-300 ${
        tapScreenMode ? 'cursor-pointer' : ''
      }`}
      style={{
        backgroundColor: theme.bgColor || '#131622',
      }}
    >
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
          ROUND & PASTEL HEADER
          ========================================================================= */}
      <header className="relative z-10 shrink-0 px-3.5 py-2.5 bg-slate-900/60 backdrop-blur-md border-b border-white/10 flex items-center justify-between text-white">
        {/* Rider Logo with Rounded Border */}
        <div
          onClick={() => setIsAboutOpen(true)}
          className="flex items-center gap-2.5 cursor-pointer group min-w-0"
          title={t('about_title')}
        >
          <div className="relative shrink-0">
            <img
              src="/src/assets/images/gyrorider_euc_logo_1792591558714.jpg"
              alt="RideHorn EUC Rider Logo"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-300/40 shadow-sm group-hover:scale-105 transition-transform bg-white"
            />
            <span className="absolute -bottom-0.5 -right-0.5 bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 text-[8px] font-black px-1.5 py-0.2 rounded-full shadow-sm">
              EUC
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5 leading-tight">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white truncate">
                {t('app_title')}
              </h1>
              <span className="text-[9px] font-bold bg-purple-200/25 text-purple-200 border border-purple-300/30 px-2 py-0.5 rounded-full shrink-0">
                FREE
              </span>
            </div>
            <p className="text-[11px] text-slate-300 truncate mt-0.5 font-medium">
              {activeSound ? activeSound.name : t('no_sound_loaded')}
            </p>
          </div>
        </div>

        {/* Right Header Controls: Remote Pill, Share, About & Settings Gear */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Bluetooth Remote Pill */}
          <button
            onClick={() => setIsRemoteModalOpen(true)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm ${
              remoteState.connected
                ? 'bg-emerald-300 text-emerald-950 hover:bg-emerald-200'
                : 'bg-white/10 text-slate-200 hover:bg-white/15'
            }`}
            title={t('remote_title')}
          >
            <Radio className={`w-3.5 h-3.5 ${remoteState.connected ? 'text-emerald-950 animate-pulse' : 'text-sky-300'}`} />
            <span className="text-[10px] hidden sm:inline font-semibold">
              {remoteState.connected ? t('remote_connected') : t('remote_btn')}
            </span>
          </button>

          {/* Share App Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="w-9 h-9 rounded-full bg-sky-200 hover:bg-sky-100 text-sky-950 flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
            title={t('share_title')}
            aria-label={t('share_title')}
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* About Modal Button */}
          <button
            onClick={() => setIsAboutOpen(true)}
            className="w-9 h-9 rounded-full bg-amber-200 hover:bg-amber-100 text-amber-950 flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
            title={t('about_title')}
            aria-label={t('about_title')}
          >
            <Info className="w-4 h-4" />
          </button>

          {/* GitHub Release Package Button */}
          <button
            onClick={() => setIsReleaseModalOpen(true)}
            className="px-2.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 bg-gradient-to-r from-purple-200 via-rose-200 to-amber-200 hover:brightness-105 text-slate-900 shadow-sm active:scale-95 transition-transform cursor-pointer"
            title="GitHub Release Package (v1.0.0)"
            aria-label="GitHub Release Package"
          >
            <Package className="w-3.5 h-3.5 text-slate-900" />
            <span className="text-[10px] font-bold">PACKAGE</span>
          </button>

          {/* Settings Gear Button */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-9 h-9 rounded-full bg-purple-200 hover:bg-purple-100 text-purple-950 flex items-center justify-center shadow-sm active:scale-95 transition-transform cursor-pointer"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* --- MAIN CENTER STAGE --- */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-between px-3 py-2 overflow-hidden space-y-2">
        {/* =========================================================================
            FEATURE: CANVAS-BASED SOUND VISUALIZER (ROUND & PASTEL)
            ========================================================================= */}
        <div className="w-full shrink-0">
          <SoundVisualizer isHonking={isHonking} lang={lang} />
        </div>

        {/* =========================================================================
            FEATURE: MAIN PAGE VOLUME SLIDER (ROUND & PASTEL)
            ========================================================================= */}
        <div className="w-full shrink-0 bg-slate-900/60 backdrop-blur-md border border-white/15 rounded-3xl p-3 shadow-sm space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-slate-200 text-xs">
              {volume === 0 ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" />
              )}
              <span>{t('volume_gain')}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-amber-200 text-xs bg-white/10 px-2 py-0.5 rounded-full border border-white/15">
                {Math.round(volume * 100)}%
              </span>
              {volume > 1.2 && (
                <span className="text-[9px] bg-rose-400/80 text-white px-2 py-0.5 rounded-full font-bold">
                  {t('max_boost')}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 accent-amber-300 cursor-pointer h-2 bg-white/10 rounded-full"
            />
            {/* Quick 100% / MAX Presets */}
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

        {/* =========================================================================
            CENTER HORN BLAST BUTTON (ADAPTIVELY SIZED FOR ANY PHONE SCREEN)
            ========================================================================= */}
        <div className="relative my-auto flex items-center justify-center py-2 select-none w-full flex-1 min-h-[170px] max-h-[46vh]">
          {/* Animated Soft Pastel Waves when Blasting */}
          {isHonking && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[min(70vw,40vh,260px)] h-[min(70vw,40vh,260px)] rounded-full border-4 border-amber-300/60 animate-ping" />
              <div className="w-[min(82vw,48vh,300px)] h-[min(82vw,48vh,300px)] rounded-full border-2 border-rose-300/50 animate-ping delay-75" />
            </div>
          )}

          {/* Action Sparkle */}
          {isHonking && (
            <div
              key={sparkleKey}
              className="absolute -top-3 right-4 bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 font-black text-xs px-3 py-1 rounded-full shadow-md animate-bounce pointer-events-none"
            >
              ✨ {t('blasting')}
            </div>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              triggerHonkStart();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              triggerHonkEnd();
            }}
            onPointerLeave={triggerHonkEnd}
            onPointerCancel={triggerHonkEnd}
            onTouchStart={(e) => {
              e.preventDefault();
              triggerHonkStart();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              triggerHonkEnd();
            }}
            onTouchCancel={triggerHonkEnd}
            className={`relative w-[min(58vw,35vh,220px)] h-[min(58vw,35vh,220px)] aspect-square rounded-full flex flex-col items-center justify-center transition-all cursor-pointer select-none border-4 border-white/60 shadow-[0_12px_40px_rgba(253,186,116,0.3)] active:scale-92 ${
              isHonking
                ? 'scale-95 bg-gradient-to-tr from-rose-300 via-amber-200 to-pink-200 ring-8 ring-amber-300/40 text-rose-950 shadow-2xl'
                : 'bg-gradient-to-tr from-amber-200 via-rose-200 to-indigo-200 text-slate-800 hover:brightness-105'
            }`}
          >
            {/* Inner Glow Rings */}
            <div className="absolute inset-3 rounded-full border-2 border-white/40 pointer-events-none" />

            {/* Icon */}
            <div className="text-5xl sm:text-6xl mb-1 drop-shadow-sm transform transition-transform group-active:scale-95">
              {isHonking ? '✨' : '📣'}
            </div>

            {/* Giant Action Text */}
            <span className="text-xl sm:text-2xl font-black tracking-wide uppercase text-slate-900 text-center px-2 leading-tight">
              {isHonking ? t('blasting') : t('sound_horn')}
            </span>

            <span className="text-[10px] font-bold bg-white/70 backdrop-blur-sm text-slate-800 px-3 py-0.5 rounded-full mt-1 border border-white/50 shadow-sm">
              {t('hold_to_honk')}
            </span>
          </button>
        </div>

        {/* =========================================================================
            USER UPLOADED SOUNDS LIST (ROUND & PASTEL CARDS)
            ========================================================================= */}
        <div className="w-full shrink-0 pt-1">
          {uploadedSounds.length === 0 ? (
            /* Empty State */
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-3 bg-slate-900/60 backdrop-blur-md border-2 border-dashed border-purple-300/40 hover:border-purple-300 rounded-3xl text-center cursor-pointer transition-all hover:bg-slate-800/80 shadow-sm group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-200 to-amber-200 text-slate-900 mx-auto flex items-center justify-center text-xl mb-1 shadow-sm group-hover:scale-105 transition-transform">
                🎵
              </div>
              <h3 className="text-xs font-bold text-purple-200 mb-0.5">
                {t('upload_prompt_title')}
              </h3>
              <p className="text-[11px] text-slate-300 mb-2 max-w-xs mx-auto font-medium">
                {t('upload_prompt_desc')}
              </p>
              <button
                type="button"
                className="px-4 py-1.5 bg-gradient-to-r from-purple-200 via-rose-200 to-amber-200 text-slate-900 font-bold rounded-full text-xs shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t('upload_sound_btn')}</span>
              </button>
            </div>
          ) : (
            /* Uploaded Sound Files Carousel */
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200 px-1">
                <span>{t('sound_arsenal')} ({uploadedSounds.length}):</span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-purple-200 hover:bg-purple-100 text-purple-950 font-bold px-3 py-1 rounded-full text-[11px] flex items-center gap-1 cursor-pointer shadow-sm active:scale-95 transition-transform"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t('add_another_sound')}</span>
                </button>
              </div>

              <div className="flex gap-2.5 overflow-x-auto pb-1 pt-0.5 px-0.5 scrollbar-none">
                {uploadedSounds.map((sound) => {
                  const isSelected = sound.id === (activeSound?.id || '');
                  return (
                    <div
                      key={sound.id}
                      onClick={() => {
                        setActiveSoundId(sound.id);
                        localStorage.setItem('ridehorn_active_sound_id', sound.id);
                      }}
                      className={`relative flex flex-col justify-between w-32 sm:w-36 p-2.5 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-purple-100 text-purple-950 border-purple-300 shadow-md font-bold'
                          : 'bg-slate-900/70 text-slate-200 border-white/10 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1.5">
                        <FileAudio className={`w-4 h-4 ${isSelected ? 'text-purple-900' : 'text-purple-300'}`} />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => handleToggleLoop(sound.id, e)}
                            className={`p-1 rounded-full text-[9px] cursor-pointer transition-colors ${
                              sound.loopOnHold
                                ? 'bg-purple-300 text-purple-950'
                                : 'bg-white/10 text-slate-300'
                            }`}
                            title={t('loop_on_hold')}
                          >
                            <Repeat className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteSound(sound.id, e)}
                            className="p-1 rounded-full bg-rose-400/80 hover:bg-rose-400 text-white text-[9px] cursor-pointer"
                            title={t('delete_sound')}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="font-bold text-xs truncate leading-snug">
                        {sound.name}
                      </div>

                      <div className="flex items-center justify-between text-[9px] mt-1">
                        <span className={isSelected ? 'text-purple-900/80 font-medium' : 'text-slate-400'}>
                          {sound.loopOnHold ? t('loop') : t('one_shot')}
                        </span>
                        {isSelected && (
                          <span className="bg-purple-950 text-purple-200 px-2 py-0.2 rounded-full font-bold text-[8px]">
                            {t('active')}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* --- FOOTER: AI & EUC RIDER CREDIT --- */}
      <footer className="relative z-10 shrink-0 px-3 py-1.5 bg-slate-950/70 backdrop-blur-md border-t border-white/10 text-center text-[10px] text-slate-300 font-medium">
        {t('credits')}
      </footer>

      {/* --- MODALS --- */}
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
        onToggleHaptics={() => setHapticsEnabled(!hapticsEnabled)}
        keepScreenAwake={keepScreenAwake}
        onToggleWakeLock={() => setKeepScreenAwake(!keepScreenAwake)}
        theme={theme}
        onUpdateTheme={handleUpdateTheme}
        onResetTheme={handleResetTheme}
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

      <GitHubReleaseModal
        isOpen={isReleaseModalOpen}
        onClose={() => setIsReleaseModalOpen(false)}
        lang={lang}
      />
    </div>
  );
};
