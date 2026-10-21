/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Camera,
  Layers,
  Music,
  Download,
  ChevronDown,
  ChevronUp,
  Mountain,
  Compass,
  Zap,
  TrendingUp,
  Clock,
  Sparkles,
  X,
  CloudRain,
  CloudSnow,
  Sun,
  CloudFog,
  Wind,
  Share2,
} from 'lucide-react';
import {
  ActivityMetadata,
  ReplaySettings,
  GeotaggedPhoto,
  Milestone,
  CameraMode,
  TerrainStyle,
  SoundtrackType,
  WeatherEffectType,
  HistoricalWeatherData,
} from '../types';

interface ReplayHUDProps {
  activity: ActivityMetadata;
  settings: ReplaySettings;
  progress: number;
  isPlaying: boolean;
  activePhoto: GeotaggedPhoto | null;
  activeMilestone: Milestone | null;
  isRecordingVideo: boolean;
  weatherData?: HistoricalWeatherData | null;
  onTogglePlay: () => void;
  onReset: () => void;
  onSeek: (progress: number) => void;
  onUpdateSettings: (newSettings: Partial<ReplaySettings>) => void;
  onDismissPhoto: () => void;
  onDismissMilestone: () => void;
  onOpenExportModal: () => void;
  onOpenEditModal: () => void;
  onOpenShare?: () => void;
}

