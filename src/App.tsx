/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  ActivityMetadata,
  ReplaySettings,
  GeotaggedPhoto,
  Milestone,
  HistoricalWeatherData,
} from './types';
import { INITIAL_ADVENTURES, EUC_CARVE_ADVENTURE } from './data/sampleAdventures';
import { ThreeTerrainViewer } from './components/ThreeTerrainViewer';
import { ReplayHUD } from './components/ReplayHUD';
import { TopNav } from './components/TopNav';
import { GyroHornEUC } from './components/GyroHornEUC';
import { ImportRouteModal } from './components/ImportRouteModal';
import { EditAdventureModal } from './components/EditAdventureModal';
import { ExportVideoModal } from './components/ExportVideoModal';
import { AdventureGalleryModal } from './components/AdventureGalleryModal';
import { FreeComparisonModal } from './components/FreeComparisonModal';
import { ShareAdventureModal } from './components/ShareAdventureModal';
import { audioEngine } from './utils/audioEngine';
import { videoRecorder } from './utils/videoRecorder';
import { fetchHistoricalWeather } from './utils/weatherService';

const DEFAULT_SETTINGS: ReplaySettings = {
  cameraMode: 'cinematic_chase',
  speedMultiplier: 2,
  terrainStyle: 'satellite',
  routeColor: '#06b6d4',
  routeWidth: 4,
  soundtrack: 'epic_adventure',
  audioVolume: 0.45,
  metricSystem: 'metric',
  autoPauseAtPhotos: true,
  showElevationProfile: true,
  showMilestoneBadges: true,
  avatarType: 'euc',
  weatherEffect: 'auto',
  cameraPitch: 9,
  cameraDistance: 18,
};

