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
  AlertCircle,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-150">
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
                {remoteState.connected && (
                  <span className="text-[10px] bg-emerald-300/20 text-emerald-300 border border-emerald-300/40 px-2 py-0.5 rounded-full font-medium">
                    {t('remote_connected')}
                  </span>
                )}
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
        <div className="flex-1 overflow-y-auto space-y-3.5 p-4 text-xs overscroll-contain">
          {/* Status Box */}
          <div className="p-3.5 bg-white/5 border border-white/10 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold text-slate-300">
                {t('connection_status')}
              </span>
              <span
                className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                  remoteState.connected
                    ? 'bg-emerald-300/30 text-emerald-200 border border-emerald-300/40'
                    : 'bg-rose-300/20 text-rose-300 border border-rose-300/30'
                }`}
              >
                {remoteState.connected ? t('remote_connected') : t('remote_disconnected')}
              </span>
            </div>

            {remoteState.connected ? (
              <div className="flex items-center justify-between bg-white/10 border border-white/10 p-3 rounded-2xl">
                <div>
                  <div className="font-bold text-sm text-amber-200 flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>{remoteState.deviceName || 'Wireless Clicker'}</span>
                  </div>
                  <div className="text-[10px] text-slate-300 mt-0.5">
                    Mode: {remoteState.deviceType.toUpperCase()}
                  </div>
                </div>

                <button
                  onClick={() => remoteBle.disconnect()}
                  className="px-3 py-1.5 bg-rose-400/80 hover:bg-rose-400 text-white font-bold text-xs rounded-full shadow-sm active:scale-95 cursor-pointer"
                >
                  {t('unpair')}
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-[11px] text-slate-200 leading-relaxed font-medium">
                  {t('schematic_tip')}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={handleConnectBle}
                    disabled={isScanning}
                    className="py-2.5 px-3 bg-gradient-to-r from-amber-200 to-rose-200 hover:brightness-105 disabled:opacity-50 text-slate-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer transition-transform"
                  >
                    <Bluetooth className="w-4 h-4" />
                    <span>{isScanning ? t('scanning') : t('pair_ble')}</span>
                  </button>

                  <button
                    onClick={handleSimulate}
                    className="py-2.5 px-3 bg-gradient-to-r from-sky-200 to-purple-200 hover:brightness-105 text-slate-900 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-sm active:scale-95 cursor-pointer transition-transform"
                  >
                    <Gamepad2 className="w-4 h-4" />
                    <span>{t('test_simulator')}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Signal Pulse */}
            {lastPressDetected && (
              <div className="mt-2.5 p-2 bg-amber-200/20 border border-amber-300/40 text-amber-200 font-bold text-center text-xs rounded-2xl animate-pulse">
                💥 {t('blasting')}
              </div>
            )}

            {errorMsg && (
              <div className="mt-2.5 p-2 bg-rose-950/60 border border-rose-400/40 text-rose-200 rounded-2xl text-[10px] flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-300 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Schematic Diagram in Modal */}
          <RemoteSpeakerDiagram lang={lang} />

          {/* Setup Instructions */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-3.5 space-y-2 text-[11px] text-slate-200 shadow-sm">
            <h4 className="font-bold text-amber-200 text-xs">
              {t('mounting_guide')}
            </h4>
            <ol className="space-y-1.5 list-decimal list-inside pl-1 font-medium leading-relaxed">
              <li>{t('guide_step_1')}</li>
              <li>{t('guide_step_2')}</li>
              <li>{t('guide_step_3')}</li>
            </ol>
          </div>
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
