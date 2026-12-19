import React, { useEffect, useRef } from 'react';
import { QrmaUsbState } from '../services/qrmaUsbDevice';
import { OrganReport } from '../types/quantum';
import {
  ORGAN_VIDEO_SRC,
  getOrganVisualMapping,
  getZoomedOrganMask,
  useOrganVideoFrames,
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

/* 5. Real-Time Anatomical Organ Viewport synced to the scanned organ (natural tissue beat, zero red paint) */
export const OrganXrayViewport: React.FC<{
  organ: OrganReport;
  isScanning: boolean;
  scanProgress: number;
}> = ({ organ, isScanning, scanProgress }) => {
  const frames = useOrganVideoFrames();
  const mapping = getOrganVisualMapping(organ.id);
  const mask = getZoomedOrganMask(mapping.shapeKind);
  const pulseTargets = mask.targets ?? [mask];
  const frameSrc = frames[mapping.shot];
  const sweepY = isScanning
    ? mapping.shapeKind === 'eyes'
      ? 37.5 + Math.sin(scanProgress * 0.7) * 4
      : (scanProgress * 2.3) % 100
    : mask.cy;

  return (
    <div className="relative w-full h-full min-h-[195px] bg-[#061838] border border-sky-200/45 overflow-hidden">
      {/* Centered 1:1 square stage matching the 512x512 anatomical frame coordinates */}
      {frameSrc ? (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full min-h-full aspect-square pointer-events-none">
          <img
            src={frameSrc}
            alt={`Anatomi ${organ.name}`}
            className="absolute inset-0 w-full h-full object-cover brightness-100 contrast-105"
          />

          {/* Localized Organ Layer(s): only the scanned organ area(s) beat/pulse during scanning */}
          {isScanning &&
            pulseTargets.map((target, idx) => {
              const maskGradient = `radial-gradient(ellipse ${target.rx * 1.45}% ${target.ry * 1.45}% at ${target.cx}% ${target.cy}%, rgba(0,0,0,1) 45%, rgba(0,0,0,0) 78%)`;
              return (
                <React.Fragment key={idx}>
                  <img
                    src={frameSrc}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover organ-natural-beat"
                    style={{
                      transformOrigin: `${target.cx}% ${target.cy}%`,
                      maskImage: maskGradient,
                      WebkitMaskImage: maskGradient,
                    }}
                  />
                  {mapping.shapeKind === 'eyes' && (
                    <div
                      aria-hidden="true"
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/80 shadow-[0_0_12px_rgba(56,189,248,0.85)] organ-natural-beat"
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

          {/* Sweeping Cyan Scanner Beam aligned 1:1 with frame coordinates */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 z-10 w-full h-full pointer-events-none"
          >
            <g transform={`translate(0, ${sweepY})`}>
              <line x1="0" y1="0" x2="100" y2="0" stroke="#7dd3fc" strokeWidth="1.2" opacity="0.9" />
              <rect x="0" y="-2.2" width="100" height="4.4" fill="#38bdf8" opacity="0.18" />
            </g>
          </svg>
        </div>
      ) : (
        <video
          src={ORGAN_VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
        />
      )}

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
    <div className="bg-[#0e57bd]/80 border border-sky-200/40 p-2.5 flex flex-col gap-2">
      <div className="bg-[#d6e4f7] text-[#072654] text-[10px] font-bold tracking-wide text-center py-0.5 uppercase">
        TEST ITEM INDICATOR
      </div>
      <div className="grid grid-cols-7 gap-1.5 h-[108px] px-1">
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
    <div className="bg-[#0e57bd]/80 border border-sky-200/40 p-2.5 flex flex-col gap-2">
      <div className="bg-[#d6e4f7] text-[#072654] text-[9.5px] font-bold tracking-wide text-center py-0.5 uppercase leading-tight">
        HUMAN MAGNETIC FIELD INFORMATION WAVES
      </div>
      <div className="flex items-center justify-center py-1">
        <svg viewBox="0 0 180 96" className="w-full max-w-[175px] h-auto">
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
