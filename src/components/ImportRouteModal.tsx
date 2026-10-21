/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle2, AlertCircle, Mountain, X, ArrowRight } from 'lucide-react';
import { ActivityMetadata } from '../types';
import { parseGPX } from '../utils/gpxParser';
import { INITIAL_ADVENTURES } from '../data/sampleAdventures';

interface ImportRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectActivity: (activity: ActivityMetadata) => void;
}

export const ImportRouteModal: React.FC<ImportRouteModalProps> = ({
  isOpen,
  onClose,
  onSelectActivity,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<ActivityMetadata | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const handleFile = (file: File) => {
    setIsProcessing(true);
    setErrorMessage(null);
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const activity = parseGPX(text, file.name);
        setParsedPreview(activity);
        setIsProcessing(false);
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Could not parse GPX file. Please ensure it contains standard GPS track points.'
        );
        setIsProcessing(false);
      }
    };

    reader.onerror = () => {
      setErrorMessage('Failed to read file.');
      setIsProcessing(false);
    };

    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleConfirmImport = () => {
    if (parsedPreview) {
      onSelectActivity(parsedPreview);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/80">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-2xl max-h-[88dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-base sm:text-xl font-bold text-white tracking-tight">Create 3D Route Flyover</h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              Import GPX / TCX from Strava, Garmin, Apple Watch, or pick an alpine route
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dropzone */}
        <div className="mt-5">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
              dragActive
                ? 'border-amber-400 bg-amber-400/5'
                : 'border-slate-700 bg-slate-950/50 hover:border-slate-600'
            }`}
          >
            <input
              type="file"
              id="gpxFileInput"
              accept=".gpx,.xml"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />
            <label htmlFor="gpxFileInput" className="cursor-pointer flex flex-col items-center">
              <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-amber-400 mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <span className="text-sm font-semibold text-white">
                Drag and drop your GPX file here, or <span className="text-amber-400 underline">browse files</span>
              </span>
              <span className="text-xs text-slate-500 mt-1">
                Works with Strava, Garmin, Komoot, Wahoo, AllTrails, Apple Health
              </span>
            </label>
          </div>

          {errorMessage && (
            <div className="mt-3 p-3 bg-red-950/60 border border-red-800/80 rounded-lg flex items-center gap-2 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Parsed Preview */}
          {parsedPreview && (
            <div className="mt-4 p-4 bg-slate-950 border border-slate-800 rounded-xl">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>Ready to generate 3D replay</span>
              </div>
              <h3 className="text-base font-bold text-white">{parsedPreview.title}</h3>
              <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800 text-center">
                <div>
                  <div className="text-[10px] text-slate-400">Points</div>
                  <div className="text-sm font-bold font-mono text-white">{parsedPreview.points.length}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Distance</div>
                  <div className="text-sm font-bold font-mono text-cyan-300">{parsedPreview.totalDistanceKm} km</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Elevation Gain</div>
                  <div className="text-sm font-bold font-mono text-amber-300">+{parsedPreview.totalElevationGainM} m</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-400">Peak Altitude</div>
                  <div className="text-sm font-bold font-mono text-emerald-300">{parsedPreview.maxElevationM} m</div>
                </div>
              </div>
              <button
                onClick={handleConfirmImport}
                className="w-full mt-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Launch 3D Flyover Replay</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Or Pick a Preloaded Epic Adventure */}
        <div className="mt-6 pt-5 border-t border-slate-800">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Or try one of our curated epic adventures:
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {INITIAL_ADVENTURES.map((adv) => (
              <button
                key={adv.id}
                onClick={() => {
                  onSelectActivity(adv);
                  onClose();
                }}
                className="group relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-left hover:border-amber-500/60 transition-all cursor-pointer"
              >
                <div className="h-24 w-full overflow-hidden bg-slate-800">
                  <img
                    src={adv.thumbnailUrl}
                    alt={adv.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-3">
                  <div className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                    {adv.sport}
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1 mt-0.5">
                    {adv.title}
                  </h4>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">
                    {adv.totalDistanceKm} km · +{adv.totalElevationGainM}m
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