export default function App() {
  // Navigation / Active application tab
  const [activeAppTab, setActiveAppTab] = useState<'flyover' | 'euc_horn'>('flyover');

  // Activities state (100% Electric Unicycle)
  const [adventures, setAdventures] = useState<ActivityMetadata[]>(() => {
    try {
      const saved = localStorage.getItem('gyrorider_saved_adventures');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].sport === 'euc') {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_ADVENTURES;
  });

  const [currentActivity, setCurrentActivity] = useState<ActivityMetadata>(() => adventures[0]);
  const [settings, setSettings] = useState<ReplaySettings>(DEFAULT_SETTINGS);
  const [weatherData, setWeatherData] = useState<HistoricalWeatherData | null>(null);

  // Playback state
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [activePhoto, setActivePhoto] = useState<GeotaggedPhoto | null>(null);
  const [activeMilestone, setActiveMilestone] = useState<Milestone | null>(null);

  // Modals state
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isComparisonOpen, setIsComparisonOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  // Video recording
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // Read shareable URL param (?adv=...) on page load
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const advId = params.get('adv');
      if (advId) {
        const found = adventures.find((a) => a.id === advId);
        if (found) {
          setCurrentActivity(found);
          setProgress(0);
          setIsPlaying(true);
        }
      }
    } catch {
      // URL parsing fallback
    }
  }, []);

  // Timers & callbacks
  const photoPauseTimerRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const exportFinishCbRef = useRef<((blob: Blob) => void) | null>(null);

  // Fetch historical weather when activity changes
  useEffect(() => {
    let isCancelled = false;
    const loadWeather = async () => {
      const firstPt = currentActivity.points[0];
      if (!firstPt) return;
      const data = await fetchHistoricalWeather(
        firstPt.lat,
        firstPt.lon,
        currentActivity.date,
        currentActivity.locationName
      );
      if (!isCancelled) {
        setWeatherData(data);
        // Play weather ambiance if active in flyover tab
        if (activeAppTab === 'flyover' && isPlaying) {
          const effectiveCondition = settings.weatherEffect === 'auto'
            ? data.condition
            : settings.weatherEffect === 'disabled'
            ? 'clear'
            : settings.weatherEffect;
          audioEngine.setWeatherAmbiance(effectiveCondition);
        }
      }
    };
    loadWeather();
    return () => {
      isCancelled = true;
    };
  }, [currentActivity.id, currentActivity.date, settings.weatherEffect]);

  // Update avatar based on sport type
  useEffect(() => {
    if (currentActivity.sport === 'euc') {
      setSettings((prev) => ({ ...prev, avatarType: 'euc', routeColor: '#06b6d4' }));
    } else if (currentActivity.sport === 'cycling' || currentActivity.sport === 'mountain_biking') {
      setSettings((prev) => ({ ...prev, avatarType: 'cyclist', routeColor: '#f59e0b' }));
    } else {
      setSettings((prev) => ({ ...prev, avatarType: 'runner', routeColor: '#10b981' }));
    }
  }, [currentActivity.sport]);

  // Audio soundtrack sync (only active when in flyover tab)
  useEffect(() => {
    if (activeAppTab === 'flyover') {
      audioEngine.setVolume(settings.audioVolume);
      if (isPlaying && settings.soundtrack !== 'none') {
        audioEngine.startSoundtrack(settings.soundtrack);
      } else {
        audioEngine.stopSoundtrack();
      }
    } else {
      audioEngine.stopSoundtrack();
      audioEngine.setWeatherAmbiance('clear');
    }

    return () => {
      audioEngine.stopSoundtrack();
      audioEngine.setWeatherAmbiance('clear');
    };
  }, [isPlaying, settings.soundtrack, settings.audioVolume, activeAppTab]);

  // Main Replay Tick Loop
  useEffect(() => {
    let animId = 0;

    const tick = (now: number) => {
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      if (isPlaying && activeAppTab === 'flyover') {
        const baseFlightDuration = 45;
        const progressIncrement = (dt * settings.speedMultiplier) / baseFlightDuration;

        setProgress((prev) => {
          const next = prev + progressIncrement;

          if (isRecordingVideo) {
            setExportProgress(Math.min(1, next));
          }

          if (next >= 1) {
            setIsPlaying(false);

            if (isRecordingVideo) {
              setTimeout(async () => {
                try {
                  const blob = await videoRecorder.stopRecording();
                  setIsRecordingVideo(false);
                  if (exportFinishCbRef.current) {
                    exportFinishCbRef.current(blob);
                  }
                } catch (err) {
                  console.error('Error finalizing video export', err);
                  setIsRecordingVideo(false);
                }
              }, 400);
            }

            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
            });
            audioEngine.playMilestoneChime();

            return 1;
          }
          return next;
        });
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, settings.speedMultiplier, isRecordingVideo, activeAppTab]);

  // Handle Photo Reached
  const handlePhotoReached = useCallback((photo: GeotaggedPhoto) => {
    setActivePhoto(photo);
    audioEngine.playCameraShutter();

    if (settings.autoPauseAtPhotos && isPlaying && !isRecordingVideo) {
      setIsPlaying(false);
      if (photoPauseTimerRef.current) clearTimeout(photoPauseTimerRef.current);
      photoPauseTimerRef.current = window.setTimeout(() => {
        setActivePhoto(null);
        setIsPlaying(true);
      }, 3500);
    }
  }, [settings.autoPauseAtPhotos, isPlaying, isRecordingVideo]);

  // Handle Milestone Reached
  const handleMilestoneReached = useCallback((milestone: Milestone) => {
    setActiveMilestone(milestone);
    audioEngine.playMilestoneChime();

    if (milestone.type === 'summit') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.4 },
      });
    }

    setTimeout(() => {
      setActiveMilestone(null);
    }, 3800);
  }, []);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
    if (activePhoto) setActivePhoto(null);
  };

  const handleReset = () => {
    setProgress(0);
    setIsPlaying(true);
    setActivePhoto(null);
    setActiveMilestone(null);
  };

  const handleSeek = (newProgress: number) => {
    setProgress(newProgress);
    setActivePhoto(null);
    setActiveMilestone(null);
  };

  const handleUpdateSettings = (newSettings: Partial<ReplaySettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const handleSelectActivity = (activity: ActivityMetadata) => {
    setCurrentActivity(activity);
    setProgress(0);
    setIsPlaying(true);
    setActivePhoto(null);
    setActiveMilestone(null);

    if (!adventures.some((a) => a.id === activity.id)) {
      const updated = [activity, ...adventures];
      setAdventures(updated);
      try {
        localStorage.setItem('gyrorider_saved_adventures', JSON.stringify(updated));
      } catch {
        // quota ignore
      }
    }
  };

  const handleSaveActivity = (updatedActivity: ActivityMetadata) => {
    setCurrentActivity(updatedActivity);
    const updated = adventures.map((a) => (a.id === updatedActivity.id ? updatedActivity : a));
    setAdventures(updated);
    try {
      localStorage.setItem('gyrorider_saved_adventures', JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleStartExportFlyover = (onFinish: (blob: Blob) => void) => {
    if (!canvasElement) return;

    exportFinishCbRef.current = onFinish;
    setIsRecordingVideo(true);
    setExportProgress(0);
    setProgress(0);
    setActivePhoto(null);
    setActiveMilestone(null);

    videoRecorder.startRecording(canvasElement, {
      fps: 30,
      videoBitsPerSecond: 6000000,
    });

    setIsPlaying(true);
  };

  const handleLaunchEucFlyover = () => {
    handleSelectActivity(EUC_CARVE_ADVENTURE);
    setActiveAppTab('flyover');
  };

  return (
    <div className="relative w-full h-dvh max-h-dvh overflow-hidden bg-slate-950 font-sans flex flex-col">
      {/* 3-Zone Top Navigation with App Switcher */}
      <TopNav
        activeAppTab={activeAppTab}
        onSelectAppTab={setActiveAppTab}
        onOpenImport={() => setIsImportOpen(true)}
        onOpenGallery={() => setIsGalleryOpen(true)}
        onOpenComparison={() => setIsComparisonOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
      />

      {/* Main App Content */}
      <main className="relative flex-1 w-full h-full overflow-hidden">
        {activeAppTab === 'flyover' ? (
          <>
            <ThreeTerrainViewer
              activity={currentActivity}
              settings={settings}
              progress={progress}
              isPlaying={isPlaying}
              weatherData={weatherData}
              onProgressChange={setProgress}
              onPhotoReached={handlePhotoReached}
              onMilestoneReached={handleMilestoneReached}
              canvasRefCallback={setCanvasElement}
            />

            <ReplayHUD
              activity={currentActivity}
              settings={settings}
              progress={progress}
              isPlaying={isPlaying}
              activePhoto={activePhoto}
              activeMilestone={activeMilestone}
              isRecordingVideo={isRecordingVideo}
              weatherData={weatherData}
              onTogglePlay={handleTogglePlay}
              onReset={handleReset}
              onSeek={handleSeek}
              onUpdateSettings={handleUpdateSettings}
              onDismissPhoto={() => setActivePhoto(null)}
              onDismissMilestone={() => setActiveMilestone(null)}
              onOpenExportModal={() => setIsExportOpen(true)}
              onOpenEditModal={() => setIsEditOpen(true)}
              onOpenShare={() => setIsShareOpen(true)}
            />
          </>
        ) : (
          <GyroHornEUC onLaunchEucFlyover={handleLaunchEucFlyover} />
        )}
      </main>

      {/* Modals */}
      <ImportRouteModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSelectActivity={handleSelectActivity}
      />

      <AdventureGalleryModal
        isOpen={isGalleryOpen}
        adventures={adventures}
        activeId={currentActivity.id}
        onClose={() => setIsGalleryOpen(false)}
        onSelect={handleSelectActivity}
        onOpenImport={() => setIsImportOpen(true)}
      />

      <EditAdventureModal
        isOpen={isEditOpen}
        activity={currentActivity}
        onClose={() => setIsEditOpen(false)}
        onSave={handleSaveActivity}
      />

      <ExportVideoModal
        isOpen={isExportOpen}
        activity={currentActivity}
        canvas={canvasElement}
        onClose={() => setIsExportOpen(false)}
        onStartExportFlyover={handleStartExportFlyover}
        isExporting={isRecordingVideo}
        exportProgress={exportProgress}
      />

      <ShareAdventureModal
        isOpen={isShareOpen}
        activity={currentActivity}
        weatherData={weatherData}
        canvasElement={canvasElement}
        onClose={() => setIsShareOpen(false)}
      />

      <FreeComparisonModal
        isOpen={isComparisonOpen}
        onClose={() => setIsComparisonOpen(false)}
      />
    </div>
  );
}
