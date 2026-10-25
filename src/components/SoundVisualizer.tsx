/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { LanguageCode, translate } from '../utils/i18n';
import { Activity, Zap } from 'lucide-react';

interface SoundVisualizerProps {
  isHonking: boolean;
  lang: LanguageCode;
  className?: string;
}

export const SoundVisualizer: React.FC<SoundVisualizerProps> = ({ isHonking, lang, className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const t = (key: string) => translate(lang, key);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const analyser = audioEngine.getAnalyser();
    const bufferLength = analyser ? analyser.frequencyBinCount : 128;
    const dataArray = new Uint8Array(bufferLength);
    const timeArray = new Uint8Array(bufferLength);

    // Peak holding for spectrum peaks
    const barCount = 32;
    const peakBars = new Array(barCount).fill(0);
    const peakHold = new Array(barCount).fill(0);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      audioEngine.getFrequencyData(dataArray);
      audioEngine.getTimeDomainData(timeArray);

      // Compute general amplitude & peak level
      let sum = 0;
      let maxVal = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
        if (dataArray[i] > maxVal) maxVal = dataArray[i];
      }
      const avgAmp = sum / bufferLength;
      const normalizedAmp = isHonking ? Math.max(0.35, avgAmp / 255) : avgAmp / 255;

      // 1. Subtle Background Studio Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      const gridRows = 4;
      for (let r = 1; r < gridRows; r++) {
        const y = (height / gridRows) * r;
        ctx.beginPath();
        ctx.moveTo(10, y);
        ctx.lineTo(width - 10, y);
        ctx.stroke();
      }

      // 2. High-Tech Multi-Band Neon Spectrum Analyzer Bars (32 Bars with Mirrored Reflections)
      const paddingX = 14;
      const usableWidth = width - paddingX * 2;
      const barSpacing = 3.5;
      const totalSpacing = (barCount - 1) * barSpacing;
      const barWidth = Math.max(3.5, (usableWidth - totalSpacing) / barCount);
      const baselineY = height * 0.76; // Main baseline

      for (let i = 0; i < barCount; i++) {
        const dataIdx = Math.floor((i / barCount) * (bufferLength * 0.85));
        let val = dataArray[dataIdx] || 0;

        if (isHonking && val < 60) {
          // Dynamic cyber pulse when blasting horn
          const phase = Date.now() * 0.015 + i * 0.45;
          val = 80 + Math.sin(phase) * 55 + Math.cos(phase * 1.6) * 35;
        }

        const maxBarH = baselineY - 14;
        const barHeight = Math.max(3, (val / 255) * maxBarH);
        const x = paddingX + i * (barWidth + barSpacing);
        const y = baselineY - barHeight;

        // Peak drop calculation
        if (barHeight > peakBars[i]) {
          peakBars[i] = barHeight;
          peakHold[i] = 12; // hold for 12 frames
        } else if (peakHold[i] > 0) {
          peakHold[i]--;
        } else {
          peakBars[i] = Math.max(3, peakBars[i] - 1.2);
        }

        // Vibrant Multi-Stage Neon Gradient
        const gradient = ctx.createLinearGradient(0, baselineY, 0, y);
        gradient.addColorStop(0, '#06b6d4'); // Electric cyan
        gradient.addColorStop(0.35, '#3b82f6'); // Sky blue
        gradient.addColorStop(0.7, '#a855f7'); // Neon purple
        gradient.addColorStop(1, isHonking ? '#f43f5e' : '#f59e0b'); // Hot rose or amber

        // Top Rounded Main Bar
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, [3, 3, 0, 0]);
        ctx.fill();

        // Subtle Glow on High Amplitude
        if (isHonking || val > 160) {
          ctx.shadowColor = isHonking ? '#f43f5e' : '#a855f7';
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0; // reset
        }

        // Mirrored Reflection (Floor Reflection)
        const reflectionHeight = barHeight * 0.32;
        const refGradient = ctx.createLinearGradient(0, baselineY, 0, baselineY + reflectionHeight);
        refGradient.addColorStop(0, 'rgba(6, 182, 212, 0.45)');
        refGradient.addColorStop(1, 'rgba(6, 182, 212, 0.0)');
        ctx.fillStyle = refGradient;
        ctx.beginPath();
        ctx.roundRect(x, baselineY + 2, barWidth, reflectionHeight, [0, 0, 2, 2]);
        ctx.fill();

        // Floating Neon Peak Cap
        const peakY = baselineY - peakBars[i] - 3.5;
        ctx.fillStyle = isHonking ? '#fef08a' : '#ffffff';
        ctx.beginPath();
        ctx.roundRect(x, Math.max(3, peakY), barWidth, 2, 1);
        ctx.fill();
      }

      // 3. Glowing Center Oscilloscope Waveform Line
      if (normalizedAmp > 0.02) {
        ctx.beginPath();
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = isHonking ? 'rgba(254, 240, 138, 0.95)' : 'rgba(56, 189, 248, 0.75)';
        ctx.shadowColor = isHonking ? '#fde047' : '#38bdf8';
        ctx.shadowBlur = isHonking ? 10 : 4;
        ctx.lineCap = 'round';

        const sliceWidth = (width - paddingX * 2) / bufferLength;
        let wx = paddingX;

        for (let i = 0; i < bufferLength; i++) {
          const v = timeArray[i] / 128.0;
          const wy = (baselineY * 0.48) + ((v - 1.0) * (height * 0.38));

          if (i === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);

          wx += sliceWidth;
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset
      }

      // 4. Baseline Neon Glow Strip
      ctx.fillStyle = isHonking ? 'rgba(253, 224, 71, 0.7)' : 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(paddingX, baselineY, usableWidth, 1.5);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isHonking]);

  return (
    <div className={`relative w-full rounded-2xl bg-white border border-slate-200/90 p-3.5 shadow-sm overflow-hidden transition-all ${className}`}>
      {/* Top Header Row with Status */}
      <div className="flex items-center justify-between px-1 pb-2 border-b border-slate-100 text-xs font-bold text-slate-800">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
            isHonking ? 'bg-emerald-600 text-white shadow-sm animate-pulse' : 'bg-slate-100 text-slate-600'
          }`}>
            <Activity className="w-3.5 h-3.5" />
          </div>
          <span className="tracking-tight text-xs font-extrabold uppercase text-slate-800 font-sans">
            {t('audio_visualizer')}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full ${isHonking ? 'bg-emerald-500 animate-ping' : 'bg-slate-300'}`} />
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
            isHonking
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-sm'
              : 'bg-slate-100 text-slate-600 border border-slate-200'
          }`}>
            {isHonking ? t('amplitude_max') : 'LIVE 60 FPS'}
          </span>
        </div>
      </div>

      {/* Expanded Big Canvas with sleek dark stage */}
      <div className="relative mt-2.5 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shadow-inner">
        <canvas
          ref={canvasRef}
          width={560}
          height={110}
          className="w-full h-24 sm:h-28 block"
        />
      </div>
    </div>
  );
};
