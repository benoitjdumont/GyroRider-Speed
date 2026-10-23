/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bluetooth, Radio, Volume2, Smartphone } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface RemoteSpeakerDiagramProps {
  lang: LanguageCode;
  compact?: boolean;
}

export const RemoteSpeakerDiagram: React.FC<RemoteSpeakerDiagramProps> = ({ lang, compact = false }) => {
  const t = (key: string) => translate(lang, key);

  return (
    <div className="w-full bg-slate-900/70 backdrop-blur-md border border-white/20 rounded-3xl p-3.5 text-white shadow-md relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="text-base">🚲</span>
          <span className="text-xs font-bold text-purple-200 tracking-wide">
            {t('schematic_title')}
          </span>
        </div>
        <span className="text-[9px] font-semibold bg-purple-200/20 text-purple-200 border border-purple-300/30 px-2.5 py-0.5 rounded-full">
          BLE + Audio
        </span>
      </div>

      {/* 3-Step Flow */}
      <div className="grid grid-cols-3 gap-2 items-center text-center relative">
        {/* Step 1: Remote */}
        <div className="flex flex-col items-center p-2 rounded-2xl bg-white/5 border border-white/10">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-200 to-rose-200 text-slate-800 flex items-center justify-center text-xl shadow-sm mb-1.5 animate-pulse">
            👆
          </div>
          <div className="text-[11px] font-bold text-amber-200 leading-tight">
            {t('schematic_step_1')}
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5">
            {t('schematic_step_1_sub')}
          </div>
        </div>

        {/* Signal Arrow */}
        <div className="flex flex-col items-center justify-center">
          <div className="flex items-center text-cyan-200 gap-1 text-[10px] bg-white/10 px-2 py-0.5 rounded-full border border-white/15">
            <Radio className="w-3 h-3 text-cyan-300 animate-spin" />
            <span className="font-medium text-[9px]">BLE &rarr;</span>
          </div>
        </div>

        {/* Step 2: Phone */}
        <div className="flex flex-col items-center p-2 rounded-2xl bg-white/5 border border-white/10">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-sky-200 to-indigo-200 text-slate-800 flex items-center justify-center text-xl shadow-sm mb-1.5">
            📱
          </div>
          <div className="text-[11px] font-bold text-sky-200 leading-tight">
            {t('schematic_step_2')}
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5">
            {t('schematic_step_2_sub')}
          </div>
        </div>
      </div>

      {/* Connection link to speaker */}
      <div className="flex items-center justify-center my-2">
        <span className="text-[9px] bg-white/10 px-3 py-0.5 rounded-full border border-white/15 text-purple-200 font-medium flex items-center gap-1.5">
          <Bluetooth className="w-3 h-3 text-sky-300" />
          <span>Bluetooth Audio &darr;</span>
        </span>
      </div>

      {/* Step 3: Speaker */}
      <div className="p-2.5 rounded-2xl bg-gradient-to-r from-rose-200/20 via-purple-200/20 to-sky-200/20 border border-white/20 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-200 to-amber-200 text-slate-800 flex items-center justify-center text-lg shadow-sm shrink-0">
            🔊
          </div>
          <div className="text-left leading-tight">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{t('schematic_step_3')}</span>
              <span className="text-[8px] bg-emerald-300/30 text-emerald-200 border border-emerald-300/40 px-1.5 py-0.2 rounded-full font-bold">
                LOUD
              </span>
            </div>
            <div className="text-[10px] text-slate-300 mt-0.5">
              {t('schematic_step_3_sub')}
            </div>
          </div>
        </div>

        <div className="text-right">
          <span className="text-xs font-bold bg-amber-200 text-amber-950 px-2.5 py-1 rounded-full shadow-sm animate-bounce inline-block">
            📢 {t('sound_horn')}
          </span>
        </div>
      </div>

      {!compact && (
        <p className="text-[10px] text-slate-300 text-center mt-2.5 leading-relaxed font-medium">
          💡 {t('schematic_tip')}
        </p>
      )}
    </div>
  );
};
