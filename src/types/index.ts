/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SportType = 
  | 'cycling' 
  | 'running' 
  | 'hiking' 
  | 'mountain_biking' 
  | 'skiing' 
  | 'motorcycling' 
  | 'driving' 
  | 'walking'
  | 'euc'; // Electric Unicycle

export type WeatherEffectType = 'auto' | 'clear' | 'rain' | 'snow' | 'fog' | 'storm' | 'disabled';

export interface HistoricalWeatherData {
  date: string;
  condition: 'clear' | 'partly_cloudy' | 'rain' | 'snow' | 'fog' | 'storm';
  temperatureC: number;
  temperatureF: number;
  precipitationMm: number;
  snowfallCm: number;
  windSpeedKmh: number;
  description: string;
  isHistorical: boolean;
}

export interface GeoPoint {
  lat: number;
  lon: number;
  ele: number; // meters
  time?: string; // ISO string or timestamp
  dist: number; // cumulative distance in meters
  speed?: number; // km/h
  grade?: number; // % slope
  x?: number; // 3D world space coordinate X
  y?: number; // 3D world space coordinate Y (elevation scaled)
  z?: number; // 3D world space coordinate Z
}

export interface GeotaggedPhoto {
  id: string;
  title: string;
  imageUrl: string;
  pointIndex: number;
  caption?: string;
  timestamp?: string;
  distanceKm?: number;
  elevationM?: number;
}

export type MilestoneType = 
  | 'summit' 
  | 'max_speed' 
  | 'steep_climb' 
  | 'distance' 
  | 'photo_spot' 
  | 'halfway' 
  | 'custom';

export interface Milestone {
  id: string;
  type: MilestoneType;
  title: string;
  subtitle: string;
  pointIndex: number;
  value: string;
  icon: string;
}

export interface ActivityMetadata {
  id: string;
  title: string;
  sport: SportType;
  date: string;
  locationName: string;
  totalDistanceKm: number;
  totalElevationGainM: number;
  totalElevationLossM: number;
  maxElevationM: number;
  minElevationM: number;
  maxSpeedKmh: number;
  avgSpeedKmh: number;
  durationSeconds: number;
  points: GeoPoint[];
  milestones: Milestone[];
  photos: GeotaggedPhoto[];
  thumbnailUrl: string;
  description?: string;
}

export type CameraMode = 'cinematic_chase' | 'birds_eye' | 'first_person' | 'free_orbit';
export type TerrainStyle = 'satellite' | 'topo_contour' | 'alpine_rock' | 'dark_neon';
export type SoundtrackType = 'epic_adventure' | 'ambient_summit' | 'pulse_drive' | 'acoustic_horizon' | 'none';

export interface ReplaySettings {
  cameraMode: CameraMode;
  speedMultiplier: number;
  terrainStyle: TerrainStyle;
  routeColor: string;
  routeWidth: number;
  soundtrack: SoundtrackType;
  audioVolume: number;
  metricSystem: 'metric' | 'imperial';
  autoPauseAtPhotos: boolean;
  showElevationProfile: boolean;
  showMilestoneBadges: boolean;
  avatarType: 'cyclist' | 'runner' | 'hiker' | 'beacon' | 'euc';
  weatherEffect: WeatherEffectType;
  cameraPitch: number;
  cameraDistance: number;
}

export interface CustomHornConfig {
  name: string;
  sourceType: 'synth' | 'audio_file';
  // Synthesizer parameters
  waveform: 'sawtooth' | 'square' | 'triangle' | 'sine';
  frequency: number; // 100 to 2000 Hz
  harmonics: 'single' | 'octave' | 'power_fifth' | 'tri_chord' | 'dissonant';
  modulation: 'steady' | 'chirp' | 'wail' | 'pulsar' | 'laser_sweep';
  modulationSpeed: number; // 1 to 20 Hz
  resonance: number; // 0 to 12
  durationSeconds: number; // 0.2 to 1.5 seconds
  subBassBoost: boolean;
  // Custom audio file or microphone recording
  audioDataUrl?: string;
  audioName?: string;
  audioDurationSeconds?: number;
}
