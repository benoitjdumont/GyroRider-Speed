/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ActivityMetadata, GeoPoint, Milestone, GeotaggedPhoto } from '../types';

// Helper to generate realistic curve points with realistic elevation profiles
function generateRoutePoints(
  startLat: number,
  startLon: number,
  count: number,
  curvePattern: (t: number) => { latDelta: number; lonDelta: number; eleDelta: number; speedBase: number },
  baseEle: number,
  startTime: Date
): { points: GeoPoint[]; totalAscent: number; totalDescent: number; maxEle: number; minEle: number; maxSpeed: number; cumDist: number } {
  const points: GeoPoint[] = [];
  let cumDist = 0;
  let totalAscent = 0;
  let totalDescent = 0;
  let maxEle = -Infinity;
  let minEle = Infinity;
  let maxSpeed = 0;

  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const delta = curvePattern(t);
    const lat = startLat + delta.latDelta;
    const lon = startLon + delta.lonDelta;
    const ele = Math.round((baseEle + delta.eleDelta) * 10) / 10;
    
    // Time stepping: average ~8 seconds per segment with speed variation
    const pointTime = new Date(startTime.getTime() + i * 12000);

    if (ele > maxEle) maxEle = ele;
    if (ele < minEle) minEle = ele;

    if (i > 0) {
      const prev = points[i - 1];
      // Haversine approx
      const dLat = (lat - prev.lat) * 111320;
      const dLon = (lon - prev.lon) * 111320 * Math.cos(lat * Math.PI / 180);
      const segmentDist = Math.sqrt(dLat * dLat + dLon * dLon);
      cumDist += segmentDist;

      const eleDelta = ele - prev.ele;
      if (eleDelta > 0.4) totalAscent += eleDelta;
      else if (eleDelta < -0.4) totalDescent += Math.abs(eleDelta);

      const speed = Math.max(10, Math.min(48, delta.speedBase - (eleDelta / Math.max(1, segmentDist)) * 15));
      if (speed > maxSpeed) maxSpeed = speed;

      const grade = segmentDist > 2 ? Math.round((eleDelta / segmentDist) * 100 * 10) / 10 : 0;

      points.push({
        lat,
        lon,
        ele,
        time: pointTime.toISOString(),
        dist: Math.round(cumDist),
        speed: Math.round(speed * 10) / 10,
        grade,
      });
    } else {
      points.push({
        lat,
        lon,
        ele,
        time: pointTime.toISOString(),
        dist: 0,
        speed: delta.speedBase,
        grade: 0,
      });
    }
  }

  return { points, totalAscent, totalDescent, maxEle, minEle, maxSpeed, cumDist };
}

// 1. Peak-to-Valley Rocky Mountain EUC Alpine Carve (Electric Unicycle)
const eucBaseDate = new Date('2026-10-04T16:20:00Z');
const eucData = generateRoutePoints(
  39.6802, -105.8974, 115,
  (t) => {
    const carveSweep = Math.sin(t * Math.PI * 14) * 0.012;
    const latDelta = -t * 0.075 + carveSweep * 0.6;
    const lonDelta = t * 0.082 + carveSweep;
    const eleDelta = 1200 - t * 950 + Math.cos(t * 8) * 45;
    const speedBase = 26 + Math.sin(t * 12) * 10;
    return { latDelta, lonDelta, eleDelta, speedBase };
  },
  2800,
  eucBaseDate
);

const eucPhotos: GeotaggedPhoto[] = [
  {
    id: 'euc-photo-1',
    title: 'Continental Divide Launch 🚀',
    caption: 'Helmet secured, wristguards strapped, ready for an epic wheelie carve!',
    imageUrl: '/src/assets/images/euc_night_ride_cockpit_1792588940907.jpg',
    pointIndex: 12,
    distanceKm: 2.1,
    elevationM: 3620,
  },
  {
    id: 'euc-photo-2',
    title: 'Super Banked Curve ⚡',
    caption: 'Leaning smoothly into the banked switchback at super fun cruising speed.',
    imageUrl: '/src/assets/images/gyrorider_euc_logo_1792591558714.jpg',
    pointIndex: 65,
    distanceKm: 11.4,
    elevationM: 3180,
  },
  {
    id: 'euc-photo-3',
    title: 'Golden Sunset Valley Glide 🌅',
    caption: 'Neon LED wheel rim lights shining bright as we cross the valley finish line!',
    imageUrl: '/src/assets/images/euc_night_ride_cockpit_1792588940907.jpg',
    pointIndex: 105,
    distanceKm: 18.2,
    elevationM: 2840,
  },
];

const eucMilestones: Milestone[] = [
  {
    id: 'euc-ms-1',
    type: 'custom',
    title: 'Alpine Pass Summit Drop-In 🪖',
    subtitle: 'Battery 100% · Helmet Checked',
    pointIndex: 0,
    value: '0 km',
    icon: 'Flag',
  },
  {
    id: 'euc-ms-2',
    type: 'max_speed',
    title: 'Super Zoom Section ⚡',
    subtitle: 'Perfect gyro balance & smooth carve',
    pointIndex: 72,
    value: '34.5 km/h',
    icon: 'Zap',
  },
  {
    id: 'euc-ms-3',
    type: 'summit',
    title: 'Valley Finish Line 🏆',
    subtitle: 'High Five! Adventure completed safely',
    pointIndex: 110,
    value: 'Finish!',
    icon: 'Mountain',
  },
];

