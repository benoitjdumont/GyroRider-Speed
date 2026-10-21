/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActivityMetadata, HistoricalWeatherData } from '../types';

export type ShareCardFormat = 'story' | 'landscape' | 'square';

export interface ShareCardOptions {
  format: ShareCardFormat;
  includeStats: boolean;
  includeWeather: boolean;
  customNote?: string;
}

/**
 * Generate a high-resolution social media sharing image from the 3D flyover canvas
 */
export async function generateShareCard(
  canvas3D: HTMLCanvasElement,
  activity: ActivityMetadata,
  weatherData: HistoricalWeatherData | null,
  options: ShareCardOptions
): Promise<Blob> {
  const { format, includeStats, includeWeather, customNote } = options;

  let width = 1080;
  let height = 1920; // 9:16 vertical story default for Instagram

  if (format === 'landscape') {
    width = 1200;
    height = 630; // 16:9 Twitter / Facebook / Strava
  } else if (format === 'square') {
    width = 1080;
    height = 1080; // 1:1 Instagram Post
  }

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = width;
  exportCanvas.height = height;
  const ctx = exportCanvas.getContext('2d')!;

  // 1. Dark sleek background
  ctx.fillStyle = '#0b0f17';
  ctx.fillRect(0, 0, width, height);

  // 2. Draw 3D Canvas Snapshot (cropped & centered)
  const cWidth = canvas3D.width;
  const cHeight = canvas3D.height;
  const cAspect = cWidth / cHeight;
  const tAspect = width / height;

  let sWidth = cWidth;
  let sHeight = cHeight;
  let sx = 0;
  let sy = 0;

  if (cAspect > tAspect) {
    // Canvas is wider than target
    sWidth = cHeight * tAspect;
    sx = (cWidth - sWidth) / 2;
  } else {
    // Canvas is taller than target
    sHeight = cWidth / tAspect;
    sy = (cHeight - sHeight) / 2;
  }

  ctx.drawImage(canvas3D, sx, sy, sWidth, sHeight, 0, 0, width, height);

  // 3. Subtle vignette gradient scrims (top and bottom) for high legibility
  const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.3);
  topGrad.addColorStop(0, 'rgba(11, 15, 23, 0.88)');
  topGrad.addColorStop(1, 'rgba(11, 15, 23, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, width, height * 0.3);

  const bottomGrad = ctx.createLinearGradient(0, height * 0.55, 0, height);
  bottomGrad.addColorStop(0, 'rgba(11, 15, 23, 0)');
  bottomGrad.addColorStop(0.35, 'rgba(11, 15, 23, 0.7)');
  bottomGrad.addColorStop(1, 'rgba(11, 15, 23, 0.95)');
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, height * 0.55, width, height * 0.45);

  // 4. Header Branding Badge
  const pad = width * 0.06;
  ctx.fillStyle = '#f59e0b';
  ctx.font = `bold ${Math.round(width * 0.024)}px 'Plus Jakarta Sans', sans-serif`;
  ctx.fillText('VIVIDTRAIL 3D · ADVENTURE RECAP', pad, pad * 1.3);

  // 5. Activity Title & Location
  const titleY = height - pad * (format === 'story' ? 5.8 : 3.8);
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold ${Math.round(width * 0.052)}px 'Plus Jakarta Sans', sans-serif`;
  
  // Truncate title if too long
  let displayTitle = activity.title;
  if (ctx.measureText(displayTitle).width > width - pad * 2) {
    displayTitle = displayTitle.slice(0, 28) + '...';
  }
  ctx.fillText(displayTitle, pad, titleY);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `${Math.round(width * 0.026)}px 'Plus Jakarta Sans', sans-serif`;
  const metaText = `${activity.sport.toUpperCase().replace('_', ' ')} · ${activity.locationName} · ${activity.date}`;
  ctx.fillText(metaText, pad, titleY + width * 0.04);

  // 6. Custom Note / User quote if provided
  if (customNote) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = `italic ${Math.round(width * 0.024)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(`“${customNote}”`, pad, titleY + width * 0.08);
  }

  // 7. Telemetry KPI Grid
  if (includeStats) {
    const statsY = height - pad * (format === 'story' ? 2.5 : 1.8);
    const boxW = (width - pad * 2 - 24 * 3) / 4;
    const boxH = width * (format === 'story' ? 0.16 : 0.13);

    const stats = [
      { label: 'DISTANCE', val: `${activity.totalDistanceKm} km`, color: '#38bdf8' },
      { label: 'ELEVATION GAIN', val: `+${activity.totalElevationGainM} m`, color: '#f59e0b' },
      { label: 'PEAK ALTITUDE', val: `${activity.maxElevationM} m`, color: '#34d399' },
      { label: 'TOP SPEED', val: `${activity.maxSpeedKmh} km/h`, color: '#f43f5e' },
    ];

    stats.forEach((st, i) => {
      const bx = pad + i * (boxW + 24);
      // Box backing
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(bx, statsY, boxW, boxH, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      ctx.fillStyle = '#94a3b8';
      ctx.font = `600 ${Math.round(width * 0.018)}px 'Plus Jakarta Sans', sans-serif`;
      ctx.fillText(st.label, bx + 16, statsY + boxH * 0.38);

      // Value
      ctx.fillStyle = st.color;
      ctx.font = `bold ${Math.round(width * 0.034)}px 'JetBrains Mono', monospace`;
      ctx.fillText(st.val, bx + 16, statsY + boxH * 0.8);
    });
  }

  // 8. Weather Tag
  if (includeWeather && weatherData) {
    const weatherY = height - pad * (format === 'story' ? 3.6 : 2.5);
    ctx.fillStyle = 'rgba(14, 165, 233, 0.18)';
    const tagText = `⛅ ${weatherData.description} · ${weatherData.temperatureC}°C (${weatherData.temperatureF}°F) · Wind ${weatherData.windSpeedKmh} km/h`;
    ctx.font = `500 ${Math.round(width * 0.02)}px 'Plus Jakarta Sans', sans-serif`;
    const tagWidth = ctx.measureText(tagText).width + 28;

    ctx.beginPath();
    ctx.roundRect(pad, weatherY, tagWidth, 34, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#bae6fd';
    ctx.fillText(tagText, pad + 14, weatherY + 23);
  }

  // 9. Watermark-free footer credit
  ctx.fillStyle = '#64748b';
  ctx.font = `500 ${Math.round(width * 0.018)}px 'Plus Jakarta Sans', sans-serif`;
  ctx.fillText('100% Free 3D Route Flyovers · No Subscriptions · VividTrail 3D', pad, height - pad * 0.5);

  return new Promise((resolve, reject) => {
    exportCanvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create image blob'));
    }, 'image/png');
  });
}
