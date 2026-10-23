/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class UserAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private currentVolume: number = 1.4;
  private bufferCache: Map<string, AudioBuffer> = new Map();
  private activeSource: AudioBufferSourceNode | null = null;
  private activeGain: GainNode | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.currentVolume, this.ctx.currentTime);

      this.analyserNode = this.ctx.createAnalyser();
      this.analyserNode.fftSize = 128;
      this.analyserNode.smoothingTimeConstant = 0.75;

      this.masterGain.connect(this.analyserNode);
      this.analyserNode.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public getAnalyser(): AnalyserNode | null {
    this.initContext();
    return this.analyserNode;
  }

  public getFrequencyData(array: Uint8Array): void {
    if (this.analyserNode) {
      // Cast for compatibility with TypeScript DOM Uint8Array ArrayBufferLike vs ArrayBuffer definitions
      (this.analyserNode as unknown as { getByteFrequencyData: (arr: Uint8Array) => void }).getByteFrequencyData(array);
    }
  }

  public getTimeDomainData(array: Uint8Array): void {
    if (this.analyserNode) {
      (this.analyserNode as unknown as { getByteTimeDomainData: (arr: Uint8Array) => void }).getByteTimeDomainData(array);
    }
  }

  public setVolume(volume: number) {
    this.currentVolume = Math.max(0.1, Math.min(2.5, volume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.currentVolume, this.ctx.currentTime, 0.05);
    }
  }

  public async preloadAudio(key: string, dataUrl: string): Promise<AudioBuffer | null> {
    this.initContext();
    if (!this.ctx) return null;
    if (this.bufferCache.has(key)) {
      return this.bufferCache.get(key)!;
    }
    try {
      const response = await fetch(dataUrl);
      const arrayBuffer = await response.arrayBuffer();
      const decodedBuffer = await this.ctx.decodeAudioData(arrayBuffer);
      this.bufferCache.set(key, decodedBuffer);
      return decodedBuffer;
    } catch (err) {
      console.error('Failed to decode user audio', err);
      return null;
    }
  }

  public async startSound(dataUrl: string, loop = false, volumeMultiplier = 1.0): Promise<boolean> {
    this.initContext();
    if (!this.ctx || !this.masterGain) return false;

    this.stopSound();

    let buffer = this.bufferCache.get(dataUrl);
    if (!buffer && dataUrl) {
      buffer = (await this.preloadAudio(dataUrl, dataUrl)) || undefined;
    }

    if (!buffer) {
      // If audio decode failed or no file, play a friendly default synth horn so user gets feedback
      this.playFallbackBeep();
      return false;
    }

    const now = this.ctx.currentTime;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;

    const gainNode = this.ctx.createGain();
    const effectiveGain = Math.max(0.1, Math.min(2.5, volumeMultiplier));
    gainNode.gain.setValueAtTime(effectiveGain, now);

    source.connect(gainNode);
    gainNode.connect(this.masterGain);

    source.start(now);
    this.activeSource = source;
    this.activeGain = gainNode;
    return true;
  }

  public stopSound() {
    if (this.activeSource && this.activeGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.activeGain.gain.setTargetAtTime(0.001, now, 0.04);
        const source = this.activeSource;
        setTimeout(() => {
          try {
            source.stop();
            source.disconnect();
          } catch {
            // ignore
          }
        }, 50);
      } catch {
        // ignore
      }
      this.activeSource = null;
      this.activeGain = null;
    }
  }

  private playFallbackBeep() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(440, now);
    osc2.frequency.setValueAtTime(554.37, now); // Major third car horn chord

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.38);
    osc2.stop(now + 0.38);
  }
}

export const audioEngine = new UserAudioEngine();