export const EUC_CARVE_ADVENTURE: ActivityMetadata = {
  id: 'adventure-euc-alpine-carve',
  title: 'Rocky Mountain EUC Alpine Carve 🏔️',
  sport: 'euc',
  date: 'Oct 04, 2026',
  locationName: 'Continental Divide, Colorado',
  totalDistanceKm: Math.round((eucData.cumDist / 1000) * 10) / 10,
  totalElevationGainM: 140,
  totalElevationLossM: 980,
  maxElevationM: 3655,
  minElevationM: 2790,
  maxSpeedKmh: 36.8,
  avgSpeedKmh: 24.5,
  durationSeconds: 1840,
  points: eucData.points,
  milestones: eucMilestones,
  photos: eucPhotos,
  thumbnailUrl: '/src/assets/images/euc_night_ride_cockpit_1792588940907.jpg',
  description: 'Carving a fun electric unicycle down mountain curves with glowing neon LED lights.',
};

// 2. Neon Wonder Park EUC Cruise (Theme Park & LED Bridges)
const neonBaseDate = new Date('2026-08-14T19:30:00Z');
const neonData = generateRoutePoints(
  46.5912, 10.4628, 110,
  (t) => {
    const loops = Math.sin(t * Math.PI * 10) * 0.015;
    const latDelta = t * 0.065 + loops * 0.5;
    const lonDelta = -t * 0.055 + loops;
    const eleDelta = Math.sin(t * Math.PI * 1.5) * 180;
    const speedBase = 20 + Math.sin(t * 8) * 6;
    return { latDelta, lonDelta, eleDelta, speedBase };
  },
  950,
  neonBaseDate
);

export const NEON_PARK_ADVENTURE: ActivityMetadata = {
  id: 'adventure-neon-wonder-park',
  title: 'Neon Wonder Park EUC Cruise 🎡',
  sport: 'euc',
  date: 'Aug 14, 2026',
  locationName: 'Wonderland Electric Park',
  totalDistanceKm: Math.round((neonData.cumDist / 1000) * 10) / 10,
  totalElevationGainM: 210,
  totalElevationLossM: 190,
  maxElevationM: 1130,
  minElevationM: 940,
  maxSpeedKmh: 28.2,
  avgSpeedKmh: 21.0,
  durationSeconds: 1560,
  points: neonData.points,
  milestones: [
    {
      id: 'np-ms-1',
      type: 'custom',
      title: 'Wonderland Gate Start 🎈',
      subtitle: 'Safety pads checked & horn ready',
      pointIndex: 0,
      value: '0 km',
      icon: 'Flag',
    },
    {
      id: 'np-ms-2',
      type: 'custom',
      title: 'Rainbow Bridge Loop 🌈',
      subtitle: 'Glowing LED archway carve',
      pointIndex: 50,
      value: 'Rainbow',
      icon: 'Zap',
    },
    {
      id: 'np-ms-3',
      type: 'summit',
      title: 'Ferris Wheel Plaza Finish 🍦',
      subtitle: 'Ice cream celebration stop!',
      pointIndex: 105,
      value: 'Victory!',
      icon: 'Mountain',
    },
  ],
  photos: [
    {
      id: 'np-p-1',
      title: 'Wonderland Gate 🎈',
      caption: 'Sparky the Gyro mascot welcoming riders to the electric course.',
      imageUrl: '/src/assets/images/gyrorider_euc_logo_1792591558714.jpg',
      pointIndex: 5,
      distanceKm: 0.8,
      elevationM: 960,
    },
    {
      id: 'np-p-2',
      title: 'Rainbow Glow Tunnel 🌈',
      caption: 'Wheeling through glowing colors with headlights shining bright.',
      imageUrl: '/src/assets/images/euc_night_ride_cockpit_1792588940907.jpg',
      pointIndex: 55,
      distanceKm: 6.2,
      elevationM: 1120,
    },
  ],
  thumbnailUrl: '/src/assets/images/gyrorider_euc_logo_1792591558714.jpg',
  description: 'Glide through a brightly lit fantasy theme park with bridges, fun loops, and joyful sounds.',
};

// 3. Emerald Forest EUC Adventure Trail
const forestBaseDate = new Date('2026-07-22T10:15:00Z');
const forestData = generateRoutePoints(
  45.9237, 6.8694, 100,
  (t) => {
    const meander = Math.sin(t * Math.PI * 8) * 0.009;
    const latDelta = t * 0.08 + meander * 0.4;
    const lonDelta = t * 0.07 + meander;
    const eleDelta = Math.sin(t * Math.PI * 0.8) * 320;
    const speedBase = 18 + Math.sin(t * 6) * 5;
    return { latDelta, lonDelta, eleDelta, speedBase };
  },
  1120,
  forestBaseDate
);

