/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

export interface RideDataPoint {
  timeSec: number;
  speedKmh: number;
  distanceKm: number;
}

interface EucTripChartProps {
  data: RideDataPoint[];
  unit: 'kmh' | 'mph';
  maxSpeedKmh: number;
  avgSpeedKmh: number;
}

export const EucTripChart: React.FC<EucTripChartProps> = ({
  data,
  unit,
  maxSpeedKmh,
  avgSpeedKmh,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const speedMultiplier = unit === 'mph' ? 0.621371 : 1.0;
  const speedUnit = unit === 'mph' ? 'MPH' : 'KM/H';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Padding for axes
    const padLeft = 40;
    const padRight = 18;
    const padTop = 20;
    const padBottom = 28;
    const graphWidth = width - padLeft - padRight;
    const graphHeight = height - padTop - padBottom;

    // Determine max speed on Y-axis
    const rawMaxSpeed = Math.max(maxSpeedKmh * speedMultiplier, 30);
    const maxY = Math.ceil(rawMaxSpeed / 10) * 10;

    // 1. Draw Background Grid Lines & Y-Axis Labels
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '10px monospace';
    ctx.textAlign = 'right';

    const ySteps = 4;
    for (let i = 0; i <= ySteps; i++) {
      const val = Math.round((maxY / ySteps) * i);
      const y = padTop + graphHeight - (i / ySteps) * graphHeight;

      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(width - padRight, y);
      ctx.stroke();

      ctx.fillText(`${val}`, padLeft - 6, y + 3.5);
    }

    // If data is empty or single point, show clean placeholder curve
    const plotData = data.length > 1 ? data : [
      { timeSec: 0, speedKmh: 0, distanceKm: 0 },
      { timeSec: 30, speedKmh: 18, distanceKm: 0.15 },
      { timeSec: 60, speedKmh: 28, distanceKm: 0.38 },
      { timeSec: 90, speedKmh: 35, distanceKm: 0.67 },
      { timeSec: 120, speedKmh: 31, distanceKm: 0.92 },
      { timeSec: 150, speedKmh: 24, distanceKm: 1.12 },
      { timeSec: 180, speedKmh: 0, distanceKm: 1.2 },
    ];

    const maxTime = Math.max(plotData[plotData.length - 1].timeSec, 60);

    // X-Axis Labels (Time in mm:ss)
    ctx.textAlign = 'center';
    const xSteps = 4;
    for (let i = 0; i <= xSteps; i++) {
      const tSec = Math.round((maxTime / xSteps) * i);
      const x = padLeft + (i / xSteps) * graphWidth;
      const mins = Math.floor(tSec / 60);
      const secs = tSec % 60;
      const label = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

      ctx.fillText(label, x, height - 8);
    }

    // 2. Average Speed Reference Line (Dashed Gold)
    if (avgSpeedKmh > 0) {
      const avgY = padTop + graphHeight - ((avgSpeedKmh * speedMultiplier) / maxY) * graphHeight;
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(padLeft, avgY);
      ctx.lineTo(width - padRight, avgY);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.textAlign = 'left';
      ctx.fillText(`Moy: ${(avgSpeedKmh * speedMultiplier).toFixed(1)} ${speedUnit}`, padLeft + 6, avgY - 4);
      ctx.restore();
    }

    // 3. Build Smooth Speed Graph Curve
    const points: { x: number; y: number }[] = plotData.map((d) => {
      const normX = Math.min(1, Math.max(0, d.timeSec / maxTime));
      const spd = d.speedKmh * speedMultiplier;
      const normY = Math.min(1, Math.max(0, spd / maxY));
      return {
        x: padLeft + normX * graphWidth,
        y: padTop + graphHeight - normY * graphHeight,
      };
    });

    // Area Fill Gradient under the Curve
    const areaGrad = ctx.createLinearGradient(0, padTop, 0, padTop + graphHeight);
    areaGrad.addColorStop(0, 'rgba(6, 182, 212, 0.45)'); // Neon cyan
    areaGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.25)'); // Sky blue
    areaGrad.addColorStop(1, 'rgba(168, 85, 247, 0.0)'); // Transparent purple

    ctx.beginPath();
    ctx.moveTo(points[0].x, padTop + graphHeight);

    for (let i = 0; i < points.length; i++) {
      if (i === 0) {
        ctx.lineTo(points[i].x, points[i].y);
      } else {
        const xc = (points[i].x + points[i - 1].x) / 2;
        const yc = (points[i].y + points[i - 1].y) / 2;
        ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
      }
    }
    const lastP = points[points.length - 1];
    ctx.lineTo(lastP.x, lastP.y);
    ctx.lineTo(lastP.x, padTop + graphHeight);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();

    // 4. Glowing Stroke Line
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const xc = (points[i].x + points[i - 1].x) / 2;
      const yc = (points[i].y + points[i - 1].y) / 2;
      ctx.quadraticCurveTo(points[i - 1].x, points[i - 1].y, xc, yc);
    }
    ctx.lineTo(lastP.x, lastP.y);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.8;
    ctx.shadowColor = '#06b6d4';
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.restore();

    // 5. Highlight Current Point (Last Point)
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(lastP.x, lastP.y, 4.5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

  }, [data, unit, maxSpeedKmh, avgSpeedKmh]);

  return (
    <div className="w-full relative rounded-2xl bg-black/45 border border-white/10 overflow-hidden shadow-inner p-2">
      <div className="flex items-center justify-between px-2 py-1 text-[10.5px] font-bold text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-white">Profil de Vitesse / Distance</span>
        </span>
        <span className="font-mono text-cyan-300">
          Max: {(maxSpeedKmh * speedMultiplier).toFixed(1)} {speedUnit}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={180}
        className="w-full h-44 block"
      />
    </div>
  );
};
