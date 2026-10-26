/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { Settings } from 'lucide-react';
import { AppThemeConfig } from '../types';
import { LanguageCode, translate } from '../utils/i18n';
import { HornSettingsModal } from './HornSettingsModal';
import { EucSpeedometer } from './EucSpeedometer';

export const RideHornDashboard: React.FC = () => {
  // Multilingual state (10 languages)
  const [lang, setLang] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_language');
      return (saved as LanguageCode) || 'fr';
    } catch {
      return 'fr';
    }
  });

  // Global App Theme Configuration (Default: Sky Light Pastel #e0f2fe)
  const [theme, setTheme] = useState<AppThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_theme');
      if (saved) return JSON.parse(saved);
      const oldTheme = localStorage.getItem('ridehorn_theme');
      if (oldTheme) return JSON.parse(oldTheme);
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

  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Screen WakeLock
  const [keepScreenAwake, setKeepScreenAwake] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_wakelock');
      return saved !== null ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const wakeLockRef = useRef<any>(null);

  // Screen WakeLock Effect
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

  // Screen orientation lock (force vertical portrait on mobile)
  useEffect(() => {
    if (typeof window !== 'undefined' && 'screen' in window && 'orientation' in window.screen) {
      try {
        (window.screen.orientation as any).lock?.('portrait').catch(() => {});
      } catch {}
    }
  }, []);

  // Update theme helper
  const handleUpdateTheme = (partial: Partial<AppThemeConfig>) => {
    const updated = { ...theme, ...partial };
    setTheme(updated);
    try {
      localStorage.setItem('gyroryder_theme', JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Reset theme helper
  const handleResetTheme = () => {
    const defaultTheme: AppThemeConfig = {
      bgColor: '#e0f2fe',
      bgImageUrl: undefined,
      bgDim: 0.15,
      accentColor: 'cyan',
    };
    setTheme(defaultTheme);
    try {
      localStorage.setItem('gyroryder_theme', JSON.stringify(defaultTheme));
    } catch {
      // ignore
    }
  };

  // Save language
  const handleSelectLang = (newLang: LanguageCode) => {
    setLang(newLang);
    try {
      localStorage.setItem('gyroryder_language', newLang);
    } catch {
      // ignore
    }
  };

  const handleToggleWakeLock = () => {
    const next = !keepScreenAwake;
    setKeepScreenAwake(next);
    localStorage.setItem('gyroryder_wakelock', String(next));
  };

  const t = (key: string) => translate(lang, key);

  return (
    <div
      className="relative w-full h-[100dvh] max-h-[100dvh] flex flex-col justify-between overflow-hidden text-slate-900 select-none transition-colors duration-300 pt-[max(env(safe-area-inset-top),6px)] pb-[max(env(safe-area-inset-bottom),8px)]"
      style={{
        backgroundColor: theme.bgColor || '#e0f2fe',
      }}
    >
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
          TOP BUBBLE HEADER (Unihorn template, guaranteed 100% visible gear icon)
          - Left: Matching cartoon rider logo + GyroRyder title & Benoît Dumont
          - Right: Settings Gear button (shrink-0, perfectly positioned on every phone)
          ========================================================================= */}
      <header className="relative z-10 shrink-0 mx-2 sm:mx-6 mt-1.5 sm:mt-2 px-3 sm:px-4 py-2 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-2xl shadow-sm flex items-center justify-between text-slate-900 gap-3 max-w-full">
        {/* Left: Matching squircle cartoon rider logo starting from yellow & GyroRyder Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 select-none min-w-0 flex-1">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-[#FBF3E4] shadow-sm border border-amber-200/80 shrink-0 flex items-center justify-center">
            <img
              src="/logo.png"
              alt="GyroRyder Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="flex flex-col min-w-0 truncate">
            <h1 className="text-base sm:text-xl font-black tracking-tight text-slate-900 leading-tight truncate">
              GyroRyder
            </h1>
            <span className="text-[10px] sm:text-[11px] font-semibold text-slate-500 truncate">
              Benoît Dumont
            </span>
          </div>
        </div>

        {/* Right: Settings Gear Button - Guaranteed 100% visible and accessible on all smartphone screens */}
        <div className="flex items-center shrink-0">
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200/80 text-slate-700 flex items-center justify-center shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
            title={t('settings_title')}
            aria-label={t('settings_title')}
          >
            <Settings className="w-5 h-5 text-slate-700" />
          </button>
        </div>
      </header>

      {/* =========================================================================
          MAIN CENTER STAGE: DEDICATED GYRORYDER SPEEDOMETER & TRIP TELEMETRY
          ========================================================================= */}
      <main className="relative z-10 flex-1 flex flex-col justify-start px-2 sm:px-4 py-1.5 my-auto select-none overflow-y-auto overflow-x-hidden">
        <EucSpeedometer lang={lang} accentColor={theme.accentColor} />
      </main>

      {/* =========================================================================
          SETTINGS MODAL (Matching template, pale bubble cards, matching logo size)
          ========================================================================= */}
      <HornSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        lang={lang}
        onSelectLang={handleSelectLang}
        volume={1.0}
        onVolumeChange={() => {}}
        hapticsEnabled={true}
        onToggleHaptics={() => {}}
        nightFlash={false}
        onToggleNightFlash={() => {}}
        allKeysMode={false}
        onToggleAllKeys={() => {}}
        pocketLock={false}
        onTogglePocketLock={() => {}}
        keepScreenAwake={keepScreenAwake}
        onToggleWakeLock={handleToggleWakeLock}
        shakeToHonk={false}
        onToggleShake={() => {}}
        activeSound={null}
        onUploadSound={() => {}}
        onDeleteActiveSound={() => {}}
        onToggleLoop={() => {}}
        theme={theme}
        onUpdateTheme={handleUpdateTheme}
        onResetTheme={handleResetTheme}
        onTestClicker={() => {}}
      />
    </div>
  );
};
