/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bluetooth, Radio, Volume2, Smartphone, Sparkles } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface RemoteSpeakerDiagramProps {
  lang: LanguageCode;
  compact?: boolean;
}

export const RemoteSpeakerDiagram: React.FC<RemoteSpeakerDiagramProps> = ({ lang, compact = false }) => {
  const t = (key: string) => translate(lang, key);

  return (
    <div className="w-full bg-slate-900/90 border border-purple-500/30 rounded-3xl p-3 sm:p-4 text-white shadow-xl relative overflow-hidden">
      {/* Playful Ambient Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-base sm:text-lg">🚲</span>
          <span className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-purple-300 tracking-wide">
            How RideHorn Works on Your Ride
          </span>
        </div>
        <span className="text-[9px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full">
          Wireless Setup
        </span>
      </div>

      {/* --- ILLUSTRATED 3-STEP FLOW DRAWING --- */}
      <div className="grid grid-cols-3 gap-1 sm:gap-2 items-center text-center relative">
        {/* Step 1: Bluetooth Remote */}
        <div className="flex flex-col items-center p-2 rounded-2xl bg-slate-950/80 border border-purple-500/30 shadow-md">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center text-xl sm:text-2xl shadow-lg mb-1 animate-pulse">
            👆
          </div>
          <div className="text-[10px] sm:text-xs font-black text-amber-300 leading-tight">
            1. Remote
          </div>
          <div className="text-[8px] sm:text-[9px] text-slate-400 mt-0.5">
            Handlebar Button
          </div>
        </div>

        {/* Animated Arrow 1 (Bluetooth Signal) */}
        <div className="flex flex-col items-center justify-center -my-1">
          <div className="flex items-center text-purple-400 gap-0.5 animate-pulse text-[10px]">
            <Radio className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-mono text-[8px] hidden sm:inline">BLE</span>
            <span>&rarr;</span>
          </div>
        </div>

        {/* Step 2: Phone with RideHorn App */}
        <div className="flex flex-col items-center p-2 rounded-2xl bg-slate-950/80 border border-cyan-500/30 shadow-md">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-500 text-slate-950 flex items-center justify-center text-xl sm:text-2xl shadow-lg mb-1">
            📱
          </div>
          <div className="text-[10px] sm:text-xs font-black text-cyan-300 leading-tight">
            2. Your Phone
          </div>
          <div className="text-[8px] sm:text-[9px] text-slate-400 mt-0.5">
            RideHorn App
          </div>
        </div>
      </div>

      {/* Downward connection to Speaker */}
      <div className="flex items-center justify-center my-1 text-purple-400 text-xs">
        <span className="text-[9px] bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800 text-purple-300 font-mono flex items-center gap-1">
          <Bluetooth className="w-3 h-3 text-cyan-400" />
          <span>Bluetooth Audio Link &darr;</span>
        </span>
      </div>

      {/* Step 3: Bluetooth Speaker on Wheel / Bike */}
      <div className="p-2 sm:p-2.5 rounded-2xl bg-gradient-to-r from-purple-950/80 to-slate-950 border border-purple-500/40 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 text-white flex items-center justify-center text-xl shadow-lg shrink-0">
            🔊
          </div>
          <div className="text-left">
            <div className="text-[11px] sm:text-xs font-black text-white flex items-center gap-1">
              <span>3. External Speaker</span>
              <span className="text-[8px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded font-mono">
                LOUD!
              </span>
            </div>
            <div className="text-[9px] text-slate-300">
              Mounted on EUC, Bike, or Scooter frame
            </div>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-black text-amber-300 animate-bounce block">
            📢 BLAST!
          </span>
          <span className="text-[8px] text-slate-400">Alerts traffic</span>
        </div>
      </div>

      {!compact && (
        <p className="text-[9px] text-slate-400 text-center mt-2.5 leading-relaxed">
          💡 <em>Tip: Pair any Bluetooth mini remote clicker to your phone. When you press the remote button, RideHorn plays your custom sound through your connected bike or wheel speaker!</em>
        </p>
      )}
    </div>
  );
};
