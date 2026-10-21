/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Check, X as XIcon, Sparkles, Heart } from 'lucide-react';

interface FreeComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FreeComparisonModal: React.FC<FreeComparisonModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const features = [
    {
      feature: 'High-Definition Video Export (1080p)',
      reliveFree: 'Locked (480p with watermarks)',
      relivePlus: '$38 – $70 / year',
      vividTrail: '100% Free · No Watermarks',
    },
    {
      feature: 'Photo Limits per Replay',
      reliveFree: 'Capped at 10 photos',
      relivePlus: 'Unlimited ($$$)',
      vividTrail: 'Unlimited Free Photos',
    },
    {
      feature: 'Background Soundtracks & Music',
      reliveFree: 'No music on free tier',
      relivePlus: 'Subscription required',
      vividTrail: '4 Procedural Soundtracks Included',
    },
    {
      feature: 'Route Trimming & Editing',
      reliveFree: 'Locked behind paywall',
      relivePlus: 'Subscription required',
      vividTrail: 'Full Free Route Trimming Tool',
    },
    {
      feature: 'Interactive Camera Angles (Chase, Topo, 3D Orbit)',
      reliveFree: 'Fixed camera only',
      relivePlus: 'Subscription required',
      vividTrail: 'All 4 3D Camera Modes Unlocked',
    },
    {
      feature: 'Playback Speed Controls (0.5x – 10x)',
      reliveFree: '1x only',
      relivePlus: 'Variable speed ($$$)',
      vividTrail: 'Free 0.5x, 1x, 2x, 5x, 10x',
    },
    {
      feature: '3D Terrain Styles (Satellite, Topo, Alpine, Dark)',
      reliveFree: 'Standard only',
      relivePlus: 'Special map styles ($$$)',
      vividTrail: 'All 4 Terrain Styles Included',
    },
    {
      feature: 'Ad-Free & Privacy First',
      reliveFree: 'Ad tracking & upsell prompts',
      relivePlus: 'Ad-free ($$$)',
      vividTrail: 'Zero Ads · 100% Client-Side Local',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-2xl max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">
                VividTrail 3D vs. Relive Plus
              </h2>
              <p className="text-[11px] sm:text-xs text-amber-400 mt-0.5">
                Our pledge: 100% free forever for outdoor enthusiasts, runners, cyclists, and hikers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-y-auto py-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Capability</th>
                  <th className="py-2.5 px-3 font-semibold text-slate-500">Relive Free</th>
                  <th className="py-2.5 px-3 font-semibold text-slate-400">Relive Plus ($$$)</th>
                  <th className="py-2.5 pl-3 font-bold text-amber-400">VividTrail 3D</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {features.map((item, i) => (
                  <tr key={i} className="hover:bg-slate-950/40">
                    <td className="py-3 pr-4 font-medium text-slate-200">{item.feature}</td>
                    <td className="py-3 px-3 text-slate-500">{item.reliveFree}</td>
                    <td className="py-3 px-3 text-slate-400">{item.relivePlus}</td>
                    <td className="py-3 pl-3 font-semibold text-emerald-400 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{item.vividTrail}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 p-4 bg-slate-950 border border-slate-800 rounded-xl flex items-start gap-3">
            <Heart className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-300">
              <strong className="text-white">Why did we build this?</strong> Outdoor adventures are meant to be celebrated, shared, and remembered. You should not have to pay an expensive yearly subscription just to see your cycling route or mountain hike in 3D, add your trail photos, and export high-res videos.
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer"
          >
            Got it, Let's Fly!
          </button>
        </div>
      </div>
    </div>
  );
};
