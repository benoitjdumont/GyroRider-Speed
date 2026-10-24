/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RemoteDeviceState {
  connected: boolean;
  deviceName: string;
  deviceType: 'ble' | 'gamepad' | 'keyboard' | 'native_adapter';
  batteryPercent?: number;
  lastButtonPressedTime?: number;
  lastDetectedKey?: string;
  isNativeListening?: boolean;
}

type ButtonCallback = () => void;
type ConnectionCallback = (state: RemoteDeviceState) => void;

const DEFAULT_REMOTE_KEYS = new Set([
  'Space',
  'Enter',
  'NumpadEnter',
  'AudioVolumeUp',
  'AudioVolumeDown',
  'VolumeUp',
  'VolumeDown',
  'MediaTrackNext',
  'MediaTrackPrevious',
  'MediaPlayPause',
  'MediaPlay',
  'MediaStop',
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Select',
  'MediaSelect',
  'Camera',
  'Shutter',
]);

class RemoteBleManager {
  private state: RemoteDeviceState = {
    connected: true, // Native adapter input is always ready on any phone
    deviceName: 'Phone Native Bluetooth Adapter',
    deviceType: 'native_adapter',
    isNativeListening: true,
  };

  private pressListeners: ButtonCallback[] = [];
  private releaseListeners: ButtonCallback[] = [];
  private connectionListeners: ConnectionCallback[] = [];
  private bleDevice: any = null;
  private gattServer: any = null;
  private isPressed: boolean = false;
  private learnKeyCallback: ((key: string) => void) | null = null;
  private customTriggerKey: string | null = null;
  private allKeysMode: boolean = true;

  constructor() {
    try {
      this.customTriggerKey = localStorage.getItem('ridehorn_custom_remote_key');
      const savedAllKeys = localStorage.getItem('gyroryder_all_keys_mode');
      if (savedAllKeys !== null) {
        this.allKeysMode = savedAllKeys === 'true';
      }
    } catch {
      // ignore
    }
    this.initKeyboardAndMediaKeys();
    this.initGamepadPolling();
  }

  public getState(): RemoteDeviceState {
    return this.state;
  }

