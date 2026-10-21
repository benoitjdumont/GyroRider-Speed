/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  ActivityMetadata,
  GeoPoint,
  ReplaySettings,
  GeotaggedPhoto,
  Milestone,
  HistoricalWeatherData,
} from '../types';

interface ThreeTerrainViewerProps {
  activity: ActivityMetadata;
  settings: ReplaySettings;
  progress: number; // 0 to 1
  isPlaying: boolean;
  weatherData?: HistoricalWeatherData | null;
  onProgressChange: (progress: number) => void;
  onPhotoReached?: (photo: GeotaggedPhoto) => void;
  onMilestoneReached?: (milestone: Milestone) => void;
  canvasRefCallback?: (canvas: HTMLCanvasElement | null) => void;
}

// Coordinate converter from GPS lat/lon/ele to Three.js 3D world space (X, Y=elevation, Z)
export function computeWorldCoordinates(points: GeoPoint[], terrainExtent = 120): {
  worldPoints: THREE.Vector3[];
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number; minY: number; maxY: number };
  center: { lat: number; lon: number };
  scale: { xz: number; y: number };
} {
  if (points.length === 0) {
    return {
      worldPoints: [],
      bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10, minY: 0, maxY: 10 },
      center: { lat: 0, lon: 0 },
      scale: { xz: 1, y: 1 },
    };
  }

  let minLat = Infinity, maxLat = -Infinity;
  let minLon = Infinity, maxLon = -Infinity;
  let minEle = Infinity, maxEle = -Infinity;

  points.forEach((p) => {
    if (p.lat < minLat) minLat = p.lat;
    if (p.lat > maxLat) maxLat = p.lat;
    if (p.lon < minLon) minLon = p.lon;
    if (p.lon > maxLon) maxLon = p.lon;
    if (p.ele < minEle) minEle = p.ele;
    if (p.ele > maxEle) maxEle = p.ele;
  });

  const centerLat = (minLat + maxLat) / 2;
  const centerLon = (minLon + maxLon) / 2;
  const latSpan = Math.max(0.001, maxLat - minLat);
  const lonSpan = Math.max(0.001, maxLon - minLon);
  const eleSpan = Math.max(10, maxEle - minEle);

  const latRad = (centerLat * Math.PI) / 180;
  const cosLat = Math.cos(latRad);
  const geoWidth = lonSpan * cosLat;
  const geoHeight = latSpan;
  const maxSpan = Math.max(geoWidth, geoHeight);

  const xzScale = (terrainExtent * 0.65) / maxSpan;
  const yScale = 26 / eleSpan;

  const worldPoints = points.map((p) => {
    const x = (p.lon - centerLon) * cosLat * xzScale;
    const z = -(p.lat - centerLat) * xzScale;
    const y = (p.ele - minEle) * yScale + 1.2;
    p.x = x;
    p.y = y;
    p.z = z;
    return new THREE.Vector3(x, y, z);
  });

  return {
    worldPoints,
    bounds: {
      minX: -terrainExtent / 2,
      maxX: terrainExtent / 2,
      minZ: -terrainExtent / 2,
      maxZ: terrainExtent / 2,
      minY: 0,
      maxY: 30,
    },
    center: { lat: centerLat, lon: centerLon },
    scale: { xz: xzScale, y: yScale },
  };
}

