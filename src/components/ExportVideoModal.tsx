/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Download, Film, Sparkles, CheckCircle2, X, RefreshCw } from 'lucide-react';
import { ActivityMetadata } from '../types';
import { videoRecorder } from '../utils/videoRecorder';

interface ExportVideoModalProps {
  isOpen: boolean;
  activity: ActivityMetadata;
  canvas: HTMLCanvasElement | null;
  onClose: () => void;
  onStartExportFlyover: (onFinish: (blob: Blob) => void) => void;
  isExporting: boolean;
  exportProgress: number;
}

export const ExportVideoModal: React.FC<ExportVideoModalProps> = ({
  isOpen,
  activity,
  canvas,
  onClose,
  onStartExportFlyover,
  isExporting,
  exportProgress,
}) => {
  const [downloadBlob, setDownloadBlob] = useState<Blob | null>(null);
  const [selectedFormat, setSelectedFormat] = useState<'webm' | 'mp4'>('webm');
  const [selectedQuality, setSelectedQuality] = useState<'1080p' | '720p'>('1080p');

  if (!isOpen) return null;

  const handleStartRecording = () => {
    setDownloadBlob(null);
    onStartExportFlyover((blob) => {
      setDownloadBlob(blob);
    });
  };

  const handleDownload = () => {
    if (downloadBlob) {
      const filename = `${activity.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}_3d_recap.${selectedFormat}`;
      videoRecorder.downloadVideo(downloadBlob, filename);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 text-white shadow-2xl max-h-[88dvh] overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Film className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Export 3D Video Recap</h2>
              <div className="flex items-center gap-1.5 text-xs text-amber-400">
                <Sparkles className="w-3.5 h-3.5" />
                <span>100% Free · No Watermarks · No Subscriptions</span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isExporting}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Export Body */}
        <div className="py-5 space-y-4">
          {/* Free Guarantee Notice */}
          <div className="p-3.5 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/30 rounded-xl text-xs text-slate-300">
            <span className="font-semibold text-amber-300">Relive charges $38-$70/year for HD video export.</span> VividTrail 3D renders full HD video recordings directly in your browser with zero paywalls!
          </div>

          {!isExporting && !downloadBlob && (
            <>
              {/* Quality Preset */}
              <div>
                <label className="text-xs text-slate-400 block mb-2 font-medium">Export Quality</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedQuality('1080p')}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selectedQuality === '1080p'
                        ? 'bg-amber-500/20 border-amber-500 text-white font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-sm font-bold">1080p Full HD</div>
                    <div className="text-[11px] text-slate-400">Crisp high-bitrate rendering</div>
                  </button>
                  <button
                    onClick={() => setSelectedQuality('720p')}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      selectedQuality === '720p'
                        ? 'bg-amber-500/20 border-amber-500 text-white font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-sm font-bold">720p Standard</div>
                    <div className="text-[11px] text-slate-400">Smaller file size for quick sharing</div>
                  </button>
                </div>
              </div>

              {/* Format */}
              <div>
                <label className="text-xs text-slate-400 block mb-2 font-medium">Video Format</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setSelectedFormat('webm')}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      selectedFormat === 'webm'
                        ? 'bg-slate-800 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    WebM (Universal Web & Chrome)
                  </button>
                  <button
                    onClick={() => setSelectedFormat('mp4')}
                    className={`px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                      selectedFormat === 'mp4'
                        ? 'bg-slate-800 border-amber-500 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    MP4 (Apple & Instagram)
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Export in Progress Bar */}
          {isExporting && (
            <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mx-auto" />
              <div>
                <div className="text-sm font-bold text-white">Recording 3D Flight Video...</div>
                <div className="text-xs text-slate-400 mt-1">
                  Flying through the route, capturing key milestones and photos
                </div>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-amber-400 h-2.5 rounded-full transition-all duration-200"
                  style={{ width: `${Math.round(exportProgress * 100)}%` }}
                />
              </div>
              <div className="text-xs font-mono text-amber-300">
                {Math.round(exportProgress * 100)}% Captured
              </div>
            </div>
          )}

          {/* Export Ready for Download */}
          {downloadBlob && !isExporting && (
            <div className="p-5 bg-emerald-950/40 border border-emerald-500/40 rounded-xl text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <div>
                <div className="text-sm font-bold text-white">Your Video is Ready!</div>
                <div className="text-xs text-slate-300 mt-1">
                  File size: {(downloadBlob.size / 1024 / 1024).toFixed(1)} MB · Ready to share on Instagram, Strava, or with friends
                </div>
              </div>
              <button
                onClick={handleDownload}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-lg"
              >
                <Download className="w-4 h-4" />
                <span>Download Video to Device</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
          <button
            onClick={onClose}
            disabled={isExporting}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            Close
          </button>
          {!downloadBlob && !isExporting && (
            <button
              onClick={handleStartRecording}
              className="px-5 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Film className="w-4 h-4" />
              <span>Record & Render Replay</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
