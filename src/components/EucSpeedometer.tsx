/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  RotateCcw,
  Navigation,
  MapPin,
  Clock,
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  Activity,
  Zap,
} from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';
import { EucTripChart, RideDataPoint } from './EucTripChart';

interface EucSpeedometerProps {
  lang: LanguageCode;
  accentColor?: string;
}

export const EucSpeedometer: React.FC<EucSpeedometerProps> = ({ lang, accentColor = 'amber' }) => {
  // Page state: 0 = WheelLog Speedometer, 1 = Trip Graphic & Telemetry
  const [activePage, setActivePage] = useState<number>(0);

  // Speed Unit: km/h or mph
  const [unit, setUnit] = useState<'kmh' | 'mph'>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_speed_unit');
      return (saved === 'mph' || saved === 'kmh') ? saved : 'kmh';
    } catch {
      return 'kmh';
    }
  });

  // Current real-time speed in km/h
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState<number>(0);

  // Maximum speed recorded in km/h
  const [maxSpeedKmh, setMaxSpeedKmh] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_max_speed');
      return saved ? parseFloat(saved) : 0;
    } catch {
      return 0;
    }
  });

  // Trip distance in kilometers
  const [tripDistanceKm, setTripDistanceKm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_trip_distance');
      return saved ? parseFloat(saved) : 0;
    } catch {
      return 0;
    }
  });

  // Lifetime Total Distance (Odometer) in kilometers
  const [totalDistanceKm, setTotalDistanceKm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('gyroryder_total_distance');
      return saved ? parseFloat(saved) : 0;
    } catch {
      return 0;
    }
  });

  // Trip Duration in seconds
  const [tripDurationSec, setTripDurationSec] = useState<number>(0);

  // GPS Tracking status
  const [gpsActive, setGpsActive] = useState<boolean>(false);
  const [gpsAccuracy, setGpsAccuracy] = useState<number | null>(null);

  // Real-time Ride Data Points for the Trip Graphic
  const [speedHistory, setSpeedHistory] = useState<RideDataPoint[]>(() => {
    try {
      const saved = sessionStorage.getItem('gyroryder_trip_history');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // Swipe Gesture Handling
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const prevCoordsRef = useRef<{ lat: number; lng: number } | null>(null);
  const t = (key: string) => translate(lang, key);

  // Toggle Unit preference
  const toggleUnit = () => {
    const next = unit === 'kmh' ? 'mph' : 'kmh';
    setUnit(next);
    try {
      localStorage.setItem('gyroryder_speed_unit', next);
    } catch {}
  };

  // Unit conversion helpers
  const speedToDisplay = (kmh: number): string => {
    if (unit === 'mph') {
      return (kmh * 0.621371).toFixed(1);
    }
    return kmh.toFixed(1);
  };

  const distanceToDisplay = (km: number): string => {
    if (unit === 'mph') {
      return (km * 0.621371).toFixed(2);
    }
    return km.toFixed(2);
  };

  const unitLabel = unit === 'kmh' ? 'KM/H' : 'MPH';
  const distUnitLabel = unit === 'kmh' ? 'km' : 'mi';

  // Haversine formula to compute distance between GPS points
  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Earth radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Real GPS Geolocation Watcher
  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return;

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setGpsActive(true);
        setGpsAccuracy(Math.round(position.coords.accuracy));

        const coords = position.coords;
        let speedKmh = 0;
        if (coords.speed !== null && coords.speed !== undefined && !isNaN(coords.speed) && coords.speed >= 0) {
          speedKmh = coords.speed * 3.6;
        }

        // Distance delta calculation
        if (prevCoordsRef.current) {
          const deltaKm = calculateDistanceKm(
            prevCoordsRef.current.lat,
            prevCoordsRef.current.lng,
            coords.latitude,
            coords.longitude
          );

          // Filter GPS jitter
          if (deltaKm > 0.003 && deltaKm < 0.8) {
            setTripDistanceKm((prev) => {
              const updated = prev + deltaKm;
              try {
                localStorage.setItem('gyroryder_trip_distance', updated.toString());
              } catch {}
              return updated;
            });
            setTotalDistanceKm((prev) => {
              const updated = prev + deltaKm;
              try {
                localStorage.setItem('gyroryder_total_distance', updated.toString());
              } catch {}
              return updated;
            });
          }
        }

        prevCoordsRef.current = { lat: coords.latitude, lng: coords.longitude };
        setCurrentSpeedKmh(Math.max(0, speedKmh));

        if (speedKmh > maxSpeedKmh) {
          setMaxSpeedKmh(speedKmh);
          try {
            localStorage.setItem('gyroryder_max_speed', speedKmh.toString());
          } catch {}
        }
      },
      () => {
        setGpsActive(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 10000,
      }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [maxSpeedKmh]);

  // Trip Stopwatch Timer & Data Point Recorder
  useEffect(() => {
    const interval = setInterval(() => {
      setTripDurationSec((s) => {
        const nextSec = s + 1;

        // Record speed data point every 3 seconds for the Trip Graphic
        if (nextSec % 3 === 0) {
          setSpeedHistory((prev) => {
            const newPt: RideDataPoint = {
              timeSec: nextSec,
              speedKmh: currentSpeedKmh,
              distanceKm: tripDistanceKm,
            };
            const updated = [...prev.slice(-180), newPt]; // keep up to last 180 points
            try {
              sessionStorage.setItem('gyroryder_trip_history', JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }

        return nextSec;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSpeedKmh, tripDistanceKm]);

  // Reset Trip Stats
  const handleResetTrip = () => {
    setTripDistanceKm(0);
    setMaxSpeedKmh(0);
    setTripDurationSec(0);
    setSpeedHistory([]);
    try {
      localStorage.setItem('gyroryder_trip_distance', '0');
      localStorage.setItem('gyroryder_max_speed', '0');
      sessionStorage.removeItem('gyroryder_trip_history');
    } catch {}
  };

  // Reset Total Odometer (With confirmation)
  const handleResetTotalDistance = () => {
    if (window.confirm('Réinitialiser la distance totale parcourue (Odomètre) à 0 ?')) {
      setTotalDistanceKm(0);
      try {
        localStorage.setItem('gyroryder_total_distance', '0');
      } catch {}
    }
  };

  // Average speed in km/h
  const avgSpeedKmh =
    tripDurationSec > 0 ? (tripDistanceKm / (tripDurationSec / 3600)) : 0;

  // Format seconds to HH:MM:SS
  const formatTime = (totalSec: number): string => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs}h ${mins < 10 ? '0' : ''}${mins}m`;
    }
    return `${mins}m ${secs < 10 ? '0' : ''}${secs}s`;
  };

  // Touch Swipe Gesture Handlers (Swipe left / right to slide between pages)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    // Detect horizontal swipe if deltaX exceeds 30px and is predominantly horizontal
    if (Math.abs(deltaX) > 30 && Math.abs(deltaX) > Math.abs(deltaY) * 1.1) {
      if (deltaX < 0) {
        // Swiped Left -> slide to page 1 (Trip Graphic)
        setActivePage(1);
      } else {
        // Swiped Right -> slide to page 0 (WheelLog Speedometer)
        setActivePage(0);
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // Circular Gauge Calculations (WheelLog 240-degree dial)
  // Gauge scale calculations matching speed_ba949e44.PNG
  const maxScaleSpeed = unit === 'kmh' ? 240 : 150;
  const currentSpeed = unit === 'kmh' ? currentSpeedKmh : currentSpeedKmh * 0.621371;
  const speedPercentage = Math.min(1, Math.max(0, currentSpeed / maxScaleSpeed));

  // Needle angle: starts at -120° (pointing to 0 at 7 o'clock) and sweeps 240° clockwise to +120° (pointing to 240 at 5 o'clock)
  const needleAngle = -120 + speedPercentage * 240;

  // Gauge Arc Geometry (240-degree sweep from 150° to 390°/30°)
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (240 / 360);
  const strokeDashoffset = arcLength - speedPercentage * arcLength;

  // Numerals around the dial matching speed_ba949e44.PNG
  const dialNumbers = unit === 'kmh'
    ? [0, 40, 80, 120, 160, 200, 240]
    : [0, 25, 50, 75, 100, 125, 150];

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-lg mx-auto flex flex-col gap-2.5 py-1 select-none overflow-hidden"
    >
      {/* =========================================================================
          HORIZONTAL MULTI-PAGE SLIDING CAROUSEL CONTAINER
          Smoothly translates between Page 0 and Page 1
          ========================================================================= */}
      <div className="w-full overflow-hidden">
        <div
          className="flex w-[200%] transition-transform duration-300 ease-out"
          style={{
            transform: `translateX(-${activePage * 50}%)`,
          }}
        >
          {/* =======================================================================
              PAGE 0: SPEEDOMETER MATCHING speed_ba949e44.PNG
              ======================================================================= */}
          <div className="w-1/2 shrink-0 px-1 flex flex-col gap-2.5">
            {/* =====================================================================
                TOP ELEMENT: SWIPE ADVERTISING PILL (MATCHING remove4_1816ee0c.PNG)
                ===================================================================== */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div
                onClick={() => setActivePage(1)}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#081523]/95 border border-cyan-400/60 shadow-[0_0_14px_rgba(6,182,212,0.2)] flex items-center justify-between cursor-pointer hover:bg-cyan-950/40 active:scale-98 transition-all group"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] shrink-0" />
                  <span className="text-white font-extrabold text-xs sm:text-sm tracking-wide">
                    Swipe left for the graphics
                  </span>
                </div>
                <div className="flex items-center gap-1 font-mono text-cyan-400 group-hover:translate-x-1 transition-transform shrink-0">
                  <span className="text-xs font-bold">Graphique</span>
                  <ChevronRight className="w-4 h-4 text-cyan-400" />
                </div>
              </div>

              {/* Unit Toggle Button */}
              <button
                onClick={toggleUnit}
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 font-black text-xs shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
                title="Changer l'unité de vitesse (KM/H / MPH)"
              >
                {unitLabel}
              </button>
            </div>

            {/* Main Speedometer Gauge Card matching speed_ba949e44.PNG */}
            <div className="relative rounded-3xl bg-[#090d12] backdrop-blur-2xl border border-white/10 p-4 shadow-2xl overflow-hidden flex flex-col items-center">
              {/* Subtle Ambient Glow */}
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl pointer-events-none transition-all duration-300"
                style={{
                  width: `${180 + speedPercentage * 80}px`,
                  height: `${180 + speedPercentage * 80}px`,
                  backgroundColor: 'rgba(0, 230, 118, 0.12)',
                }}
              />

              {/* Top Subheader: GPS accuracy status */}
              <div className="w-full flex items-center justify-between text-[10.5px] font-bold text-slate-400 mb-1 px-1">
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10">
                  <span className={`w-2 h-2 rounded-full ${gpsActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                  <span>{gpsActive ? `GPS ACTIF (${gpsAccuracy || 5}m)` : 'GPS EN ATTENTE'}</span>
                </div>

                <span className="text-[10px] text-slate-500 font-mono">
                  Échelle 0-{maxScaleSpeed} {unitLabel}
                </span>
              </div>

              {/* =====================================================================
                  SVG SPEEDOMETER DIAL (FAITHFULLY MATCHING speed_ba949e44.PNG)
                  ===================================================================== */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-1 flex items-center justify-center">
                <svg className="w-full h-full drop-shadow-xl" viewBox="0 0 280 280">
                  <defs>
                    {/* Vibrant Neon Green to Cyan Gradient matching the speed image */}
                    <linearGradient id="speedArcGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00e676" />   {/* Bright Neon Green */}
                      <stop offset="65%" stopColor="#00ff9d" />  {/* Vivid Turquoise */}
                      <stop offset="100%" stopColor="#00f5ff" /> {/* Electric Cyan */}
                    </linearGradient>

                    {/* Subtle needle glow filter */}
                    <filter id="needleGlow" x="-20%" y="-20%" width="140%" height="140%">
                      <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#00e676" floodOpacity="0.7" />
                    </filter>
                  </defs>

                  {/* 1. Background Inactive Outer Track (Dark Charcoal) */}
                  <circle
                    cx="140"
                    cy="140"
                    r={radius}
                    fill="none"
                    stroke="#23272e"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    transform="rotate(150, 140, 140)"
                  />

                  {/* 2. Active Illuminated Neon Green Arc */}
                  <circle
                    cx="140"
                    cy="140"
                    r={radius}
                    fill="none"
                    stroke="url(#speedArcGradient)"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    strokeDashoffset={strokeDashoffset}
                    transform="rotate(150, 140, 140)"
                    className="transition-all duration-200 ease-out"
                  />

                  {/* 3. Minor Tick Marks (Every 10 units) */}
                  {Array.from({ length: 25 }).map((_, i) => {
                    const angle = 150 + (i / 24) * 240;
                    const rad = (angle * Math.PI) / 180;
                    const isMajor = i % 4 === 0;
                    const rInner = isMajor ? 86 : 91;
                    const rOuter = 95;
                    const x1 = 140 + rInner * Math.cos(rad);
                    const y1 = 140 + rInner * Math.sin(rad);
                    const x2 = 140 + rOuter * Math.cos(rad);
                    const y2 = 140 + rOuter * Math.sin(rad);

                    return (
                      <line
                        key={`tick-${i}`}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={isMajor ? '#cbd5e1' : '#475569'}
                        strokeWidth={isMajor ? 2 : 1}
                        strokeLinecap="round"
                      />
                    );
                  })}

                  {/* 4. Numerals Around Dial (0, 40, 80, 120, 160, 200, 240) */}
                  {dialNumbers.map((num, idx) => {
                    const angle = 150 + (idx / (dialNumbers.length - 1)) * 240;
                    const rad = (angle * Math.PI) / 180;
                    const numRadius = 72;
                    const x = 140 + numRadius * Math.cos(rad);
                    const y = 140 + numRadius * Math.sin(rad);

                    return (
                      <text
                        key={`num-${num}`}
                        x={x}
                        y={y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#f1f5f9"
                        className="font-sans font-bold text-[11px] select-none pointer-events-none"
                      >
                        {num}
                      </text>
                    );
                  })}

                  {/* 5. Physical Green Needle Pointer with Circular Pivot */}
                  <g
                    transform={`rotate(${needleAngle}, 140, 140)`}
                    className="transition-transform duration-200 ease-out"
                    filter="url(#needleGlow)"
                  >
                    {/* Tapered green needle pointing towards current speed */}
                    <polygon
                      points="137,140 139,46 141,46 143,140"
                      fill="#00e676"
                    />
                    {/* Circular outer doughnut pivot ring */}
                    <circle
                      cx="140"
                      cy="140"
                      r="10.5"
                      fill="#090d12"
                      stroke="#00e676"
                      strokeWidth="4.5"
                    />
                    {/* Center green pin */}
                    <circle
                      cx="140"
                      cy="140"
                      r="3"
                      fill="#00e676"
                    />
                  </g>

                  {/* 6. Big Bold Digital Speed Readout (Directly below pivot) */}
                  <text
                    x="140"
                    y="198"
                    textAnchor="middle"
                    fill="#ffffff"
                    className="font-sans font-black text-5xl select-none tracking-tight leading-none"
                  >
                    {Math.round(currentSpeed)}
                  </text>

                  {/* 7. Speed Unit Label (km/h or mph) */}
                  <text
                    x="140"
                    y="219"
                    textAnchor="middle"
                    fill="#94a3b8"
                    className="font-sans font-semibold text-xs select-none tracking-wider lowercase cursor-pointer hover:fill-amber-300"
                    onClick={toggleUnit}
                  >
                    {unit === 'kmh' ? 'km/h' : 'mph'}
                  </text>
                </svg>
              </div>
            </div>

            {/* TELEMETRY METRICS GRID */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Metric 1: Distance Trajet (Trip Distance) */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 shadow-md space-y-1">
                <div className="flex items-center justify-between text-slate-300 text-[10.5px] font-bold">
                  <span className="flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Distance Trajet</span>
                  </span>
                  <span className="text-cyan-300 font-bold">{distUnitLabel}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {distanceToDisplay(tripDistanceKm)}
                </div>
                <div className="text-[9.5px] text-slate-400 font-medium">
                  Session en cours
                </div>
              </div>

              {/* Metric 2: Distance Totale (Odomètre Total) */}
              <div
                onClick={handleResetTotalDistance}
                className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 shadow-md space-y-1 cursor-pointer hover:border-amber-300/40 transition-colors"
                title="Cliquez pour réinitialiser l'odomètre total si désiré"
              >
                <div className="flex items-center justify-between text-slate-300 text-[10.5px] font-bold">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-amber-300" />
                    <span>Distance Totale</span>
                  </span>
                  <span className="text-amber-300 font-bold">{distUnitLabel}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-200 tracking-tight">
                  {distanceToDisplay(totalDistanceKm)}
                </div>
                <div className="text-[9.5px] text-slate-400 font-medium">
                  Odomètre total permanent
                </div>
              </div>

              {/* Metric 3: Vitesse Maximale (Max Speed) */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 shadow-md space-y-1">
                <div className="flex items-center justify-between text-slate-300 text-[10.5px] font-bold">
                  <span className="flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-rose-300" />
                    <span>Vitesse Max</span>
                  </span>
                  <span className="text-rose-300 font-bold">{unitLabel}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {speedToDisplay(maxSpeedKmh)}
                </div>
                <div className="text-[9.5px] text-slate-400 font-medium">
                  Pic de vitesse enregistré
                </div>
              </div>

              {/* Metric 4: Temps & Vitesse Moyenne */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 shadow-md space-y-1">
                <div className="flex items-center justify-between text-slate-300 text-[10.5px] font-bold">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Temps Roulage</span>
                  </span>
                  <span className="text-emerald-300 font-mono font-bold text-[10px]">
                    Moy: {speedToDisplay(avgSpeedKmh)}
                  </span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white font-mono tracking-tight">
                  {formatTime(tripDurationSec)}
                </div>
                <div className="text-[9.5px] text-slate-400 font-medium">
                  Durée active du trajet
                </div>
              </div>
            </div>

            {/* Reset Trajet Button */}
            <button
              onClick={handleResetTrip}
              className="w-full py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 border border-white/15 active:scale-95 transition-transform cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-4 h-4 text-amber-300" />
              <span>Réinitialiser le Trajet (Reset)</span>
            </button>
          </div>

          {/* =======================================================================
              PAGE 1: TRIP GRAPHIC & DETAILED TELEMETRY (SLIDED FROM LEFT SWIPE)
              ======================================================================= */}
          <div className="w-1/2 shrink-0 px-1 flex flex-col gap-2.5">
            {/* TOP ELEMENT: SWIPE RIGHT BANNER MATCHING remove4 PILL STYLE */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div
                onClick={() => setActivePage(0)}
                className="flex-1 py-2.5 px-4 rounded-full bg-[#1a1208]/95 border border-amber-400/60 shadow-[0_0_14px_rgba(245,158,11,0.2)] flex items-center justify-between cursor-pointer hover:bg-amber-950/40 active:scale-98 transition-all group"
              >
                <div className="flex items-center gap-1 font-mono text-amber-400 group-hover:-translate-x-1 transition-transform shrink-0">
                  <ChevronLeft className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-bold">Compteur</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-white font-extrabold text-xs sm:text-sm tracking-wide">
                    Swipe right for the speedometer
                  </span>
                  <span className="w-3.5 h-3.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] shrink-0" />
                </div>
              </div>

              {/* Unit Toggle Button */}
              <button
                onClick={toggleUnit}
                className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 font-black text-xs shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
                title="Changer l'unité de vitesse (KM/H / MPH)"
              >
                {unitLabel}
              </button>
            </div>

            {/* Subheader Strip with Live Status */}
            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => setActivePage(0)}
                className="flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>‹ Revenir au compteur</span>
              </button>

              <span className="text-[10.5px] font-bold text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full">
                📊 Télémétrie en direct
              </span>
            </div>

            {/* Real-time Interactive Trip Graphic Curve */}
            <EucTripChart
              data={speedHistory}
              unit={unit}
              maxSpeedKmh={maxSpeedKmh}
              avgSpeedKmh={avgSpeedKmh}
            />

            {/* Detailed Trip Telemetry Summary Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Trajet en cours */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 space-y-1">
                <div className="text-[10px] text-cyan-300 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Distance du Trajet</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-white">
                  {distanceToDisplay(tripDistanceKm)} <span className="text-sm font-bold text-cyan-300">{distUnitLabel}</span>
                </div>
              </div>

              {/* Distance Totale Odomètre */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 space-y-1">
                <div className="text-[10px] text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Distance Totale</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-200">
                  {distanceToDisplay(totalDistanceKm)} <span className="text-sm font-bold text-amber-300">{distUnitLabel}</span>
                </div>
              </div>

              {/* Vitesse Instantanée & Max */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 space-y-1">
                <div className="text-[10px] text-rose-300 font-bold uppercase tracking-wider flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>Vitesse Actuelle / Max</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white">
                  {speedToDisplay(currentSpeedKmh)} / <span className="text-rose-400">{speedToDisplay(maxSpeedKmh)}</span> <span className="text-xs font-bold text-slate-300">{unitLabel}</span>
                </div>
              </div>

              {/* Temps & Moyenne */}
              <div className="p-3.5 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-white/15 space-y-1">
                <div className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Temps & Moyenne</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-white font-mono">
                  {formatTime(tripDurationSec)} <span className="text-xs font-normal text-emerald-300">({speedToDisplay(avgSpeedKmh)} {unitLabel})</span>
                </div>
              </div>
            </div>

            {/* Reset Trajet Button */}
            <button
              onClick={handleResetTrip}
              className="w-full py-2.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-slate-100 font-bold text-xs flex items-center justify-center gap-2 border border-white/15 active:scale-95 transition-transform cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-4 h-4 text-amber-300" />
              <span>Réinitialiser les Données du Trajet</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
