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
import { LockScreenNotificationCard } from './LockScreenNotificationCard';
import { EucSpeedometer } from './EucSpeedometer';

export const RideHornDashboard: React.FC = () => {
  // Navigation tab state: 'horn' or 'speedometer'
  const [activeTab, setActiveTab] = useState<'horn' | 'speedometer'>('horn');

  // Multilingual state
  const [lang, setLang] = useState<LanguageCode>(() => getInitialLanguage());

  // Settings Modal state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Background Theme configuration (Global across all screens)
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

  // Trigger Horn Start
  const triggerHonkStart = (isFromRemote: boolean = false) => {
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

    // Physical Vibration Haptic Pulse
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
      className="relative w-full h-[100dvh] max-h-[100dvh] flex flex-col justify-between overflow-hidden text-white select-none transition-colors duration-300 pt-[max(env(safe-area-inset-top),6px)] pb-[max(env(safe-area-inset-bottom),8px)]"
      style={{
        backgroundColor: theme.bgColor || '#131622',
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
          TOP BUBBLE
          - Standard Android APK Squircle Application Logo
          - GyroRyder title
          - Navigation Tab Switcher: [Klaxon] [Vitesse EUC]
          - Single Settings Gear button
          ========================================================================= */}
      <header className="relative z-10 shrink-0 mx-3 sm:mx-6 mt-1.5 sm:mt-2 px-3 sm:px-4 py-2 bg-slate-900/80 backdrop-blur-xl border border-white/15 rounded-3xl shadow-xl flex items-center justify-between text-white gap-2">
        {/* Left: Standard Android APK Squircle Logo & GyroRyder Title */}
        <div className="flex items-center gap-2.5 select-none pointer-events-none shrink-0">
          <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-[22%] overflow-hidden bg-slate-950 shadow-md border border-white/25 shrink-0 ring-1 ring-black/50">
            <img
              src="/src/assets/images/euc_cartoon_rider_1792785164861.jpg"
              alt="GyroRyder App Icon"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/25 pointer-events-none" />
            <span className="absolute bottom-0 inset-x-0 bg-black/75 text-amber-300 text-[6.5px] font-black text-center py-0.2 tracking-wider">
              EUC
            </span>
          </div>

          <h1 className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight font-sans hidden xs:inline">
            GyroRyder
          </h1>
        </div>

        {/* Center: Sleek Tab Switcher [ 📣 Klaxon ] [ ⚡ Vitesse EUC ] */}
        <div className="flex items-center p-1 bg-black/40 border border-white/15 rounded-2xl shadow-inner">
          <button
            onClick={() => setActiveTab('horn')}
            className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'horn'
                ? 'bg-gradient-to-r from-amber-200 to-rose-200 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>📣</span>
            <span>Klaxon</span>
          </button>

          <button
            onClick={() => setActiveTab('speedometer')}
            className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'speedometer'
                ? 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-200 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>⚡</span>
            <span>Vitesse EUC</span>
          </button>
        </div>

        {/* Right: Settings Gear Button */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-purple-200 to-amber-200 hover:brightness-105 text-slate-950 flex items-center justify-center shadow-md active:scale-90 transition-transform cursor-pointer"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-slate-950" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN CENTER STAGE: DEPENDING ON ACTIVE TAB
          ========================================================================= */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 sm:px-4 py-1 my-auto select-none overflow-y-auto overflow-x-hidden space-y-2.5">
        {activeTab === 'horn' ? (
          /* TAB 1: KLAXON (HORN) VIEW */
          <>
            {/* Pocket Lock Notice Banner */}
            {lockedPadNotice && (
              <div className="bg-rose-500/90 text-white text-xs font-bold py-1.5 px-4 rounded-2xl text-center shadow-lg animate-bounce max-w-sm">
                🔒 {t('pad_is_locked_hint')}
              </div>
            )}

            {/* Action Sparkle */}
            {isHonking && (
              <div
                key={sparkleKey}
                className="bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 font-black text-xs px-3.5 py-1 rounded-full shadow-md animate-bounce pointer-events-none"
              >
                ✨ {t('blasting')}
              </div>
            )}

            {/* Giant Circular Horn Pad */}
            <div className="relative flex items-center justify-center select-none">
              {/* Animated Waves when Blasting */}
              {isHonking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-[min(65vw,250px)] h-[min(65vw,250px)] rounded-full border-4 border-amber-300/60 animate-ping" />
                  <div className="w-[min(80vw,300px)] h-[min(80vw,300px)] rounded-full border-2 border-rose-300/50 animate-ping delay-75" />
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
                className={`relative w-[min(54vw,215px)] h-[min(54vw,215px)] rounded-full flex flex-col items-center justify-center transition-all cursor-pointer select-none border-4 border-white/60 shadow-[0_12px_45px_rgba(253,186,116,0.35)] active:scale-95 ${
                  isHonking
                    ? 'scale-95 bg-gradient-to-tr from-rose-300 via-amber-200 to-pink-200 ring-8 ring-amber-300/40 text-rose-950 shadow-2xl'
                    : pocketLock
                    ? 'bg-slate-800 text-slate-400 border-white/20'
                    : `bg-gradient-to-tr ${getAccentGradient()} text-slate-900 hover:brightness-105`
                }`}
              >
                <div className="absolute inset-3 rounded-full border-2 border-white/40 pointer-events-none" />

                <div className="text-5xl sm:text-6xl mb-1 drop-shadow-sm">
                  {pocketLock ? '🔒' : isHonking ? '✨' : '📣'}
                </div>

                <span className="text-xl sm:text-2xl font-black tracking-wide uppercase text-slate-900 text-center px-3 leading-tight">
                  {pocketLock ? t('locked_badge') : isHonking ? t('blasting') : t('sound_horn')}
                </span>

                <span className="text-[10px] font-bold bg-white/80 backdrop-blur-sm text-slate-900 px-3 py-0.5 rounded-full mt-1 border border-white/50 shadow-sm">
                  {pocketLock ? t('pad_is_locked_hint') : t('press_pad_hint')}
                </span>
              </button>
            </div>

            {/* Bigger & Cooler Real-time Audio Visualizer */}
            <div className="w-full max-w-lg shrink-0">
              <SoundVisualizer isHonking={isHonking} lang={lang} />
            </div>

            {/* Live Active Interaction Lock Screen Notification Card */}
            <div className="w-full max-w-lg shrink-0">
              <LockScreenNotificationCard
                isHonking={isHonking}
                onTriggerHonkStart={() => triggerHonkStart(false)}
                onTriggerHonkEnd={triggerHonkEnd}
                soundName={activeSound?.name || 'Klaxon Haute Puissance'}
                pocketLock={pocketLock}
                onTogglePocketLock={handleTogglePocketLock}
                nightFlash={nightFlash}
                onToggleNightFlash={handleToggleNightFlash}
                lang={lang}
              />
            </div>
          </>
        ) : (
          /* TAB 2: VITESSE EUC (SPEEDOMETER) VIEW */
          <div className="w-full h-full flex flex-col justify-center">
            <EucSpeedometer lang={lang} accentColor={theme.accentColor} />
          </div>
        )}
      </main>

      {/* =========================================================================
          BOTTOM FOOTER: ELEGANT & REFINED
          ========================================================================= */}
      <footer className="relative z-10 shrink-0 mx-3 sm:mx-6 mb-1 text-center">
        <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-white/15 text-[10px] font-bold text-slate-200 shadow-md flex-wrap sm:flex-nowrap">
          <span className="text-sky-300 whitespace-nowrap">💙 Fait au Québec pour EUC Rider Benoît Dumont</span>
          <span className="text-slate-500">•</span>
          <span className="text-amber-200 whitespace-nowrap">SANS PUB</span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-300 whitespace-nowrap">100% GRATUIT</span>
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