// Procedural multi-style canvas texture generator
function generateTerrainTexture(
  style: ReplaySettings['terrainStyle'],
  elevationData: Float32Array,
  gridSize: number,
  isWet = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const imgData = ctx.createImageData(1024, 1024);
  const data = imgData.data;

  for (let py = 0; py < 1024; py++) {
    for (let px = 0; px < 1024; px++) {
      const gx = Math.floor((px / 1024) * (gridSize - 1));
      const gy = Math.floor((py / 1024) * (gridSize - 1));
      const idx = gy * gridSize + gx;
      const height = elevationData[idx] || 0;
      const normH = Math.min(1, Math.max(0, height / 28));

      const noise = (Math.sin(px * 0.08) * Math.cos(py * 0.08) + 1) * 0.5;
      const pixelIdx = (py * 1024 + px) * 4;

      if (style === 'satellite') {
        if (normH < 0.3) {
          data[pixelIdx] = (38 + noise * 15) * (isWet ? 0.75 : 1);
          data[pixelIdx + 1] = (68 + noise * 25) * (isWet ? 0.75 : 1);
          data[pixelIdx + 2] = (32 + noise * 12) * (isWet ? 0.75 : 1);
        } else if (normH < 0.6) {
          data[pixelIdx] = (42 + noise * 18) * (isWet ? 0.8 : 1);
          data[pixelIdx + 1] = (62 + noise * 16) * (isWet ? 0.8 : 1);
          data[pixelIdx + 2] = (44 + noise * 12) * (isWet ? 0.8 : 1);
        } else if (normH < 0.85) {
          const rock = (95 + noise * 30) * (isWet ? 0.7 : 1);
          data[pixelIdx] = rock + 8;
          data[pixelIdx + 1] = rock;
          data[pixelIdx + 2] = rock - 6;
        } else {
          const snow = 210 + noise * 40;
          data[pixelIdx] = snow;
          data[pixelIdx + 1] = snow + 5;
          data[pixelIdx + 2] = snow + 15;
        }
      } else if (style === 'topo_contour') {
        const isContour = (Math.round(height * 4) % 4 === 0);
        const isIndexContour = (Math.round(height * 2) % 10 === 0);
        if (isIndexContour) {
          data[pixelIdx] = 160;
          data[pixelIdx + 1] = 110;
          data[pixelIdx + 2] = 60;
        } else if (isContour) {
          data[pixelIdx] = 205;
          data[pixelIdx + 1] = 175;
          data[pixelIdx + 2] = 135;
        } else {
          const tint = 240 - normH * 35;
          data[pixelIdx] = tint + 5;
          data[pixelIdx + 1] = tint;
          data[pixelIdx + 2] = tint - 15;
        }
      } else if (style === 'alpine_rock') {
        if (normH < 0.7) {
          const v = (60 + normH * 55 + noise * 20) * (isWet ? 0.7 : 1);
          data[pixelIdx] = v;
          data[pixelIdx + 1] = v + 4;
          data[pixelIdx + 2] = v + 8;
        } else {
          const snow = 220 + noise * 30;
          data[pixelIdx] = snow;
          data[pixelIdx + 1] = snow;
          data[pixelIdx + 2] = snow + 10;
        }
      } else {
        // dark_neon
        const isNeonLine = (Math.round(height * 3) % 6 === 0);
        if (isNeonLine) {
          data[pixelIdx] = 6;
          data[pixelIdx + 1] = 182;
          data[pixelIdx + 2] = 212;
        } else {
          const dark = 12 + normH * 22;
          data[pixelIdx] = dark;
          data[pixelIdx + 1] = dark + 4;
          data[pixelIdx + 2] = dark + 12;
        }
      }
      data[pixelIdx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// Procedural Athlete Model (Bike, Runner, or Electric Unicycle EUC)
function createAthleteModel(avatarType: ReplaySettings['avatarType'], routeColor: string): THREE.Group {
  const group = new THREE.Group();

  const primaryMat = new THREE.MeshStandardMaterial({
    color: routeColor,
    roughness: 0.25,
    metalness: 0.7,
    emissive: new THREE.Color(routeColor).multiplyScalar(0.25),
  });

  const blackMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.6,
    metalness: 0.3,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.1,
    metalness: 0.9,
  });

  if (avatarType === 'euc') {
    // --- 1. ELECTRIC UNICYCLE (EUC) MODEL ---
    // High-traction single central motorized wheel
    const tireGeo = new THREE.TorusGeometry(0.48, 0.12, 12, 28);
    const tire = new THREE.Mesh(tireGeo, blackMat);
    tire.position.set(0, 0.48, 0);
    tire.rotation.y = Math.PI / 2;
    group.add(tire);

    // Glowing LED Wheel Rim Halo (Signature EUC look!)
    const ledRimGeo = new THREE.TorusGeometry(0.48, 0.025, 8, 28);
    const ledRimMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
    const ledRim = new THREE.Mesh(ledRimGeo, ledRimMat);
    ledRim.position.set(0, 0.48, 0);
    ledRim.rotation.y = Math.PI / 2;
    group.add(ledRim);

    // EUC Main Body Casing & Battery Chamber
    const bodyGeo = new THREE.BoxGeometry(0.34, 0.68, 0.46);
    const body = new THREE.Mesh(bodyGeo, primaryMat);
    body.position.set(0, 0.6, 0);
    group.add(body);

    // Left and Right Foot Pedals
    const pedalGeo = new THREE.BoxGeometry(0.36, 0.04, 0.24);
    const leftPedal = new THREE.Mesh(pedalGeo, blackMat);
    leftPedal.position.set(0, 0.22, 0.28);
    group.add(leftPedal);

    const rightPedal = new THREE.Mesh(pedalGeo, blackMat);
    rightPedal.position.set(0, 0.22, -0.28);
    group.add(rightPedal);

    // Power Pads (Leg Cushions)
    const padGeo = new THREE.BoxGeometry(0.2, 0.22, 0.06);
    const leftPad = new THREE.Mesh(padGeo, blackMat);
    leftPad.position.set(0, 0.72, 0.25);
    group.add(leftPad);

    const rightPad = new THREE.Mesh(padGeo, blackMat);
    rightPad.position.set(0, 0.72, -0.25);
    group.add(rightPad);

    // Standing Rider in Carving Stance
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.75, 8), blackMat);
    legs.position.set(-0.04, 0.96, 0);
    group.add(legs);

    const riderTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.85, 8), primaryMat);
    riderTorso.position.set(-0.08, 1.55, 0);
    riderTorso.rotation.z = -Math.PI / 18; // Athletic forward lean
    group.add(riderTorso);

    // Full-face Aerodynamic Helmet & Visor
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), blackMat);
    helmet.position.set(0.02, 2.15, 0);
    group.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), accentMat);
    visor.position.set(0.18, 2.15, 0);
    group.add(visor);

    // Headlight Beam
    const headlight = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.15, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    headlight.position.set(0.24, 0.75, 0);
    headlight.rotation.z = -Math.PI / 2;
    group.add(headlight);
  } else if (avatarType === 'cyclist') {
    // --- 2. ROAD CYCLIST MODEL ---
    const frameGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8);
    const topTube = new THREE.Mesh(frameGeo, primaryMat);
    topTube.rotation.z = Math.PI / 2;
    topTube.position.set(0, 0.75, 0);
    group.add(topTube);

    const downTube = new THREE.Mesh(frameGeo, primaryMat);
    downTube.rotation.z = Math.PI / 3.5;
    downTube.position.set(-0.25, 0.45, 0);
    group.add(downTube);

    const wheelGeo = new THREE.TorusGeometry(0.42, 0.06, 8, 20);
    const frontWheel = new THREE.Mesh(wheelGeo, blackMat);
    frontWheel.position.set(0.7, 0.42, 0);
    frontWheel.rotation.y = Math.PI / 2;
    group.add(frontWheel);

    const rearWheel = new THREE.Mesh(wheelGeo, blackMat);
    rearWheel.position.set(-0.7, 0.42, 0);
    rearWheel.rotation.y = Math.PI / 2;
    group.add(rearWheel);

    const riderTorso = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 8), blackMat);
    riderTorso.position.set(-0.15, 1.1, 0);
    riderTorso.rotation.z = -Math.PI / 6;
    group.add(riderTorso);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), accentMat);
    helmet.position.set(0.1, 1.45, 0);
    group.add(helmet);
  } else {
    // --- 3. RUNNER / HIKER MODEL ---
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.8, 8), primaryMat);
    torso.position.set(0, 0.85, 0);
    group.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), accentMat);
    head.position.set(0, 1.4, 0);
    group.add(head);

    const legGeo = new THREE.CylinderGeometry(0.08, 0.06, 0.7, 6);
    const leftLeg = new THREE.Mesh(legGeo, blackMat);
    leftLeg.position.set(0.12, 0.35, 0);
    group.add(leftLeg);

    const rightLeg = new THREE.Mesh(legGeo, blackMat);
    rightLeg.position.set(-0.12, 0.35, 0);
    group.add(rightLeg);
  }

  // Ground beacon pulse ring
  const ringGeo = new THREE.RingGeometry(0.8, 0.95, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: routeColor,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.6,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.05;
  group.add(ringMesh);

  group.scale.set(1.4, 1.4, 1.4);
  return group;
}

