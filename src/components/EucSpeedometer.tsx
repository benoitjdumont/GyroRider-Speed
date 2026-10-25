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
} from 'lucide-react';
import { LanguageCode, translate } from '../utils/i18n';
import { EucTripChart, RideDataPoint } from './EucTripChart';

interface EucSpeedometerProps {
  lang: LanguageCode;
  accentColor?: string;
}

export const EucSpeedometer: React.FC<EucSpeedometerProps> = ({ lang }) => {
  // Page state: 0 = WheelLog / thiscolors Speedometer, 1 = Trip Graphic & Telemetry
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
            const updated = [...prev.slice(-180), newPt];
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
    if (window.confirm(t('reset_odometer_confirm'))) {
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
        // Swiped Right -> slide to page 0 (Speedometer)
        setActivePage(0);
      }
    }

    touchStartXRef.current = null;
    touchStartYRef.current = null;
  };

  // Gauge scale calculations matching thiscolors.png (0 to 60 scale or auto-scaled if speed exceeds 55)
  const baseScale = unit === 'kmh' ? 60 : 40;
  const maxScaleSpeed = currentSpeedKmh > (unit === 'kmh' ? 55 : 35) ? (unit === 'kmh' ? 90 : 60) : baseScale;
  const currentSpeed = unit === 'kmh' ? currentSpeedKmh : currentSpeedKmh * 0.621371;
  const speedPercentage = Math.min(1, Math.max(0, currentSpeed / maxScaleSpeed));

  // Needle angle: starts at -120° (pointing to 0 at 7 o'clock) and sweeps 240° clockwise to +120° (pointing to max at 5 o'clock)
  const needleAngle = -120 + speedPercentage * 240;

  // Gauge Arc Geometry (240-degree sweep from 150° to 390°/30°)
  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (240 / 360);
  const strokeDashoffset = arcLength - speedPercentage * arcLength;

  // Numerals around the dial matching thiscolors.png (0, 10, 20, 30, 40, 50, 60)
  const dialNumbers = maxScaleSpeed === 60
    ? [0, 10, 20, 30, 40, 50, 60]
    : maxScaleSpeed === 40
    ? [0, 10, 20, 30, 40]
    : [0, 15, 30, 45, 60, 75, 90];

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
              PAGE 0: SPEEDOMETER FAITHFULLY MATCHING thiscolors.png
              ======================================================================= */}
          <div className="w-1/2 shrink-0 px-1 flex flex-col gap-2.5">
            {/* =====================================================================
                TOP ELEMENT: SWIPE ADVERTISING PILL (MATCHING EXACT FONT & SINGLE LINE)
                ===================================================================== */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div
                onClick={() => setActivePage(1)}
                className="flex-1 py-2.5 px-3.5 sm:px-4 rounded-full bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between cursor-pointer hover:bg-slate-800 active:scale-98 transition-all group overflow-hidden"
              >
                <div className="flex items-center gap-2 shrink-0 min-w-0">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shrink-0" />
                  <span className="text-white text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
                    {t('swipe_left_graphics')}
                  </span>
                </div>
                <div className="flex items-center gap-1 font-mono text-emerald-400 group-hover:translate-x-1 transition-transform shrink-0 ml-2">
                  <span className="text-xs font-semibold hidden xs:inline">{t('graphic_tab_btn')}</span>
                  <ChevronRight className="w-4 h-4 text-emerald-400 shrink-0" />
                </div>
              </div>

              {/* Unit Toggle Button */}
              <button
                onClick={toggleUnit}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-800 font-bold text-xs shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
                title="Changer l'unité de vitesse (KM/H / MPH)"
              >
                {unitLabel}
              </button>
            </div>

            {/* Main Speedometer Gauge Card matching thiscolors.png */}
            <div className="relative rounded-3xl bg-white border border-slate-200/90 p-4 sm:p-5 shadow-sm overflow-hidden flex flex-col items-center">
              {/* Top Subheader: GPS accuracy status */}
              <div className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-500 mb-1 px-1">
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200/80">
                  <span className={`w-2 h-2 rounded-full ${gpsActive ? 'bg-emerald-500 animate-pulse' : 'bg-rose-400'}`} />
                  <span className="text-slate-700">{gpsActive ? `${t('gps_active')} (${gpsAccuracy || 5}m)` : t('gps_waiting')}</span>
                </div>

                <span className="text-[10px] text-slate-400 font-mono">
                  {t('scale_label')} 0-{maxScaleSpeed} {unitLabel}
                </span>
              </div>

              {/* =====================================================================
                  SVG SPEEDOMETER DIAL (FAITHFULLY MATCHING thiscolors.png)
                  - Light grey background track arc
                  - Emerald green needle and active arc
                  - Central digital speed readout in emerald green
                  ===================================================================== */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 my-1 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 280 280">
                  <defs>
                    <linearGradient id="emeraldGaugeGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#10b981" />
                      <stop offset="100%" stopColor="#059669" />
                    </linearGradient>
                  </defs>

                  {/* 1. Background Inactive Outer Track (Light Slate Gray as in thiscolors.png) */}
                  <circle
                    cx="140"
                    cy="140"
                    r={radius}
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={`${arcLength} ${circumference}`}
                    transform="rotate(150, 140, 140)"
                  />

                  {/* 2. Active Illuminated Emerald Green Arc */}
                  {speedPercentage > 0.01 && (
                    <circle
                      cx="140"
                      cy="140"
                      r={radius}
                      fill="none"
                      stroke="url(#emeraldGaugeGradient)"
                      strokeWidth="16"
                      strokeLinecap="round"
                      strokeDasharray={`${arcLength} ${circumference}`}
                      strokeDashoffset={strokeDashoffset}
                      transform="rotate(150, 140, 140)"
                      className="transition-all duration-200 ease-out"
                    />
                  )}

                  {/* 3. Tick Marks (matching thiscolors.png ticks at major divisions) */}
                  {dialNumbers.map((val, idx) => {
                    const frac = idx / (dialNumbers.length - 1);
                    const angle = 150 + frac * 240;
                    const rad = (angle * Math.PI) / 180;
                    const rInner = 88;
                    const rOuter = 97;
                    const x1 = 140 + rInner * Math.cos(rad);
                    const y1 = 140 + rInner * Math.sin(rad);
                    const x2 = 140 + rOuter * Math.cos(rad);
                    const y2 = 140 + rOuter * Math.sin(rad);

                    // Number position
                    const rText = 74;
                    const tx = 140 + rText * Math.cos(rad);
                    const ty = 140 + rText * Math.sin(rad) + 4;

                    return (
                      <g key={val}>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="#cbd5e1"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <text
                          x={tx}
                          y={ty}
                          textAnchor="middle"
                          fill="#64748b"
                          className="font-sans font-bold text-[11px] select-none"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* 4. Center Digital Speed Display & Unit Ring (matching thiscolors.png) */}
                  <g>
                    {/* Big Bold Emerald Green Digit in center */}
                    <text
                      x="140"
                      y="118"
                      textAnchor="middle"
                      fill="#059669"
                      className="font-sans font-black text-4xl sm:text-5xl select-none tracking-tight"
                    >
                      {Math.round(currentSpeed)}
                    </text>

                    {/* Central Hollow Pivot Ring with KM / H below */}
                    <circle
                      cx="140"
                      cy="140"
                      r="12"
                      fill="#ffffff"
                      stroke="#cbd5e1"
                      strokeWidth="2"
                    />

                    <text
                      x="140"
                      y="144"
                      textAnchor="middle"
                      fill="#64748b"
                      className="font-mono font-bold text-[9px] select-none tracking-wider uppercase cursor-pointer"
                      onClick={toggleUnit}
                    >
                      {unit === 'kmh' ? 'KM / H' : 'MPH'}
                    </text>
                  </g>

                  {/* 5. Needle (Emerald Green Line with Dot Tip as in thiscolors.png) */}
                  <g
                    transform={`rotate(${needleAngle}, 140, 140)`}
                    className="transition-transform duration-200 ease-out"
                  >
                    {/* Green Needle Line */}
                    <line
                      x1="140"
                      y1="140"
                      x2="140"
                      y2="54"
                      stroke="#059669"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    {/* Outer Green Tip Dot */}
                    <circle
                      cx="140"
                      cy="54"
                      r="4.5"
                      fill="#059669"
                    />
                    {/* Center Pivot Inner Point */}
                    <circle
                      cx="140"
                      cy="140"
                      r="3"
                      fill="#059669"
                    />
                  </g>
                </svg>
              </div>
            </div>

            {/* =====================================================================
                TWO WHITE TELEMETRY CARDS (MAX & MOY.) FAITHFULLY MATCHING thiscolors.png
                ===================================================================== */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Card 1: MAX SPEED */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-sky-600 text-[10.5px] font-bold">
                  <Activity className="w-3.5 h-3.5 text-sky-500" />
                  <span className="text-slate-500 uppercase tracking-wider font-extrabold">{t('max_label')}</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                  {speedToDisplay(maxSpeedKmh)} <span className="text-xs font-semibold text-slate-500">{unit === 'kmh' ? 'km/h' : 'mph'}</span>
                </div>
              </div>

              {/* Card 2: MOYENNE (AVG SPEED) */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-sky-600 text-[10.5px] font-bold">
                  <TrendingUp className="w-3.5 h-3.5 text-sky-500" />
                  <span className="text-slate-500 uppercase tracking-wider font-extrabold">{t('moy_label')}</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-1">
                  {speedToDisplay(avgSpeedKmh)} <span className="text-xs font-semibold text-slate-500">{unit === 'kmh' ? 'km/h' : 'mph'}</span>
                </div>
              </div>
            </div>

            {/* ADDITIONAL CLEAN METRICS (Trip Distance, Total Distance, Time) */}
            <div className="grid grid-cols-3 gap-2">
              {/* Trip Distance */}
              <div className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-0.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <Navigation className="w-3 h-3 text-emerald-600" />
                  <span className="truncate">{t('trip_distance')}</span>
                </div>
                <div className="text-base sm:text-lg font-black text-slate-900">
                  {distanceToDisplay(tripDistanceKm)} <span className="text-[10px] font-bold text-slate-500">{distUnitLabel}</span>
                </div>
              </div>

              {/* Lifetime Odometer */}
              <div
                onClick={handleResetTotalDistance}
                className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-0.5 cursor-pointer hover:border-amber-400 transition-colors"
                title={t('reset_odometer_confirm')}
              >
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <MapPin className="w-3 h-3 text-amber-500" />
                  <span className="truncate">{t('total_distance')}</span>
                </div>
                <div className="text-base sm:text-lg font-black text-amber-700">
                  {distanceToDisplay(totalDistanceKm)} <span className="text-[10px] font-bold text-slate-500">{distUnitLabel}</span>
                </div>
              </div>

              {/* Ride Time */}
              <div className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-0.5">
                <div className="flex items-center gap-1 text-[10px] font-bold text-slate-500">
                  <Clock className="w-3 h-3 text-sky-600" />
                  <span className="truncate">{t('ride_time')}</span>
                </div>
                <div className="text-sm sm:text-base font-black text-slate-900 font-mono">
                  {formatTime(tripDurationSec)}
                </div>
              </div>
            </div>

            {/* Reset Trajet Button */}
            <button
              onClick={handleResetTrip}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 border border-slate-200/80 active:scale-98 transition-all cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>{t('reset_trip_btn')}</span>
            </button>
          </div>

          {/* =======================================================================
              PAGE 1: TRIP GRAPHIC & DETAILED TELEMETRY (SLIDED FROM LEFT SWIPE)
              ======================================================================= */}
          <div className="w-1/2 shrink-0 px-1 flex flex-col gap-2.5">
            {/* TOP ELEMENT: SWIPE RIGHT BANNER MATCHING EXACT SAME FONT & SINGLE LINE */}
            <div className="flex items-center justify-between gap-2 shrink-0">
              <div
                onClick={() => setActivePage(0)}
                className="flex-1 py-2.5 px-3.5 sm:px-4 rounded-full bg-slate-900 border border-slate-800 shadow-sm flex items-center justify-between cursor-pointer hover:bg-slate-800 active:scale-98 transition-all group overflow-hidden"
              >
                <div className="flex items-center gap-1 font-mono text-emerald-400 group-hover:-translate-x-1 transition-transform shrink-0 mr-2">
                  <ChevronLeft className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-semibold hidden xs:inline">{t('speedometer_tab_btn')}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0 min-w-0">
                  <span className="text-white text-xs sm:text-sm font-bold tracking-tight whitespace-nowrap">
                    {t('swipe_right_speedometer')}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shrink-0" />
                </div>
              </div>

              {/* Unit Toggle Button */}
              <button
                onClick={toggleUnit}
                className="px-3.5 py-2 rounded-full bg-white hover:bg-slate-50 border border-slate-200/90 text-slate-800 font-bold text-xs shadow-sm active:scale-95 transition-all cursor-pointer shrink-0"
                title="Changer l'unité de vitesse (KM/H / MPH)"
              >
                {unitLabel}
              </button>
            </div>

            {/* Subheader Strip with Live Status */}
            <div className="flex items-center justify-between px-1">
              <button
                onClick={() => setActivePage(0)}
                className="flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{t('back_to_speedometer')}</span>
              </button>

              <span className="text-[10.5px] font-bold text-slate-600 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full shadow-sm">
                📊 {t('live_telemetry')}
              </span>
            </div>

            {/* Real-time Interactive Trip Graphic Curve */}
            <div className="bg-white rounded-3xl p-3 border border-slate-200/90 shadow-sm">
              <EucTripChart
                data={speedHistory}
                unit={unit}
                maxSpeedKmh={maxSpeedKmh}
                avgSpeedKmh={avgSpeedKmh}
              />
            </div>

            {/* Detailed Trip Telemetry Summary Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Trajet en cours */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-1">
                <div className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>{t('trip_distance')}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-slate-900">
                  {distanceToDisplay(tripDistanceKm)} <span className="text-sm font-bold text-emerald-600">{distUnitLabel}</span>
                </div>
              </div>

              {/* Distance Totale Odomètre */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-1">
                <div className="text-[10px] text-amber-700 font-bold uppercase tracking-wider flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t('total_distance')}</span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-700">
                  {distanceToDisplay(totalDistanceKm)} <span className="text-sm font-bold text-amber-600">{distUnitLabel}</span>
                </div>
              </div>

              {/* Vitesse Instantanée & Max */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-1">
                <div className="text-[10px] text-slate-600 font-bold uppercase tracking-wider flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-sky-600" />
                  <span>{t('max_speed')}</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900">
                  {speedToDisplay(maxSpeedKmh)} <span className="text-xs font-bold text-slate-500">{unitLabel}</span>
                </div>
              </div>

              {/* Temps & Moyenne */}
              <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-1">
                <div className="text-[10px] text-slate-600 font-bold uppercase tracking-wider flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('ride_time')}</span>
                </div>
                <div className="text-xl sm:text-2xl font-black text-slate-900 font-mono">
                  {formatTime(tripDurationSec)}
                </div>
              </div>
            </div>

            {/* Reset Trajet Button */}
            <button
              onClick={handleResetTrip}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 border border-slate-200/80 active:scale-98 transition-all cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>{t('reset_trip_data_btn')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
