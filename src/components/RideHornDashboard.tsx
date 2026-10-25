/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Settings, Lock } from 'lucide-react';
import { UploadedSound, AppThemeConfig, LanguageCode } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { getInitialLanguage, translate } from '../utils/i18n';
import { remoteBle, RemoteDeviceState } from '../utils/remoteBleService';
import { SoundVisualizer } from './SoundVisualizer';
import { HornSettingsModal } from './HornSettingsModal';
import { EucSpeedometer } from './EucSpeedometer';

export const RideHornDashboard: React.FC = () => {
  // Navigation tab state: 'horn' or 'speedometer'
  const [activeTab, setActiveTab] = useState<'horn' | 'speedometer'>('horn');

  // Multilingual state
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());

  // Settings Modal state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Background Theme configuration (Global across all screens - clean modern light theme inspired by thiscolors.png)
  const [theme, setTheme] = useState<AppThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_theme');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      bgColor: '#e0f2fe',
      bgImageUrl: undefined,
      bgDim: 0.15,
      accentColor: 'cyan',
    };
  });

  // Single Chosen Custom Sound (No history list, as requested)
  const [activeSound, setActiveSound] = useState<UploadedSound | null>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_single_sound');
      if (saved) return JSON.parse(saved);
      const oldSounds = localStorage.getItem('ridehorn_user_sounds');
      if (oldSounds) {
        const parsed = JSON.parse(oldSounds);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0];
      }
    } catch {
      // fallback
    }
    return null;
  });

  // Volume Slider (Outdoor boost up to 250%)
  const [volume, setVolume] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('ridehorn_volume');
      if (saved) return parseFloat(saved);
    } catch {
      // fallback
    }
    return 1.4;
  });

  // Controls State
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
  const [lockedPadNotice, setLockedPadNotice] = useState<boolean>(false);

  const wakeLockRef = useRef<any>(null);

  // Bluetooth remote connection state
  const [remoteState, setRemoteState] = useState<RemoteDeviceState>(() => remoteBle.getState());

  // Visual Blasting States
  const [isHonking, setIsHonking] = useState(false);
  const [sparkleKey, setSparkleKey] = useState(0);

  const isHoldingRef = useRef(false);
  const hapticIntervalRef = useRef<number | null>(null);

  const t = (key: string) => translate(lang, key);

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

  // Real System Lock Screen Media Session API setup with live status
  useEffect(() => {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: 'GyroRyder - Klaxon EUC',
          artist: 'Pilote: Benoît Dumont',
          album: activeSound ? activeSound.name : 'Klaxon Haute Puissance',
          artwork: [
            { src: '/src/assets/images/euc_cartoon_rider_1792785164861.jpg', sizes: '512x512', type: 'image/jpeg' },
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          ],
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

  // Update MediaSession playbackState dynamically during blast
  useEffect(() => {
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = isHonking ? 'playing' : 'paused';
      } catch {}
    }
  }, [isHonking]);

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

  // Shake to honk listener
  useEffect(() => {
    let lastX = 0, lastY = 0, lastZ = 0;
    let lastShake = 0;

    const handleMotion = (e: DeviceMotionEvent) => {
      if (!shakeToHonk) return;
      const acc = e.accelerationIncludingGravity || e.acceleration;
      if (!acc) return;
      const x = acc.x || 0;
      const y = acc.y || 0;
      const z = acc.z || 0;
      const delta = Math.abs(x - lastX) + Math.abs(y - lastY) + Math.abs(z - lastZ);
      lastX = x; lastY = y; lastZ = z;

      if (delta > 13 && Date.now() - lastShake > 550) {
        lastShake = Date.now();
        triggerHonkStart(true);
        setTimeout(triggerHonkEnd, 450);
      }
    };

    window.addEventListener('devicemotion', handleMotion, { passive: true });
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [shakeToHonk, activeSound, volume, hapticsEnabled]);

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
    if (hapticsEnabled && 'vibrate' in navigator) {
      try {
        navigator.vibrate(next ? [25, 30, 25] : [40, 20, 40]);
      } catch {}
    }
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
      bgColor: '#e0f2fe',
      bgImageUrl: undefined,
      bgDim: 0.15,
      accentColor: 'cyan',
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

  // Volume Slider Change
  const handleVolumeChange = (vol: number) => {
    setVolume(vol);
    audioEngine.setVolume(vol);
    try {
      localStorage.setItem('ridehorn_volume', vol.toString());
    } catch {
      // ignore
    }
  };

  // Sound File Upload (Replaces chosen sound, no history)
  const handleSoundUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      const newSound: UploadedSound = {
        id: `sound_${Date.now()}`,
        name: cleanName || 'Custom Horn',
        dataUrl,
        sizeBytes: file.size,
        loopOnHold: true,
      };

      setActiveSound(newSound);
      audioEngine.preloadAudio(dataUrl, dataUrl);

      try {
        localStorage.setItem('gyroryder_single_sound', JSON.stringify(newSound));
        localStorage.removeItem('ridehorn_user_sounds');
      } catch {
        // storage fallback
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Delete active custom sound and revert to default horn tone
  const handleDeleteActiveSound = () => {
    setActiveSound(null);
    try {
      localStorage.removeItem('gyroryder_single_sound');
      localStorage.removeItem('ridehorn_user_sounds');
    } catch {
      // ignore
    }
  };

  // Toggle loop mode on active sound
  const handleToggleLoop = () => {
    if (!activeSound) return;
    const updated = { ...activeSound, loopOnHold: !activeSound.loopOnHold };
    setActiveSound(updated);
    try {
      localStorage.setItem('gyroryder_single_sound', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Screen orientation lock (force vertical portrait)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'screen' in window && 'orientation' in window.screen) {
      try {
        (window.screen.orientation as any).lock?.('portrait').catch(() => {});
      } catch {}
    }
  }, []);

  // Trigger Horn Start (activated directly by the horn button even when lockpad is on)
  const triggerHonkStart = (isFromRemote: boolean = false) => {
    if (isHoldingRef.current) return;
    isHoldingRef.current = true;
    setIsHonking(true);
    setSparkleKey((k) => k + 1);

    if (activeSound) {
      audioEngine.startSound(activeSound.dataUrl, !!activeSound.loopOnHold, volume);
    } else {
      audioEngine.startSound('', false, volume);
    }

    // Physical Subtle Vibration Haptic Pulse (tactile feel for children and riders)
    if (hapticsEnabled && 'vibrate' in navigator) {
      try {
        navigator.vibrate([40, 25, 55]);

        if (hapticIntervalRef.current) {
          window.clearInterval(hapticIntervalRef.current);
        }
        hapticIntervalRef.current = window.setInterval(() => {
          if (isHoldingRef.current && 'vibrate' in navigator) {
            navigator.vibrate(30);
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
        navigator.vibrate(20);
      } catch {
        // ignore
      }
    }

    audioEngine.stopSound();
    setTimeout(() => {
      setIsHonking(false);
    }, 120);
  };

  // Test clicker trigger
  const handleTestClicker = () => {
    triggerHonkStart(true);
    setTimeout(triggerHonkEnd, 450);
  };

  // Accent gradient classes for clean modern look
  const getAccentGradient = () => {
    switch (theme.accentColor) {
      case 'rose':
        return 'from-rose-500 to-pink-500 text-white';
      case 'violet':
        return 'from-purple-600 to-indigo-600 text-white';
      case 'amber':
        return 'from-amber-500 to-orange-500 text-white';
      case 'cyan':
      default:
        return 'from-sky-500 to-cyan-500 text-white';
    }
  };

  return (
    <div
      className="relative w-full h-[100dvh] max-h-[100dvh] flex flex-col justify-between overflow-hidden text-slate-900 select-none transition-colors duration-300 pt-[max(env(safe-area-inset-top),6px)] pb-[max(env(safe-area-inset-bottom),8px)]"
      style={{
        backgroundColor: theme.bgColor || '#f1f5f9',
      }}
    >
      {/* Night Flash Fullscreen White Strobe */}
      {isHonking && nightFlash && (
        <div className="fixed inset-0 bg-white z-[999] pointer-events-none transition-opacity duration-75 animate-pulse" />
      )}

      {/* Global Background Image (Applies to all pages/modals) */}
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

      {/* =========================================================================
          TOP BUBBLE (Clean modern professional style matching thiscolors.png)
          - Bigger Cartoon Rider Logo (from logo.png, no EUC overlay)
          - GyroRyder Title
          - Clean Tab Switcher: [Klaxon] [Vitesse]
          - Single Settings Gear button
          ========================================================================= */}
      <header className="relative z-10 shrink-0 mx-2 sm:mx-6 mt-1.5 sm:mt-2 px-2.5 sm:px-4 py-1.5 sm:py-2 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-sm flex items-center justify-between text-slate-900 gap-1.5 sm:gap-3">
        {/* Left: Bigger Android APK Squircle Logo & GyroRyder Title */}
        <div className="flex items-center gap-2.5 select-none shrink-0 min-w-0">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#FBF3E4] shadow-sm border border-amber-200/80 shrink-0 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="GyroRyder Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <h1 className="text-base sm:text-xl font-black tracking-tight text-slate-900 leading-tight truncate">
              GyroRyder
            </h1>
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
              Benoît Dumont
            </span>
          </div>
        </div>

        {/* Center: Sleek Tab Switcher [ 📣 Klaxon ] [ ⚡ Vitesse ] (Compact responsive padding for mobile) */}
        <div className="flex items-center p-0.5 sm:p-1 bg-slate-100 border border-slate-200/80 rounded-xl shadow-inner shrink-0">
          <button
            onClick={() => setActiveTab('horn')}
            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === 'horn'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>📣</span>
            <span className="inline">{t('tab_horn')}</span>
          </button>

          <button
            onClick={() => setActiveTab('speedometer')}
            className={`px-2 py-1 sm:px-3 sm:py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
              activeTab === 'speedometer'
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>⚡</span>
            <span className="inline">{t('tab_speed')}</span>
          </button>
        </div>

        {/* Right: Settings Gear Button - Guaranteed 100% visible and accessible on all phone screens */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200/80 text-slate-700 flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-slate-700" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN CENTER STAGE: DEPENDING ON ACTIVE TAB
          ========================================================================= */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-4 py-1 my-auto select-none overflow-y-auto overflow-x-hidden space-y-3">
        {activeTab === 'horn' ? (
          /* TAB 1: KLAXON (HORN) VIEW */
          <>
            {/* Status Sparkle Banner - Fixed height container so zero layout shift occurs */}
            <div className="h-6 flex items-center justify-center shrink-0">
              {isHonking ? (
                <div
                  key={sparkleKey}
                  className="bg-sky-500 text-white font-black text-xs px-4 py-0.5 rounded-full shadow-sm pointer-events-none"
                >
                  ✨ {t('blasting')}
                </div>
              ) : pocketLock ? (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-800 text-[11px] font-bold py-0.5 px-3.5 rounded-full flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-amber-600" />
                  <span>{t('pocket_lock_label')} {t('active_status')} — {t('sound_horn')}</span>
                </div>
              ) : null}
            </div>

            {/* Giant Circular Horn Pad (Clean professional aesthetic) */}
            <div className="relative flex items-center justify-center select-none py-2">
              {/* Animated Waves when Blasting in Light Blue */}
              {isHonking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-[min(68vw,260px)] h-[min(68vw,260px)] rounded-full border-4 border-sky-400/50 animate-ping" />
                  <div className="w-[min(82vw,310px)] h-[min(82vw,310px)] rounded-full border-2 border-cyan-400/40 animate-ping delay-75" />
                </div>
              )}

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
                className={`relative w-[min(54vw,220px)] h-[min(54vw,220px)] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer select-none border-4 border-white shadow-[0_14px_40px_-10px_rgba(14,165,233,0.35)] active:scale-95 ${
                  isHonking
                    ? 'scale-95 bg-gradient-to-tr from-sky-500 to-cyan-400 ring-8 ring-sky-300/50 text-white shadow-xl'
                    : `bg-gradient-to-tr ${getAccentGradient()} hover:brightness-105`
                }`}
              >
                <div className="absolute inset-3 rounded-full border-2 border-white/30 pointer-events-none" />

                <div className="text-5xl sm:text-6xl mb-1 drop-shadow-sm">
                  {isHonking ? '✨' : '📣'}
                </div>

                <span className="text-xl sm:text-2xl font-black tracking-wide uppercase text-white text-center px-3 leading-tight drop-shadow-sm">
                  {isHonking ? t('blasting') : t('sound_horn')}
                </span>

                <span className="text-[10px] font-bold bg-white/90 backdrop-blur-sm text-slate-800 px-3 py-0.5 rounded-full mt-1.5 shadow-sm">
                  {t('press_pad_hint')}
                </span>
              </button>
            </div>

            {/* Audio Visualizer placed lower down with plenty of breathing space from horn button */}
            <div className="w-full max-w-lg shrink-0 mt-5 sm:mt-7">
              <SoundVisualizer isHonking={isHonking} lang={lang} />
            </div>
          </>
        ) : (
          /* TAB 2: VITESSE (SPEEDOMETER) VIEW */
          <div className="w-full h-full flex flex-col justify-center">
            <EucSpeedometer lang={lang} accentColor={theme.accentColor} />
          </div>
        )}
      </main>

      {/* =========================================================================
          BOTTOM FOOTER: ELEGANT, CLEAN & PROFESSIONAL
          ========================================================================= */}
      <footer className="relative z-10 shrink-0 mx-3 sm:mx-6 mb-1 text-center">
        <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 text-[10.5px] font-bold text-slate-600 shadow-sm flex-wrap sm:flex-nowrap">
          <span className="text-slate-800 whitespace-nowrap">💙 Benoît Dumont</span>
          <span className="text-slate-300">•</span>
          <span className="text-sky-600 whitespace-nowrap font-black">100% GRATUIT</span>
          <span className="text-slate-300">•</span>
          <span className="text-slate-500 whitespace-nowrap">SANS PUB</span>
        </div>
      </footer>

      {/* =========================================================================
          GEAR SETTINGS MODAL (HOUSES ALL OPTIONS WITHOUT HISTORY AND WITHOUT SHARE)
          ========================================================================= */}
      <HornSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        onSelectLang={handleSelectLang}
        volume={volume}
        onVolumeChange={handleVolumeChange}
        hapticsEnabled={hapticsEnabled}
        onToggleHaptics={handleToggleHaptics}
        nightFlash={nightFlash}
        onToggleNightFlash={handleToggleNightFlash}
        allKeysMode={allKeysMode}
        onToggleAllKeys={handleToggleAllKeys}
        pocketLock={pocketLock}
        onTogglePocketLock={handleTogglePocketLock}
        keepScreenAwake={keepScreenAwake}
        onToggleWakeLock={handleToggleWakeLock}
        shakeToHonk={shakeToHonk}
        onToggleShake={() => setShakeToHonk(!shakeToHonk)}
        activeSound={activeSound}
        onUploadSound={handleSoundUpload}
        onDeleteActiveSound={handleDeleteActiveSound}
        onToggleLoop={handleToggleLoop}
        theme={theme}
        onUpdateTheme={handleUpdateTheme}
        onResetTheme={handleResetTheme}
        onTestClicker={handleTestClicker}
      />
    </div>
  );
};