// 3D Photo Billboard
function createPhotoMarker(photo: GeotaggedPhoto): THREE.Group {
  const markerGroup = new THREE.Group();

  const poleGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.8, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.8, roughness: 0.2 });
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.y = 1.4;
  markerGroup.add(pole);

  const cardGroup = new THREE.Group();
  cardGroup.position.y = 3.2;

  const frameGeo = new THREE.BoxGeometry(2.4, 2.7, 0.08);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const frame = new THREE.Mesh(frameGeo, frameMat);
  cardGroup.add(frame);

  const textureLoader = new THREE.TextureLoader();
  textureLoader.crossOrigin = 'anonymous';
  textureLoader.load(photo.imageUrl, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    const photoMat = new THREE.MeshBasicMaterial({ map: texture });
    const photoGeo = new THREE.PlaneGeometry(2.1, 1.8);
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.set(0, 0.25, 0.05);
    cardGroup.add(photoMesh);
  });

  markerGroup.add(cardGroup);
  markerGroup.userData = { isPhoto: true, photo };
  return markerGroup;
}

// 3D Milestone marker
function createMilestoneMarker(milestone: Milestone): THREE.Group {
  const group = new THREE.Group();

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 })
  );
  pole.position.y = 1.2;
  group.add(pole);

  const flagMat = new THREE.MeshStandardMaterial({
    color: milestone.type === 'summit' ? 0xef4444 : 0xf59e0b,
    roughness: 0.3,
    metalness: 0.2,
  });
  const flagMesh = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.1, 4), flagMat);
  flagMesh.position.y = 2.8;
  flagMesh.rotation.y = Math.PI / 4;
  group.add(flagMesh);

  group.userData = { isMilestone: true, milestone };
  return group;
}

