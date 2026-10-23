/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { LanguageCode, translate } from '../utils/i18n';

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
    const bufferLength = analyser ? analyser.frequencyBinCount : 64;
    const dataArray = new Uint8Array(bufferLength);
    const timeArray = new Uint8Array(bufferLength);

    // Peak holding for soft rounded needles
    const peakBars = new Array(22).fill(0);

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      audioEngine.getFrequencyData(dataArray);
      audioEngine.getTimeDomainData(timeArray);

      // Compute general amplitude
      let sum = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
      }
      const avgAmp = sum / bufferLength;
      const normalizedAmp = isHonking ? Math.max(0.25, avgAmp / 255) : avgAmp / 255;

      const barCount = 18;
      const barWidth = (width - 24) / barCount;
      const barSpacing = 4;
      const actualBarWidth = Math.max(4, barWidth - barSpacing);

      // 1. Draw Soft Pastel Rounded Equalizer Bars
      for (let i = 0; i < barCount; i++) {
        const dataIdx = Math.floor((i / barCount) * (bufferLength * 0.75));
        let val = dataArray[dataIdx] || 0;

        if (isHonking && val < 50) {
          val = 65 + Math.sin(Date.now() * 0.018 + i * 0.5) * 40;
        }

        const barHeight = Math.max(4, (val / 255) * (height - 14));
        const x = 12 + i * barWidth;
        const y = height - barHeight - 3;

        // Peak drop logic
        if (barHeight > peakBars[i]) {
          peakBars[i] = barHeight;
        } else {
          peakBars[i] = Math.max(4, peakBars[i] - 1.0);
        }

        // Soft pastel gradient (Pastel Sky -> Mint -> Soft Lavender -> Pastel Coral/Peach)
        const gradient = ctx.createLinearGradient(0, height, 0, y);
        gradient.addColorStop(0, '#99f6e4'); // pastel mint
        gradient.addColorStop(0.5, '#bae6fd'); // pastel powder blue
        gradient.addColorStop(0.85, '#ddd6fe'); // soft lavender
        gradient.addColorStop(1, '#fbcfe8'); // pastel pink/peach

        // Rounded pill bar
        ctx.fillStyle = gradient;
        const radius = Math.min(actualBarWidth / 2, barHeight / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, actualBarWidth, barHeight, [radius, radius, 2, 2]);
        ctx.fill();

        // Soft floating peak pill
        const peakY = height - peakBars[i] - 6;
        ctx.fillStyle = isHonking ? '#fed7aa' : 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.roundRect(x, peakY, actualBarWidth, 2.5, 2);
        ctx.fill();
      }

      // 2. Soft Pastel Waveform Line
      if (normalizedAmp > 0.04) {
        ctx.beginPath();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = isHonking ? 'rgba(254, 215, 170, 0.85)' : 'rgba(186, 230, 253, 0.6)';
        ctx.lineCap = 'round';

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = timeArray[i] / 128.0;
          const y = (v * (height * 0.28)) + 3;

          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);

          x += sliceWidth;
        }
        ctx.stroke();
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [isHonking]);

  return (
    <div className={`relative w-full rounded-3xl bg-slate-900/60 backdrop-blur-md border border-white/20 p-2 shadow-sm overflow-hidden ${className}`}>
      {/* Header Label */}
      <div className="flex items-center justify-between px-2.5 py-1 rounded-2xl bg-white/10 text-[10px] font-semibold tracking-wide text-slate-200">
        <span className="flex items-center gap-1.5">
          <span className={`w-2 h-2 rounded-full transition-colors ${isHonking ? 'bg-amber-300 animate-ping' : 'bg-teal-300'}`} />
          <span className="font-medium text-slate-100">{t('audio_visualizer')}</span>
        </span>
        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${isHonking ? 'bg-amber-300/30 text-amber-200 border border-amber-300/40' : 'bg-white/10 text-slate-300'}`}>
          {isHonking ? t('amplitude_max') : t('standby')}
        </span>
      </div>

      {/* Canvas */}
      <canvas
        ref={canvasRef}
        width={360}
        height={48}
        className="w-full h-12 block rounded-2xl mt-1"
      />
    </div>
  );
};
