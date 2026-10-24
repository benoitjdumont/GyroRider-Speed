/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bell, Volume2, Shield, Zap, Sparkles, Lock, Unlock, Moon, Check } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface LockScreenNotificationCardProps {
  isHonking: boolean;
  onTriggerHonkStart: () => void;
  onTriggerHonkEnd: () => void;
  soundName: string;
  pocketLock: boolean;
  onTogglePocketLock: () => void;
  nightFlash: boolean;
  onToggleNightFlash: () => void;
  lang: LanguageCode;
}

export const LockScreenNotificationCard: React.FC<LockScreenNotificationCardProps> = ({
  isHonking,
  onTriggerHonkStart,
  onTriggerHonkEnd,
  soundName,
  pocketLock,
  onTogglePocketLock,
  nightFlash,
  onToggleNightFlash,
  lang,
}) => {
  const t = (key: string) => translate(lang, key);

  return (
    <div className="w-full max-w-md mx-auto transition-all duration-200">
      {/* Android System Style Lock Screen Notification Card */}
      <div className={`relative rounded-3xl backdrop-blur-2xl border transition-all duration-200 p-3.5 shadow-2xl overflow-hidden ${
        isHonking
          ? 'bg-gradient-to-r from-amber-950/70 via-slate-900/90 to-rose-950/70 border-amber-300/60 ring-2 ring-amber-300/30'
          : 'bg-slate-900/85 border-white/20'
      }`}>
        {/* Subtle Android notification background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/10 rounded-full blur-2xl pointer-events-none" />

        {/* Card Header: Android App Header (Squircle APK icon + App Name + Timestamp) */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            {/* Standard Android APK Application Icon (Squircle shape with glass gloss) */}
            <div className="relative w-7 h-7 rounded-[22%] overflow-hidden bg-slate-950 shadow-sm border border-white/25 shrink-0 ring-1 ring-black/40">
              <img
                src="/src/assets/images/euc_cartoon_rider_1792785164861.jpg"
                alt="GyroRyder App Icon"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/20 pointer-events-none" />
            </div>

            <div className="flex items-center gap-1.5 leading-none">
              <span className="font-bold text-xs text-white tracking-wide">
                GyroRyder
              </span>
              <span className="text-[10px] text-slate-400">•</span>
              <span className="text-[10px] text-slate-300 font-medium">
                Écran verrouillé
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[9px] bg-amber-300/20 text-amber-200 border border-amber-300/30 font-bold px-2 py-0.5 rounded-full">
              ⚜️ Benoît Dumont
            </span>
          </div>
        </div>

        {/* Card Main Body */}
        <div className="flex items-center justify-between gap-3 my-1">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4 className="font-black text-sm text-white truncate tracking-tight">
                {isHonking ? 'KLAXON ACTIF EN COURS!' : 'Prêt à klaxonner'}
              </h4>
              {isHonking && (
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping shrink-0" />
              )}
            </div>

            <p className="text-[11px] text-slate-300 truncate mt-0.5 font-medium flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate">{soundName || 'Klaxon Haute Puissance'}</span>
            </p>
          </div>

          {/* Mini Realtime Waveform Spectrum on Notification Card */}
          <div className="flex items-end gap-1 h-7 px-2 py-1 bg-black/40 rounded-xl border border-white/10 shrink-0">
            {[14, 22, 10, 26, 18, 24, 12].map((baseH, i) => {
              const h = isHonking
                ? Math.min(24, Math.max(6, Math.round(baseH + Math.sin(Date.now() * 0.03 + i) * 10)))
                : 4;
              return (
                <div
                  key={i}
                  style={{ height: `${h}px` }}
                  className={`w-1 rounded-full transition-all duration-75 ${
                    isHonking ? 'bg-gradient-to-t from-amber-300 to-rose-400' : 'bg-slate-500'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Live Active Interaction Buttons */}
        <div className="grid grid-cols-12 gap-2 pt-2.5 mt-2 border-t border-white/10">
          {/* Main Giant Horn Trigger Button */}
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onTriggerHonkStart();
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              onTriggerHonkEnd();
            }}
            onPointerLeave={onTriggerHonkEnd}
            onPointerCancel={onTriggerHonkEnd}
            onTouchStart={(e) => {
              e.preventDefault();
              onTriggerHonkStart();
            }}
            onTouchEnd={(e) => {
              e.preventDefault();
              onTriggerHonkEnd();
            }}
            onTouchCancel={onTriggerHonkEnd}
            className={`col-span-7 py-2 px-3 rounded-2xl font-black text-xs flex items-center justify-center gap-1.5 transition-all select-none active:scale-95 cursor-pointer shadow-md ${
              isHonking
                ? 'bg-gradient-to-r from-rose-400 via-amber-300 to-pink-300 text-slate-950 ring-2 ring-white/60 scale-98'
                : 'bg-gradient-to-r from-amber-200 via-rose-200 to-purple-200 text-slate-950 hover:brightness-105'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-slate-950" />
            <span>{isHonking ? 'KLAXON!' : 'KLAXONNER'}</span>
          </button>

          {/* Quick Flash Night Trigger */}
          <button
            type="button"
            onClick={onToggleNightFlash}
            className={`col-span-2.5 py-2 px-1 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1 border transition-all active:scale-95 cursor-pointer ${
              nightFlash
                ? 'bg-amber-300/20 text-amber-200 border-amber-300/40'
                : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/15'
            }`}
            title="Flash de nuit"
          >
            <Zap className="w-3 h-3 text-amber-300" />
            <span>Flash</span>
          </button>

          {/* Quick Pocket Lock Toggle */}
          <button
            type="button"
            onClick={onTogglePocketLock}
            className={`col-span-2.5 py-2 px-1 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1 border transition-all active:scale-95 cursor-pointer ${
              pocketLock
                ? 'bg-rose-400/20 text-rose-300 border-rose-400/40'
                : 'bg-white/10 text-slate-300 border-white/10 hover:bg-white/15'
            }`}
            title="Verrou du pad"
          >
            {pocketLock ? <Lock className="w-3 h-3 text-rose-300" /> : <Unlock className="w-3 h-3 text-slate-300" />}
            <span>{pocketLock ? 'Verrou' : 'Déverr.'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