export const FOREST_TRAIL_ADVENTURE: ActivityMetadata = {
  id: 'adventure-emerald-forest',
  title: 'Emerald Forest EUC Trail 🌲',
  sport: 'euc',
  date: 'Jul 22, 2026',
  locationName: 'Pine Needle Nature Reserve',
  totalDistanceKm: Math.round((forestData.cumDist / 1000) * 10) / 10,
  totalElevationGainM: 320,
  totalElevationLossM: 180,
  maxElevationM: 1440,
  minElevationM: 1120,
  maxSpeedKmh: 25.4,
  avgSpeedKmh: 19.2,
  durationSeconds: 1920,
  points: forestData.points,
  milestones: [
    {
      id: 'ef-ms-1',
      type: 'custom',
      title: 'Pine Needle Trailhead 🌲',
      subtitle: 'Fresh forest air & birds singing',
      pointIndex: 0,
      value: '0 km',
      icon: 'Flag',
    },
    {
      id: 'ef-ms-2',
      type: 'custom',
      title: 'Wooden Boardwalk Glide 🪵',
      subtitle: 'Smooth wooden plank path',
      pointIndex: 45,
      value: 'Smooth',
      icon: 'Zap',
    },
    {
      id: 'ef-ms-3',
      type: 'summit',
      title: 'Lookout Tower Ridge 🐿️',
      subtitle: 'Spotted a friendly deer and squirrels!',
      pointIndex: 95,
      value: 'Lookout',
      icon: 'Mountain',
    },
  ],
  photos: [
    {
      id: 'ef-p-1',
      title: 'Redwood Forest Tunnel 🌲',
      caption: 'Cruising under giant redwood trees with sunlight peeking through.',
      imageUrl: '/src/assets/images/adventure_mont_blanc_1792588253407.jpg',
      pointIndex: 30,
      distanceKm: 4.2,
      elevationM: 1250,
    },
  ],
  thumbnailUrl: '/src/assets/images/adventure_mont_blanc_1792588253407.jpg',
  description: 'A tranquil woodland singletrack path designed for easy riding, fresh air, and wildlife spotting.',
};

// 4. Sunshine Beach Boardwalk EUC Spin
const beachBaseDate = new Date('2026-09-18T14:00:00Z');
const beachData = generateRoutePoints(
  37.7456, -119.5936, 95,
  (t) => {
    const wave = Math.sin(t * Math.PI * 6) * 0.006;
    const latDelta = t * 0.06 + wave;
    const lonDelta = t * 0.08 + wave * 0.5;
    const eleDelta = Math.sin(t * Math.PI) * 45;
    const speedBase = 22 + Math.sin(t * 10) * 4;
    return { latDelta, lonDelta, eleDelta, speedBase };
  },
  15,
  beachBaseDate
);

export const BEACH_BOARDWALK_ADVENTURE: ActivityMetadata = {
  id: 'adventure-beach-boardwalk',
  title: 'Sunshine Beach EUC Boardwalk 🏖️',
  sport: 'euc',
  date: 'Sep 18, 2026',
  locationName: 'Sunny Coast Ocean Drive',
  totalDistanceKm: Math.round((beachData.cumDist / 1000) * 10) / 10,
  totalElevationGainM: 45,
  totalElevationLossM: 40,
  maxElevationM: 60,
  minElevationM: 15,
  maxSpeedKmh: 27.0,
  avgSpeedKmh: 21.5,
  durationSeconds: 1400,
  points: beachData.points,
  milestones: [
    {
      id: 'bb-ms-1',
      type: 'custom',
      title: 'Palm Pier Start 🌴',
      subtitle: 'Warm ocean breeze & seagulls',
      pointIndex: 0,
      value: '0 km',
      icon: 'Flag',
    },
    {
      id: 'bb-ms-2',
      type: 'custom',
      title: 'Lighthouse Turnaround 🗼',
      subtitle: 'Wave to the passing sailboats',
      pointIndex: 50,
      value: 'Halfway',
      icon: 'Zap',
    },
    {
      id: 'bb-ms-3',
      type: 'summit',
      title: 'Sunset Surf Boardwalk 🌅',
      subtitle: 'Golden hour wheelie champion!',
      pointIndex: 90,
      value: 'Champion',
      icon: 'Mountain',
    },
  ],
  photos: [
    {
      id: 'bb-p-1',
      title: 'Ocean Breeze Boardwalk 🌊',
      caption: 'Cruising past the beach with surfboards and sandy dunes.',
      imageUrl: '/src/assets/images/adventure_yosemite_valley_1792588253576.jpg',
      pointIndex: 40,
      distanceKm: 5.1,
      elevationM: 25,
    },
  ],
  thumbnailUrl: '/src/assets/images/adventure_yosemite_valley_1792588253576.jpg',
  description: 'Relaxing coastal ride alongside the beach with warm sunshine and gentle ocean waves.',
};

export const INITIAL_ADVENTURES: ActivityMetadata[] = [
  EUC_CARVE_ADVENTURE,
  NEON_PARK_ADVENTURE,
  FOREST_TRAIL_ADVENTURE,
  BEACH_BOARDWALK_ADVENTURE,
];
