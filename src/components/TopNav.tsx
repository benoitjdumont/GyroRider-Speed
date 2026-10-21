/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Upload, Compass, Film, Share2, Zap } from 'lucide-react';

interface TopNavProps {
  activeAppTab: 'flyover' | 'euc_horn';
  onSelectAppTab: (tab: 'flyover' | 'euc_horn') => void;
  onOpenImport: () => void;
  onOpenGallery: () => void;
  onOpenComparison?: () => void;
  onOpenExport?: () => void;
  onOpenShare: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeAppTab,
  onSelectAppTab,
  onOpenImport,
  onOpenGallery,
  onOpenShare,
}) => {
  return (
    <header className="relative z-30 w-full bg-slate-950/95 border-b border-cyan-900/30 text-white shrink-0 px-3 sm:px-5 py-2">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand: GyroRider 3D with Electric Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <img
            src="/src/assets/images/gyrorider_euc_logo_1792591558714.jpg"
            alt="GyroRider 3D Mascot Logo"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-cover ring-2 ring-cyan-400 shadow-[0_0_12px_rgba(6,182,212,0.4)]"
          />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 font-black text-sm sm:text-base tracking-tight">
              <span className="bg-gradient-to-r from-cyan-400 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
                GYRORIDER
              </span>
              <span className="px-1.5 py-0.2 bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 rounded-md text-[10px] font-mono">
                3D
              </span>
            </div>
            <div className="text-[10px] text-cyan-300/80 font-medium flex items-center gap-1">
              <span>⚡ Kids Electric Wheel</span>
            </div>
          </div>
        </div>

        {/* Center: Clean Segmented App Mode Switcher */}
        <div className="flex items-center bg-slate-900/90 border border-cyan-900/40 rounded-2xl p-1 shadow-inner shrink-0">
          <button
            onClick={() => onSelectAppTab('flyover')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeAppTab === 'flyover'
                ? 'bg-gradient-to-r from-cyan-400 to-cyan-500 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">🚀 3D Ride</span>
            <span className="xs:hidden">3D</span>
          </button>

          <button
            onClick={() => onSelectAppTab('euc_horn')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeAppTab === 'euc_horn'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md font-extrabold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">⚡ Turbo Horn</span>
            <span className="xs:hidden">Horn</span>
          </button>
        </div>

        {/* Right Actions: Routes & Share */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onOpenGallery}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 rounded-xl text-xs font-semibold text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer shadow-sm"
            title="Browse Kid EUC Adventures"
          >
            <Film className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Adventures</span>
          </button>

          <button
            onClick={onOpenShare}
            className="p-1.5 sm:px-2.5 sm:py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/40 rounded-xl text-xs font-semibold text-amber-300 transition-colors cursor-pointer shadow-sm flex items-center gap-1"
            title="Share with Friends"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            onClick={onOpenImport}
            className="p-1.5 sm:px-2.5 sm:py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold rounded-xl text-xs transition-colors cursor-pointer shadow-sm flex items-center gap-1"
            title="Import GPX Route"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">GPX</span>
          </button>
        </div>
      </div>
    </header>
  );
};
