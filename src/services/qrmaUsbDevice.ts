export const QRMA_USB_VENDOR_ID = 0x5608;
export const QRMA_USB_PRODUCT_ID = 0x0808;
export const QRMA_USB_IN_ENDPOINT = 1; // 0x81 Interrupt IN
export const QRMA_USB_OUT_ENDPOINT = 2; // 0x02 Interrupt OUT

// Exact 6-LED chasing bitmask recorded in new_pca_2e2bc0ee.txt
export const QRMA_LED_SEQUENCE = [0x80, 0xc0, 0xe0, 0xf0, 0xf8, 0xfc] as const;

// Sensor calibration from new_pca_2e2bc0ee.txt (IN: [0x08, sensorVal, 0x01..0x06]):
// - Idle / rod untouched: 0x99..0x9e (153..158), post-release 0x9a..0x9b (154..155)
// - Grip trigger (pkt 1535 -> 1537): <= 0x8f (143), steady firm grip: 0x0b..0x1f (11..31)
export const QRMA_SENSOR_IDLE_BASELINE = 0x9d;
export const QRMA_SENSOR_GRIP_THRESHOLD = 0x90;

export type QrmaTransport = 'android-usb' | 'webhid' | 'webusb' | null;
export type QrmaConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

interface AndroidQrmaUsbBridge {
  isSupported: () => boolean;
  isConnected: () => boolean;
  getDeviceName: () => string;
  autoConnect: () => boolean;
  requestConnect: () => boolean;
  disconnect: () => void;
  sendFrame: (hexBytes: string) => boolean;
}

declare global {
  interface Window {
    AndroidQrmaUsb?: AndroidQrmaUsbBridge;
    AndroidQrmaBridge?: {
      savePdfBase64?: (fileName: string, base64Data: string) => boolean;
    };
    __onAndroidQrmaPacket?: (hexBytes: string) => void;
    __onAndroidQrmaStatus?: (connected: boolean, deviceName: string, errorMessage: string) => void;
  }
}

function getAndroidUsbBridge(): AndroidQrmaUsbBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return window.AndroidQrmaUsb;
}

export interface QrmaUsbState {
  status: QrmaConnectionStatus;
  transport: QrmaTransport;
  deviceName: string;
  lastSensorValue: number;
  probeTouched: boolean;
  sensorPacketReceived: boolean;
  lastSensorAt: number;
  lastOutHex: string;
  lastInHex: string;
  errorMessage: string;
  supported: boolean;
}

interface HidCollectionInfo {
  outputReports?: Array<{ reportId?: number }>;
  inputReports?: Array<{ reportId?: number }>;
}

interface HidDeviceLike {
  vendorId: number;
  productId: number;
  productName?: string;
  opened: boolean;
  collections?: HidCollectionInfo[];
  open: () => Promise<void>;
  close: () => Promise<void>;
  sendReport: (reportId: number, data: Uint8Array) => Promise<void>;
  addEventListener: (type: string, listener: (event: unknown) => void) => void;
  removeEventListener: (type: string, listener: (event: unknown) => void) => void;
}

interface HidManagerLike {
  getDevices: () => Promise<HidDeviceLike[]>;
  requestDevice: (options: {
    filters: Array<{ vendorId?: number; productId?: number }>;
  }) => Promise<HidDeviceLike[]>;
  addEventListener?: (type: string, listener: (event: { device?: HidDeviceLike }) => void) => void;
}

interface UsbDeviceLike {
  vendorId: number;
  productId: number;
  productName?: string;
  opened: boolean;
  configuration?: { configurationValue: number } | null;
  open: () => Promise<void>;
  close: () => Promise<void>;
  selectConfiguration: (configValue: number) => Promise<void>;
  claimInterface: (interfaceNumber: number) => Promise<void>;
  transferOut: (endpointNumber: number, data: Uint8Array) => Promise<{ status: string }>;
  transferIn: (
    endpointNumber: number,
    length: number
  ) => Promise<{ status: string; data?: DataView }>;
}

interface UsbManagerLike {
  getDevices: () => Promise<UsbDeviceLike[]>;
  requestDevice: (options: {
    filters: Array<{ vendorId?: number; productId?: number }>;
  }) => Promise<UsbDeviceLike>;
  addEventListener?: (type: string, listener: (event: { device?: UsbDeviceLike }) => void) => void;
}

function getNavigatorManagers(): { hid?: HidManagerLike; usb?: UsbManagerLike } {
  if (typeof navigator === 'undefined') return {};
  const nav = navigator as Navigator & { hid?: HidManagerLike; usb?: UsbManagerLike };
  return { hid: nav.hid, usb: nav.usb };
}

