/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';
import { RemoteSpeakerDiagram } from './RemoteSpeakerDiagram';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Pastel Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-200 text-amber-950 flex items-center justify-center text-lg shadow-sm">
              ℹ️
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5 leading-none">
                <span>{t('about_title')}</span>
                <span className="text-[10px] bg-purple-200/20 text-purple-200 border border-purple-300/30 px-2 py-0.5 rounded-full font-medium">
                  Free v1.0
                </span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {t('about_subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* Logo & Hero card */}
          <div className="text-center bg-white/5 border border-white/10 rounded-3xl p-4 shadow-sm space-y-2">
            <div className="relative inline-block">
              <img
                src="/src/assets/images/euc_cartoon_rider_1792785164861.jpg"
                alt="GyroRyder Cartoon EUC Rider"
                className="w-20 h-20 mx-auto rounded-full object-cover ring-4 ring-purple-300/40 shadow-md bg-slate-900"
              />
              <span className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-200 to-rose-200 text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                EUC Rider
              </span>
            </div>

            <h3 className="text-lg font-black bg-gradient-to-r from-amber-200 via-rose-200 to-purple-200 bg-clip-text text-transparent">
              {t('app_title')}
            </h3>
            <p className="text-[12px] text-slate-200 leading-relaxed max-w-xs mx-auto font-medium">
              {t('about_desc')}
            </p>
          </div>

          {/* Illustrated Setup Diagram */}
          <RemoteSpeakerDiagram lang={lang} />

          {/* Features highlight */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2.5 shadow-sm">
            <h4 className="font-bold text-amber-200 text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{t('features_title')}</span>
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-200 pl-1 list-disc list-inside font-medium leading-relaxed">
              <li>{t('feat_visualizer')}</li>
              <li>{t('feat_remote')}</li>
              <li>{t('feat_custom_audio')}</li>
              <li>{t('feat_volume')}</li>
              <li>{t('feat_speaker')}</li>
              <li>{t('feat_themes')}</li>
              <li>{t('feat_multilingual')}</li>
              <li>{t('feat_free')}</li>
            </ul>
          </div>
        </div>

        {/* Footer Credit & Close */}
        <div className="p-3 bg-white/5 border-t border-white/10 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-300 font-medium">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-purple-200 via-rose-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-full text-xs cursor-pointer shadow-sm active:scale-95 transition-transform"
          >
            {t('dismiss')}
          </button>
        </div>
      </div>
    </div>
  );
};