export const ReplayHUD: React.FC<ReplayHUDProps> = ({
  activity,
  settings,
  progress,
  isPlaying,
  activePhoto,
  activeMilestone,
  isRecordingVideo,
  weatherData,
  onTogglePlay,
  onReset,
  onSeek,
  onUpdateSettings,
  onDismissPhoto,
  onDismissMilestone,
  onOpenExportModal,
  onOpenEditModal,
  onOpenShare,
}) => {
  const [isDockCollapsed, setIsDockCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<'controls' | 'camera' | 'style' | 'weather' | 'audio'>('controls');

  // Compute current telemetry from progress
  const pointsCount = activity.points.length;
  const currentIdx = Math.min(pointsCount - 1, Math.max(0, Math.floor(progress * (pointsCount - 1))));
  const currentPoint = activity.points[currentIdx] || activity.points[0];

  const currentDistKm = currentPoint ? (currentPoint.dist / 1000).toFixed(1) : '0.0';
  const currentEleM = currentPoint ? Math.round(currentPoint.ele) : 0;
  const currentSpeed = currentPoint ? (currentPoint.speed || 0).toFixed(1) : '0.0';
  const currentGrade = currentPoint ? (currentPoint.grade || 0).toFixed(1) : '0.0';

  // Format elapsed time
  const currentSeconds = Math.round(progress * activity.durationSeconds);
  const hrs = Math.floor(currentSeconds / 3600);
  const mins = Math.floor((currentSeconds % 3600) / 60);
  const secs = currentSeconds % 60;
  const timeFormatted = hrs > 0 
    ? `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    : `${mins}:${secs.toString().padStart(2, '0')}`;

  // Elevation Profile SVG Data
  const svgWidth = 860;
  const svgHeight = 70;
  const minEle = activity.minElevationM;
  const eleSpan = Math.max(1, activity.maxElevationM - minEle);

  const elevationPoints = activity.points
    .map((p, i) => {
      const x = (i / (pointsCount - 1)) * svgWidth;
      const y = svgHeight - ((p.ele - minEle) / eleSpan) * (svgHeight - 12) - 4;
      return `${x},${y}`;
    })
    .join(' ');

  const currentScrubberX = progress * svgWidth;

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newProgress = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(newProgress);
  };

  const getWeatherIcon = (cond?: string) => {
    switch (cond) {
      case 'snow': return <CloudSnow className="w-3.5 h-3.5 text-blue-200" />;
      case 'rain': 
      case 'storm': return <CloudRain className="w-3.5 h-3.5 text-cyan-300" />;
      case 'fog': return <CloudFog className="w-3.5 h-3.5 text-slate-300" />;
      default: return <Sun className="w-3.5 h-3.5 text-amber-300" />;
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden flex flex-col justify-between">
      {/* Top Section: Responsive Mobile & Desktop Layout */}
      <div className="p-2.5 sm:p-6 w-full">
        {/* MOBILE VIEW (< sm): Clean, Non-Blocking, Ultra-Streamlined */}
        <div className="sm:hidden flex flex-col gap-1.5 w-full">
          {/* Top Bar: Compact Title + Weather + Mini Actions */}
          <div className="flex items-center justify-between gap-1.5 w-full">
            <div className="pointer-events-auto bg-slate-900/90 backdrop-blur-md border border-slate-700/60 rounded-xl px-2.5 py-1.5 flex items-center gap-1.5 max-w-[210px] truncate shadow-lg">
              <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider shrink-0">
                {activity.sport === 'euc' ? 'EUC' : activity.sport.replace('_', ' ')}
              </span>
              <span className="text-slate-600 text-xs">·</span>
              <span className="text-xs font-bold text-white truncate">
                {activity.title}
              </span>
              {weatherData && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-sky-300 shrink-0 ml-0.5">
                  {getWeatherIcon(weatherData.condition)}
                  <span>{weatherData.temperatureC}°</span>
                </span>
              )}
            </div>

            {/* Mobile Action Buttons (Compact Touch Targets) */}
            <div className="pointer-events-auto flex items-center gap-1 shrink-0">
              {onOpenShare && (
                <button
                  onClick={onOpenShare}
                  className="p-1.5 text-amber-300 bg-slate-900/90 border border-amber-500/40 rounded-lg hover:bg-slate-800 transition-colors shadow-md cursor-pointer"
                  title="Share Adventure"
                >
                  <Share2 className="w-3.5 h-3.5 text-amber-400" />
                </button>
              )}
              <button
                onClick={onOpenEditModal}
                className="p-1.5 text-slate-200 bg-slate-900/90 border border-slate-700/60 rounded-lg hover:bg-slate-800 transition-colors shadow-md cursor-pointer"
                title="Add Photos"
              >
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
              </button>
              <button
                onClick={onOpenExportModal}
                className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors shadow-md cursor-pointer ${
                  isRecordingVideo
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950'
                }`}
                title="Free HD Export"
              >
                <Download className="w-3 h-3" />
                <span>{isRecordingVideo ? 'REC' : 'HD'}</span>
              </button>
            </div>
          </div>

          {/* Mobile Telemetry Glass Strip (Unboxed Minimalist HUD) */}
          <div className="pointer-events-auto bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-xl px-3 py-1 text-white shadow-lg flex items-center justify-between text-[11px] font-mono">
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-slate-400 uppercase font-sans">Speed</span>
              <span className="font-bold text-white tabular-nums">{currentSpeed} <span className="text-[9px] font-normal text-slate-400 font-sans">km/h</span></span>
            </div>
            <span className="text-slate-700">·</span>
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-slate-400 uppercase font-sans">Alt</span>
              <span className="font-bold text-amber-300 tabular-nums">{currentEleM}m</span>
            </div>
            <span className="text-slate-700">·</span>
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-slate-400 uppercase font-sans">Dist</span>
              <span className="font-bold text-cyan-300 tabular-nums">{currentDistKm}km</span>
            </div>
            <span className="text-slate-700">·</span>
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-slate-400 uppercase font-sans">Grade</span>
              <span className="font-bold text-emerald-300 tabular-nums">{currentGrade}%</span>
            </div>
          </div>
        </div>

        {/* DESKTOP VIEW (>= sm): Spacious Telemetry Card & Full Buttons */}
        <div className="hidden sm:flex items-start justify-between">
          <div className="pointer-events-auto bg-slate-900/90 border border-slate-700/60 rounded-xl p-4 text-white shadow-xl max-w-md">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
                {activity.sport === 'euc' ? 'Electric Unicycle (EUC)' : activity.sport.replace('_', ' ')}
              </span>
              <span className="text-slate-500 text-xs">·</span>
              <span className="text-xs text-slate-400">{activity.date}</span>
              <span className="text-slate-500 text-xs">·</span>
              <span className="text-xs text-slate-400">{activity.locationName}</span>

              {/* Historical Weather Badge */}
              {weatherData && (
                <>
                  <span className="text-slate-500 text-xs">·</span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-300 bg-slate-800/80 px-2 py-0.5 rounded-md border border-slate-700">
                    {getWeatherIcon(weatherData.condition)}
                    <span>{weatherData.temperatureC}°C</span>
                    <span className="text-slate-400 text-[10px]">({weatherData.description})</span>
                  </span>
                </>
              )}
            </div>
            <h1 className="text-lg font-bold text-white tracking-tight leading-snug line-clamp-1">
              {activity.title}
            </h1>

            {/* Real-time Telemetry Grid */}
            <div className="grid grid-cols-4 gap-2 mt-3 pt-3 border-t border-slate-800 text-center">
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Speed</div>
                <div className="text-base font-bold font-mono tabular-nums text-white">
                  {currentSpeed} <span className="text-[10px] font-normal text-slate-400">km/h</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Altitude</div>
                <div className="text-base font-bold font-mono tabular-nums text-amber-300">
                  {currentEleM} <span className="text-[10px] font-normal text-slate-400">m</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Distance</div>
                <div className="text-base font-bold font-mono tabular-nums text-cyan-300">
                  {currentDistKm} <span className="text-[10px] font-normal text-slate-400">km</span>
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider">Grade</div>
                <div className="text-base font-bold font-mono tabular-nums text-emerald-300">
                  {currentGrade}%
                </div>
              </div>
            </div>
          </div>

          {/* Top Right: Action Buttons */}
          <div className="pointer-events-auto flex items-center gap-2">
            {onOpenShare && (
              <button
                onClick={onOpenShare}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-300 bg-slate-900/90 border border-amber-500/40 rounded-lg hover:bg-slate-800 transition-colors shadow-lg cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-amber-400" />
                <span>Share</span>
              </button>
            )}
            <button
              onClick={onOpenEditModal}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900/90 border border-slate-700/60 rounded-lg hover:bg-slate-800 transition-colors shadow-lg cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-cyan-400" />
              <span>Add Photos</span>
            </button>
            <button
              onClick={onOpenExportModal}
              className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors shadow-lg cursor-pointer ${
                isRecordingVideo
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 font-bold'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isRecordingVideo ? 'Recording HD...' : 'Free HD Export'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Center Alerts: Photo Popup Card & Milestone Notification */}
      <div className="flex flex-col items-center justify-center px-4 mb-2 pointer-events-none">
        {/* Milestone Banner */}
        {activeMilestone && (
          <div className="pointer-events-auto mb-3 max-w-md w-full bg-slate-950/95 border border-amber-500/50 rounded-xl p-3.5 shadow-2xl flex items-center justify-between transition-all transform animate-in fade-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0">
                {activeMilestone.type === 'summit' ? (
                  <Mountain className="w-5 h-5 text-amber-400" />
                ) : activeMilestone.type === 'max_speed' ? (
                  <Zap className="w-5 h-5 text-cyan-400" />
                ) : (
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                )}
              </div>
              <div>
                <div className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                  {activeMilestone.title}
                </div>
                <div className="text-sm font-semibold text-white">
                  {activeMilestone.subtitle}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-base font-bold text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-md border border-amber-500/30">
                {activeMilestone.value}
              </span>
              <button
                onClick={onDismissMilestone}
                className="p-1 text-slate-400 hover:text-white rounded-md transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Photo Popup Polaroid Card */}
        {activePhoto && (
          <div className="pointer-events-auto max-w-sm w-full bg-white text-slate-900 rounded-xl p-3 shadow-2xl transition-all transform animate-in zoom-in-95 duration-200">
            <div className="relative rounded-lg overflow-hidden bg-slate-100 aspect-video mb-2.5 border border-slate-200">
              <img
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                onClick={onDismissPhoto}
                className="absolute top-2 right-2 p-1 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
              {activePhoto.elevationM && (
                <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 rounded text-[11px] font-mono text-white">
                  {activePhoto.elevationM}m elevation
                </div>
              )}
            </div>
            <div className="px-1">
              <h3 className="text-sm font-bold text-slate-900 leading-tight">
                {activePhoto.title}
              </h3>
              {activePhoto.caption && (
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {activePhoto.caption}
                </p>
              )}
              <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>At {activePhoto.distanceKm || (currentPoint.dist / 1000).toFixed(1)} km</span>
                <button
                  onClick={onDismissPhoto}
                  className="font-semibold text-orange-600 hover:text-orange-700 cursor-pointer"
                >
                  Continue Replay →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Unified Control Dock */}
      <div className="w-full flex flex-col items-center justify-end pb-4 px-3 sm:px-6">
        <button
          onClick={() => setIsDockCollapsed(!isDockCollapsed)}
          className="pointer-events-auto mb-1.5 flex items-center gap-1.5 px-3 py-1 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 rounded-t-lg text-xs font-medium text-slate-300 transition-colors cursor-pointer"
        >
          {isDockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Show Flight Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Hide Controls (Zen Mode)</span>
            </>
          )}
        </button>

        {!isDockCollapsed && (
          <div className="pointer-events-auto w-full max-w-2xl mx-auto bg-slate-900/95 border border-slate-700/60 rounded-2xl shadow-2xl p-3 sm:p-4 text-white">
            {/* Interactive Elevation Scrubber Chart */}
            <div className="mb-3 relative group">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1 px-1">
                <span className="flex items-center gap-1 font-mono text-[11px]">
                  <Clock className="w-3 h-3 text-slate-400" />
                  {timeFormatted} / {Math.floor(activity.durationSeconds / 60)}m
                </span>
                <span className="font-mono text-[11px] text-slate-400">
                  Elevation: {minEle}m — {activity.maxElevationM}m
                </span>
                <span className="font-mono text-[11px] text-slate-300 font-semibold">
                  {Math.round(progress * 100)}%
                </span>
              </div>

              {/* Elevation SVG Chart */}
              <div className="relative h-11 sm:h-20 w-full bg-slate-950/70 border border-slate-800 rounded-lg overflow-hidden cursor-pointer">
                <svg
                  viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                  preserveAspectRatio="none"
                  className="w-full h-full"
                  onClick={handleSvgClick}
                >
                  <defs>
                    <linearGradient id="eleGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.75" />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>

                  <polygon
                    points={`0,${svgHeight} ${elevationPoints} ${svgWidth},${svgHeight}`}
                    fill="url(#eleGrad)"
                  />

                  <polyline
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="2"
                    points={elevationPoints}
                  />

                  {activity.milestones.map((ms) => {
                    const x = (ms.pointIndex / (pointsCount - 1)) * svgWidth;
                    return (
                      <g key={ms.id}>
                        <line
                          x1={x}
                          y1="0"
                          x2={x}
                          y2={svgHeight}
                          stroke="#ef4444"
                          strokeWidth="1.5"
                          strokeDasharray="2,2"
                        />
                        <circle cx={x} cy="8" r="4" fill="#ef4444" />
                      </g>
                    );
                  })}

                  {activity.photos.map((ph) => {
                    const x = (ph.pointIndex / (pointsCount - 1)) * svgWidth;
                    return (
                      <g key={ph.id}>
                        <line
                          x1={x}
                          y1="0"
                          x2={x}
                          y2={svgHeight}
                          stroke="#38bdf8"
                          strokeWidth="1"
                        />
                        <circle cx={x} cy="10" r="3" fill="#38bdf8" />
                      </g>
                    );
                  })}

                  <line
                    x1={currentScrubberX}
                    y1="0"
                    x2={currentScrubberX}
                    y2={svgHeight}
                    stroke="#ffffff"
                    strokeWidth="2.5"
                  />
                  <circle cx={currentScrubberX} cy="12" r="5" fill="#ffffff" />
                </svg>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.001"
                  value={progress}
                  onChange={(e) => onSeek(parseFloat(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  title="Scrub replay timeline"
                />
              </div>
            </div>

            {/* Controls Toolbar & Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  onClick={onTogglePlay}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center justify-center transition-colors shadow-lg cursor-pointer shrink-0"
                  title={isPlaying ? 'Pause' : 'Play Flyover'}
                >
                  {isPlaying ? <Pause className="w-4 h-4 sm:w-5 sm:h-5 fill-current" /> : <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current ml-0.5" />}
                </button>
                <button
                  onClick={onReset}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  title="Restart from beginning"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>

                <div className="flex items-center bg-slate-950 p-0.5 sm:p-1 rounded-xl border border-slate-800">
                  {[1, 2, 5, 10].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => onUpdateSettings({ speedMultiplier: spd })}
                      className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                        settings.speedMultiplier === spd
                          ? 'bg-amber-500 text-slate-950 font-bold'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {spd}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub-Panel Switcher Buttons */}
              <div className="flex items-center gap-0.5 sm:gap-1 bg-slate-950 p-0.5 sm:p-1 rounded-xl border border-slate-800 overflow-x-auto">
                <button
                  onClick={() => setActiveTab(activeTab === 'camera' ? 'controls' : 'camera')}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'camera' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden xs:inline">Camera</span>
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'style' ? 'controls' : 'style')}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'style' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden xs:inline">Terrain</span>
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'weather' ? 'controls' : 'weather')}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'weather' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5 text-sky-400" />
                  <span className="hidden xs:inline">Weather</span>
                </button>
                <button
                  onClick={() => setActiveTab(activeTab === 'audio' ? 'controls' : 'audio')}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    activeTab === 'audio' ? 'bg-slate-800 text-white font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Music className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden xs:inline">Music</span>
                </button>
              </div>
            </div>

            {/* Weather Settings Tab */}
            {activeTab === 'weather' && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 space-y-2 text-xs max-h-36 sm:max-h-none overflow-y-auto">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Weather Effect:</span>
                    {(
                      [
                        ['auto', 'Auto (Historical)'],
                        ['snow', 'Alpine Snow'],
                        ['rain', 'Mountain Rain'],
                        ['fog', 'Dense Fog'],
                        ['clear', 'Crisp Sun'],
                        ['disabled', 'Off'],
                      ] as [WeatherEffectType, string][]
                    ).map(([wType, label]) => (
                      <button
                        key={wType}
                        onClick={() => onUpdateSettings({ weatherEffect: wType })}
                        className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer flex items-center gap-1 ${
                          settings.weatherEffect === wType
                            ? 'bg-sky-500/20 border-sky-400 text-sky-300 font-semibold'
                            : 'border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {getWeatherIcon(wType === 'auto' ? weatherData?.condition : wType)}
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {weatherData && (
                  <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800/80 flex items-center justify-between">
                    <span>
                      Historical Open-Meteo archive for <strong className="text-white">{activity.date}</strong> at {activity.locationName}:
                    </span>
                    <span className="text-sky-300 font-medium">
                      {weatherData.description} · {weatherData.temperatureC}°C ({weatherData.temperatureF}°F) · Wind {weatherData.windSpeedKmh} km/h
                    </span>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'camera' && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs max-h-36 sm:max-h-none overflow-y-auto">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400">Angle:</span>
                  {(
                    [
                      ['cinematic_chase', 'Cinematic Chase'],
                      ['birds_eye', 'Topo View'],
                      ['first_person', 'POV'],
                      ['free_orbit', 'Free Orbit 3D'],
                    ] as [CameraMode, string][]
                  ).map(([mode, label]) => (
                    <button
                      key={mode}
                      onClick={() => onUpdateSettings({ cameraMode: mode })}
                      className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer text-xs ${
                        settings.cameraMode === mode
                          ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300 font-semibold'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-1 text-slate-400">
                    <span className="text-[11px]">Distance:</span>
                    <input
                      type="range"
                      min="10"
                      max="40"
                      value={settings.cameraDistance}
                      onChange={(e) => onUpdateSettings({ cameraDistance: parseInt(e.target.value) })}
                      className="w-16 sm:w-20 accent-cyan-500 cursor-pointer"
                    />
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'style' && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs max-h-36 sm:max-h-none overflow-y-auto">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-slate-400">Terrain:</span>
                  {(
                    [
                      ['satellite', 'Satellite 3D'],
                      ['topo_contour', 'Topo Map'],
                      ['alpine_rock', 'Alpine Rock'],
                      ['dark_neon', 'Dark Neon'],
                    ] as [TerrainStyle, string][]
                  ).map(([style, label]) => (
                    <button
                      key={style}
                      onClick={() => onUpdateSettings({ terrainStyle: style })}
                      className={`px-2.5 py-1 rounded-lg border transition-colors cursor-pointer text-xs ${
                        settings.terrainStyle === style
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-semibold'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-400 text-[11px]">Trail:</span>
                  {[
                    { color: '#f59e0b', name: 'Amber' },
                    { color: '#06b6d4', name: 'Cyan' },
                    { color: '#ec4899', name: 'Pink' },
                    { color: '#10b981', name: 'Emerald' },
                    { color: '#8b5cf6', name: 'Violet' },
                  ].map((item) => (
                    <button
                      key={item.color}
                      onClick={() => onUpdateSettings({ routeColor: item.color })}
                      style={{ backgroundColor: item.color }}
                      className={`w-4 h-4 rounded-full border-2 transition-transform cursor-pointer ${
                        settings.routeColor === item.color ? 'scale-125 border-white' : 'border-transparent'
                      }`}
                      title={item.name}
                    />
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'audio' && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs max-h-36 sm:max-h-none overflow-y-auto">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Music:</span>
                  {(
                    [
                      ['epic_adventure', 'Epic Cinematic'],
                      ['pulse_drive', 'High Energy Beat'],
                      ['ambient_summit', 'Alpine Breeze'],
                      ['acoustic_horizon', 'Acoustic'],
                      ['none', 'Muted'],
                    ] as [SoundtrackType, string][]
                  ).map(([track, label]) => (
                    <button
                      key={track}
                      onClick={() => onUpdateSettings({ soundtrack: track })}
                      className={`px-3 py-1 rounded-lg border transition-colors cursor-pointer ${
                        settings.soundtrack === track
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-semibold'
                          : 'border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-slate-400">Volume:</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={settings.audioVolume}
                    onChange={(e) => onUpdateSettings({ audioVolume: parseFloat(e.target.value) })}
                    className="w-24 accent-amber-500 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