export function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(' ');
}

/**
 * Builds the exact 8-byte QRMA 999 HID/USB OUT command captured in new_pca_2e2bc0ee.txt:
 * [0x01, ledMask, 0x03, onesDigit, tensDigit, pulseFlag, 0x00, 0x00]
 */
export function buildQrmaIdlePacket(probeTouched: boolean): Uint8Array {
  return new Uint8Array([0x01, 0x00, 0x03, 0x00, 0x00, probeTouched ? 0x80 : 0x00, 0x00, 0x00]);
}

export function buildQrmaScanPacket(
  elapsedMs: number,
  durationMs: number,
  stepIndex: number
): Uint8Array {
  const clamped = Math.max(0, Math.min(durationMs, elapsedMs));
  const counterValue = Math.min(60, Math.floor((clamped / durationMs) * 60));
  const tens = Math.floor(counterValue / 10);
  const ones = counterValue % 10;
  const ledMask = QRMA_LED_SEQUENCE[stepIndex % QRMA_LED_SEQUENCE.length];
  // Hardware status LED/pulse toggles every ~800ms during scanning (0x80 / 0x00)
  const pulseFlag = Math.floor(clamped / 800) % 2 === 0 ? 0x80 : 0x00;

  return new Uint8Array([0x01, ledMask, 0x03, ones, tens, pulseFlag, 0x00, 0x00]);
}

export function buildQrmaCompletePacket(): Uint8Array {
  // Turn all 6 progress LEDs and the blinking status indicator completely OFF upon completion
  return new Uint8Array([0x01, 0x00, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00]);
}

class QrmaUsbDriver {
  private state: QrmaUsbState;
  private listeners = new Set<(state: QrmaUsbState) => void>();
  private hidDevice: HidDeviceLike | null = null;
  private hidOutReportId = 0;
  private usbDevice: UsbDeviceLike | null = null;
  private usbPolling = false;
  private boundHidInputListener: ((event: unknown) => void) | null = null;
  private globalListenersAttached = false;
  private sendQueue: Promise<boolean> = Promise.resolve(true);

  constructor() {
    const { hid, usb } = getNavigatorManagers();
    const androidUsb = getAndroidUsbBridge();
    this.state = {
      status: 'disconnected',
      transport: null,
      deviceName: '',
      lastSensorValue: QRMA_SENSOR_IDLE_BASELINE,
      probeTouched: false,
      sensorPacketReceived: false,
      lastSensorAt: 0,
      lastOutHex: '',
      lastInHex: '',
      errorMessage: '',
      supported: Boolean(androidUsb?.isSupported?.() || hid || usb),
    };
  }

  getState(): QrmaUsbState {
    return this.state;
  }

  subscribe(listener: (state: QrmaUsbState) => void): () => void {
    this.listeners.add(listener);
    listener(this.state);
    this.ensureGlobalListeners();
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(patch: Partial<QrmaUsbState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn(this.state));
  }

  private ensureGlobalListeners() {
    if (this.globalListenersAttached) return;
    this.globalListenersAttached = true;

    if (typeof window !== 'undefined') {
      window.__onAndroidQrmaPacket = (hexBytes: string) => {
        const parts = hexBytes
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((h) => parseInt(h, 16) & 0xff);
        if (parts.length > 0) {
          this.handleIncomingPacket(new Uint8Array(parts));
        }
      };

      window.__onAndroidQrmaStatus = (
        connected: boolean,
        deviceName: string,
        errorMessage: string
      ) => {
        if (connected) {
          this.emit({
            status: 'connected',
            transport: 'android-usb',
            deviceName: deviceName || 'QRMA 999 (5608:0808)',
            errorMessage: '',
          });
          void this.sendFrame(buildQrmaIdlePacket(false));
        } else {
          this.emit({
            status: errorMessage ? 'error' : 'disconnected',
            transport: null,
            deviceName: '',
            probeTouched: false,
            sensorPacketReceived: false,
            lastSensorAt: 0,
            errorMessage: errorMessage || '',
          });
        }
      };
    }

    const { hid, usb } = getNavigatorManagers();

    hid?.addEventListener?.('connect', (ev) => {
      const dev = ev.device;
      if (dev && dev.vendorId === QRMA_USB_VENDOR_ID && dev.productId === QRMA_USB_PRODUCT_ID) {
        void this.attachHidDevice(dev).catch((err) => {
          const msg = err instanceof Error ? err.message : '';
          this.emit({
            status: 'error',
            errorMessage: msg || 'Gagal membuka perangkat USB HID QRMA 999 saat tersambung.',
          });
        });
      }
    });

    hid?.addEventListener?.('disconnect', (ev) => {
      if (this.hidDevice && ev.device === this.hidDevice) {
        this.cleanupDevices();
        this.emit({
          status: 'disconnected',
          transport: null,
          deviceName: '',
          probeTouched: false,
          sensorPacketReceived: false,
          lastSensorAt: 0,
          errorMessage: '',
        });
      }
    });

    usb?.addEventListener?.('connect', (ev) => {
      const dev = ev.device;
      if (dev && dev.vendorId === QRMA_USB_VENDOR_ID && dev.productId === QRMA_USB_PRODUCT_ID) {
        void this.attachUsbDevice(dev).catch((err) => {
          const msg = err instanceof Error ? err.message : '';
          this.emit({
            status: 'error',
            errorMessage: msg || 'Gagal membuka perangkat WebUSB QRMA 999 saat tersambung.',
          });
        });
      }
    });

    usb?.addEventListener?.('disconnect', (ev) => {
      if (this.usbDevice && ev.device === this.usbDevice) {
        this.cleanupDevices();
        this.emit({
          status: 'disconnected',
          transport: null,
          deviceName: '',
          probeTouched: false,
          sensorPacketReceived: false,
          lastSensorAt: 0,
          errorMessage: '',
        });
      }
    });
  }