  public isWebBluetoothAvailable(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  public getCustomTriggerKey(): string | null {
    return this.customTriggerKey;
  }

  public setCustomTriggerKey(key: string | null) {
    this.customTriggerKey = key;
    try {
      if (key) {
        localStorage.setItem('ridehorn_custom_remote_key', key);
      } else {
        localStorage.removeItem('ridehorn_custom_remote_key');
      }
    } catch {
      // ignore
    }
    this.notifyConnection();
  }

  public getAllKeysMode(): boolean {
    return this.allKeysMode;
  }

  public setAllKeysMode(enabled: boolean) {
    this.allKeysMode = enabled;
    try {
      localStorage.setItem('gyroryder_all_keys_mode', String(enabled));
    } catch {
      // ignore
    }
    this.notifyConnection();
  }

  public setListeningForLearnKey(cb: ((key: string) => void) | null) {
    this.learnKeyCallback = cb;
  }

  public onPress(cb: ButtonCallback): () => void {
    this.pressListeners.push(cb);
    return () => {
      this.pressListeners = this.pressListeners.filter((l) => l !== cb);
    };
  }

  public onRelease(cb: ButtonCallback): () => void {
    this.releaseListeners.push(cb);
    return () => {
      this.releaseListeners = this.releaseListeners.filter((l) => l !== cb);
    };
  }

  public onConnectionChange(cb: ConnectionCallback): () => void {
    this.connectionListeners.push(cb);
    cb(this.state);
    return () => {
      this.connectionListeners = this.connectionListeners.filter((l) => l !== cb);
    };
  }

  private notifyPress(keyName?: string) {
    this.state.lastButtonPressedTime = Date.now();
    if (keyName) {
      this.state.lastDetectedKey = keyName;
    }
    this.state.connected = true;
    this.pressListeners.forEach((cb) => cb());
    this.notifyConnection();
  }

  private notifyRelease() {
    this.releaseListeners.forEach((cb) => cb());
  }

  private notifyConnection() {
    this.connectionListeners.forEach((cb) => cb(this.state));
  }

  // Connect standard Bluetooth LE Remote (Direct Web BLE pairing if supported)
  public async connectBleRemote(): Promise<string> {
    if (!this.isWebBluetoothAvailable()) {
      // Instead of failing, guide the user to native phone Bluetooth pairing
      this.state = {
        connected: true,
        deviceName: 'Phone Native Bluetooth Adapter',
        deviceType: 'native_adapter',
        isNativeListening: true,
      };
      this.notifyConnection();
      return 'Phone Native Bluetooth Adapter (Listening)';
    }

    try {
      const nav = navigator as any;
      const device = await nav.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: [
          '00001812-0000-1000-8000-00805f9b34fb', // Human Interface Device (HID)
          '0000180f-0000-1000-8000-00805f9b34fb', // Battery Service
          '0000ffe0-0000-1000-8000-00805f9b34fb', // Nordic UART Remote
        ],
      });

      this.bleDevice = device;
      const deviceName = device.name || 'Direct BLE Remote';

      device.addEventListener('gattserverdisconnected', () => {
        this.disconnect();
      });

      const server = await device.gatt.connect();
      this.gattServer = server;

      this.state = {
        connected: true,
        deviceName,
        deviceType: 'ble',
        batteryPercent: 95,
        isNativeListening: true,
      };
      this.notifyConnection();

      // Listen for BLE HID or Battery notifications if supported
      try {
        const services = await server.getPrimaryServices();
        for (const service of services) {
          try {
            const characteristics = await service.getCharacteristics();
            for (const char of characteristics) {
              if (char.properties.notify || char.properties.indicate) {
                await char.startNotifications();
                char.addEventListener('characteristicvaluechanged', () => {
                  this.notifyPress('BLE Remote Button');
                  setTimeout(() => this.notifyRelease(), 250);
                });
              }
            }
          } catch {
            // continue
          }
        }
      } catch {
        // Connected via GATT
      }

      return deviceName;
    } catch (err: any) {
      if (err.name === 'NotFoundError') {
        throw new Error('Bluetooth remote pairing was cancelled.');
      }
      throw new Error(err.message || 'Failed to connect Bluetooth remote.');
    }
  }

  // Pair a simulated / virtual remote for riders testing without physical hardware
  public pairSimulatedRemote(name = 'Handlebar Mini Clicker') {
    this.state = {
      connected: true,
      deviceName: name,
      deviceType: 'gamepad',
      batteryPercent: 92,
      lastDetectedKey: 'Test Trigger',
      isNativeListening: true,
    };
    this.notifyConnection();
    this.notifyPress('Simulator Click');
    setTimeout(() => this.notifyRelease(), 300);
  }

  public disconnect() {
    if (this.bleDevice && this.bleDevice.gatt && this.bleDevice.gatt.connected) {
      try {
        this.bleDevice.gatt.disconnect();
      } catch {
        // ignore
      }
    }
    this.bleDevice = null;
    this.gattServer = null;
    // Revert back to active Native Phone Adapter listening
    this.state = {
      connected: true,
      deviceName: 'Phone Native Bluetooth Adapter',
      deviceType: 'native_adapter',
      isNativeListening: true,
    };
    this.notifyConnection();
  }

  // Keyboard & Media Button Support (Bluetooth media buttons, selfie shutter, volume clickers)
  private initKeyboardAndMediaKeys() {
    if (typeof window === 'undefined') return;

    window.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        // If learning mode is active, capture this key
        if (this.learnKeyCallback) {
          const capturedKey = e.code || e.key;
          this.learnKeyCallback(capturedKey);
          this.learnKeyCallback = null;
          this.setCustomTriggerKey(capturedKey);
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        // Avoid triggering when user is typing in form inputs
        if ((e.target as HTMLElement)?.matches('input, textarea, select')) {
          return;
        }

        const isKnownRemoteKey =
          this.allKeysMode ||
          DEFAULT_REMOTE_KEYS.has(e.code) ||
          DEFAULT_REMOTE_KEYS.has(e.key) ||
          (this.customTriggerKey && (e.code === this.customTriggerKey || e.key === this.customTriggerKey));

        if (isKnownRemoteKey) {
          e.preventDefault();
          if (!e.repeat) {
            const keyDisplayName = e.key || e.code;
            this.state.deviceName = 'Native Bluetooth Clicker';
            this.notifyPress(keyDisplayName);
          }
        }
      },
      { capture: true }
    );

    window.addEventListener(
      'keyup',
      (e: KeyboardEvent) => {
        if ((e.target as HTMLElement)?.matches('input, textarea, select')) {
          return;
        }

        const isKnownRemoteKey =
          this.allKeysMode ||
          DEFAULT_REMOTE_KEYS.has(e.code) ||
          DEFAULT_REMOTE_KEYS.has(e.key) ||
          (this.customTriggerKey && (e.code === this.customTriggerKey || e.key === this.customTriggerKey));

        if (isKnownRemoteKey) {
          e.preventDefault();
          this.notifyRelease();
        }
      },
      { capture: true }
    );
  }

  // Bluetooth Gamepad polling (standard mini VR clickers, 8BitDo, handlebars remotes)
  private initGamepadPolling() {
    if (typeof window === 'undefined') return;

    const poll = () => {
      if ('getGamepads' in navigator) {
        const gamepads = navigator.getGamepads();
        let pressedAny = false;
        let connectedName: string | null = null;

        for (const gp of gamepads) {
          if (gp && gp.connected) {
            connectedName = gp.id;
            for (let i = 0; i < gp.buttons.length; i++) {
              if (gp.buttons[i].pressed) {
                pressedAny = true;
                break;
              }
            }
          }
        }

        if (connectedName && this.state.deviceType !== 'gamepad') {
          this.state = {
            connected: true,
            deviceName: connectedName.split('(')[0].trim() || 'Bluetooth Gamepad Remote',
            deviceType: 'gamepad',
            isNativeListening: true,
          };
          this.notifyConnection();
        }

        if (pressedAny && !this.isPressed) {
          this.isPressed = true;
          this.notifyPress('Gamepad Button');
        } else if (!pressedAny && this.isPressed) {
          this.isPressed = false;
          this.notifyRelease();
        }
      }
      requestAnimationFrame(poll);
    };

    requestAnimationFrame(poll);
  }
}

export const remoteBle = new RemoteBleManager();
