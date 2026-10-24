/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  X,
  Bluetooth,
  Radio,
  Gamepad2,
  Check,
  Smartphone,
  Sparkles,
  KeyRound,
  RotateCcw,
} from 'lucide-react';
import { remoteBle, RemoteDeviceState } from '../utils/remoteBleService';
import { LanguageCode, translate } from '../utils/i18n';
import { RemoteSpeakerDiagram } from './RemoteSpeakerDiagram';

interface BluetoothRemoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: LanguageCode;
}

export const BluetoothRemoteModal: React.FC<BluetoothRemoteModalProps> = ({ isOpen, onClose, lang }) => {
  const [remoteState, setRemoteState] = useState<RemoteDeviceState>(() => remoteBle.getState());
  const [isScanning, setIsScanning] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [lastPressDetected, setLastPressDetected] = useState(false);
  const [isLearningKey, setIsLearningKey] = useState(false);
  const [learnedKey, setLearnedKey] = useState<string | null>(() => remoteBle.getCustomTriggerKey());

  useEffect(() => {
    const unsubConn = remoteBle.onConnectionChange((s) => setRemoteState({ ...s }));
    const unsubPress = remoteBle.onPress(() => {
      setLastPressDetected(true);
      setTimeout(() => setLastPressDetected(false), 600);
    });
    return () => {
      unsubConn();
      unsubPress();
    };
  }, []);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);
  const isWebBle = remoteBle.isWebBluetoothAvailable();

  const handleConnectDirectBle = async () => {
    setIsScanning(true);
    setStatusNotice(null);
    try {
      const name = await remoteBle.connectBleRemote();
      setIsScanning(false);
      setStatusNotice(`Connected to ${name}!`);
    } catch (err: any) {
      setIsScanning(false);
      setStatusNotice(err.message || 'Direct pairing finished.');
    }
  };

  const handleStartLearning = () => {
    setIsLearningKey(true);
    remoteBle.setListeningForLearnKey((capturedKey) => {
      setLearnedKey(capturedKey);
      setIsLearningKey(false);
      setStatusNotice(`Learned button: "${capturedKey}"!`);
      setTimeout(() => setStatusNotice(null), 3000);
    });
  };

  const handleResetLearnedKey = () => {
    remoteBle.setCustomTriggerKey(null);
    setLearnedKey(null);
    setStatusNotice('Reset to default buttons (Media, Volume, Space, Enter).');
    setTimeout(() => setStatusNotice(null), 2500);
  };

  const handleSimulate = () => {
    remoteBle.pairSimulatedRemote('Handlebar Mini Clicker');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Pastel Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-white/5 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-sky-200 text-sky-950 flex items-center justify-center shadow-sm">
              <Radio className="w-4 h-4 text-sky-950" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-1.5 leading-none">
                <span>{t('remote_title')}</span>
                <span className="text-[10px] bg-emerald-300/25 text-emerald-300 border border-emerald-300/40 px-2 py-0.5 rounded-full font-bold">
                  UNIVERSAL READY
                </span>
              </h2>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {t('remote_subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-transform active:scale-90 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-3 p-4 text-xs overscroll-contain">
          {/* Universal Native Phone Adapter Card */}
          <div className="p-3.5 bg-gradient-to-br from-emerald-950/40 via-slate-900 to-slate-950 border border-emerald-300/30 rounded-3xl shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-300/20 border border-emerald-300/40 text-emerald-300 flex items-center justify-center">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-emerald-200 flex items-center gap-1.5">
                    <span>Phone Native Bluetooth Adapter</span>
                    <Check className="w-4 h-4 text-emerald-300" />
                  </h3>
                  <p className="text-[10px] text-slate-300">
                    Works on any phone with any Bluetooth clicker/remote
                  </p>
                </div>
              </div>

              <span className="text-[10px] bg-emerald-300 text-emerald-950 px-2 py-0.5 rounded-full font-black">
                ACTIVE
              </span>
            </div>

            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10 text-[11px] text-slate-200 leading-relaxed font-medium space-y-1">
              <p>
                📲 <strong>How to connect any remote:</strong>
              </p>
              <ol className="list-decimal list-inside pl-1 space-y-0.5 text-slate-300 text-[10px]">
                <li>Open your phone's <strong>Settings &rarr; Bluetooth</strong>.</li>
                <li>Pair your handlebar clicker, selfie button, or headset.</li>
                <li>Press its button! GyroRyder triggers the horn instantly.</li>
              </ol>
            </div>

            {/* Live Signal Test & Button Detection */}
            <div
              className={`p-3 rounded-2xl border transition-all text-center ${
                lastPressDetected
                  ? 'bg-amber-200/30 border-amber-300 text-amber-200 shadow-md scale-102'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-center gap-2 text-xs font-bold">
                <Sparkles className={`w-4 h-4 ${lastPressDetected ? 'text-amber-300 animate-spin' : 'text-slate-400'}`} />
                <span>
                  {lastPressDetected
                    ? `⚡ REMOTE BUTTON TRIGGERED: ${remoteState.lastDetectedKey || 'CLICK'}!`
                    : 'Press any button on your remote right now to test'}
                </span>
              </div>
              {remoteState.lastDetectedKey && (
                <div className="text-[10px] text-emerald-300 mt-1 font-mono">
                  Last Signal: {remoteState.lastDetectedKey}
                </div>
              )}
            </div>
          </div>

          {/* Learn Any Remote Button */}
          <div className="p-3 bg-white/5 border border-white/10 rounded-3xl space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-amber-200 text-xs">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Assign / Learn Remote Button</span>
              </div>
              {learnedKey && (
                <span className="text-[9px] bg-purple-200 text-purple-950 px-2 py-0.5 rounded-full font-bold">
                  {learnedKey}
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-300">
              Have a special clicker with a unique button? Click below and press your button once to bind it.
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleStartLearning}
                className={`flex-1 py-2 px-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isLearningKey
                    ? 'bg-amber-300 text-slate-900 animate-pulse ring-2 ring-amber-400'
                    : 'bg-gradient-to-r from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 shadow-sm'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isLearningKey ? 'PRESS YOUR BUTTON NOW...' : 'Learn Remote Button'}</span>
              </button>

              {learnedKey && (
                <button
                  onClick={handleResetLearnedKey}
                  className="py-2 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-200 font-bold text-xs flex items-center gap-1 cursor-pointer"
                  title="Reset custom button"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Actions: Direct BLE (if available) & Simulator */}
          <div className="grid grid-cols-2 gap-2 pt-0.5">
            {isWebBle ? (
              <button
                onClick={handleConnectDirectBle}
                disabled={isScanning}
                className="py-2.5 px-3 bg-white/10 hover:bg-white/15 text-slate-200 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 border border-white/10 cursor-pointer"
              >
                <Bluetooth className="w-3.5 h-3.5 text-sky-300" />
                <span>{isScanning ? t('scanning') : 'Direct BLE Scan'}</span>
              </button>
            ) : (
              <div className="py-2.5 px-3 bg-white/5 text-slate-400 font-medium rounded-2xl text-[10px] flex items-center justify-center text-center border border-white/5">
                Native Adapter Active
              </div>
            )}

            <button
              onClick={handleSimulate}
              className="py-2.5 px-3 bg-gradient-to-r from-sky-200 to-purple-200 hover:brightness-105 text-slate-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer transition-transform"
            >
              <Gamepad2 className="w-3.5 h-3.5" />
              <span>{t('test_simulator')}</span>
            </button>
          </div>

          {statusNotice && (
            <div className="p-2 bg-sky-950/60 border border-sky-400/40 text-sky-200 rounded-2xl text-[10px] text-center font-medium">
              {statusNotice}
            </div>
          )}

          {/* Schematic Diagram in Modal */}
          <RemoteSpeakerDiagram lang={lang} />
        </div>

        {/* Footer */}
        <div className="p-3 bg-white/5 border-t border-white/10 flex items-center justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gradient-to-r from-purple-200 to-amber-200 hover:brightness-105 text-slate-900 font-bold rounded-full text-xs cursor-pointer shadow-sm active:scale-95 transition-transform"
          >
            {t('done')}
          </button>
        </div>
      </div>
    </div>
  );
};