  private cleanupDevices() {
    this.usbPolling = false;
    if (this.hidDevice && this.boundHidInputListener) {
      try {
        this.hidDevice.removeEventListener('inputreport', this.boundHidInputListener);
      } catch {
        // ignore cleanup errors
      }
    }
    this.boundHidInputListener = null;
    this.hidDevice = null;
    this.usbDevice = null;
  }

  private handleIncomingPacket(bytes: Uint8Array) {
    if (bytes.length < 2) return;
    // Capture shows 8-byte [0x08, sensorVal, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06]
    // In WebHID with reportId 0x08 stripped (7 bytes), byte 0 is sensorVal; otherwise byte 1 is sensorVal.
    let sensorVal = bytes[0];
    if (bytes.length >= 8 && bytes[0] === 0x08) {
      sensorVal = bytes[1];
    } else if (bytes.length === 7 && bytes[1] === 0x01 && bytes[2] === 0x02) {
      sensorVal = bytes[0];
    } else if (bytes[0] === 0x08 && bytes.length >= 2) {
      sensorVal = bytes[1];
    }

    const probeTouched = sensorVal > 0 && sensorVal < QRMA_SENSOR_GRIP_THRESHOLD;

    this.emit({
      lastSensorValue: sensorVal,
      probeTouched,
      sensorPacketReceived: true,
      lastSensorAt: Date.now(),
      lastInHex: toHex(bytes),
    });
  }

  private async attachHidDevice(device: HidDeviceLike): Promise<boolean> {
    this.cleanupDevices();
    if (!device.opened) {
      await device.open();
    }

    // Determine whether HID descriptor expects reportId 1 or 0 for the 8-byte command frame
    const outReports = device.collections?.flatMap((c) => c.outputReports ?? []) ?? [];
    const hasReportId1 = outReports.some((r) => r.reportId === 1);
    this.hidOutReportId = hasReportId1 ? 1 : 0;
    this.hidDevice = device;

    this.boundHidInputListener = (rawEvent: unknown) => {
      const ev = rawEvent as { reportId?: number; data?: DataView };
      if (!ev.data) return;
      const payload = new Uint8Array(ev.data.buffer, ev.data.byteOffset, ev.data.byteLength);
      const full =
        typeof ev.reportId === 'number' && ev.reportId > 0
          ? new Uint8Array([ev.reportId, ...payload])
          : payload;
      this.handleIncomingPacket(full);
    };
    device.addEventListener('inputreport', this.boundHidInputListener);

    this.emit({
      status: 'connected',
      transport: 'webhid',
      deviceName: device.productName || 'QRMA 999 (5608:0808)',
      errorMessage: '',
    });

    await this.sendFrame(buildQrmaIdlePacket(false));
    return true;
  }

  private async attachUsbDevice(device: UsbDeviceLike): Promise<boolean> {
    this.cleanupDevices();
    if (!device.opened) {
      await device.open();
    }
    if (!device.configuration || device.configuration.configurationValue !== 1) {
      await device.selectConfiguration(1);
    }
    await device.claimInterface(0);
    this.usbDevice = device;

    this.emit({
      status: 'connected',
      transport: 'webusb',
      deviceName: device.productName || 'QRMA 999 (5608:0808)',
      errorMessage: '',
    });

    void this.startUsbInLoop(device);
    await this.sendFrame(buildQrmaIdlePacket(false));
    return true;
  }

