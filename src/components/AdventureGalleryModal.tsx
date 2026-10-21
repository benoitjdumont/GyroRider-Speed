/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Mountain, ArrowRight, X, Clock, TrendingUp, Camera, Plus } from 'lucide-react';
import { ActivityMetadata } from '../types';

interface AdventureGalleryModalProps {
  isOpen: boolean;
  adventures: ActivityMetadata[];
  activeId: string;
  onClose: () => void;
  onSelect: (adv: ActivityMetadata) => void;
  onOpenImport: () => void;
}

export const AdventureGalleryModal: React.FC<AdventureGalleryModalProps> = ({
  isOpen,
  adventures,
  activeId,
  onClose,
  onSelect,
  onOpenImport,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-2xl max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800 shrink-0">
          <div>
            <h2 className="text-base sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <span>Kids Electric Unicycle Adventures</span>
              <span className="text-xs bg-yellow-400 text-slate-950 font-black px-2 py-0.5 rounded-full">EUC ONLY</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Fly through fun 3D wheel adventures or import your own GPX ride!
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gallery Grid */}
        <div className="flex-1 overflow-y-auto py-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {adventures.map((adv) => {
            const isActive = adv.id === activeId;
            return (
              <div
                key={adv.id}
                className={`group relative rounded-xl overflow-hidden border bg-slate-950 transition-all flex flex-col ${
                  isActive
                    ? 'border-amber-500 ring-2 ring-amber-500/30'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="relative h-36 w-full overflow-hidden bg-slate-800">
                  <img
                    src={adv.thumbnailUrl || '/src/assets/images/adventure_mont_blanc_1792588253407.jpg'}
                    alt={adv.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/70 text-[10px] uppercase font-bold text-cyan-300 tracking-wider flex items-center gap-1">
                    <span>⚡ EUC RIDE</span>
                  </div>
                  {isActive && (
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-amber-500 text-[10px] font-bold text-slate-950">
                      Active
                    </div>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-white line-clamp-1">{adv.title}</h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {adv.description || `${adv.totalDistanceKm} km adventure with ${adv.totalElevationGainM}m elevation gain.`}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-900 grid grid-cols-3 gap-2 text-center">
                    <div>
                      <div className="text-[10px] text-slate-400">Distance</div>
                      <div className="text-xs font-bold font-mono text-cyan-300">{adv.totalDistanceKm} km</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Elevation</div>
                      <div className="text-xs font-bold font-mono text-amber-300">+{adv.totalElevationGainM} m</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">Photos</div>
                      <div className="text-xs font-bold font-mono text-emerald-300">{adv.photos.length}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onSelect(adv);
                      onClose();
                    }}
                    className={`w-full mt-4 py-2 text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-slate-800 text-slate-300'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                    }`}
                  >
                    <span>{isActive ? 'Currently Playing' : 'Fly this Route'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-between items-center shrink-0">
          <span className="text-xs text-slate-400">
            {adventures.length} adventures available
          </span>
          <button
            onClick={() => {
              onClose();
              onOpenImport();
            }}
            className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Import New GPX Route</span>
          </button>
        </div>
      </div>
    </div>
  );
};
