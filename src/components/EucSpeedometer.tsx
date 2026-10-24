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
  BatteryCharging,
  Thermometer,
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

  // Touch Swipe Gesture Handlers (Swipe left / right to toggle view)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchStartYRef.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    const deltaY = e.changedTouches[0].clientY - touchStartYRef.current;

    // Detect horizontal swipe if deltaX is significantly larger than vertical deltaY
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
      if (deltaX < 0) {
        // Swiped Left -> show Trip Graphic (Page 1)
        setActivePage(1);
      } else {
        // Swiped Right -> show WheelLog Speedometer (Page 0)
        setActivePage(0);
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // Circular Gauge Calculations (WheelLog 240-degree dial)
  const maxScaleSpeed = unit === 'kmh' ? 80 : 50;
  const currentSpeed = unit === 'kmh' ? currentSpeedKmh : currentSpeedKmh * 0.621371;
  const speedPercentage = Math.min(1, Math.max(0, currentSpeed / maxScaleSpeed));

  // WheelLog Arc Constants
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (240 / 360);
  const strokeDashoffset = arcLength - speedPercentage * arcLength;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-lg mx-auto flex flex-col gap-2.5 py-1 select-none animate-in fade-in"
    >
      {/* =========================================================================
          TOP PAGE TOGGLE (COMPTEUR WHEELLOG <-> GRAPHIQUE DU TRAJET)
          Allows instant tap or touch swipe left/right
          ========================================================================= */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 p-1 bg-black/40 border border-white/15 rounded-2xl shadow-inner">
          <button
            onClick={() => setActivePage(0)}
            className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePage === 0
                ? 'bg-gradient-to-r from-amber-200 to-rose-200 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>⚡</span>
            <span>WheelLog Dash</span>
          </button>

          <button
            onClick={() => setActivePage(1)}
            className={`px-3 py-1 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              activePage === 1
                ? 'bg-gradient-to-r from-cyan-200 via-sky-300 to-indigo-200 text-slate-950 shadow-md'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <span>📈</span>
            <span>Graphique Trajet</span>
          </button>
        </div>

        {/* Real-time Unit Toggle Button (KM/H <-> MPH) */}
        <button
          onClick={toggleUnit}
          className="px-3.5 py-1 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-amber-200 font-black text-xs shadow-sm active:scale-95 transition-transform cursor-pointer"
          title="Changer l'unité de vitesse (KM/H / MPH)"
        >
          {unitLabel}
        </button>
      </div>

      {activePage === 0 ? (
        /* =========================================================================
            PAGE 0: TRUE WHEELLOG ELECTRIC UNICYCLE SPEEDOMETER
            ========================================================================= */
        <div className="flex flex-col gap-2.5 animate-in fade-in">
          {/* Main WheelLog Gauge Card */}
          <div className="relative rounded-3xl bg-slate-950/85 backdrop-blur-2xl border border-white/20 p-4 shadow-2xl overflow-hidden flex flex-col items-center">
            {/* Ambient EUC Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Top Subheader Strip: GPS accuracy + Swipe prompt */}
            <div className="w-full flex items-center justify-between text-[10.5px] font-bold text-slate-300 mb-1 px-1">
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10">
                <span className={`w-2 h-2 rounded-full ${gpsActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                <span>{gpsActive ? `GPS ACTIF (${gpsAccuracy || 5}m)` : 'GPS EN ATTENTE'}</span>
              </div>

              <button
                onClick={() => setActivePage(1)}
                className="flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer font-bold"
              >
                <span>Graphique</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* =====================================================================
                WHEELLOG HIGH-CONTRAST SEMICIRCULAR SPEEDOMETER DIAL
                ===================================================================== */}
            <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-1 flex items-center justify-center">
              <svg className="w-full h-full -rotate-120 drop-shadow-md" viewBox="0 0 260 260">
                <defs>
                  {/* WheelLog multi-zone gradient: Green (safe), Amber (fast), Red (tiltback) */}
                  <linearGradient id="wheelLogGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />   {/* Green 0-25 kmh */}
                    <stop offset="45%" stopColor="#f59e0b" />  {/* Amber 25-45 kmh */}
                    <stop offset="85%" stopColor="#ef4444" />  {/* Red 45+ kmh */}
                    <stop offset="100%" stopColor="#ec4899" /> {/* Tiltback magenta */}
                  </linearGradient>
                </defs>

                {/* Background Track Arc */}
                <circle
                  cx="130"
                  cy="130"
                  r={radius}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.12)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                />

                {/* Active Speed Illuminated Arc */}
                <circle
                  cx="130"
                  cy="130"
                  r={radius}
                  fill="none"
                  stroke="url(#wheelLogGradient)"
                  strokeWidth="14"
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-150 ease-out"
                />
              </svg>

              {/* Symmetrical Left Meter: WheelLog Battery & Voltage */}
              <div className="absolute left-1.5 top-1/2 -translate-y-1/2 flex flex-col items-center bg-black/50 border border-white/10 px-2 py-1.5 rounded-2xl text-center shadow-md">
                <BatteryCharging className="w-4 h-4 text-emerald-400 mb-0.5" />
                <span className="text-[10px] font-black text-emerald-300">92%</span>
                <span className="text-[8px] text-slate-400 font-mono">84.2V</span>
              </div>

              {/* Symmetrical Right Meter: WheelLog Temp & Safety Status */}
              <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex flex-col items-center bg-black/50 border border-white/10 px-2 py-1.5 rounded-2xl text-center shadow-md">
                <Thermometer className="w-4 h-4 text-amber-400 mb-0.5" />
                <span className="text-[10px] font-black text-amber-300">34°C</span>
                <span className="text-[8px] text-slate-400 font-mono">OK</span>
              </div>

              {/* Central WheelLog Speed Display */}
              <div className="absolute inset-11 rounded-full bg-gradient-to-tr from-slate-950 via-slate-900 to-slate-950 border-2 border-white/20 shadow-inner flex flex-col items-center justify-center text-center p-2">
                <span className="text-[9.5px] font-black text-cyan-300 uppercase tracking-widest">
                  WHEELLOG EUC
                </span>

                {/* Massive digital speed number */}
                <div className="font-sans font-black text-6xl sm:text-7xl tracking-tighter text-white drop-shadow-xl leading-none my-1">
                  {speedToDisplay(currentSpeedKmh)}
                </div>

                <span className="text-xs font-black px-3 py-0.5 rounded-full bg-cyan-400/20 text-cyan-200 border border-cyan-400/30 tracking-widest">
                  {unitLabel}
                </span>
              </div>
            </div>

            {/* Swipe Left Prompt Pill */}
            <div
              onClick={() => setActivePage(1)}
              className="mt-1 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[10.5px] text-slate-300 font-bold flex items-center gap-2 cursor-pointer hover:bg-white/10 transition-colors"
            >
              <span>‹ Glissez vers la gauche pour le graphique du trajet</span>
              <ChevronRight className="w-3.5 h-3.5 text-cyan-300 animate-pulse" />
            </div>
          </div>

          {/* =====================================================================
              TELEMETRY METRICS GRID (WHEELLOG STYLE TILES)
              ===================================================================== */}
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
      ) : (
        /* =========================================================================
            PAGE 1: SWIPED LEFT -> GRAPHIC OF THE TRIP & COMPLETE STATS
            ========================================================================= */
        <div className="flex flex-col gap-2.5 animate-in slide-in-from-right duration-200">
          {/* Header Strip with Back Link */}
          <div className="flex items-center justify-between px-1">
            <button
              onClick={() => setActivePage(0)}
              className="flex items-center gap-1 text-xs font-bold text-cyan-300 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Retour au Compteur</span>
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

          {/* Swipe Back Prompt */}
          <div
            onClick={() => setActivePage(0)}
            className="text-center py-1 text-[10.5px] text-slate-400 font-medium cursor-pointer hover:text-white"
          >
            ‹ Glissez vers la droite pour revenir au compteur WheelLog ›
          </div>
        </div>
      )}
    </div>
  );
};
