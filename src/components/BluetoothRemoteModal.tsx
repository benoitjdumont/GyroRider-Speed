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
  Zap,
  RotateCcw,
  AlertCircle,
  HelpCircle,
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
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastPressDetected, setLastPressDetected] = useState(false);

  useEffect(() => {
    const unsubConn = remoteBle.onConnectionChange((s) => setRemoteState({ ...s }));
    const unsubPress = remoteBle.onPress(() => {
      setLastPressDetected(true);
      setTimeout(() => setLastPressDetected(false), 500);
    });
    return () => {
      unsubConn();
      unsubPress();
    };
  }, []);

  if (!isOpen) return null;
  const t = (key: string) => translate(lang, key);

  const handleConnectBle = async () => {
    setIsScanning(true);
    setErrorMsg(null);
    try {
      await remoteBle.connectBleRemote();
      setIsScanning(false);
    } catch (err: any) {
      setIsScanning(false);
      setErrorMsg(err.message || 'Bluetooth connection failed.');
    }
  };

  const handleSimulate = () => {
    remoteBle.pairSimulatedRemote('Handlebar Mini Clicker');
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-purple-500/40 rounded-3xl p-4 sm:p-5 text-white shadow-2xl max-h-[92dvh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center shadow-md">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-white tracking-tight flex items-center gap-1.5">
                <span>Bluetooth Remote Setup</span>
                {remoteState.connected && (
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.2 rounded-full font-mono">
                    Connected
                  </span>
                )}
              </h2>
              <p className="text-[10px] text-slate-400">Trigger horn hands-free from handlebars</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto space-y-3.5 py-3 pr-1 text-xs overscroll-contain">
          {/* Active Connection Status Card */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3.5 shadow-md space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`w-3 h-3 rounded-full shrink-0 ${
                    remoteState.connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                  }`}
                />
                <div>
                  <div className="font-bold text-xs text-white">
                    {remoteState.connected ? remoteState.deviceName : 'No Remote Paired'}
                  </div>
                  <div className="text-[9px] text-slate-400">
                    {remoteState.connected
                      ? `Active Input (${remoteState.deviceType.toUpperCase()})`
                      : 'Pair a Bluetooth remote or gamepad clicker'}
                  </div>
                </div>
              </div>

              {remoteState.connected && (
                <button
                  onClick={() => remoteBle.disconnect()}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-red-500/20 text-slate-400 hover:text-red-400 rounded-lg text-[10px] font-bold cursor-pointer"
                >
                  Unpair
                </button>
              )}
            </div>

            {/* Live Button Press Feedback Indicator */}
            {remoteState.connected && (
              <div
                className={`w-full py-2 px-3 rounded-xl border text-center font-black transition-all ${
                  lastPressDetected
                    ? 'bg-amber-400 border-yellow-200 text-slate-950 scale-102 shadow-lg shadow-amber-400/40'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                {lastPressDetected ? '💥 BUTTON CLICK RECEIVED! (HONKING)' : 'Press remote button to test'}
              </div>
            )}
          </div>

          {/* Action Buttons: Pair Real BLE Remote & Virtual Simulator */}
          <div className="space-y-2">
            <button
              onClick={handleConnectBle}
              disabled={isScanning}
              className="w-full py-2.5 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-md transition-transform active:scale-95"
            >
              <Bluetooth className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning Bluetooth Devices...' : 'Pair Bluetooth BLE Remote'}</span>
            </button>

            {!remoteState.connected && (
              <button
                onClick={handleSimulate}
                className="w-full py-2 bg-slate-800/80 hover:bg-slate-700 text-purple-300 border border-purple-500/30 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Pair Simulated Handlebar Clicker</span>
              </button>
            )}
          </div>

          {errorMsg && (
            <div className="p-2.5 bg-amber-950/40 border border-amber-600/40 rounded-xl text-[10px] text-amber-300 flex items-start gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Illustrated Diagram */}
          <RemoteSpeakerDiagram lang={lang} compact={true} />

          {/* Supported Remotes List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 space-y-1.5">
            <h4 className="font-bold text-white text-[11px] flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5 text-purple-400" />
              <span>Supported Remote Hardware</span>
            </h4>
            <p className="text-[10px] text-slate-300 leading-relaxed">
              RideHorn works with any standard Bluetooth controller or media remote:
            </p>
            <ul className="text-[10px] text-slate-400 space-y-1 pl-1 list-disc list-inside">
              <li>Mini Bluetooth VR & Handlebar Remotes (Mocute, 8BitDo)</li>
              <li>Bluetooth Media Buttons & Camera Shutter Clickers</li>
              <li>Bluetooth Earbud single-click controls (Play/Pause/Next)</li>
              <li>Phone Volume Buttons / Keyboards</li>
            </ul>
          </div>
        </div>

        {/* Footer Credit & Close */}
        <div className="pt-3 border-t border-slate-800 flex items-center justify-between shrink-0">
          <span className="text-[10px] text-slate-400 font-medium">
            {t('credits')}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
