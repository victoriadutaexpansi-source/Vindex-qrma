import React, { useEffect, useRef } from 'react';
import { QrmaUsbState } from '../services/qrmaUsbDevice';
import { OrganReport } from '../types/quantum';
import {
  ORGAN_SCAN_IMAGES,
  getOrganVisualMapping,
  getZoomedOrganMask,
} from '../utils/organFrameMap';

/* 1. Classic Green-Grid Oscilloscope with Yellow Bio-Magnetic Waveform */
export const QrmaOscilloscope: React.FC<{
  frequencyHz: number;
  isScanning: boolean;
  progress: number;
  usbConnected?: boolean;
  usbSensorValue?: number;
}> = ({ frequencyHz, isScanning, usbConnected = false, usbSensorValue = 0x9d }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ frequencyHz, isScanning, usbConnected, usbSensorValue });

  useEffect(() => {
    stateRef.current = { frequencyHz, isScanning, usbConnected, usbSensorValue };
  }, [frequencyHz, isScanning, usbConnected, usbSensorValue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let tick = 0;
    let lastSampleTime = 0;
    // Pre-seed gentle baseline wave so oscilloscope starts alive immediately
    const buffer: number[] = Array.from({ length: 140 }, (_, i) => Math.sin(i * 0.25) * 0.18);

    const draw = (now: number) => {
      const {
        frequencyHz: freq,
        isScanning: scanning,
        usbConnected: hwConnected,
        usbSensorValue: hwSensor,
      } = stateRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 92;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      // Advance waveform smoothly (~45 fps sample rate) regardless of 60Hz/120Hz display
      if (now - lastSampleTime >= 22) {
        lastSampleTime = now;
        tick += scanning ? 0.42 : 0.16;
        const hwFactor = hwConnected
          ? Math.max(0.45, Math.min(1.25, (165 - hwSensor) / 110))
          : 1;
        const amp = (scanning ? 0.88 : 0.34) * hwFactor;
        const spike =
          Math.sin(tick * freq * 0.72) * 0.42 +
          Math.sin(tick * 3.3) * 0.24 +
          (Math.sin(tick * 7.1) > 0.74 ? (Math.sin(tick * 17) > 0 ? 0.56 : -0.56) : 0);
        buffer.shift();
        buffer.push(Math.max(-0.98, Math.min(0.98, spike * amp)));
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Dark forest-green CRT background
      ctx.fillStyle = '#0c1c0f';
      ctx.fillRect(0, 0, w, h);

      // Fine green oscilloscope grid
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.26)';
      ctx.lineWidth = 1;
      const stepX = 14;
      const stepY = 14;
      for (let x = 0; x <= w; x += stepX) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += stepY) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Baseline flat trace on far left (18%) and live jagged yellow bio-magnetic trace across 82%
      const activeStart = scanning ? Math.floor(buffer.length * 0.12) : Math.floor(buffer.length * 0.24);

      ctx.strokeStyle = 'rgba(229, 245, 43, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo((activeStart / (buffer.length - 1)) * w, h / 2);
      ctx.stroke();

      ctx.strokeStyle = '#e5f52b';
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      for (let i = activeStart; i < buffer.length; i++) {
        const x = (i / (buffer.length - 1)) * w;
        const y = h / 2 - buffer[i] * (h * 0.42);
        if (i === activeStart) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[90px] border border-sky-200/40 bg-[#0c1c0f] block"
      aria-label="Osiloskop gelombang magnetik"
    />
  );
};

/* 2. 7-Segment LED 3-Digit Display (classic red 888 readout with white wave silhouettes) */
const SEGMENT_MAP: Record<string, number[]> = {
  '0': [1, 1, 1, 1, 1, 1, 0],
  '1': [0, 1, 1, 0, 0, 0, 0],
  '2': [1, 1, 0, 1, 1, 0, 1],
  '3': [1, 1, 1, 1, 0, 0, 1],
  '4': [0, 1, 1, 0, 0, 1, 1],
  '5': [1, 0, 1, 1, 0, 1, 1],
  '6': [1, 0, 1, 1, 1, 1, 1],
  '7': [1, 1, 1, 0, 0, 0, 0],
  '8': [1, 1, 1, 1, 1, 1, 1],
  '9': [1, 1, 1, 1, 0, 1, 1],
  '-': [0, 0, 0, 0, 0, 0, 1],
};

const SevenSegDigit: React.FC<{ char: string }> = ({ char }) => {
  const segs = SEGMENT_MAP[char] || SEGMENT_MAP['8'];
  const on = '#ef2323';
  const off = 'rgba(226, 232, 240, 0.35)';

  return (
    <svg viewBox="0 0 28 46" className="w-6 h-10">
      {/* A (top) */}
      <polygon points="5,2 23,2 20,6 8,6" fill={segs[0] ? on : off} />
      {/* B (top-right) */}
      <polygon points="24,3 26,6 24,21 21,19 22,7" fill={segs[1] ? on : off} />
      {/* C (bottom-right) */}
      <polygon points="23,24 25,26 23,41 19,38 20,26" fill={segs[2] ? on : off} />
      {/* D (bottom) */}
      <polygon points="4,43 22,43 19,39 7,39" fill={segs[3] ? on : off} />
      {/* E (bottom-left) */}
      <polygon points="3,25 6,27 5,39 1,41" fill={segs[4] ? on : off} />
      {/* F (top-left) */}
      <polygon points="4,4 7,7 6,19 3,21" fill={segs[5] ? on : off} />
      {/* G (middle) */}
      <polygon points="5,23 8,20 20,20 22,23 19,25 7,25" fill={segs[6] ? on : off} />
    </svg>
  );
};

export const SevenSegmentBanner: React.FC<{
  value: number;
  polarityPositive: boolean;
}> = ({ value, polarityPositive }) => {
  const clamped = Math.max(0, Math.min(999, Math.round(value)));
  const str = String(clamped).padStart(3, '0');

  return (
    <div className="relative h-[54px] bg-gradient-to-b from-[#1e6fe2] to-[#1354b8] border border-sky-200/40 overflow-hidden flex items-center justify-center px-3">
      {/* Subtle white harmonic mountain wave silhouette matching screenshot */}
      <svg
        viewBox="0 0 300 54"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
      >
        <path
          d="M0,54 L0,44 L18,38 L34,42 L48,30 L64,45 L88,47 L110,42 L134,49 L160,44 L196,48 L225,40 L254,32 L274,41 L300,38 L300,54 Z"
          fill="#e2e8f0"
          opacity="0.9"
        />
      </svg>

      <div className="relative z-10 flex items-center gap-2">
        <div className="flex flex-col items-center leading-none font-mono font-bold text-sm mr-1">
          <span className={polarityPositive ? 'text-red-500' : 'text-slate-200/40'}>+</span>
          <span className={!polarityPositive ? 'text-red-500' : 'text-slate-200/70'}>−</span>
        </div>
        <div className="flex items-center gap-1.5">
          <SevenSegDigit char={str[0]} />
          <SevenSegDigit char={str[1]} />
          <SevenSegDigit char={str[2]} />
        </div>
      </div>
    </div>
  );
};

/* 3. Countdown "60" + Segmented Neon Green Progress Bar */
export const SegmentProgressBar: React.FC<{
  countdownSec: number;
  progress: number;
}> = ({ countdownSec, progress }) => {
  const totalSegments = 22;
  const activeSegments = Math.round((progress / 100) * totalSegments);

  return (
    <div className="flex items-center gap-2">
      <div className="w-11 h-7 bg-[#0b3e82] border border-sky-200/50 flex items-center justify-center font-mono tabular-nums text-sm font-bold text-white shrink-0">
        {String(countdownSec).padStart(2, '0')}
      </div>
      <div className="flex-1 h-7 bg-[#061322] border border-slate-700 px-1.5 py-1 flex items-center gap-[2px]">
        {Array.from({ length: totalSegments }).map((_, idx) => {
          const isOn = idx < activeSegments;
          return (
            <div
              key={idx}
              className={`flex-1 h-full transition-colors ${
                isOn ? 'bg-[#39e724]' : 'bg-[#123318]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};

/* 4. Vertical Segmented Yellow/Amber Meter + Tiny Silhouette */
export const VerticalLevelBar: React.FC<{
  levelPercent: number;
}> = ({ levelPercent }) => {
  const totalBars = 20;
  const activeBars = Math.round((levelPercent / 100) * totalBars);

  return (
    <div className="flex items-end gap-1.5 h-full">
      <div className="w-7 h-full bg-[#061322] border border-slate-600 p-1 flex flex-col-reverse gap-[2px]">
        {Array.from({ length: totalBars }).map((_, idx) => {
          const isOn = idx < activeBars;
          return (
            <div
              key={idx}
              className={`w-full flex-1 ${
                isOn
                  ? idx > 16
                    ? 'bg-amber-300'
                    : 'bg-yellow-400'
                  : 'bg-[#2a2713]'
              }`}
            />
          );
        })}
      </div>
      {/* Tiny orange-red reference human silhouette next to meter */}
      <svg viewBox="0 0 24 64" className="w-4 h-16 opacity-90 shrink-0 mb-1">
        <circle cx="12" cy="8" r="4.5" fill="#e14d2a" />
        <path
          d="M7,15 C7,13 17,13 17,15 L19,32 L16,32 L15,21 L15,58 L12.5,58 L12,38 L11.5,58 L9,58 L9,21 L8,32 L5,32 Z"
          fill="#e14d2a"
        />
      </svg>
    </div>
  );
};

/* 5. High-Resolution 16:9 Coronal Organ Viewport with realistic per-organ pulsing during scan */
export const OrganXrayViewport: React.FC<{
  organ: OrganReport;
  isScanning: boolean;
  scanProgress: number;
}> = ({ organ, isScanning, scanProgress }) => {
  const mapping = getOrganVisualMapping(organ.id);
  const mask = getZoomedOrganMask(mapping.shapeKind);
  const pulseTargets = mask.targets ?? [mask];
  const frameSrc = ORGAN_SCAN_IMAGES[mapping.shot];

  const pulseClass =
    mapping.shapeKind === 'heart' || mapping.shapeKind === 'vascular'
      ? 'organ-cardiac-beat'
      : mapping.shapeKind === 'lungs'
      ? 'organ-lung-breath'
      : 'organ-natural-beat';

  const sweepY = isScanning
    ? mapping.shapeKind === 'eyes'
      ? 48 + Math.sin(scanProgress * 0.7) * 5
      : (scanProgress * 2.3) % 100
    : mask.cy;

  return (
    <div className="relative w-full h-full min-h-0 bg-[#0e1e2b] border border-sky-200/45 overflow-hidden flex items-center justify-center">
      {/* Centered 16:9 stage matching exact 1344x756 source dimensions so coordinates hit the exact organ */}
      <div className="relative w-full aspect-[16/9] max-h-full pointer-events-none overflow-hidden">
        <img
          src={frameSrc}
          alt={`Anatomi ${organ.name}`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover brightness-100 contrast-105"
        />

        {/* Localized Organ Layer(s): only the scanned organ area pulses realistically during scanning */}
        {isScanning &&
          pulseTargets.map((target, idx) => {
            const maskGradient = `radial-gradient(ellipse ${target.rx * 1.45}% ${target.ry * 1.45}% at ${target.cx}% ${target.cy}%, rgba(0,0,0,1) 48%, rgba(0,0,0,0) 80%)`;
            return (
              <React.Fragment key={idx}>
                <img
                  src={frameSrc}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover ${pulseClass}`}
                  style={{
                    transformOrigin: `${target.cx}% ${target.cy}%`,
                    maskImage: maskGradient,
                    WebkitMaskImage: maskGradient,
                  }}
                />
                {mapping.shapeKind === 'eyes' && (
                  <div
                    aria-hidden="true"
                    className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/85 shadow-[0_0_12px_rgba(56,189,248,0.85)] organ-natural-beat"
                    style={{
                      left: `${target.cx}%`,
                      top: `${target.cy}%`,
                      width: `${target.rx * 2}%`,
                      height: `${target.ry * 2}%`,
                      background:
                        'radial-gradient(circle, rgba(125,211,252,0.34) 0%, rgba(56,189,248,0.12) 58%, rgba(56,189,248,0) 78%)',
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}

        {/* Subtle Cyan Scanner Beam sweeping aligned 1:1 with the 16:9 image */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 z-10 w-full h-full pointer-events-none"
        >
          <g transform={`translate(0, ${sweepY})`}>
            <line x1="0" y1="0" x2="100" y2="0" stroke="#7dd3fc" strokeWidth="1" opacity="0.88" />
            <rect x="0" y="-2" width="100" height="4" fill="#38bdf8" opacity="0.18" />
          </g>
        </svg>
      </div>

      {/* Top micro region tag */}
      <div className="pointer-events-none absolute top-1.5 left-1.5 z-20 bg-[#051a3d]/85 border border-sky-300/40 rounded px-1.5 py-0.5 text-[10px] font-medium text-sky-100">
        {mapping.regionLabel}
      </div>

      {/* Organ label strip inside bottom of viewport */}
      <div className="absolute bottom-0 inset-x-0 z-20 bg-[#051a3d]/90 border-t border-sky-300/25 px-2.5 py-1 flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-white truncate">
          {organ.index}. {organ.shortName}
        </span>
        <span className="font-mono tabular-nums text-sky-300 shrink-0">
          {organ.overallScore}/100
        </span>
      </div>
    </div>
  );
};

/* 6. TEST ITEM INDICATOR (Multi-color vertical channel bars) */
export const TestItemIndicator: React.FC<{
  organ: OrganReport;
  isScanning: boolean;
  tickSeed: number;
}> = ({ organ, isScanning, tickSeed }) => {
  const baseValues = [84, 52, 22, 16, 78, 32, 14];
  const barColors = [
    'bg-[#ef4444]',
    'bg-[#f97316]',
    'bg-[#fb923c]',
    'bg-[#facc15]',
    'bg-[#fde047]',
    'bg-[#a3e635]',
    'bg-[#22c55e]',
  ];

  return (
    <div className="flex-1 min-h-0 bg-[#0e57bd]/80 border border-sky-200/40 p-1.5 lg:p-2.5 flex flex-col gap-1 lg:gap-2 overflow-hidden">
      <div className="bg-[#d6e4f7] text-[#072654] text-[8.5px] lg:text-[9.5px] font-bold tracking-wide text-center py-0.5 uppercase shrink-0 truncate px-1">
        INDIKATOR INDEKS KESEHATAN
      </div>
      <div className="flex-1 min-h-0 grid grid-cols-7 gap-1 lg:gap-1.5 px-0.5">
        {baseValues.map((base, idx) => {
          const param = organ.parameters[idx % organ.parameters.length];
          const paramRatio = param
            ? Math.min(95, Math.max(15, ((param.measured - param.minNormal * 0.5) / (param.maxNormal * 1.4)) * 100))
            : base;
          const animOffset = isScanning ? Math.sin(tickSeed * 0.7 + idx * 1.3) * 18 : 0;
          const heightPct = Math.max(10, Math.min(96, (paramRatio + base) / 2 + animOffset));

          return (
            <div
              key={idx}
              className="h-full bg-[#092347] border border-sky-300/20 flex flex-col justify-end p-[2px]"
            >
              <div
                className={`w-full transition-all duration-150 ${barColors[idx]}`}
                style={{ height: `${heightPct}%` }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* 7. HUMAN MAGNETIC FIELD INFORMATION WAVES (Analog Needle Gauge) */
export const MagneticWaveGauge: React.FC<{
  score: number;
  isScanning: boolean;
  tickSeed: number;
}> = ({ score, isScanning, tickSeed }) => {
  // Angle from -68 deg (green/left) to +68 deg (red/right)
  const deviation = 100 - score;
  const baseAngle = -55 + (deviation / 60) * 110;
  const wobble = isScanning ? Math.sin(tickSeed * 0.9) * 28 : 0;
  const needleAngle = Math.max(-72, Math.min(72, baseAngle + wobble));

  return (
    <div className="flex-1 min-h-0 bg-[#0e57bd]/80 border border-sky-200/40 p-1.5 lg:p-2.5 flex flex-col gap-1 lg:gap-2 overflow-hidden">
      <div className="bg-[#d6e4f7] text-[#072654] text-[8px] lg:text-[9.5px] font-bold tracking-wide text-center py-0.5 uppercase leading-tight shrink-0 truncate">
        HUMAN MAGNETIC FIELD INFORMATION WAVES
      </div>
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <svg viewBox="0 0 180 96" className="w-full h-full max-w-[175px] max-h-[115px]">
          {/* Green arc */}
          <path
            d="M 22 82 A 72 72 0 0 1 65 21"
            fill="none"
            stroke="#22c55e"
            strokeWidth="10"
          />
          {/* Blue-Cyan transition */}
          <path
            d="M 65 21 A 72 72 0 0 1 102 16"
            fill="none"
            stroke="#2563eb"
            strokeWidth="10"
          />
          {/* Yellow arc */}
          <path
            d="M 102 16 A 72 72 0 0 1 135 30"
            fill="none"
            stroke="#facc15"
            strokeWidth="10"
          />
          {/* Red arc */}
          <path
            d="M 135 30 A 72 72 0 0 1 158 82"
            fill="none"
            stroke="#ef4444"
            strokeWidth="10"
          />

          {/* Scale tick lines */}
          {[-66, -44, -22, 0, 22, 44, 66].map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const x1 = 90 + Math.cos(rad) * 58;
            const y1 = 84 + Math.sin(rad) * 58;
            const x2 = 90 + Math.cos(rad) * 76;
            const y2 = 84 + Math.sin(rad) * 76;
            return (
              <line
                key={deg}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#e2e8f0"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Rotating red needle */}
          <g transform={`translate(90, 84) rotate(${needleAngle})`}>
            <polygon points="-2.5,0 0,-64 2.5,0" fill="#ef4444" />
            <circle cx="0" cy="0" r="5" fill="#facc15" stroke="#072654" strokeWidth="1.5" />
          </g>
        </svg>
      </div>
    </div>
  );
};

/* 8. CATATAN DATA SISTEM (Live White Monospace System Scan Log) */
function formatClockTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}.${mm}.${ss}`;
}

export const SystemDataLogPanel: React.FC<{
  organ: OrganReport;
  isScanning: boolean;
  scanProgress: number;
  tickSeed: number;
  usbState?: QrmaUsbState;
}> = ({ organ, isScanning, scanProgress, tickSeed, usbState }) => {
  const [logs, setLogs] = React.useState<string[]>(() => {
    const now = formatClockTime(new Date());
    return [
      `[${now}] Sistem QRMA siap`,
      `[${now}] Menunggu sambungan USB QRMA 999 (5608:0808)...`,
      `[${now}] Target aktif: ${organ.shortName}`,
    ];
  });

  const prevScanningRef = useRef<boolean>(false);
  const prevUsbStatusRef = useRef<string>(usbState?.status ?? 'disconnected');
  const prevProbeRef = useRef<boolean>(Boolean(usbState?.probeTouched));
  const lastOrganIdRef = useRef<string>('');
  const organPhaseRef = useRef<number>(0);
  const logContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const nowStr = formatClockTime(new Date());
    const usbStatus = usbState?.status ?? 'disconnected';
    if (usbStatus !== prevUsbStatusRef.current) {
      prevUsbStatusRef.current = usbStatus;
      if (usbStatus === 'connected') {
        setLogs((prev) => [
          ...prev.slice(-24),
          `[${nowStr}] USB QRMA 999 (5608:0808) terhubung`,
          `[${nowStr}] Sinkronisasi lampu indikator alat aktif`,
        ]);
      } else if (usbStatus === 'disconnected') {
        setLogs((prev) => [
          ...prev.slice(-24),
          `[${nowStr}] Sambungan USB QRMA 999 terlepas`,
        ]);
      }
    }

    const touched = Boolean(usbState?.probeTouched);
    if (usbStatus === 'connected' && touched !== prevProbeRef.current) {
      prevProbeRef.current = touched;
      setLogs((prev) => [
        ...prev.slice(-24),
        touched
          ? `[${nowStr}] Sensor batang: Kontak tangan terdeteksi (${usbState?.lastSensorValue})`
          : `[${nowStr}] Sensor batang: Menunggu genggaman tangan`,
      ]);
    }
  }, [usbState?.status, usbState?.probeTouched, usbState?.lastSensorValue]);

  useEffect(() => {
    const nowStr = formatClockTime(new Date());
    const hwConnected = usbState?.status === 'connected';

    // Scan just started
    if (isScanning && !prevScanningRef.current) {
      prevScanningRef.current = true;
      lastOrganIdRef.current = organ.id;
      organPhaseRef.current = 0;
      setLogs([
        `[${nowStr}] Memulai pemindaian seluruh tubuh (60s)`,
        hwConnected
          ? `[${nowStr}] Mengaktifkan lampu LED QRMA 999 (01 80 03...)`
          : `[${nowStr}] Membaca spektrum sinyal...`,
        `[${nowStr}] Memindai ${organ.shortName}...`,
      ]);
      return;
    }

    // Scan just finished or was cancelled
    if (!isScanning && prevScanningRef.current) {
      prevScanningRef.current = false;
      if (scanProgress >= 99) {
        setLogs((prev) => [
          ...prev.slice(-24),
          hwConnected
            ? `[${nowStr}] Lampu QRMA selesai & dimatikan (01 00 03 00 00)`
            : `[${nowStr}] Membaca spektrum sinyal...`,
          `[${nowStr}] Pemindaian 30 organ selesai (100%)`,
        ]);
      } else {
        setLogs((prev) => [
          ...prev.slice(-24),
          `[${nowStr}] Pemindaian dihentikan — lampu alat direset`,
        ]);
      }
      return;
    }

    if (!isScanning) return;

    // Organ switched during the 60-second scan
    if (organ.id !== lastOrganIdRef.current) {
      lastOrganIdRef.current = organ.id;
      organPhaseRef.current = 0;
      setLogs((prev) => [
        ...prev.slice(-24),
        `[${nowStr}] Memindai ${organ.shortName}...`,
      ]);
      return;
    }

    // Emit intermediate sensor alignment and organ reading lines while scanning this organ
    organPhaseRef.current += 1;
    if (organPhaseRef.current === 4) {
      setLogs((prev) => [
        ...prev.slice(-24),
        hwConnected && usbState?.lastOutHex
          ? `[${nowStr}] TX LED QRMA: ${usbState.lastOutHex}`
          : `[${nowStr}] Menyelaraskan sensor...`,
      ]);
    } else if (organPhaseRef.current === 8) {
      setLogs((prev) => [
        ...prev.slice(-24),
        hwConnected
          ? `[${nowStr}] RX Sensor QRMA: ${usbState?.lastSensorValue ?? 0}`
          : `[${nowStr}] Membaca spektrum sinyal...`,
      ]);
    } else if (organPhaseRef.current === 12) {
      const kondisi = organ.status === 'normal' ? 'Baik' : 'Dipantau';
      setLogs((prev) => [
        ...prev.slice(-24),
        `[${nowStr}] ${organ.shortName}: ${organ.overallScore}% (${kondisi})`,
      ]);
    }
  }, [
    isScanning,
    organ.id,
    organ.shortName,
    organ.overallScore,
    organ.status,
    scanProgress,
    tickSeed,
    usbState?.status,
    usbState?.lastOutHex,
    usbState?.lastSensorValue,
  ]);

  useEffect(() => {
    const el = logContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="bg-[#0e57bd]/80 border border-sky-200/40 p-2.5 flex flex-col gap-2">
      <div className="bg-[#d6e4f7] text-[#072654] text-[9.5px] font-bold tracking-wide text-center py-0.5 uppercase leading-tight">
        CATATAN DATA SISTEM
      </div>
      <div
        ref={logContainerRef}
        className="h-[106px] overflow-y-auto bg-[#061518] border border-white/85 px-2 py-1.5 font-mono tabular-nums text-[9.5px] leading-[1.42] text-white space-y-0.5"
        aria-label="Catatan data sistem"
      >
        {logs.map((line, idx) => (
          <div key={`${idx}-${line}`} className="whitespace-nowrap truncate text-white">
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

/* 9. Real-Time EKG (ECG Lead II) & SpO2 Plethysmograph Monitor */
function sampleEcgLeadII(phase: number): number {
  // phase in [0, 1): classic P-Q-R-S-T complex morphology
  const gaussian = (x: number, mu: number, sigma: number, amp: number) =>
    amp * Math.exp(-Math.pow((x - mu) / sigma, 2) * 0.5);

  return (
    gaussian(phase, 0.16, 0.026, 0.16) + // P wave
    gaussian(phase, 0.275, 0.011, -0.14) + // Q dip
    gaussian(phase, 0.305, 0.013, 0.96) + // R spike
    gaussian(phase, 0.34, 0.012, -0.28) + // S dip
    gaussian(phase, 0.56, 0.048, 0.28) // T wave
  );
}

function sampleSpo2Pleth(phase: number): number {
  // Arterial pulse wave delayed ~0.18 cycle after R-peak with dicrotic notch
  const p = (phase + 0.82) % 1;
  if (p < 0.14) {
    // Rapid systolic upstroke
    return -0.52 + 1.24 * Math.sin((p / 0.14) * (Math.PI / 2));
  }
  if (p < 0.34) {
    // Initial systolic decline toward dicrotic notch
    const t = (p - 0.14) / 0.2;
    return 0.72 - 0.54 * t;
  }
  if (p < 0.44) {
    // Dicrotic notch bump
    const t = (p - 0.34) / 0.1;
    return 0.18 + 0.14 * Math.sin(t * Math.PI);
  }
  // Smooth diastolic decay
  const t = (p - 0.44) / 0.56;
  return 0.18 - 0.7 * (1 - Math.exp(-2.6 * t)) / (1 - Math.exp(-2.6));
}

export const EkgSpo2Monitor: React.FC<{
  organ: OrganReport;
  isScanning: boolean;
  tickSeed: number;
  usbConnected?: boolean;
  usbSensorValue?: number;
}> = ({ organ, isScanning, tickSeed, usbConnected = false, usbSensorValue = 0x9d }) => {
  const ekgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const spo2CanvasRef = useRef<HTMLCanvasElement | null>(null);

  const baseBpm = Math.max(62, Math.min(92, Math.round(72 + (100 - organ.overallScore) * 0.22)));
  const liveBpm = isScanning
    ? Math.max(64, Math.min(104, baseBpm + Math.round(Math.sin(tickSeed * 0.25) * 3)))
    : baseBpm;
  const baseSpo2 = organ.status === 'normal' ? 98 : organ.status === 'perhatian' ? 97 : 96;
  const liveSpo2 = isScanning
    ? Math.max(95, Math.min(100, baseSpo2 + (tickSeed % 17 === 0 ? -1 : tickSeed % 23 === 0 ? 1 : 0)))
    : baseSpo2;
  const perfusionIndex = isScanning
    ? (3.6 + Math.sin(tickSeed * 0.3) * 0.5).toFixed(1)
    : '3.4';

  const stateRef = useRef({ liveBpm, isScanning, usbConnected, usbSensorValue });
  useEffect(() => {
    stateRef.current = { liveBpm, isScanning, usbConnected, usbSensorValue };
  }, [liveBpm, isScanning, usbConnected, usbSensorValue]);

  useEffect(() => {
    const ekgCanvas = ekgCanvasRef.current;
    const spo2Canvas = spo2CanvasRef.current;
    if (!ekgCanvas || !spo2Canvas) return;
    const ekgCtx = ekgCanvas.getContext('2d');
    const spo2Ctx = spo2Canvas.getContext('2d');
    if (!ekgCtx || !spo2Ctx) return;

    let rafId = 0;
    let lastTime = 0;
    let cardiacPhase = 0;
    const sampleCount = 340;
    let cursor = 0;

    // Pre-fill buffers so both waveforms appear full and crisp immediately on load
    const ekgBuf = new Array<number>(sampleCount).fill(0).map((_, i) => {
      const p = (i / 56) % 1;
      return sampleEcgLeadII(p) * 0.85;
    });
    const spo2Buf = new Array<number>(sampleCount).fill(0).map((_, i) => {
      const p = (i / 56) % 1;
      return sampleSpo2Pleth(p) * 0.82;
    });

    const drawGrid = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      color: string,
      majorColor: string
    ) => {
      const step = 12;
      ctx.lineWidth = 1;
      for (let x = 0; x <= w; x += step) {
        ctx.strokeStyle = (x / step) % 4 === 0 ? majorColor : color;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.strokeStyle = (y / step) % 2 === 0 ? majorColor : color;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    };

    const drawTrace = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      buf: number[],
      headIdx: number,
      strokeColor: string,
      glowColor: string,
      baselineY: number,
      scaleY: number
    ) => {
      const gap = 8;
      ctx.save();
      ctx.lineWidth = 1.9;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 5;
      ctx.strokeStyle = strokeColor;

      // Draw older segment after sweep bar
      ctx.beginPath();
      let started = false;
      for (let i = headIdx + gap; i < buf.length; i++) {
        const x = (i / (buf.length - 1)) * w;
        const y = baselineY - buf[i] * scaleY;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Draw newest segment up to sweep head
      ctx.beginPath();
      started = false;
      for (let i = 0; i <= headIdx; i++) {
        const x = (i / (buf.length - 1)) * w;
        const y = baselineY - buf[i] * scaleY;
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      // Bright leading sweep dot
      const hx = (headIdx / (buf.length - 1)) * w;
      const hy = baselineY - buf[headIdx] * scaleY;
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(hx, hy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      if (lastTime === 0) lastTime = now;
      const dtSec = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const {
        liveBpm: bpm,
        isScanning: scanning,
        usbConnected: hwConnected,
        usbSensorValue: hwSensor,
      } = stateRef.current;

      if (scanning) {
        const hwFactor = hwConnected
          ? Math.max(0.75, Math.min(1.15, (175 - hwSensor) / 120))
          : 1;
        const ekgAmp = 0.96 * hwFactor;
        const spo2Amp = 0.92 * hwFactor;

        const beatsPerSec = bpm / 60;
        const advanceSamples = Math.max(1, Math.round(dtSec * 48));
        const dPhase = (dtSec * beatsPerSec) / advanceSamples;

        for (let s = 0; s < advanceSamples; s++) {
          cardiacPhase = (cardiacPhase + dPhase) % 1;
          cursor = (cursor + 1) % sampleCount;
          const microNoise = Math.sin(now * 0.04 + cursor) * 0.015;
          ekgBuf[cursor] = sampleEcgLeadII(cardiacPhase) * ekgAmp + microNoise;
          spo2Buf[cursor] = sampleSpo2Pleth(cardiacPhase) * spo2Amp;
        }
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Draw EKG Canvas
      const ew = ekgCanvas.clientWidth || 380;
      const eh = ekgCanvas.clientHeight || 58;
      if (ekgCanvas.width !== ew * dpr || ekgCanvas.height !== eh * dpr) {
        ekgCanvas.width = ew * dpr;
        ekgCanvas.height = eh * dpr;
      }
      ekgCtx.save();
      ekgCtx.scale(dpr, dpr);
      ekgCtx.fillStyle = '#05150c';
      ekgCtx.fillRect(0, 0, ew, eh);
      drawGrid(ekgCtx, ew, eh, 'rgba(34, 197, 94, 0.14)', 'rgba(34, 197, 94, 0.28)');
      drawTrace(
        ekgCtx,
        ew,
        eh,
        ekgBuf,
        cursor,
        scanning ? '#22ff66' : 'rgba(34, 255, 102, 0.65)',
        scanning ? 'rgba(34, 255, 102, 0.85)' : 'rgba(34, 255, 102, 0.25)',
        eh * 0.64,
        eh * 0.52
      );
      ekgCtx.restore();

      // Draw SpO2 Plethysmograph Canvas
      const sw = spo2Canvas.clientWidth || 380;
      const sh = spo2Canvas.clientHeight || 58;
      if (spo2Canvas.width !== sw * dpr || spo2Canvas.height !== sh * dpr) {
        spo2Canvas.width = sw * dpr;
        spo2Canvas.height = sh * dpr;
      }
      spo2Ctx.save();
      spo2Ctx.scale(dpr, dpr);
      spo2Ctx.fillStyle = '#041322';
      spo2Ctx.fillRect(0, 0, sw, sh);
      drawGrid(spo2Ctx, sw, sh, 'rgba(56, 189, 248, 0.13)', 'rgba(56, 189, 248, 0.25)');
      drawTrace(
        spo2Ctx,
        sw,
        sh,
        spo2Buf,
        cursor,
        scanning ? '#38bdf8' : 'rgba(56, 189, 248, 0.65)',
        scanning ? 'rgba(56, 189, 248, 0.85)' : 'rgba(56, 189, 248, 0.25)',
        sh * 0.56,
        sh * 0.54
      );
      spo2Ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="flex flex-col gap-1 min-w-0">
      {/* EKG Channel */}
      <div className="bg-[#061838]/70 border border-emerald-400/35 p-0.5 lg:p-1 flex items-stretch gap-1 min-w-0">
        <div className="w-[62px] lg:w-[68px] bg-[#05150c] border border-emerald-400/30 px-1 py-0.5 flex flex-col justify-between shrink-0">
          <div className="flex items-center justify-between text-[7.5px] lg:text-[8.5px] font-bold tracking-wider text-emerald-300 uppercase leading-none">
            <span>EKG II</span>
            <span
              className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${
                isScanning ? 'animate-pulse' : ''
              }`}
            />
          </div>
          <div className="flex items-baseline gap-0.5 font-mono tabular-nums">
            <span className="text-sm lg:text-lg font-bold leading-none text-[#22ff66]">
              {liveBpm}
            </span>
            <span className="text-[7.5px] lg:text-[8.5px] text-emerald-200/80">bpm</span>
          </div>
          <div className="text-[7px] lg:text-[7.5px] font-mono text-emerald-300/75 leading-none truncate">
            {isScanning ? 'AKTIF' : 'SIAGA'}
          </div>
        </div>
        <div className="flex-1 min-w-0 border border-emerald-400/25 bg-[#05150c] overflow-hidden">
          <canvas
            ref={ekgCanvasRef}
            className="w-full h-[38px] md:h-[48px] lg:h-[62px] xl:h-[70px] block"
            aria-label="Gelombang EKG Lead II"
          />
        </div>
      </div>

      {/* SpO2 Plethysmograph Channel */}
      <div className="bg-[#061838]/70 border border-sky-400/35 p-0.5 lg:p-1 flex items-stretch gap-1 min-w-0">
        <div className="w-[62px] lg:w-[68px] bg-[#041322] border border-sky-400/30 px-1 py-0.5 flex flex-col justify-between shrink-0">
          <div className="flex items-center justify-between text-[7.5px] lg:text-[8.5px] font-bold tracking-wider text-sky-300 uppercase leading-none">
            <span>SpO₂</span>
            <span
              className={`w-1.5 h-1.5 rounded-full bg-sky-400 ${
                isScanning ? 'animate-pulse' : ''
              }`}
            />
          </div>
          <div className="flex items-baseline gap-0.5 font-mono tabular-nums">
            <span className="text-sm lg:text-lg font-bold leading-none text-[#38bdf8]">
              {liveSpo2}
            </span>
            <span className="text-[8px] lg:text-[9px] text-sky-200/85">%</span>
          </div>
          <div className="text-[7px] lg:text-[7.5px] font-mono text-sky-300/75 leading-none truncate">
            PI {perfusionIndex}%
          </div>
        </div>
        <div className="flex-1 min-w-0 border border-sky-400/25 bg-[#041322] overflow-hidden">
          <canvas
            ref={spo2CanvasRef}
            className="w-full h-[38px] md:h-[48px] lg:h-[62px] xl:h-[70px] block"
            aria-label="Gelombang SpO2 Plethysmograph"
          />
        </div>
      </div>
    </div>
  );
};

