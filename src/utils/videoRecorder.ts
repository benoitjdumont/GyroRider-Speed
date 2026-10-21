/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VideoRecorderOptions {
  fps?: number;
  mimeType?: string;
  videoBitsPerSecond?: number;
}

export class VideoRecorder {
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];
  private isRecording: boolean = false;
  private onDataAvailableHandler: ((e: BlobEvent) => void) | null = null;
  private onStopHandler: (() => void) | null = null;

  public startRecording(canvas: HTMLCanvasElement, options: VideoRecorderOptions = {}): boolean {
    if (this.isRecording) return false;
    this.recordedChunks = [];

    const fps = options.fps || 30;
    const stream = canvas.captureStream(fps);

    // Pick best supported MIME type
    const possibleTypes = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
      'video/mp4',
    ];
    let selectedMimeType = '';
    for (const type of possibleTypes) {
      if (MediaRecorder.isTypeSupported(type)) {
        selectedMimeType = type;
        break;
      }
    }

    try {
      this.mediaRecorder = new MediaRecorder(stream, {
        mimeType: selectedMimeType || undefined,
        videoBitsPerSecond: options.videoBitsPerSecond || 5000000, // 5 Mbps HD quality
      });
    } catch {
      try {
        this.mediaRecorder = new MediaRecorder(stream);
      } catch (err) {
        console.error('Failed to create MediaRecorder', err);
        return false;
      }
    }

    this.onDataAvailableHandler = (e: BlobEvent) => {
      if (e.data && e.data.size > 0) {
        this.recordedChunks.push(e.data);
      }
    };

    this.mediaRecorder.ondataavailable = this.onDataAvailableHandler;
    this.mediaRecorder.start(200); // 200ms timeslices
    this.isRecording = true;
    return true;
  }

  public stopRecording(): Promise<Blob> {
    return new Promise((resolve, reject) => {
      if (!this.mediaRecorder || !this.isRecording) {
        reject(new Error('Recorder is not active'));
        return;
      }

      this.onStopHandler = () => {
        const mimeType = this.mediaRecorder?.mimeType || 'video/webm';
        const blob = new Blob(this.recordedChunks, { type: mimeType });
        this.isRecording = false;
        resolve(blob);
      };

      this.mediaRecorder.onstop = this.onStopHandler;
      this.mediaRecorder.stop();
    });
  }

  public downloadVideo(blob: Blob, filename = 'vividtrail-adventure-recap.webm') {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    }, 100);
  }

  public get recording(): boolean {
    return this.isRecording;
  }
}

export const videoRecorder = new VideoRecorder();
