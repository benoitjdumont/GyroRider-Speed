/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SoundtrackType, CustomHornConfig } from '../types';

export const DEFAULT_CUSTOM_HORN: CustomHornConfig = {
  name: 'AeroBlast EUC Dual-Tone',
  sourceType: 'synth',
  waveform: 'sawtooth',
  frequency: 440,
  harmonics: 'power_fifth',
  modulation: 'chirp',
  modulationSpeed: 8,
  resonance: 4,
  durationSeconds: 0.45,
  subBassBoost: true,
};

class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private currentTrack: SoundtrackType = 'epic_adventure';
  private masterGain: GainNode | null = null;
  private timerId: number | null = null;
  private currentVolume: number = 0.5;

  // Weather ambiance nodes
  private weatherNoiseNode: AudioNode | null = null;
  private weatherGainNode: GainNode | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0, Math.min(1, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume, this.ctx.currentTime, 0.05);
    }
  }

  public startSoundtrack(track: SoundtrackType) {
    this.currentTrack = track;
    if (track === 'none') {
      this.stopSoundtrack();
      return;
    }

    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    this.stopSoundtrack();
    this.isPlaying = true;

    let step = 0;
    const intervalMs = track === 'pulse_drive' ? 220 : track === 'epic_adventure' ? 380 : 500;

    const tick = () => {
      if (!this.isPlaying || !this.ctx || !this.masterGain) return;

      const now = this.ctx.currentTime;
      this.playNoteForTrack(this.currentTrack, step, now);
      step = (step + 1) % 32;

      this.timerId = window.setTimeout(tick, intervalMs);
    };

    tick();
  }

  private playNoteForTrack(track: SoundtrackType, step: number, time: number) {
    if (!this.ctx || !this.masterGain) return;

    const baseFreqs = [220, 261.63, 293.66, 329.63, 392.00, 440, 523.25, 587.33];

    if (track === 'epic_adventure') {
      if (step % 8 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sawtooth';
        const root = step < 16 ? 110 : 98;
        bassOsc.frequency.setValueAtTime(root, time);
        
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(320, time);
        filter.frequency.exponentialRampToValueAtTime(140, time + 2.5);

        bassGain.gain.setValueAtTime(0.18, time);
        bassGain.gain.exponentialRampToValueAtTime(0.001, time + 2.6);

        bassOsc.connect(filter);
        filter.connect(bassGain);
        bassGain.connect(this.masterGain);

        bassOsc.start(time);
        bassOsc.stop(time + 2.7);
      }

      if (step % 2 === 0) {
        const patternIndex = (step * 3) % baseFreqs.length;
        const freq = baseFreqs[patternIndex];
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.08, time);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.6);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(time);
        osc.stop(time + 0.7);
      }
    } else if (track === 'pulse_drive') {
      if (step % 4 === 0) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.frequency.setValueAtTime(120, time);
        kickOsc.frequency.exponentialRampToValueAtTime(35, time + 0.12);
        kickGain.gain.setValueAtTime(0.25, time);
        kickGain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

        kickOsc.connect(kickGain);
        kickGain.connect(this.masterGain);
        kickOsc.start(time);
        kickOsc.stop(time + 0.16);
      }

      const bassIndex = (step % 4) * 2;
      const freq = baseFreqs[bassIndex % baseFreqs.length] / 2;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.12, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.22);
    } else if (track === 'ambient_summit') {
      if (step % 6 === 0) {
        const bellOsc = this.ctx.createOscillator();
        const bellGain = this.ctx.createGain();
        bellOsc.type = 'sine';
        const freq = baseFreqs[(step * 2) % baseFreqs.length] * 1.5;
        bellOsc.frequency.setValueAtTime(freq, time);

        bellGain.gain.setValueAtTime(0.1, time);
        bellGain.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);

        bellOsc.connect(bellGain);
        bellGain.connect(this.masterGain);
        bellOsc.start(time);
        bellOsc.stop(time + 1.9);
      }
    } else if (track === 'acoustic_horizon') {
      if (step % 3 === 0) {
        const pluckOsc = this.ctx.createOscillator();
        const pluckGain = this.ctx.createGain();
        pluckOsc.type = 'triangle';
        const freq = baseFreqs[(step * 3) % baseFreqs.length];
        pluckOsc.frequency.setValueAtTime(freq, time);

        pluckGain.gain.setValueAtTime(0.12, time);
        pluckGain.gain.exponentialRampToValueAtTime(0.001, time + 0.7);

        pluckOsc.connect(pluckGain);
        pluckGain.connect(this.masterGain);
        pluckOsc.start(time);
        pluckOsc.stop(time + 0.75);
      }
    }
  }

  public stopSoundtrack() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  // --- Weather Sound Ambiance ---
  public setWeatherAmbiance(type: 'rain' | 'snow' | 'fog' | 'storm' | 'clear' | 'partly_cloudy') {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;

    if (this.weatherNoiseNode) {
      try {
        (this.weatherNoiseNode as AudioBufferSourceNode).stop();
      } catch {
        // ignore
      }
      this.weatherNoiseNode = null;
    }

    if (type === 'clear' || type === 'partly_cloudy' || type === 'fog') return;

    try {
      // Create white noise buffer for rain or wind
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      if (type === 'rain' || type === 'storm') {
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, this.ctx.currentTime);
      } else {
        // Snow / wind
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(450, this.ctx.currentTime);
        filter.Q.setValueAtTime(3, this.ctx.currentTime);
      }

      const weatherGain = this.ctx.createGain();
      weatherGain.gain.setValueAtTime(type === 'storm' ? 0.15 : 0.08, this.ctx.currentTime);

      whiteNoise.connect(filter);
      filter.connect(weatherGain);
      weatherGain.connect(this.masterGain);

      whiteNoise.start();
      this.weatherNoiseNode = whiteNoise;
      this.weatherGainNode = weatherGain;
    } catch {
      // Audio fallback
    }
  }

  // --- Customized EUC Horn Synthesizer & Audio Player ---
  private customAudioCache: Map<string, AudioBuffer> = new Map();

  public async preloadCustomAudio(dataUrl: string): Promise<AudioBuffer | null> {
    this.initContext();
    if (!this.ctx) return null;
    if (this.customAudioCache.has(dataUrl)) {
      return this.customAudioCache.get(dataUrl)!;
    }
    try {
      const response = await fetch(dataUrl);
      const arrayBuffer = await response.arrayBuffer();
      const decodedBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.customAudioCache.set(dataUrl, decodedBuffer);
      return decodedBuffer;
    } catch (err) {
      console.error('Failed to decode custom audio buffer', err);
      return null;
    }
  }

  public async playCustomHorn(config: CustomHornConfig, volumeMultiplier = 1.0) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const gainScale = Math.min(2.0, Math.max(0.1, volumeMultiplier));

    // 1. Play Custom Uploaded / Recorded Audio File if configured
    if (config.sourceType === 'audio_file' && config.audioDataUrl) {
      try {
        let buffer = this.customAudioCache.get(config.audioDataUrl);
        if (!buffer) {
          buffer = (await this.preloadCustomAudio(config.audioDataUrl)) || undefined;
        }

        if (buffer) {
          const source = this.ctx.createBufferSource();
          source.buffer = buffer;
          const gainNode = this.ctx.createGain();
          gainNode.gain.setValueAtTime(0.7 * gainScale, now);
          source.connect(gainNode);
          gainNode.connect(this.masterGain);
          source.start(now);
          return;
        }
      } catch (err) {
        console.error('Error playing custom audio file, falling back to synth', err);
      }
    }

    // 2. Play Customized Synthesizer Tone
    const dur = Math.max(0.15, Math.min(2.0, config.durationSeconds || 0.45));
    const baseFreq = Math.max(80, Math.min(2400, config.frequency || 440));

    // Calculate harmonic frequencies based on user's chord selection
    let freqs: number[] = [baseFreq];
    if (config.harmonics === 'octave') {
      freqs = [baseFreq, baseFreq * 2];
    } else if (config.harmonics === 'power_fifth') {
      freqs = [baseFreq, baseFreq * 1.498];
    } else if (config.harmonics === 'tri_chord') {
      freqs = [baseFreq, baseFreq * 1.2599, baseFreq * 1.4983];
    } else if (config.harmonics === 'dissonant') {
      freqs = [baseFreq, baseFreq * 1.059, baseFreq * 1.414];
    }

    // Dynamic shaping filter with resonance
    const filter = this.ctx.createBiquadFilter();
    filter.type = config.resonance > 6 ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(Math.min(9000, baseFreq * 3.8), now);
    filter.Q.setValueAtTime(Math.max(0.7, config.resonance || 1), now);

    const soundGain = this.ctx.createGain();
    soundGain.gain.setValueAtTime(0.35 * gainScale, now);
    soundGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    // Generate harmonic tone oscillators
    freqs.forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = config.waveform || 'sawtooth';

      if (config.modulation === 'chirp') {
        osc.frequency.setValueAtTime(f * 1.8, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.7, now + dur);
      } else if (config.modulation === 'laser_sweep') {
        osc.frequency.setValueAtTime(f * 2.4, now);
        osc.frequency.exponentialRampToValueAtTime(f * 0.28, now + dur);
      } else if (config.modulation === 'wail') {
        const half = dur / 2;
        osc.frequency.setValueAtTime(f, now);
        osc.frequency.linearRampToValueAtTime(f * 1.45, now + half);
        osc.frequency.linearRampToValueAtTime(f, now + dur);
      } else {
        osc.frequency.setValueAtTime(f, now);
      }

      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });

    // Sub-bass rumble reinforcement if enabled
    if (config.subBassBoost) {
      const subOsc = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(Math.min(110, baseFreq * 0.5), now);
      subGain.gain.setValueAtTime(0.28 * gainScale, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      subOsc.connect(subGain);
      subGain.connect(this.masterGain);
      subOsc.start(now);
      subOsc.stop(now + dur + 0.05);
    }

    // Strobe / Pulsar amplitude modulation
    if (config.modulation === 'pulsar') {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(config.modulationSpeed || 12, now);
      lfoGain.gain.setValueAtTime(0.2 * gainScale, now);
      lfo.connect(soundGain.gain);
      lfo.start(now);
      lfo.stop(now + dur + 0.05);
    }

    filter.connect(soundGain);
    soundGain.connect(this.masterGain);
  }

  // EUC Speed Alert Beeper (1st Beep, 2nd Beep, 3rd Beep, Tiltback alarm)
  public playSpeedAlarmBeep(level: 1 | 2 | 3 | 4) {
    this.initContext();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const beepCount = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 3 : 5;
    const beepFreq = level === 4 ? 1400 : 1050;

    for (let i = 0; i < beepCount; i++) {
      const t = now + i * 0.08;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(beepFreq, t);
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  // SFX: Camera shutter
  public playCameraShutter() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(400, now + 0.05);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.07);

      setTimeout(() => {
        if (!this.ctx || !this.masterGain) return;
        const t2 = this.ctx.currentTime;
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(900, t2);
        osc2.frequency.exponentialRampToValueAtTime(300, t2 + 0.06);
        gain2.gain.setValueAtTime(0.12, t2);
        gain2.gain.exponentialRampToValueAtTime(0.001, t2 + 0.07);
        osc2.connect(gain2);
        gain2.connect(this.masterGain);
        osc2.start(t2);
        osc2.stop(t2 + 0.08);
      }, 70);
    } catch {
      // Audio context might be restricted
    }
  }

  // SFX: Summit / milestone chime
  public playMilestoneChime() {
    try {
      this.initContext();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50];

      notes.forEach((freq, idx) => {
        const noteTime = now + idx * 0.1;
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, noteTime);

        gain.gain.setValueAtTime(0.18, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.001, noteTime + 1.2);

        osc.connect(gain);
        gain.connect(this.masterGain!);
        osc.start(noteTime);
        osc.stop(noteTime + 1.3);
      });
    } catch {
      // Fallback
    }
  }
}

export const audioEngine = new ProceduralAudioEngine();