  private async startUsbInLoop(device: UsbDeviceLike) {
    this.usbPolling = true;
    while (this.usbPolling && this.usbDevice === device) {
      try {
        const res = await device.transferIn(QRMA_USB_IN_ENDPOINT, 8);
        if (res.data && res.data.byteLength > 0) {
          const bytes = new Uint8Array(
            res.data.buffer,
            res.data.byteOffset,
            res.data.byteLength
          );
          this.handleIncomingPacket(bytes);
        }
      } catch {
        if (this.usbDevice === device) {
          this.cleanupDevices();
          this.emit({
            status: 'disconnected',
            transport: null,
            deviceName: '',
            probeTouched: false,
            sensorPacketReceived: false,
            lastSensorAt: 0,
          });
        }
        break;
      }
    }
  }

  async autoConnect(): Promise<boolean> {
    if (this.state.status === 'connected') return true;

    const androidUsb = getAndroidUsbBridge();
    if (androidUsb?.isSupported?.()) {
      this.ensureGlobalListeners();
      try {
        if (androidUsb.isConnected() || androidUsb.autoConnect()) {
          this.emit({
            status: 'connected',
            transport: 'android-usb',
            deviceName: androidUsb.getDeviceName() || 'QRMA 999 (5608:0808)',
            errorMessage: '',
          });
          await this.sendFrame(buildQrmaIdlePacket(false));
          return true;
        }
      } catch {
        // ignore
      }
      return false;
    }

    const { hid, usb } = getNavigatorManagers();

    try {
      if (hid) {
        const hidDevices = await hid.getDevices();
        const match = hidDevices.find(
          (d) => d.vendorId === QRMA_USB_VENDOR_ID && d.productId === QRMA_USB_PRODUCT_ID
        );
        if (match) {
          return await this.attachHidDevice(match);
        }
      }

      if (usb) {
        const usbDevices = await usb.getDevices();
        const match = usbDevices.find(
          (d) => d.vendorId === QRMA_USB_VENDOR_ID && d.productId === QRMA_USB_PRODUCT_ID
        );
        if (match) {
          return await this.attachUsbDevice(match);
        }
      }
    } catch {
      // Silent fallback if previously paired device is unavailable
    }

    return false;
  }

  async requestAndConnect(): Promise<boolean> {
    const androidUsb = getAndroidUsbBridge();
    if (androidUsb?.isSupported?.()) {
      this.ensureGlobalListeners();
      this.emit({ status: 'connecting', errorMessage: '' });
      try {
        const immediate = androidUsb.requestConnect();
        if (immediate && androidUsb.isConnected()) {
          this.emit({
            status: 'connected',
            transport: 'android-usb',
            deviceName: androidUsb.getDeviceName() || 'QRMA 999 (5608:0808)',
            errorMessage: '',
          });
          await this.sendFrame(buildQrmaIdlePacket(false));
          return true;
        }
        return immediate;
      } catch {
        this.emit({
          status: 'error',
          errorMessage: 'Gagal menyambung ke alat QRMA 999 melalui USB OTG Android.',
        });
        return false;
      }
    }

    const { hid, usb } = getNavigatorManagers();
    if (!hid && !usb) {
      this.emit({
        status: 'error',
        errorMessage: 'Browser ini belum mendukung WebHID/WebUSB. Gunakan Chrome atau Edge.',
      });
      return false;
    }

    this.emit({ status: 'connecting', errorMessage: '' });

    // Try WebHID first (standard on Windows/macOS/Linux desktop for HID class 0x03)
    if (hid) {
      try {
        const selected = await hid.requestDevice({
          filters: [{ vendorId: QRMA_USB_VENDOR_ID, productId: QRMA_USB_PRODUCT_ID }],
        });
        if (selected.length > 0) {
          return await this.attachHidDevice(selected[0]);
        }
        this.emit({ status: 'disconnected', errorMessage: '' });
        return false;
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        const isPolicy =
          (err instanceof Error && err.name === 'SecurityError') ||
          msg.toLowerCase().includes('permissions policy');
        if (isPolicy && !usb) {
          this.emit({
            status: 'error',
            errorMessage:
              'Izin USB HID dibatasi di mode preview. Buka URL aplikasi di tab baru Chrome/Edge untuk koneksi alat QRMA 999.',
          });
          return false;
        }
        if (!usb) {
          this.emit({
            status: 'error',
            errorMessage: msg || 'Gagal membuka perangkat USB HID QRMA 999.',
          });
          return false;
        }
      }
    }

    // Fallback to WebUSB (supported on Android Chrome OTG & WinUSB/unclaimed HID)
    if (usb) {
      try {
        const dev = await usb.requestDevice({
          filters: [{ vendorId: QRMA_USB_VENDOR_ID, productId: QRMA_USB_PRODUCT_ID }],
        });
        return await this.attachUsbDevice(dev);
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        const isPolicy =
          (err instanceof Error && err.name === 'SecurityError') ||
          msg.toLowerCase().includes('permissions policy');
        this.emit({
          status: msg.toLowerCase().includes('no device selected') ? 'disconnected' : 'error',
          errorMessage: msg.toLowerCase().includes('no device selected')
            ? ''
            : isPolicy
            ? 'Izin USB dibatasi di mode preview. Buka URL aplikasi di tab baru Chrome/Edge untuk koneksi alat QRMA 999.'
            : msg || 'Gagal menyambung ke alat QRMA 999 melalui USB.',
        });
        return false;
      }
    }

    this.emit({ status: 'disconnected' });
    return false;
  }

