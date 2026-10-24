/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type LanguageCode = 'en' | 'fr' | 'es' | 'de' | 'zh' | 'ja' | 'pt' | 'it' | 'ru' | 'ar';

export interface UploadedSound {
  id: string;
  name: string;
  dataUrl: string;
  sizeBytes?: number;
  durationSeconds?: number;
  loopOnHold?: boolean;
}

export interface AppThemeConfig {
  bgColor: string;
  bgImageUrl?: string;
  bgDim: number; // 0.0 to 0.8
  accentColor?: string; // e.g. 'amber' | 'cyan' | 'rose' | 'emerald' | 'violet'
}
