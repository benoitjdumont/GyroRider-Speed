/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GeoPoint, Milestone, ActivityMetadata, SportType } from '../types';

/**
 * Calculate Haversine distance between two coordinates in meters
 */
export function haversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; // Earth radius in meters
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
}

/**
 * Smooth elevation values using moving window to avoid GPS barometric jitter
 */
export function smoothElevations(elevations: number[], windowSize = 5): number[] {
  const result: number[] = [];
  const half = Math.floor(windowSize / 2);
  for (let i = 0; i < elevations.length; i++) {
    const start = Math.max(0, i - half);
    const end = Math.min(elevations.length, i + half + 1);
    let sum = 0;
    for (let j = start; j < end; j++) {
      sum += elevations[j];
    }
    result.push(sum / (end - start));
  }
  return result;
}

/**
 * Parse GPX XML text into structured points, stats, and milestones
 */
export function parseGPX(xmlText: string, filename = 'Imported Activity'): ActivityMetadata {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');

  // Title extraction
  const nameNode = xmlDoc.querySelector('trk > name') || xmlDoc.querySelector('metadata > name');
  const title = nameNode?.textContent?.trim() || filename.replace(/\.[^/.]+$/, '');

  // Extract track points
  const trkpts = xmlDoc.querySelectorAll('trkpt');
  const rawPoints: { lat: number; lon: number; ele: number; time?: string }[] = [];

  trkpts.forEach((pt) => {
    const lat = parseFloat(pt.getAttribute('lat') || '0');
    const lon = parseFloat(pt.getAttribute('lon') || '0');
    const eleNode = pt.querySelector('ele');
    const ele = eleNode ? parseFloat(eleNode.textContent || '0') : 0;
    const timeNode = pt.querySelector('time');
    const time = timeNode?.textContent?.trim();

    if (!isNaN(lat) && !isNaN(lon)) {
      rawPoints.push({ lat, lon, ele: isNaN(ele) ? 0 : ele, time });
    }
  });

  if (rawPoints.length === 0) {
    throw new Error('No valid trackpoints found in GPX file.');
  }

  // Detect sport type if specified in tags
  const typeNode = xmlDoc.querySelector('trk > type');
  let sport: SportType = 'cycling';
  const typeText = typeNode?.textContent?.toLowerCase() || '';
  if (typeText.includes('run')) sport = 'running';
  else if (typeText.includes('hike') || typeText.includes('walk')) sport = 'hiking';
  else if (typeText.includes('ski')) sport = 'skiing';
  else if (typeText.includes('moto')) sport = 'motorcycling';
  else if (typeText.includes('mountain') || typeText.includes('mtb')) sport = 'mountain_biking';

  // Smooth elevation data
  const rawElevations = rawPoints.map((p) => p.ele);
  const smoothedEle = smoothElevations(rawElevations, 7);

  // Compute distances, speeds, and grades
  const points: GeoPoint[] = [];
  let cumDistance = 0;
  let totalAscent = 0;
  let totalDescent = 0;
  let maxEle = -Infinity;
  let minEle = Infinity;
  let maxSpeed = 0;
  let highestPointIndex = 0;
  let maxSpeedPointIndex = 0;

  for (let i = 0; i < rawPoints.length; i++) {
    const p = rawPoints[i];
    const ele = smoothedEle[i];

    if (ele > maxEle) {
      maxEle = ele;
      highestPointIndex = i;
    }
    if (ele < minEle) {
      minEle = ele;
    }

    if (i > 0) {
      const prev = points[i - 1];
      const distDelta = haversineDistance(prev.lat, prev.lon, p.lat, p.lon);
      cumDistance += distDelta;

      const eleDelta = ele - prev.ele;
      if (eleDelta > 0.5) totalAscent += eleDelta;
      else if (eleDelta < -0.5) totalDescent += Math.abs(eleDelta);

      // Speed calculation
      let speedKmh = 0;
      if (p.time && prev.time) {
        const t1 = new Date(prev.time).getTime();
        const t2 = new Date(p.time).getTime();
        const sec = (t2 - t1) / 1000;
        if (sec > 0 && sec < 120) {
          speedKmh = (distDelta / sec) * 3.6;
        }
      } else {
        // Estimate speed around 22 km/h for cycling, 10 for running, 4 for hiking
        const baseSpeed = sport === 'cycling' ? 24 : sport === 'running' ? 10 : 4.5;
        speedKmh = Math.max(3, baseSpeed - (eleDelta / Math.max(1, distDelta)) * 30);
      }

      // Cap aberrant GPS speed spikes
      if (speedKmh > 120) speedKmh = 120;
      if (speedKmh > maxSpeed) {
        maxSpeed = speedKmh;
        maxSpeedPointIndex = i;
      }

      // Grade calculation
      const grade = distDelta > 3 ? (eleDelta / distDelta) * 100 : 0;

      points.push({
        lat: p.lat,
        lon: p.lon,
        ele: Math.round(ele * 10) / 10,
        time: p.time,
        dist: Math.round(cumDistance),
        speed: Math.round(speedKmh * 10) / 10,
        grade: Math.round(grade * 10) / 10,
      });
    } else {
      points.push({
        lat: p.lat,
        lon: p.lon,
        ele: Math.round(ele * 10) / 10,
        time: p.time,
        dist: 0,
        speed: 0,
        grade: 0,
      });
    }
  }

  // Calculate duration
  let durationSeconds = 0;
  const startTimeStr = points[0]?.time;
  const endTimeStr = points[points.length - 1]?.time;
  if (startTimeStr && endTimeStr) {
    const tStart = new Date(startTimeStr).getTime();
    const tEnd = new Date(endTimeStr).getTime();
    durationSeconds = Math.max(60, Math.floor((tEnd - tStart) / 1000));
  } else {
    // Estimate from distance and sport
    const avgMps = (sport === 'cycling' ? 20 : sport === 'running' ? 9.5 : 4.5) / 3.6;
    durationSeconds = Math.round(cumDistance / avgMps);
  }

  const totalDistanceKm = Math.round((cumDistance / 1000) * 100) / 100;
  const avgSpeedKmh = durationSeconds > 0 ? Math.round((cumDistance / 1000 / (durationSeconds / 3600)) * 10) / 10 : 15;

  // Generate automated Relive-style milestones
  const milestones: Milestone[] = [];

  // Start point
  milestones.push({
    id: 'start-point',
    type: 'custom',
    title: 'Adventure Start',
    subtitle: `${points[0].ele}m elevation`,
    pointIndex: 0,
    value: '0 km',
    icon: 'Flag',
  });

  // Summit / High Point
  if (highestPointIndex > 0 && highestPointIndex < points.length - 1) {
    milestones.push({
      id: 'summit-point',
      type: 'summit',
      title: 'Highest Altitude Peak',
      subtitle: `Elevation: ${Math.round(maxEle)}m`,
      pointIndex: highestPointIndex,
      value: `${Math.round(maxEle)} m`,
      icon: 'Mountain',
    });
  }

  // Top Speed
  if (maxSpeedPointIndex > 0 && maxSpeed > 15) {
    milestones.push({
      id: 'max-speed-point',
      type: 'max_speed',
      title: 'Top Speed Sprint',
      subtitle: `Fastest stretch recorded`,
      pointIndex: maxSpeedPointIndex,
      value: `${Math.round(maxSpeed * 10) / 10} km/h`,
      icon: 'Zap',
    });
  }

  // Halfway point
  const halfwayIndex = Math.floor(points.length / 2);
  milestones.push({
    id: 'halfway-point',
    type: 'halfway',
    title: 'Halfway Mark',
    subtitle: `${Math.round(totalDistanceKm / 2 * 10) / 10} km completed`,
    pointIndex: halfwayIndex,
    value: '50%',
    icon: 'Compass',
  });

  // Finish point
  milestones.push({
    id: 'finish-point',
    type: 'custom',
    title: 'Activity Complete',
    subtitle: `Total: ${totalDistanceKm} km · +${Math.round(totalAscent)}m`,
    pointIndex: points.length - 1,
    value: `${totalDistanceKm} km`,
    icon: 'Trophy',
  });

  return {
    id: 'activity-' + Date.now(),
    title,
    sport,
    date: points[0].time ? new Date(points[0].time).toLocaleDateString() : new Date().toLocaleDateString(),
    locationName: 'Alpine Trail',
    totalDistanceKm,
    totalElevationGainM: Math.round(totalAscent),
    totalElevationLossM: Math.round(totalDescent),
    maxElevationM: Math.round(maxEle),
    minElevationM: Math.round(minEle),
    maxSpeedKmh: Math.round(maxSpeed * 10) / 10,
    avgSpeedKmh,
    durationSeconds,
    points,
    milestones,
    photos: [],
    thumbnailUrl: '',
    description: `Epic ${sport} journey covering ${totalDistanceKm} km with ${Math.round(totalAscent)}m of elevation gain.`,
  };
}

/**
 * Export Activity coordinates and data back to standard GPX format
 */
export function exportToGPX(activity: ActivityMetadata): string {
  const trkpts = activity.points
    .map(
      (p) => `      <trkpt lat="${p.lat}" lon="${p.lon}">
        <ele>${p.ele}</ele>
        ${p.time ? `<time>${p.time}</time>` : ''}
      </trkpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="VividTrail 3D - Free Relive Alternative" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${escapeXml(activity.title)}</name>
    <desc>${escapeXml(activity.description || '')}</desc>
    <time>${activity.points[0]?.time || new Date().toISOString()}</time>
  </metadata>
  <trk>
    <name>${escapeXml(activity.title)}</name>
    <type>${activity.sport}</type>
    <trkseg>
${trkpts}
    </trkseg>
  </trk>
</gpx>`;
}

function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