  async disconnect(): Promise<void> {
    const androidUsb = getAndroidUsbBridge();
    if (androidUsb?.isSupported?.() && this.state.transport === 'android-usb') {
      try {
        if (this.state.status === 'connected') {
          await this.sendFrame(buildQrmaIdlePacket(false));
        }
        androidUsb.disconnect();
      } catch {
        // ignore
      }
      this.emit({
        status: 'disconnected',
        transport: null,
        deviceName: '',
        probeTouched: false,
        sensorPacketReceived: false,
        lastSensorAt: 0,
        lastOutHex: '',
        errorMessage: '',
      });
      return;
    }

    const hid = this.hidDevice;
    const usb = this.usbDevice;
    try {
      if (this.state.status === 'connected') {
        await this.sendFrame(buildQrmaIdlePacket(false));
      }
    } catch {
      // ignore
    }
    this.cleanupDevices();
    try {
      await hid?.close();
    } catch {
      // ignore
    }
    try {
      await usb?.close();
    } catch {
      // ignore
    }
    this.emit({
      status: 'disconnected',
      transport: null,
      deviceName: '',
      probeTouched: false,
      sensorPacketReceived: false,
      lastSensorAt: 0,
      lastOutHex: '',
      errorMessage: '',
    });
  }

  async sendFrame(frame8Bytes: Uint8Array): Promise<boolean> {
    const run = async (): Promise<boolean> => {
      const hex = toHex(frame8Bytes);
      this.emit({ lastOutHex: hex });

      const androidUsb = getAndroidUsbBridge();
      if (androidUsb?.isSupported?.() && androidUsb.isConnected()) {
        try {
          return androidUsb.sendFrame(hex);
        } catch {
          return false;
        }
      }

      if (this.hidDevice) {
        try {
          if (this.hidOutReportId === 1) {
            // sendReport(1, ...) prepends 0x01 automatically
            await this.hidDevice.sendReport(1, frame8Bytes.slice(1));
          } else {
            await this.hidDevice.sendReport(0, frame8Bytes);
          }
          return true;
        } catch {
          // Fallback once with the alternate reportId (0 <-> 1) for QRMA 999 descriptor revisions
          try {
            if (this.hidOutReportId === 1) {
              await this.hidDevice.sendReport(0, frame8Bytes);
              this.hidOutReportId = 0;
            } else {
              await this.hidDevice.sendReport(1, frame8Bytes.slice(1));
              this.hidOutReportId = 1;
            }
            return true;
          } catch {
            this.cleanupDevices();
            this.emit({
              status: 'disconnected',
              transport: null,
              deviceName: '',
              probeTouched: false,
              sensorPacketReceived: false,
              lastSensorAt: 0,
              errorMessage: 'Sambungan USB QRMA 999 terputus saat mengirim perintah lampu.',
            });
            return false;
          }
        }
      }

      if (this.usbDevice) {
        try {
          await this.usbDevice.transferOut(QRMA_USB_OUT_ENDPOINT, frame8Bytes);
          return true;
        } catch {
          this.cleanupDevices();
          this.emit({
            status: 'disconnected',
            transport: null,
            deviceName: '',
            probeTouched: false,
            sensorPacketReceived: false,
            lastSensorAt: 0,
            errorMessage: 'Sambungan USB QRMA 999 terputus saat mengirim perintah lampu.',
          });
          return false;
        }
      }

      return false;
    };

    const next = this.sendQueue.then(run, run);
    this.sendQueue = next;
    return next;
  }
}

export const qrmaUsb = new QrmaUsbDriver();
