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
  Volume1,
  Share2,
  Info,
  Radio,
  Bluetooth,
  Gamepad2,
  Sun,
  Lock,
  Unlock,
  ChevronDown,
  ChevronUp,
  FileAudio,
  Repeat,
  Trash2,
  Sparkles,
  Zap,
} from 'lucide-react';
import { UploadedSound, AppThemeConfig, LanguageCode } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { getInitialLanguage, translate } from '../utils/i18n';
import { remoteBle, RemoteDeviceState } from '../utils/remoteBleService';
import { HornSettingsModal } from './HornSettingsModal';
import { AboutModal } from './AboutModal';
import { ShareModal } from './ShareModal';
import { BluetoothRemoteModal } from './BluetoothRemoteModal';
import { RemoteSpeakerDiagram } from './RemoteSpeakerDiagram';

export const RideHornDashboard: React.FC = () => {
  // Multilingual state
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isRemoteModalOpen, setIsRemoteModalOpen] = useState(false);

  // Diagram card collapsible state
  const [showDiagram, setShowDiagram] = useState(false);

  // Waking Screen Handlebar Lock Mode (Interact with app on waking phone screen)
  const [isRideLockMode, setIsRideLockMode] = useState(false);

  // Background Theme configuration
  const [theme, setTheme] = useState<AppThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_theme');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      bgColor: '#090d16',
      bgImageUrl: undefined,
      bgDim: 0.35,
    };
  });

  // User-Uploaded Custom Sounds list (custom sounds of user choice only)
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
    const unsubPress = remoteBle.onPress(() => triggerHonkStart());
    const unsubRelease = remoteBle.onRelease(() => triggerHonkEnd());
    return () => {
      unsubConn();
      unsubPress();
      unsubRelease();
    };
  }, [activeSound, volume, hapticsEnabled]);

  // Setup Media Session API for Waking Screen / Lock Screen Interaction
  useEffect(() => {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: 'RideHorn Active',
          artist: activeSound ? activeSound.name : 'Electric Horn',
          album: 'RideHorn - Handlebar Horn',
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
  }, [activeSound, volume]);

  // Screen WakeLock: Keep screen awake while riding
  useEffect(() => {
    const handleWakeLock = async () => {
      if ('wakeLock' in navigator && (keepScreenAwake || isRideLockMode)) {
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
  }, [keepScreenAwake, isRideLockMode]);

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
      bgColor: '#090d16',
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
        name: cleanName || 'My Custom Horn',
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
        // storage overflow fallback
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

  // Trigger Horn Start
  const triggerHonkStart = () => {
    isHoldingRef.current = true;
    setIsHonking(true);
    setSparkleKey((k) => k + 1);

    if (activeSound) {
      audioEngine.startSound(activeSound.dataUrl, !!activeSound.loopOnHold, volume);
    } else {
      audioEngine.startSound('', false, volume);
    }

    if (hapticsEnabled && navigator.vibrate) {
      navigator.vibrate([110, 40, 110]);
    }
  };

  // Trigger Horn End
  const triggerHonkEnd = () => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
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
      className={`relative w-full h-full flex flex-col justify-between overflow-hidden text-white select-none transition-colors duration-300 ${
        tapScreenMode ? 'cursor-pointer' : ''
      }`}
      style={{
        backgroundColor: theme.bgColor || '#090d16',
      }}
    >
      {/* Optional Custom User Background Image */}
      {theme.bgImageUrl && (
        <div
          className="absolute inset-0 bg-cover bg-center transition-all duration-300 pointer-events-none"
          style={{ backgroundImage: `url(${theme.bgImageUrl})` }}
        />
      )}

      {/* Dimming overlay if image is set, or subtle ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
        style={{
          backgroundColor: theme.bgImageUrl ? '#000000' : 'transparent',
          opacity: theme.bgImageUrl ? theme.bgDim : 1,
          backgroundImage: theme.bgImageUrl
            ? 'none'
            : 'radial-gradient(ellipse at top, rgba(147, 51, 234, 0.22), transparent 70%)',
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
          WAKING PHONE SCREEN INTERACTION MODE (Full-Screen Ride Surface)
          ========================================================================= */}
      {isRideLockMode && (
        <div
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHonkStart();
          }}
          onPointerUp={(e) => {
            e.preventDefault();
            triggerHonkEnd();
          }}
          className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-between p-6 cursor-pointer select-none"
        >
          {/* Top Lock Header */}
          <div className="w-full flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-xs text-emerald-300 font-bold tracking-wider uppercase">
                WAKING RIDE SCREEN ACTIVE
              </span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsRideLockMode(false);
              }}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Unlock className="w-4 h-4 text-purple-400" />
              <span>Exit Mode</span>
            </button>
          </div>

          {/* Huge Touch Surface Indicator */}
          <div className="text-center my-auto space-y-3 pointer-events-none">
            <div className="text-8xl animate-bounce">
              {isHonking ? '💥' : '📣'}
            </div>
            <div className="text-3xl sm:text-4xl font-black uppercase tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400">
              {isHonking ? t('blasting') : 'TOUCH ANYWHERE TO HONK'}
            </div>
            <p className="text-xs text-slate-300 max-w-xs mx-auto">
              Screen is kept awake for handlebar riding. Tap or hold anywhere on screen to blast horn!
            </p>
          </div>

          <div className="text-[10px] text-slate-500 font-mono">
            RideHorn · Connected Speaker Link Active
          </div>
        </div>
      )}

      {/* --- TOP HEADER BAR WITH EUC RIDER LOGO --- */}
      <header className="relative z-10 shrink-0 px-3 py-2 bg-slate-900/85 border-b border-purple-500/25 backdrop-blur-md flex items-center justify-between">
        {/* User on Electric Unicycle Logo (/src/assets/images/gyrorider_euc_logo_1792591558714.jpg) */}
        <div
          onClick={() => setIsAboutOpen(true)}
          className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
          title="About RideHorn"
        >
          <img
            src="/src/assets/images/gyrorider_euc_logo_1792591558714.jpg"
            alt="RideHorn EUC Rider Logo"
            className="w-9 h-9 rounded-2xl object-cover ring-2 ring-purple-400 shadow-md shrink-0 group-hover:scale-105 transition-transform"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 leading-none">
              <h1 className="text-base font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400 truncate">
                {t('app_title')}
              </h1>
              <span className="text-[9px] font-black uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40 px-1.5 py-0.2 rounded-full shrink-0">
                EUC
              </span>
            </div>
            <p className="text-[10px] text-slate-400 truncate mt-0.5">
              {activeSound ? activeSound.name : t('app_subtitle')}
            </p>
          </div>
        </div>

        {/* Right Header Controls: Remote Pill, Share, About & GEAR ICON */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Bluetooth Remote Connection Pill */}
          <button
            onClick={() => setIsRemoteModalOpen(true)}
            className={`px-2 py-1 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
              remoteState.connected
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
            title="Bluetooth Remote Setup"
          >
            <Radio className={`w-3.5 h-3.5 ${remoteState.connected ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            <span className="text-[10px] font-mono hidden sm:inline">
              {remoteState.connected ? 'Remote ON' : 'Remote'}
            </span>
          </button>

          {/* Share App Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-400/50 text-purple-300 hover:text-white transition-colors cursor-pointer"
            title="Share RideHorn"
            aria-label="Share RideHorn"
          >
            <Share2 className="w-4 h-4" />
          </button>

          {/* About Modal Button */}
          <button
            onClick={() => setIsAboutOpen(true)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-400/50 text-cyan-300 hover:text-white transition-colors cursor-pointer"
            title="About RideHorn"
            aria-label="About RideHorn"
          >
            <Info className="w-4 h-4" />
          </button>

          {/* THE GEAR ICON BUTTON */}
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-9 h-9 rounded-2xl bg-gradient-to-b from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white flex items-center justify-center shadow-md shadow-purple-500/30 transition-transform active:scale-90 cursor-pointer"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-5 h-5 text-white animate-[spin_16s_linear_infinite]" />
          </button>
        </div>
      </header>

      {/* --- MAIN CENTER STAGE --- */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-between px-3 py-2 overflow-y-auto overscroll-contain space-y-2">
        {/* =========================================================================
            FEATURE: MAIN PAGE VOLUME SLIDER WITH QUICK BOOST
            ========================================================================= */}
        <div className="w-full shrink-0 bg-slate-900/85 border border-purple-500/25 backdrop-blur-md rounded-2xl px-3 py-2 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 font-bold text-white text-[11px]">
              {volume === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-red-400" />
              ) : volume < 1 ? (
                <Volume1 className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>Volume & Outdoor Boost</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-bold text-amber-400 text-xs">
                {Math.round(volume * 100)}%
              </span>
              {volume > 1.2 && (
                <span className="text-[8px] bg-red-500/20 text-red-300 border border-red-500/30 px-1 rounded font-mono font-bold">
                  BOOST
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.05"
              value={volume}
              onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
              className="flex-1 accent-amber-400 cursor-pointer h-2 bg-slate-950 rounded-lg"
            />
            {/* Quick 100% / 200% Loudness Preset Buttons */}
            <button
              onClick={() => handleVolumeChange(1.0)}
              className="px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-amber-400/50 text-[10px] font-mono font-bold text-slate-300"
            >
              100%
            </button>
            <button
              onClick={() => handleVolumeChange(2.2)}
              className="px-2 py-0.5 rounded-lg bg-gradient-to-r from-amber-500 to-red-500 text-[10px] font-mono font-black text-slate-950"
            >
              MAX
            </button>
          </div>
        </div>

        {/* Quick Toggles: Waking Ride Screen & Remote Setup Drawing Toggle */}
        <div className="w-full shrink-0 grid grid-cols-2 gap-2 text-[10px]">
          <button
            onClick={() => setIsRideLockMode(true)}
            className="py-1.5 px-2 bg-gradient-to-r from-emerald-950/80 to-slate-900 border border-emerald-500/40 text-emerald-300 font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer hover:border-emerald-300 transition-colors"
          >
            <Sun className="w-3.5 h-3.5 text-emerald-400" />
            <span>Waking Ride Screen</span>
          </button>

          <button
            onClick={() => setShowDiagram(!showDiagram)}
            className="py-1.5 px-2 bg-slate-900/90 border border-purple-500/30 hover:border-purple-400 text-purple-300 font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-colors"
          >
            <span>Setup Diagram</span>
            {showDiagram ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* =========================================================================
            FEATURE: ILLUSTRATED SETUP DRAWING CARD (Remote -> Phone -> Speaker)
            ========================================================================= */}
        {showDiagram && (
          <div className="w-full shrink-0">
            <RemoteSpeakerDiagram lang={lang} />
          </div>
        )}

        {/* GIANT PLAYFUL HORN BLAST BUTTON */}
        <div className="relative my-auto flex items-center justify-center py-2 select-none">
          {/* Animated Energy Waves when Blasting */}
          {isHonking && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border-4 border-amber-300/80 animate-ping" />
              <div className="w-72 h-72 sm:w-80 sm:h-80 rounded-full border-2 border-purple-400/50 animate-ping delay-75" />
            </div>
          )}

          {isHonking && (
            <div
              key={sparkleKey}
              className="absolute -top-3 right-6 text-3xl animate-bounce pointer-events-none"
            >
              ✨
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
            className={`relative w-48 h-48 sm:w-56 sm:h-56 rounded-full flex flex-col items-center justify-center transition-all transform cursor-pointer border-6 shadow-2xl select-none ${
              isHonking
                ? 'scale-90 border-yellow-200 bg-gradient-to-b from-yellow-300 via-amber-400 to-orange-500 shadow-[0_0_75px_rgba(250,204,21,0.95)] brightness-110'
                : 'border-purple-300 bg-gradient-to-b from-purple-500 via-indigo-600 to-fuchsia-600 shadow-[0_12px_35px_rgba(0,0,0,0.6)] hover:scale-105 active:scale-90'
            }`}
          >
            {/* 3D Highlight Bevel */}
            <div className="absolute inset-2 rounded-full border-t-2 border-white/40 pointer-events-none" />

            {/* Icon */}
            <div className="text-5xl sm:text-6xl drop-shadow-md mb-1 transform transition-transform group-active:scale-95">
              {isHonking ? '💥' : '📣'}
            </div>

            {/* Giant Action Text */}
            <span className="text-2xl sm:text-3xl font-black tracking-wider uppercase text-white drop-shadow-md text-center px-2 leading-tight">
              {isHonking ? t('blasting') : t('sound_horn')}
            </span>

            <span className="text-[10px] font-bold uppercase tracking-wide bg-black/25 text-white px-2.5 py-0.5 rounded-full mt-1">
              {t('hold_to_honk')}
            </span>
          </button>
        </div>

        {/* --- USER UPLOADED SOUNDS LIST / MANAGER --- */}
        <div className="w-full shrink-0 pt-1">
          {uploadedSounds.length === 0 ? (
            /* Empty State: Invitation to upload custom sound file */
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-full p-3.5 bg-slate-900/90 border-2 border-dashed border-purple-500/50 hover:border-purple-400 rounded-3xl text-center cursor-pointer transition-all hover:bg-slate-800/80 shadow-lg group"
            >
              <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-300 mx-auto flex items-center justify-center text-xl mb-1.5 group-hover:scale-110 transition-transform">
                🎵
              </div>
              <h3 className="text-xs font-black text-white mb-0.5">
                {t('upload_prompt_title')}
              </h3>
              <p className="text-[10px] text-slate-300 mb-2 max-w-xs mx-auto">
                {t('upload_prompt_desc')}
              </p>
              <button
                type="button"
                className="px-3.5 py-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-black rounded-xl text-xs shadow-md inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t('upload_sound_btn')}</span>
              </button>
            </div>
          ) : (
            /* Uploaded Sound Files Carousel */
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 px-1">
                <span>My Sound Files ({uploadedSounds.length}):</span>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="text-purple-400 hover:text-purple-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>{t('add_another_sound')}</span>
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-2 pt-0.5 px-0.5 scrollbar-thin scrollbar-thumb-purple-500/40">
                {uploadedSounds.map((sound) => {
                  const isSelected = sound.id === (activeSound?.id || '');
                  return (
                    <div
                      key={sound.id}
                      onClick={() => {
                        setActiveSoundId(sound.id);
                        localStorage.setItem('ridehorn_active_sound_id', sound.id);
                      }}
                      className={`relative flex flex-col justify-between w-32 sm:w-36 p-2 rounded-2xl border-2 transition-all cursor-pointer shrink-0 ${
                        isSelected
                          ? 'bg-purple-600/30 border-amber-300 text-white shadow-lg shadow-purple-500/30 scale-102'
                          : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-1">
                        <FileAudio className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-300' : 'text-purple-400'}`} />
                        <div className="flex items-center gap-1">
                          <button
                            onClick={(e) => handleToggleLoop(sound.id, e)}
                            className={`p-1 rounded-md text-[8px] cursor-pointer transition-colors ${
                              sound.loopOnHold
                                ? 'bg-purple-500/30 text-purple-300 border border-purple-500/40'
                                : 'bg-slate-950 text-slate-500'
                            }`}
                            title={t('loop_on_hold')}
                          >
                            <Repeat className="w-3 h-3" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteSound(sound.id, e)}
                            className="p-1 rounded-md bg-slate-950 hover:bg-red-500/30 text-slate-400 hover:text-red-400 text-[8px] cursor-pointer"
                            title={t('delete_sound')}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="font-black text-xs truncate leading-snug">
                        {sound.name}
                      </div>

                      <div className="flex items-center justify-between text-[8px] text-slate-400 mt-0.5 font-mono">
                        <span>{sound.loopOnHold ? 'Loop' : 'One-shot'}</span>
                        {isSelected && (
                          <span className="text-amber-300 font-bold">Active</span>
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

      {/* =========================================================================
          FEATURE: FLOATING ACTION BUTTON (Quick Bouncy Horn FAB)
          ========================================================================= */}
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
          triggerHonkStart();
        }}
        onPointerUp={(e) => {
          e.preventDefault();
          triggerHonkEnd();
        }}
        onPointerLeave={triggerHonkEnd}
        className={`fixed bottom-4 right-4 z-40 w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-pink-500 border-2 border-white shadow-2xl flex flex-col items-center justify-center transition-transform active:scale-80 cursor-pointer ${
          isHonking ? 'scale-90 ring-4 ring-yellow-300' : 'animate-bounce'
        }`}
        title="Quick Floating Horn"
        aria-label="Quick Floating Horn"
      >
        <span className="text-xl leading-none">📢</span>
        <span className="text-[8px] font-black uppercase text-slate-950 mt-0.5 tracking-tighter">
          HONK
        </span>
      </button>

      {/* --- FOOTER: AI & EUC RIDER CREDIT --- */}
      <footer className="relative z-10 shrink-0 px-3 py-1 bg-slate-950/80 backdrop-blur-md border-t border-slate-900 text-center text-[10px] text-slate-400 font-medium tracking-tight">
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
    </div>
  );
};
