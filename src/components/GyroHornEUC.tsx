/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Zap,
  ShieldCheck,
  Compass,
  Gauge,
  Sparkles,
  Sliders,
  Mic,
  Upload,
  Play,
  RotateCcw,
  Check,
  Trash2,
  Activity,
  Smile,
  AlertTriangle,
  Radio,
  Smartphone,
  Award,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { audioEngine, DEFAULT_CUSTOM_HORN } from '../utils/audioEngine';
import { CustomHornConfig } from '../types';

interface GyroHornEUCProps {
  onLaunchEucFlyover: () => void;
}

export const GyroHornEUC: React.FC<GyroHornEUCProps> = ({ onLaunchEucFlyover }) => {
  // 3 simple, kid-friendly sub-modes
  const [activeTab, setActiveTab] = useState<'horn' | 'studio' | 'safety'>('horn');

  // Customized Horn Sound & Storage
  const [customHorn, setCustomHorn] = useState<CustomHornConfig>(() => {
    try {
      const saved = localStorage.getItem('gyrohorn_custom_sound');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.name) return parsed;
      }
    } catch {
      // fallback
    }
    return {
      name: 'Turbo Zoom Chirp',
      sourceType: 'synth',
      waveform: 'sawtooth',
      frequency: 720,
      harmonics: 'power_fifth',
      modulation: 'chirp',
      modulationSpeed: 10,
      resonance: 4,
      durationSeconds: 0.35,
      subBassBoost: true,
    };
  });

  const [isHonking, setIsHonking] = useState(false);
  const [hornVolume, setHornVolume] = useState(1.1);
  const [tapScreenMode, setTapScreenMode] = useState(false);
  const [shakeToHonk, setShakeToHonk] = useState(false);

  // Voice recording state
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Kid EUC Telemetry (Clean, playful speed & tilt)
  const [speedKmh, setSpeedKmh] = useState(19.2);
  const [topSpeedKmh, setTopSpeedKmh] = useState(24.5);
  const [pitchAngle, setPitchAngle] = useState(4.2);
  const [speedLimitTier, setSpeedLimitTier] = useState<'cadet' | 'cruiser' | 'turbo'>('cadet');

  // Kid Safety Gear Checklist
  const [safetyChecks, setSafetyChecks] = useState({
    helmet: true,
    wristGuards: true,
    kneePads: false,
    lightOn: true,
  });

  // Preload audio file if present
  useEffect(() => {
    if (customHorn.sourceType === 'audio_file' && customHorn.audioDataUrl) {
      audioEngine.preloadCustomAudio(customHorn.audioDataUrl);
    }
  }, [customHorn.audioDataUrl, customHorn.sourceType]);

  const updateCustomHorn = (partial: Partial<CustomHornConfig>) => {
    setCustomHorn((prev) => {
      const updated = { ...prev, ...partial };
      try {
        localStorage.setItem('gyrohorn_custom_sound', JSON.stringify(updated));
      } catch {
        // quota ignore
      }
      return updated;
    });
  };

  // Trigger customized horn blast
  const triggerCustomHorn = () => {
    setIsHonking(true);
    audioEngine.playCustomHorn(customHorn, hornVolume);

    if (navigator.vibrate) {
      navigator.vibrate([100, 30, 100]);
    }

    setTimeout(() => {
      setIsHonking(false);
    }, 380);
  };

  // Keyboard Spacebar trigger
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !(e.target as HTMLElement).matches('input, textarea, select')) {
        e.preventDefault();
        triggerCustomHorn();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [customHorn, hornVolume]);

  // Accelerometer tilt listener
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.beta !== null) {
        setPitchAngle(Math.round(e.beta * 10) / 10);
      }
    };

    let lastShake = 0;
    const handleMotion = (e: DeviceMotionEvent) => {
      if (!shakeToHonk) return;
      const acc = e.accelerationIncludingGravity;
      if (acc && acc.x && acc.y && acc.z) {
        const mag = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
        if (mag > 22 && Date.now() - lastShake > 800) {
          lastShake = Date.now();
          triggerCustomHorn();
        }
      }
    };

    window.addEventListener('deviceorientation', handleOrientation);
    window.addEventListener('devicemotion', handleMotion);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('devicemotion', handleMotion);
    };
  }, [shakeToHonk, customHorn, hornVolume]);

  // Gentle kid speed simulation
  useEffect(() => {
    const maxAllowed = speedLimitTier === 'cadet' ? 16 : speedLimitTier === 'cruiser' ? 24 : 32;
    const interval = setInterval(() => {
      setSpeedKmh((prev) => {
        const delta = (Math.random() - 0.47) * 2.2;
        const next = Math.max(0, Math.min(maxAllowed, prev + delta));
        if (next > topSpeedKmh) setTopSpeedKmh(Math.round(next * 10) / 10);

        const simulatedTilt = (next / maxAllowed) * 6.5 + (Math.random() - 0.5) * 1.2;
        setPitchAngle(Math.round(simulatedTilt * 10) / 10);
        return Math.round(next * 10) / 10;
      });
    }, 800);
    return () => clearInterval(interval);
  }, [speedLimitTier, topSpeedKmh]);

  // Recording timer
  useEffect(() => {
    let t: number;
    if (isRecordingMic) {
      setRecordSeconds(0);
      t = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    }
    return () => clearInterval(t);
  }, [isRecordingMic]);

  // Mic Recording Handlers
  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result as string;
          updateCustomHorn({
            sourceType: 'audio_file',
            name: 'My Kid Voice Horn 🎙️',
            audioDataUrl: base64data,
            audioName: 'Microphone Shout',
          });
          audioEngine.preloadCustomAudio(base64data);
          confetti({ particleCount: 40, spread: 50, origin: { y: 0.5 } });
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecordingMic(true);
    } catch {
      alert('Microphone access is not supported on this browser. Try uploading an audio file or designing a synthesizer sound below!');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecordingMic) {
      mediaRecorderRef.current.stop();
      setIsRecordingMic(false);
    }
  };

  // Audio File Upload Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64data = event.target?.result as string;
      const cleanName = file.name.replace(/\.[^/.]+$/, '');
      updateCustomHorn({
        sourceType: 'audio_file',
        name: cleanName,
        audioDataUrl: base64data,
        audioName: file.name,
      });
      audioEngine.preloadCustomAudio(base64data);
      confetti({ particleCount: 30, spread: 45, origin: { y: 0.6 } });
    };
    reader.readAsDataURL(file);
  };

  // Fun Kid Presets
  const kidPresets: { name: string; icon: string; desc: string; config: Partial<CustomHornConfig> }[] = [
    {
      name: 'Turbo Zoom Chirp',
      icon: '🚀',
      desc: 'High-speed PEV electric swoop',
      config: {
        sourceType: 'synth',
        name: 'Turbo Zoom Chirp 🚀',
        waveform: 'sawtooth',
        frequency: 760,
        harmonics: 'power_fifth',
        modulation: 'chirp',
        modulationSpeed: 10,
        resonance: 4,
        durationSeconds: 0.32,
        subBassBoost: true,
      },
    },
    {
      name: 'Robot Laser Blast',
      icon: '🤖',
      desc: 'Sci-fi galactic blaster',
      config: {
        sourceType: 'synth',
        name: 'Robot Laser Blast 🤖',
        waveform: 'square',
        frequency: 1100,
        harmonics: 'octave',
        modulation: 'laser_sweep',
        modulationSpeed: 12,
        resonance: 6,
        durationSeconds: 0.28,
        subBassBoost: false,
      },
    },
    {
      name: 'Happy Magic Bell',
      icon: '🔔',
      desc: 'Friendly chime for sidewalks',
      config: {
        sourceType: 'synth',
        name: 'Happy Magic Bell 🔔',
        waveform: 'triangle',
        frequency: 980,
        harmonics: 'tri_chord',
        modulation: 'steady',
        modulationSpeed: 6,
        resonance: 2,
        durationSeconds: 0.40,
        subBassBoost: false,
      },
    },
    {
      name: 'Mega Truck Blast',
      icon: '🚛',
      desc: 'Deep rumble horn',
      config: {
        sourceType: 'synth',
        name: 'Mega Truck Blast 🚛',
        waveform: 'sawtooth',
        frequency: 260,
        harmonics: 'power_fifth',
        modulation: 'steady',
        modulationSpeed: 8,
        resonance: 3,
        durationSeconds: 0.50,
        subBassBoost: true,
      },
    },
    {
      name: 'Emergency Siren Wail',
      icon: '🚨',
      desc: 'Super alert warning',
      config: {
        sourceType: 'synth',
        name: 'Emergency Siren Wail 🚨',
        waveform: 'sawtooth',
        frequency: 840,
        harmonics: 'dissonant',
        modulation: 'wail',
        modulationSpeed: 14,
        resonance: 6,
        durationSeconds: 0.42,
        subBassBoost: false,
      },
    },
  ];

  const isTiltSafe = Math.abs(pitchAngle) <= 7;
  const isTiltCaution = Math.abs(pitchAngle) > 7 && Math.abs(pitchAngle) <= 11;
  const isTiltDanger = Math.abs(pitchAngle) > 11;

  return (
    <div
      onClick={(e) => {
        if (tapScreenMode && !(e.target as HTMLElement).closest('button, input, select')) {
          triggerCustomHorn();
        }
      }}
      className={`relative w-full h-full flex flex-col bg-slate-950 text-white overflow-hidden select-none ${
        tapScreenMode ? 'cursor-pointer' : ''
      }`}
    >
      {/* Background Energy Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-950/30 via-slate-950 to-slate-950 pointer-events-none" />

      {/* Centered Mobile-Friendly Container */}
      <div className="relative z-10 w-full max-w-md mx-auto flex-1 flex flex-col justify-between px-3 sm:px-4 py-2 overflow-y-auto">
        {/* Top Mascot Banner */}
        <div className="flex items-center justify-between bg-slate-900/90 border border-cyan-800/40 rounded-2xl p-2.5 shadow-lg shrink-0 mb-2">
          <div className="flex items-center gap-2.5">
            <img
              src="/src/assets/images/gyrorider_euc_logo_1792591558714.jpg"
              alt="Sparky the Mascot"
              className="w-10 h-10 rounded-xl object-cover ring-2 ring-yellow-400 shadow-md shrink-0"
            />
            <div>
              <div className="text-xs font-black text-white flex items-center gap-1.5">
                <span>Sparky&apos;s Turbo Horn</span>
                <span className="text-[10px] bg-yellow-400 text-slate-950 font-black px-1.5 py-0.5 rounded-full">
                  EUC ONLY
                </span>
              </div>
              <div className="text-[10px] text-cyan-300 font-medium">
                {customHorn.sourceType === 'audio_file' ? '🎙️ My Custom Sound' : `⚡ ${customHorn.name}`}
              </div>
            </div>
          </div>

          <button
            onClick={onLaunchEucFlyover}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-cyan-400 to-cyan-500 hover:from-cyan-300 text-slate-950 font-bold rounded-xl text-xs shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>3D Ride</span>
          </button>
        </div>

        {/* --- VIEW 1: TURBO HORN --- */}
        {activeTab === 'horn' && (
          <div className="flex-1 flex flex-col items-center justify-around py-1 space-y-3">
            {/* Sound Pill & Quick Volume */}
            <div className="w-full bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5 truncate max-w-[190px]">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                <span className="text-slate-400 text-[11px]">Active:</span>
                <span className="text-cyan-300 font-bold truncate">{customHorn.name}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={hornVolume}
                  onChange={(e) => setHornVolume(parseFloat(e.target.value))}
                  className="w-16 accent-cyan-400 cursor-pointer"
                  title="Horn Volume"
                />
              </div>
            </div>

            {/* Giant Kid-Friendly Turbo Horn Button */}
            <div className="relative flex items-center justify-center my-auto py-2">
              {isHonking && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-56 h-56 rounded-full border-4 border-yellow-400/80 animate-ping" />
                  <div className="w-72 h-72 rounded-full border-2 border-cyan-400/40 animate-ping delay-75" />
                </div>
              )}

              <button
                type="button"
                onClick={triggerCustomHorn}
                className={`relative w-48 h-48 sm:w-56 sm:h-56 rounded-full flex flex-col items-center justify-center transition-all transform active:scale-90 shadow-2xl select-none cursor-pointer border-4 ${
                  isHonking
                    ? 'bg-yellow-300 border-white text-slate-950 scale-105 shadow-[0_0_60px_rgba(250,204,21,0.9)]'
                    : 'bg-gradient-to-b from-yellow-400 via-amber-400 to-orange-500 hover:from-yellow-300 border-yellow-300 text-slate-950 shadow-[0_0_40px_rgba(245,158,11,0.45)]'
                }`}
              >
                <Zap className={`w-14 h-14 sm:w-16 sm:h-16 mb-1 text-slate-950 ${isHonking ? 'animate-bounce' : ''}`} />
                <span className="text-2xl sm:text-3xl font-black tracking-wider uppercase text-center leading-none">
                  {isHonking ? 'BEEP BEEP!' : 'HORN!'}
                </span>
                <span className="text-[11px] font-extrabold uppercase opacity-85 mt-1 bg-black/15 px-2.5 py-0.5 rounded-full">
                  Tap To Blast
                </span>
              </button>
            </div>

            {/* Quick Pitch Slider (If synthesizer) */}
            {customHorn.sourceType === 'synth' && (
              <div className="w-full bg-slate-900/80 border border-slate-800 rounded-xl p-2.5 text-xs">
                <div className="flex items-center justify-between text-slate-300 text-[11px] mb-1">
                  <span className="flex items-center gap-1 font-semibold">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Pitch Nudge:</span>
                    <strong className="text-cyan-400 font-mono">{customHorn.frequency} Hz</strong>
                  </span>
                  <button
                    onClick={() => setActiveTab('studio')}
                    className="text-cyan-400 font-bold hover:underline cursor-pointer"
                  >
                    Custom Studio →
                  </button>
                </div>
                <input
                  type="range"
                  min="160"
                  max="1600"
                  step="20"
                  value={customHorn.frequency}
                  onChange={(e) => updateCustomHorn({ frequency: parseInt(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            )}

            {/* Tap Anywhere & Shake Quick Toggles */}
            <div className="w-full grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => setTapScreenMode(!tapScreenMode)}
                className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  tapScreenMode
                    ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Tap Screen Mode</span>
              </button>

              <button
                onClick={() => setShakeToHonk(!shakeToHonk)}
                className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  shakeToHonk
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-sm'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Wrist Flick</span>
              </button>
            </div>
          </div>
        )}

        {/* --- VIEW 2: CUSTOM SOUND STUDIO --- */}
        {activeTab === 'studio' && (
          <div className="flex-1 overflow-y-auto space-y-3 py-1 text-xs">
            {/* Header with Test Button */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex items-center justify-between">
              <div>
                <div className="font-extrabold text-white text-sm flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-cyan-400" />
                  <span>Custom Sound Studio</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Make your own customized EUC horn sound!
                </div>
              </div>
              <button
                onClick={triggerCustomHorn}
                className="px-3 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-xl flex items-center gap-1 shadow-md cursor-pointer transition-transform active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Test</span>
              </button>
            </div>

            {/* Voice Mic Recorder (Super Kid-Friendly!) */}
            <div className="bg-gradient-to-br from-slate-900 to-cyan-950/40 border border-cyan-800/40 rounded-2xl p-3.5 shadow-md">
              <div className="flex items-center gap-2 mb-2">
                <Mic className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white text-xs">Record Kid Voice Horn</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                Shout &quot;Beep Beep!&quot; or &quot;Watch out, wheelie coming!&quot; into your phone microphone!
              </p>

              <div className="flex items-center justify-between bg-slate-950 border border-slate-800 rounded-xl p-2.5">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 rounded-full ${isRecordingMic ? 'bg-red-500 animate-ping' : 'bg-slate-700'}`} />
                  <span className="font-mono text-xs text-white">
                    {isRecordingMic ? `Recording: ${recordSeconds}s...` : 'Ready to record'}
                  </span>
                </div>

                {isRecordingMic ? (
                  <button
                    onClick={handleStopRecording}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs cursor-pointer shadow-md"
                  >
                    Stop & Save
                  </button>
                ) : (
                  <button
                    onClick={handleStartRecording}
                    className="px-3.5 py-1.5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black rounded-lg text-xs cursor-pointer shadow-md flex items-center gap-1"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    <span>Record Voice</span>
                  </button>
                )}
              </div>
            </div>

            {/* Audio File Upload */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <div className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upload Audio File</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">MP3, WAV, or phone audio clips</div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-lg text-xs cursor-pointer shadow-sm"
              >
                Choose File
              </button>
            </div>

            {/* Loaded Custom Audio Badge */}
            {customHorn.audioDataUrl && (
              <div className="p-2.5 bg-cyan-950/40 border border-cyan-500/50 rounded-xl flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="font-bold text-white">Active Custom Audio</div>
                    <div className="text-[10px] text-cyan-300 font-mono truncate max-w-[150px]">
                      {customHorn.audioName || 'Microphone Audio'}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    updateCustomHorn({
                      sourceType: 'synth',
                      audioDataUrl: undefined,
                      audioName: undefined,
                      name: 'Turbo Zoom Chirp',
                    });
                  }}
                  className="p-1.5 text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
                  title="Reset to synthesizer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Fun Starter Sound Presets */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3">
              <div className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider mb-2">
                Fun Kid Sound Presets
              </div>
              <div className="space-y-1.5">
                {kidPresets.map((p) => (
                  <button
                    key={p.name}
                    onClick={() => {
                      updateCustomHorn(p.config);
                      setTimeout(() => {
                        audioEngine.playCustomHorn(
                          { ...customHorn, ...p.config } as CustomHornConfig,
                          hornVolume
                        );
                      }, 40);
                    }}
                    className={`w-full p-2 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between border ${
                      customHorn.name === p.name
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{p.icon}</span>
                      <div>
                        <div className="font-bold text-xs">{p.name}</div>
                        <div className="text-[10px] text-slate-400">{p.desc}</div>
                      </div>
                    </div>
                    <Play className="w-3 h-3 text-cyan-400 opacity-60" />
                  </button>
                ))}
              </div>
            </div>

            {/* Synthesizer Pitch & Tone Sliders */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 space-y-2.5">
              <div className="font-bold text-white text-xs">Synthesizer Tuning</div>
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Pitch Frequency:</span>
                  <span className="font-mono text-cyan-400 font-bold">{customHorn.frequency} Hz</span>
                </div>
                <input
                  type="range"
                  min="160"
                  max="1600"
                  step="20"
                  value={customHorn.frequency}
                  onChange={(e) => updateCustomHorn({ frequency: parseInt(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-slate-400">Duration:</span>
                  <span className="font-mono text-cyan-400 font-bold">{customHorn.durationSeconds}s</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="0.8"
                  step="0.05"
                  value={customHorn.durationSeconds}
                  onChange={(e) => updateCustomHorn({ durationSeconds: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 3: SAFETY & DASHBOARD --- */}
        {activeTab === 'safety' && (
          <div className="flex-1 overflow-y-auto space-y-3 py-1 text-xs">
            {/* Speedometer Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-center shadow-lg">
              <div className="text-[10px] font-extrabold text-cyan-400 uppercase tracking-widest flex items-center justify-center gap-1">
                <Gauge className="w-3.5 h-3.5" />
                <span>KID SPEEDOMETER</span>
              </div>
              <div className="text-6xl font-black font-mono tracking-tight text-white my-1 tabular-nums">
                {speedKmh}
              </div>
              <div className="text-xs font-bold text-slate-400">KM / HOUR</div>

              {/* Speed Tier Buttons */}
              <div className="mt-3 pt-2.5 border-t border-slate-800 grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['cadet', '🟢 Cadet', '16 km/h'],
                    ['cruiser', '🟡 Cruiser', '24 km/h'],
                    ['turbo', '🟣 Turbo', '32 km/h'],
                  ] as const
                ).map(([tier, label, spd]) => (
                  <button
                    key={tier}
                    onClick={() => setSpeedLimitTier(tier)}
                    className={`py-1.5 px-1 rounded-xl border text-center transition-all cursor-pointer ${
                      speedLimitTier === tier
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <div className="text-[11px] leading-tight">{label}</div>
                    <div className="text-[9px] text-slate-500">{spd}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Smart Gyro Lean Guard (Child-friendly tilt visualizer) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="font-bold text-white text-xs flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-yellow-400" />
                  <span>Smart Tilt-Guard</span>
                </div>
                <span
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                    isTiltDanger
                      ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                      : isTiltCaution
                      ? 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                  }`}
                >
                  {isTiltDanger ? '🚨 OVERLEAN ALERT' : isTiltCaution ? '⚠️ TILT-BACK' : '😊 BALANCED'}
                </span>
              </div>

              <div className="text-center py-2">
                <div
                  className={`text-4xl font-black font-mono tabular-nums ${
                    isTiltDanger ? 'text-red-400' : isTiltCaution ? 'text-yellow-300' : 'text-emerald-400'
                  }`}
                >
                  {pitchAngle}°
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {isTiltDanger
                    ? 'Leaning too far! Pull back to stay safe!'
                    : isTiltCaution
                    ? 'Gentle tilt-back warning'
                    : 'Great balance, keep carving!'}
                </div>

                <div className="w-full bg-slate-950 rounded-full h-3 mt-3 relative overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-300 rounded-full ${
                      isTiltDanger ? 'bg-red-500' : isTiltCaution ? 'bg-yellow-400' : 'bg-emerald-400'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(12, (Math.abs(pitchAngle) / 14) * 100))}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Helmet & Safety Gear Checklist */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-lg">
              <div className="flex items-center gap-1.5 font-bold text-white text-xs mb-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Rider Safety Checklist 🪖</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setSafetyChecks((c) => ({ ...c, helmet: !c.helmet }))}
                  className={`p-2 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${
                    safetyChecks.helmet
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span>🪖 Helmet Checked</span>
                  {safetyChecks.helmet && <Check className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => setSafetyChecks((c) => ({ ...c, wristGuards: !c.wristGuards }))}
                  className={`p-2 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${
                    safetyChecks.wristGuards
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span>🛡️ Wrist Guards</span>
                  {safetyChecks.wristGuards && <Check className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => setSafetyChecks((c) => ({ ...c, kneePads: !c.kneePads }))}
                  className={`p-2 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${
                    safetyChecks.kneePads
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span>🦵 Knee Pads</span>
                  {safetyChecks.kneePads && <Check className="w-3.5 h-3.5" />}
                </button>

                <button
                  onClick={() => setSafetyChecks((c) => ({ ...c, lightOn: !c.lightOn }))}
                  className={`p-2 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-colors ${
                    safetyChecks.lightOn
                      ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  <span>💡 LED Headlight</span>
                  {safetyChecks.lightOn && <Check className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- BOTTOM SUB-TAB SWITCHER (Phone Ergonomic) --- */}
        <div className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-1 grid grid-cols-3 gap-1 shadow-lg shrink-0 mt-2">
          <button
            onClick={() => setActiveTab('horn')}
            className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'horn'
                ? 'bg-yellow-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Horn</span>
          </button>

          <button
            onClick={() => setActiveTab('studio')}
            className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'studio'
                ? 'bg-cyan-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Sound</span>
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'safety'
                ? 'bg-emerald-400 text-slate-950 shadow-md font-black'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Safety</span>
          </button>
        </div>
      </div>
    </div>
  );
};