export const ThreeTerrainViewer: React.FC<ThreeTerrainViewerProps> = ({
  activity,
  settings,
  progress,
  isPlaying,
  weatherData,
  onProgressChange,
  onPhotoReached,
  onMilestoneReached,
  canvasRefCallback,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const internalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Three.js instances
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const athleteModelRef = useRef<THREE.Group | null>(null);
  const routeLineActiveRef = useRef<THREE.Line | null>(null);
  const routeLineDimRef = useRef<THREE.Line | null>(null);
  const photoMarkersRef = useRef<THREE.Group[]>([]);
  const curveRef = useRef<THREE.CatmullRomCurve3 | null>(null);
  const worldPointsRef = useRef<THREE.Vector3[]>([]);
  const isSoftwareGlRef = useRef<boolean>(false);
  const animationFrameIdRef = useRef<number>(0);

  // Weather particles & lights
  const weatherParticlesRef = useRef<THREE.Points | null>(null);
  const particleVelocitiesRef = useRef<Float32Array | null>(null);
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);

  // Camera targets for damping
  const cameraTargetRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const cameraPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 45, 65));

  // User orbit interaction
  const isDraggingRef = useRef<boolean>(false);
  const mousePrevRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const orbitAnglesRef = useRef<{ theta: number; phi: number; radius: number }>({
    theta: Math.PI / 4,
    phi: Math.PI / 4,
    radius: 70,
  });

  const triggeredMilestonesRef = useRef<Set<string>>(new Set());
  const triggeredPhotosRef = useRef<Set<string>>(new Set());

  // Determine active effective weather condition
  const getActiveWeather = () => {
    if (settings.weatherEffect === 'disabled') return 'clear';
    if (settings.weatherEffect === 'auto') {
      return weatherData?.condition || 'clear';
    }
    return settings.weatherEffect;
  };

  // Setup Three.js scene
  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Detect software WebGL
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2');
    let isSoftware = false;
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftware = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    }
    isSoftwareGlRef.current = isSoftware;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftware,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftware ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftware;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    internalCanvasRef.current = renderer.domElement;
    rendererRef.current = renderer;
    if (canvasRefCallback) {
      canvasRefCallback(renderer.domElement);
    }

    // Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const skyColor = settings.terrainStyle === 'dark_neon' ? 0x070b12 : 0x0f172a;
    scene.background = new THREE.Color(skyColor);
    scene.fog = new THREE.FogExp2(skyColor, 0.0075);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.5, 600);
    camera.position.set(0, 45, 65);
    cameraRef.current = camera;

    // Lighting
    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    sunLight.position.set(40, 60, 30);
    sunLight.castShadow = !isSoftware;
    if (sunLight.shadow) {
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 10;
      sunLight.shadow.camera.far = 160;
      const d = 60;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);
    sunLightRef.current = sunLight;

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    // Build initial terrain
    buildTerrainAndRoute(scene, activity, settings);

    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameIdRef.current);
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      if (container) {
        container.innerHTML = '';
      }
    };
  }, []);

  // Rebuild scene when activity changes
  useEffect(() => {
    if (!sceneRef.current) return;
    buildTerrainAndRoute(sceneRef.current, activity, settings);
    triggeredMilestonesRef.current.clear();
    triggeredPhotosRef.current.clear();
  }, [activity.id]);

  // Update styles and weather effects
  useEffect(() => {
    if (!sceneRef.current) return;
    buildTerrainAndRoute(sceneRef.current, activity, settings);
  }, [settings.terrainStyle, settings.routeColor, settings.avatarType, settings.weatherEffect, weatherData?.condition]);

  // Main procedural builder
  const buildTerrainAndRoute = (
    scene: THREE.Scene,
    act: ActivityMetadata,
    currSettings: ReplaySettings
  ) => {
    // Clear previous dynamic objects
    const toRemove: THREE.Object3D[] = [];
    scene.children.forEach((child) => {
      if (child.type !== 'DirectionalLight' && child.type !== 'HemisphereLight') {
        toRemove.push(child);
      }
    });
    toRemove.forEach((obj) => scene.remove(obj));

    const activeWeather = getActiveWeather();
    const isWet = activeWeather === 'rain' || activeWeather === 'storm';

    // Adjust environment atmospheric colors for weather
    if (scene.fog) {
      if (activeWeather === 'snow') {
        const snowSky = 0x24334a;
        scene.background = new THREE.Color(snowSky);
        (scene.fog as THREE.FogExp2).color.set(snowSky);
        (scene.fog as THREE.FogExp2).density = 0.012;
      } else if (activeWeather === 'rain' || activeWeather === 'storm') {
        const rainSky = 0x0c121d;
        scene.background = new THREE.Color(rainSky);
        (scene.fog as THREE.FogExp2).color.set(rainSky);
        (scene.fog as THREE.FogExp2).density = 0.015;
      } else if (activeWeather === 'fog') {
        const fogSky = 0x334155;
        scene.background = new THREE.Color(fogSky);
        (scene.fog as THREE.FogExp2).color.set(fogSky);
        (scene.fog as THREE.FogExp2).density = 0.024;
      } else {
        const clearSky = currSettings.terrainStyle === 'dark_neon' ? 0x070b12 : 0x0f172a;
        scene.background = new THREE.Color(clearSky);
        (scene.fog as THREE.FogExp2).color.set(clearSky);
        (scene.fog as THREE.FogExp2).density = 0.0075;
      }
    }

    if (sunLightRef.current) {
      sunLightRef.current.intensity = isWet ? 1.1 : activeWeather === 'snow' ? 1.5 : 2.2;
    }

    const terrainExtent = 120;
    const { worldPoints } = computeWorldCoordinates(act.points, terrainExtent);
    worldPointsRef.current = worldPoints;

    if (worldPoints.length < 2) return;

    const curve = new THREE.CatmullRomCurve3(worldPoints);
    curve.curveType = 'centripetal';
    curveRef.current = curve;

    // Heightfield
    const gridSize = 96;
    const terrainGeo = new THREE.PlaneGeometry(terrainExtent * 1.25, terrainExtent * 1.25, gridSize - 1, gridSize - 1);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    const elevationData = new Float32Array(gridSize * gridSize);

    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);

      const n1 = Math.sin(vx * 0.05 + vz * 0.03) * 6;
      const n2 = Math.cos(vx * 0.09 - vz * 0.07) * 4;
      const n3 = Math.sin((vx + vz) * 0.15) * 2;
      const baseTerrainY = Math.max(0, n1 + n2 + n3);

      let closestDist = Infinity;
      let targetEleY = 0;
      for (let j = 0; j < worldPoints.length; j += 3) {
        const wp = worldPoints[j];
        const dx = vx - wp.x;
        const dz = vz - wp.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < closestDist) {
          closestDist = dist;
          targetEleY = wp.y - 0.5;
        }
      }

      const influence = Math.max(0, 1 - closestDist / 16);
      const finalY = (1 - influence) * baseTerrainY + influence * targetEleY;

      posAttr.setY(i, finalY);
      elevationData[i] = finalY;
    }

    terrainGeo.computeVertexNormals();

    const terrainTex = generateTerrainTexture(currSettings.terrainStyle, elevationData, gridSize, isWet);
    const terrainMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: isWet ? 0.35 : 0.85,
      metalness: isWet ? 0.35 : 0.1,
      flatShading: false,
    });

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = !isSoftwareGlRef.current;
    scene.add(terrainMesh);

    // Active & Dimmed Route Lines
    const curvePoints = curve.getPoints(Math.max(200, worldPoints.length * 2));
    const lineGeoActive = new THREE.BufferGeometry().setFromPoints(curvePoints);
    const lineGeoDim = new THREE.BufferGeometry().setFromPoints(curvePoints);

    const activeMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(currSettings.routeColor),
      linewidth: 4,
    });
    const lineActive = new THREE.Line(lineGeoActive, activeMat);
    scene.add(lineActive);
    routeLineActiveRef.current = lineActive;

    const dimColor = currSettings.terrainStyle === 'dark_neon' ? 0x1e293b : 0x94a3b8;
    const dimMat = new THREE.LineBasicMaterial({
      color: dimColor,
      transparent: true,
      opacity: 0.45,
    });
    const lineDim = new THREE.Line(lineGeoDim, dimMat);
    scene.add(lineDim);
    routeLineDimRef.current = lineDim;

    // Athlete Avatar (supports EUC, Bike, Runner)
    const effectiveAvatar = act.sport === 'euc' ? 'euc' : currSettings.avatarType;
    const athlete = createAthleteModel(effectiveAvatar, currSettings.routeColor);
    scene.add(athlete);
    athleteModelRef.current = athlete;

    // 3D Photo Pins
    const photoMarkers: THREE.Group[] = [];
    act.photos.forEach((photo) => {
      const idx = Math.min(worldPoints.length - 1, Math.max(0, photo.pointIndex));
      const wp = worldPoints[idx];
      if (wp) {
        const marker = createPhotoMarker(photo);
        marker.position.set(wp.x, wp.y, wp.z);
        scene.add(marker);
        photoMarkers.push(marker);
      }
    });
    photoMarkersRef.current = photoMarkers;

    // 3D Milestone Pins
    act.milestones.forEach((milestone) => {
      const idx = Math.min(worldPoints.length - 1, Math.max(0, milestone.pointIndex));
      const wp = worldPoints[idx];
      if (wp) {
        const marker = createMilestoneMarker(milestone);
        marker.position.set(wp.x, wp.y, wp.z);
        scene.add(marker);
      }
    });

    // --- Weather Particle Systems (Snow & Rain) ---
    if (activeWeather === 'snow' || activeWeather === 'rain' || activeWeather === 'storm') {
      const particleCount = activeWeather === 'snow' ? 1400 : 2400;
      const particleGeo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const velocities = new Float32Array(particleCount);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 130;
        positions[i * 3 + 1] = Math.random() * 50;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 130;

        velocities[i] = activeWeather === 'snow'
          ? 6 + Math.random() * 4
          : 30 + Math.random() * 12;
      }

      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      particleVelocitiesRef.current = velocities;

      const particleMat = new THREE.PointsMaterial({
        color: activeWeather === 'snow' ? 0xffffff : 0x93c5fd,
        size: activeWeather === 'snow' ? 0.7 : 0.4,
        transparent: true,
        opacity: activeWeather === 'snow' ? 0.85 : 0.65,
      });

      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);
      weatherParticlesRef.current = particles;
    } else {
      weatherParticlesRef.current = null;
    }
  };

  // Render & Animation Loop
  useEffect(() => {
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      const delta = (currentTime - lastTime) / 1000;
      lastTime = currentTime;

      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const renderer = rendererRef.current;
      const curve = curveRef.current;
      const athlete = athleteModelRef.current;

      if (scene && camera && renderer && curve && athlete) {
        const t = Math.max(0.0001, Math.min(0.9999, progress));
        const pos = curve.getPointAt(t);
        const tangent = curve.getTangentAt(t).normalize();

        athlete.position.copy(pos);
        const lookTarget = pos.clone().add(tangent);
        athlete.lookAt(lookTarget);

        // Update active route segment
        if (routeLineActiveRef.current) {
          const totalPoints = 300;
          const activeCount = Math.max(2, Math.floor(t * totalPoints));
          const allPoints = curve.getPoints(totalPoints);
          const activeSlice = allPoints.slice(0, activeCount);
          routeLineActiveRef.current.geometry.dispose();
          routeLineActiveRef.current.geometry = new THREE.BufferGeometry().setFromPoints(activeSlice);
        }

        // Camera Modes
        if (settings.cameraMode === 'cinematic_chase') {
          const dist = settings.cameraDistance || 18;
          const height = settings.cameraPitch || 9;
          const chasePos = pos.clone().sub(tangent.clone().multiplyScalar(dist));
          chasePos.y += height;

          const lookAhead = pos.clone().add(tangent.clone().multiplyScalar(12));

          cameraPosRef.current.lerp(chasePos, Math.min(1, delta * 3.5));
          cameraTargetRef.current.lerp(lookAhead, Math.min(1, delta * 4));

          camera.position.copy(cameraPosRef.current);
          camera.lookAt(cameraTargetRef.current);
        } else if (settings.cameraMode === 'birds_eye') {
          const topPos = pos.clone();
          topPos.y += 48;
          topPos.z += 12;

          cameraPosRef.current.lerp(topPos, Math.min(1, delta * 3));
          cameraTargetRef.current.lerp(pos, Math.min(1, delta * 4));

          camera.position.copy(cameraPosRef.current);
          camera.lookAt(cameraTargetRef.current);
        } else if (settings.cameraMode === 'first_person') {
          const fpPos = pos.clone();
          fpPos.y += 2.2;
          const lookAhead = pos.clone().add(tangent.clone().multiplyScalar(20));

          camera.position.copy(fpPos);
          camera.lookAt(lookAhead);
        } else {
          const { theta, phi, radius } = orbitAnglesRef.current;
          const ox = radius * Math.sin(phi) * Math.sin(theta);
          const oy = radius * Math.cos(phi);
          const oz = radius * Math.sin(phi) * Math.cos(theta);

          camera.position.set(pos.x + ox, pos.y + oy, pos.z + oz);
          camera.lookAt(pos);
        }

        // Billboards face camera
        photoMarkersRef.current.forEach((marker) => {
          marker.quaternion.copy(camera.quaternion);
        });

        // Animate Falling Weather Particles (Rain / Snow)
        if (weatherParticlesRef.current && particleVelocitiesRef.current) {
          const posAttr = weatherParticlesRef.current.geometry.attributes.position;
          const vels = particleVelocitiesRef.current;
          const isSnow = getActiveWeather() === 'snow';

          for (let i = 0; i < posAttr.count; i++) {
            let py = posAttr.getY(i) - vels[i] * delta;
            let px = posAttr.getX(i);

            // Snow flutter
            if (isSnow) {
              px += Math.sin(currentTime * 0.002 + i) * 0.04;
            }

            if (py < 0) {
              py = 48 + Math.random() * 4;
            }

            posAttr.setY(i, py);
            posAttr.setX(i, px);
          }
          posAttr.needsUpdate = true;
        }

        // Trigger Milestones & Photos
        const currentPtIndex = Math.floor(t * (activity.points.length - 1));

        activity.milestones.forEach((ms) => {
          if (
            Math.abs(ms.pointIndex - currentPtIndex) <= 2 &&
            !triggeredMilestonesRef.current.has(ms.id)
          ) {
            triggeredMilestonesRef.current.add(ms.id);
            if (onMilestoneReached) onMilestoneReached(ms);
          }
        });

        activity.photos.forEach((ph) => {
          if (
            Math.abs(ph.pointIndex - currentPtIndex) <= 2 &&
            !triggeredPhotosRef.current.has(ph.id)
          ) {
            triggeredPhotosRef.current.add(ph.id);
            if (onPhotoReached) onPhotoReached(ph);
          }
        });

        renderer.render(scene, camera);
      }

      animationFrameIdRef.current = requestAnimationFrame(animate);
    };

    animationFrameIdRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrameIdRef.current);
  }, [progress, settings.cameraMode, settings.cameraDistance, settings.cameraPitch, activity, settings.weatherEffect]);

  // Orbit controls
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    mousePrevRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - mousePrevRef.current.x;
    const dy = e.clientY - mousePrevRef.current.y;
    mousePrevRef.current = { x: e.clientX, y: e.clientY };

    orbitAnglesRef.current.theta -= dx * 0.008;
    orbitAnglesRef.current.phi = Math.max(0.1, Math.min(Math.PI / 2.1, orbitAnglesRef.current.phi - dy * 0.008));
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    orbitAnglesRef.current.radius = Math.max(15, Math.min(180, orbitAnglesRef.current.radius + e.deltaY * 0.05));
  };

  return (
    <div
      ref={mountRef}
      className="w-full h-full relative cursor-grab active:cursor-grabbing select-none overflow-hidden touch-none"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onWheel={handleWheel}
    />
  );
};
