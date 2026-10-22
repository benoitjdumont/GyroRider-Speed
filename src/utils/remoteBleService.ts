/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RemoteDeviceState {
  connected: boolean;
  deviceName: string;
  deviceType: 'ble' | 'gamepad' | 'keyboard';
  batteryPercent?: number;
  lastButtonPressedTime?: number;
}

type ButtonCallback = () => void;
type ConnectionCallback = (state: RemoteDeviceState) => void;

class RemoteBleManager {
  private state: RemoteDeviceState = {
    connected: false,
    deviceName: 'No Remote Connected',
    deviceType: 'keyboard',
  };

  private pressListeners: ButtonCallback[] = [];
  private releaseListeners: ButtonCallback[] = [];
  private connectionListeners: ConnectionCallback[] = [];
  private bleDevice: any = null;
  private gattServer: any = null;
  private isPressed: boolean = false;

  constructor() {
    this.initKeyboardAndMediaKeys();
    this.initGamepadPolling();
  }

  public getState(): RemoteDeviceState {
    return this.state;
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

  private notifyPress() {
    this.state.lastButtonPressedTime = Date.now();
    this.pressListeners.forEach((cb) => cb());
  }

  private notifyRelease() {
    this.releaseListeners.forEach((cb) => cb());
  }

  private notifyConnection() {
    this.connectionListeners.forEach((cb) => cb(this.state));
  }

  // Connect standard Bluetooth LE Remote (HID, Media Button, Selfie Remote)
  public async connectBleRemote(): Promise<string> {
    if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
      throw new Error('Web Bluetooth is not supported in this browser. Please use Google Chrome on Android or connect a Bluetooth Gamepad.');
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
      const deviceName = device.name || 'Bluetooth Remote Button';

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
                  this.notifyPress();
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
    };
    this.notifyConnection();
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
    this.state = {
      connected: false,
      deviceName: 'No Remote Connected',
      deviceType: 'keyboard',
    };
    this.notifyConnection();
  }

  // Keyboard & Media Button Support (Bluetooth media buttons, volume clickers)
  private initKeyboardAndMediaKeys() {
    if (typeof window === 'undefined') return;

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.repeat) return;
      // Triggers on Space, Enter, MediaTrackNext, MediaPlayPause, ArrowUp
      if (
        (e.code === 'Space' ||
          e.code === 'Enter' ||
          e.key === 'MediaTrackNext' ||
          e.key === 'MediaPlayPause' ||
          e.key === 'AudioVolumeUp') &&
        !(e.target as HTMLElement).matches('input, textarea, select')
      ) {
        e.preventDefault();
        this.notifyPress();
      }
    });

    window.addEventListener('keyup', (e: KeyboardEvent) => {
      if (
        (e.code === 'Space' ||
          e.code === 'Enter' ||
          e.key === 'MediaTrackNext' ||
          e.key === 'MediaPlayPause' ||
          e.key === 'AudioVolumeUp') &&
        !(e.target as HTMLElement).matches('input, textarea, select')
      ) {
        e.preventDefault();
        this.notifyRelease();
      }
    });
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
            for (const btn of gp.buttons) {
              if (btn.pressed) {
                pressedAny = true;
                break;
              }
            }
          }
        }

        if (connectedName && !this.state.connected) {
          this.state = {
            connected: true,
            deviceName: connectedName.split('(')[0].trim() || 'Bluetooth Gamepad Remote',
            deviceType: 'gamepad',
          };
          this.notifyConnection();
        }

        if (pressedAny && !this.isPressed) {
          this.isPressed = true;
          this.notifyPress();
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
