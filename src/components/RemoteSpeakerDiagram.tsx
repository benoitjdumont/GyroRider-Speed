/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Bluetooth, Radio, Volume2, Smartphone, Zap, ShieldCheck } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';

interface RemoteSpeakerDiagramProps {
  lang: LanguageCode;
  compact?: boolean;
}

export const RemoteSpeakerDiagram: React.FC<RemoteSpeakerDiagramProps> = ({ lang, compact = false }) => {
  const t = (key: string) => translate(lang, key);

  return (
    <div className="w-full bg-slate-900/90 backdrop-blur-xl border border-white/15 rounded-3xl p-4 text-white shadow-xl relative overflow-hidden">
      {/* Background Tech Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-950/40 to-slate-950/80 pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between pb-3 mb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-gradient-to-tr from-amber-200 to-rose-200 text-slate-900 flex items-center justify-center font-bold text-xs shadow-sm">
            ⚡
          </div>
          <div>
            <h4 className="text-xs font-bold text-white tracking-wide">
              {t('schematic_title')}
            </h4>
            <p className="text-[10px] text-slate-300">
              {t('ultra_low_latency')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-400/15 border border-emerald-400/30 px-2.5 py-0.5 rounded-full text-[9px] font-bold text-emerald-300">
          <ShieldCheck className="w-3 h-3 text-emerald-300" />
          <span>PRO NATIVE</span>
        </div>
      </div>

      {/* Comic Technical Schematic Poster (Matching User Reference Image 3) */}
      <div className="relative z-10 bg-slate-950/80 border border-white/15 rounded-2xl overflow-hidden my-2 shadow-inner group">
        <img
          src="/src/assets/images/gyroryder_remote_diagram_1792841112027.jpg"
          alt="GyroRyder Wireless Schematic - 1. Handlebar Remote, 2. Phone Hub, 3. Bluetooth Speaker"
          className="w-full max-h-[360px] object-contain mx-auto transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>


      {/* 3 Step Descriptions */}
      <div className="grid grid-cols-3 gap-2 text-center pt-1 relative z-10">
        <div className="p-2 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] font-bold text-amber-200">
            {t('schematic_step_1')}
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5 font-medium leading-tight">
            {t('schematic_step_1_sub')}
          </div>
        </div>

        <div className="p-2 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] font-bold text-sky-200">
            {t('schematic_step_2')}
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5 font-medium leading-tight">
            {t('schematic_step_2_sub')}
          </div>
        </div>

        <div className="p-2 rounded-2xl bg-white/5 border border-white/10">
          <div className="text-[11px] font-bold text-emerald-300">
            {t('schematic_step_3')}
          </div>
          <div className="text-[9px] text-slate-300 mt-0.5 font-medium leading-tight">
            {t('schematic_step_3_sub')}
          </div>
        </div>
      </div>

      {/* Quick Setup Instructions Checklist */}
      <div className="mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-200 space-y-1.5 relative z-10 font-medium">
        <div className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-300" />
          <span>{t('mounting_guide')}</span>
        </div>
        <ol className="list-decimal list-inside space-y-1 text-slate-300 text-[10.5px] leading-relaxed pl-1">
          <li>{t('guide_step_1')}</li>
          <li>{t('guide_step_2')}</li>
          <li>{t('guide_step_3')}</li>
        </ol>
      </div>
    </div>
  );
};
