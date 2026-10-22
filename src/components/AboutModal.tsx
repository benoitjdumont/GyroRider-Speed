/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Info, Heart, ShieldCheck, Sparkles, ExternalLink } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-purple-500/40 rounded-3xl p-4 sm:p-5 text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-400 to-pink-500 text-slate-950 flex items-center justify-center shadow-md">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white tracking-tight flex items-center gap-1.5">
                <span>About RideHorn</span>
                <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded-full font-mono">
                  v1.0.0
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">Rider & Kid Friendly Electric Horn</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto space-y-3.5 py-3 pr-1 text-xs overscroll-contain">
          {/* Logo & Hero card */}
          <div className="text-center bg-slate-900/90 border border-slate-800 rounded-3xl p-4 shadow-md space-y-2">
            <img
              src="/src/assets/images/gyrorider_euc_logo_1792591558714.jpg"
              alt="RideHorn EUC Rider"
              className="w-20 h-20 mx-auto rounded-2xl object-cover ring-4 ring-purple-400 shadow-xl"
            />
            <h3 className="text-lg font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400">
              RideHorn Free
            </h3>
            <p className="text-[11px] text-slate-300 leading-relaxed max-w-xs mx-auto">
              A playful, 100% free electric horn companion for <strong>Electric Unicycles (EUC)</strong>, <strong>E-Bikes</strong>, <strong>Scooters</strong>, and <strong>Kids</strong>!
            </p>
          </div>

          {/* Illustrated Setup Diagram */}
          <RemoteSpeakerDiagram lang={lang} />

          {/* Features highlight */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 space-y-2">
            <h4 className="font-black text-white text-xs flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Features & Highlights</span>
            </h4>
            <ul className="space-y-1.5 text-[11px] text-slate-300 pl-1 list-disc list-inside">
              <li><strong>Bluetooth Remote Support:</strong> Trigger the horn hands-free from your handlebar remote button.</li>
              <li><strong>Custom Sounds Only:</strong> Upload any audio file (MP3, WAV, OGG, M4A).</li>
              <li><strong>External Speaker Routing:</strong> Streams loud horn blasts to your bike or wheel speaker.</li>
              <li><strong>Keep Screen Awake:</strong> Prevents phone from sleeping while riding on handlebars.</li>
              <li><strong>Waking Screen Mode:</strong> Touch anywhere on the awake screen to honk.</li>
              <li><strong>Multilingual:</strong> Fully translated into 10 world languages.</li>
              <li><strong>100% Free & No Ads:</strong> Family-friendly with zero tracking.</li>
            </ul>
          </div>
        </div>

        {/* Footer Credit & Close */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-400 font-medium">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
};
