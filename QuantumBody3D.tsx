import React, { useEffect, useMemo, useState } from 'react';
import { Gender, OrganReport } from '../types/quantum';
import { getOrganVisualMapping } from '../utils/organFrameMap';
import userBodyPng from '../assets/images/body_user_model_clean.png';
import femaleBodyPng from '../assets/images/body_female_model_clean.png';
import transparentOrgansPng from '../assets/images/body_static_transparent_clean.png';

interface QuantumBody3DProps {
  organs: OrganReport[];
  selectedOrganId: string;
  onSelectOrgan: (organId: string) => void;
  isScanning: boolean;
  scanProgress: number; // 0 to 100
  gender?: Gender;
}

interface TelemetryReadout {
  key: string;
  label: string;
  value: string;
  isAlert: boolean;
}

const MEDICAL_CODES = [
  'BIO-RES',
  'FREQ-HZ',
  'NEURO-V',
  'HEM-IDX',
  'O2-SAT',
  'HRV-MS',
  'pH-TIS',
  'MET-IDX',
  'ION-CA2+',
  'ION-MG2+',
  'TRACE-ZN',
  'COQ10',
  'VASC-KPA',
  'BMD-G',
  'HBA1C',
  'PURIN',
  'ENZYM',
  'MICRO-C',
];

function getOrganVerticalPct(organ: OrganReport): number {
  const mapping = getOrganVisualMapping(organ.id);
  return Math.max(8, Math.min(88, mapping.bodyRect.y));
}

export const QuantumBody3D: React.FC<QuantumBody3DProps> = ({
  organs,
  selectedOrganId,
  isScanning,
  scanProgress,
  gender = 'Laki-laki',
}) => {
  const selectedOrgan = organs.find((o) => o.id === selectedOrganId) || organs[0];
  const mapping = getOrganVisualMapping(selectedOrgan.id);
  const activeBodyPng = gender === 'Perempuan' ? femaleBodyPng : userBodyPng;

  // Step counter ticking every 450ms while scanning so medical terms/numbers appear one by one
  const [revealStep, setRevealStep] = useState<number>(0);

  useEffect(() => {
    if (!isScanning) {
      setRevealStep(0);
      return;
    }
    setRevealStep(1);
    const id = window.setInterval(() => {
      setRevealStep((prev) => prev + 1);
    }, 450);
    return () => window.clearInterval(id);
  }, [isScanning]);

  // Build alternating clinical terminology & numeric telemetry pool for left & right sides
  const readoutPool = useMemo<TelemetryReadout[]>(() => {
    const items: TelemetryReadout[] = [];
    selectedOrgan.parameters.forEach((p, idx) => {
      const shortLabel =
        p.name.length > 15
          ? MEDICAL_CODES[(selectedOrgan.index + idx) % MEDICAL_CODES.length]
          : p.name;
      items.push({
        key: `${selectedOrgan.id}-${p.id}-${idx}`,
        label: shortLabel.toUpperCase(),
        value: `${p.measured.toFixed(p.precision)} ${p.unit}`,
        isAlert: p.status !== 'normal',
      });
    });

    const extra: TelemetryReadout[] = [
      {
        key: `${selectedOrgan.id}-freq`,
        label: 'RESONANSI',
        value: `${selectedOrgan.resonanceFreqHz.toFixed(2)} Hz`,
        isAlert: false,
      },
      {
        key: `${selectedOrgan.id}-score`,
        label: 'INDEKS',
        value: `${selectedOrgan.overallScore}/100`,
        isAlert: selectedOrgan.status !== 'normal',
      },
      {
        key: `${selectedOrgan.id}-code`,
        label: MEDICAL_CODES[selectedOrgan.index % MEDICAL_CODES.length],
        value: `${(1.12 + (selectedOrgan.index % 7) * 0.34).toFixed(2)} mV`,
        isAlert: false,
      },
      {
        key: `${selectedOrgan.id}-pha`,
        label: 'PHASE-Δ',
        value: `${(0.18 + (selectedOrgan.overallScore % 19) * 0.04).toFixed(2)} rad`,
        isAlert: selectedOrgan.status === 'peringatan',
      },
      {
        key: `${selectedOrgan.id}-amp`,
        label: 'AMPLITUDO',
        value: `${(42 + (selectedOrgan.overallScore % 45)).toFixed(0)} μT`,
        isAlert: false,
      },
      {
        key: `${selectedOrgan.id}-spo`,
        label: 'SpO₂ / PI',
        value: `${selectedOrgan.status === 'normal' ? 98 : 96}% · 3.4`,
        isAlert: false,
      },
    ];

    return [...items, ...extra];
  }, [selectedOrgan]);

  const slotPositions = [18, 36, 54, 72];
  const visibleTotal = isScanning ? Math.min(8, revealStep) : 0;

  const leftItems = useMemo(() => {
    if (!isScanning || visibleTotal === 0) return [];
    const arr: Array<{ slotIdx: number; item: TelemetryReadout; seqKey: string }> = [];
    for (let s = 0; s < 4; s++) {
      if (visibleTotal >= s * 2 + 1) {
        const poolIdx =
          (Math.floor(Math.max(0, revealStep - 1) / 8) * 4 + s * 2) % readoutPool.length;
        arr.push({
          slotIdx: s,
          item: readoutPool[poolIdx],
          seqKey: `L-${s}-${poolIdx}-${selectedOrgan.id}`,
        });
      }
    }
    return arr;
  }, [isScanning, visibleTotal, revealStep, readoutPool, selectedOrgan.id]);

  const rightItems = useMemo(() => {
    if (!isScanning || visibleTotal === 0) return [];
    const arr: Array<{ slotIdx: number; item: TelemetryReadout; seqKey: string }> = [];
    for (let s = 0; s < 4; s++) {
      if (visibleTotal >= s * 2 + 2) {
        const poolIdx =
          (Math.floor(Math.max(0, revealStep - 1) / 8) * 4 + s * 2 + 1) % readoutPool.length;
        arr.push({
          slotIdx: s,
          item: readoutPool[poolIdx],
          seqKey: `R-${s}-${poolIdx}-${selectedOrgan.id}`,
        });
      }
    }
    return arr;
  }, [isScanning, visibleTotal, revealStep, readoutPool, selectedOrgan.id]);

  let laserTopPct = 50;
  if (isScanning) {
    const wave = 0.5 - 0.5 * Math.cos((scanProgress / 100) * Math.PI * 2);
    laserTopPct = 8 + wave * 84;
  } else {
    laserTopPct = getOrganVerticalPct(selectedOrgan);
  }

  // Bilateral targets aligned to the tightly trimmed 362x1031 human body cutout
  const bodyTargets =
    mapping.shapeKind === 'lungs'
      ? [
          { x: 36.9, y: 25.6, w: 25.1, h: 13.4 },
          { x: 63.1, y: 25.6, w: 25.1, h: 13.4 },
        ]
      : mapping.shapeKind === 'kidneys'
      ? [
          { x: 38.1, y: 35.7, w: 15.5, h: 7.3 },
          { x: 61.9, y: 35.7, w: 15.5, h: 7.3 },
        ]
      : mapping.shapeKind === 'eyes'
      ? [
          { x: 44.0, y: 7.2, w: 9.1, h: 3.1 },
          { x: 56.0, y: 7.2, w: 9.1, h: 3.1 },
        ]
      : mapping.shapeKind === 'joints'
      ? [
          { x: 34.5, y: 72.5, w: 17.9, h: 8.9 },
          { x: 65.5, y: 72.5, w: 17.9, h: 8.9 },
        ]
      : [mapping.bodyRect];

  // Radial torso mask isolating internal organs inside the ribcage & abdomen of the 362x1031 cutout
  const internalOrgansMask =
    'radial-gradient(ellipse 26% 22% at 50% 35%, rgba(0,0,0,1) 50%, rgba(0,0,0,0.45) 78%, rgba(0,0,0,0) 100%)';

  return (
    <div className="relative w-full h-full min-h-0 flex-1 flex flex-col select-none overflow-hidden bg-transparent">
      {/* Top Active Organ Readout Strip — placed above the body stage so it never covers head or shoulders */}
      <div className="shrink-0 flex items-center justify-end px-2 pt-0.5 pb-1 z-20">
        <div className="text-right bg-[#083884]/80 border border-sky-200/30 rounded px-2 py-0.5">
          <div className="text-[9px] sm:text-[10px] font-mono text-sky-200 leading-tight whitespace-nowrap">
            {isScanning ? 'MEMINDAI · ' : ''}
            {selectedOrgan.index}. {selectedOrgan.shortName}
          </div>
          <div className="text-[9px] sm:text-[10px] font-mono tabular-nums text-white leading-tight whitespace-nowrap">
            {selectedOrgan.resonanceFreqHz.toFixed(2)} Hz · {selectedOrgan.overallScore}/100
          </div>
        </div>
      </div>

      {/* Main 3-Lane Stage: Left Readouts | Human Body Silhouette | Right Readouts (zero overlap) */}
      <div className="relative flex-1 min-h-0 w-full flex items-stretch justify-center gap-1 sm:gap-2 pl-4 pr-2 pb-4 overflow-hidden bg-transparent">
        {/* L-Shaped Coordinate Calibration Axis */}
        <div className="pointer-events-none absolute left-1 top-1 bottom-4 w-3 border-l border-sky-200/35 flex flex-col justify-between py-2 z-0">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className={`h-[1px] bg-sky-200/35 ${i % 3 === 0 ? 'w-2.5' : 'w-1.5'}`}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute left-1 right-2 bottom-1.5 h-3 border-b border-sky-200/35 flex items-end justify-between px-2 z-0">
          {Array.from({ length: 14 }).map((_, i) => (
            <div
              key={i}
              className={`w-[1px] bg-sky-200/35 ${i % 3 === 0 ? 'h-2.5' : 'h-1.5'}`}
            />
          ))}
        </div>

        {/* Dedicated Left-Side Telemetry Lane (never overlaps body) */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden z-20 pointer-events-none">
          {isScanning &&
            leftItems.map(({ slotIdx, item, seqKey }) => (
              <div
                key={seqKey}
                className="absolute inset-x-0 medical-readout-left"
                style={{ top: `${slotPositions[slotIdx]}%` }}
              >
                <div className="flex items-center gap-1 text-[8px] sm:text-[9px] lg:text-[10px] font-mono tracking-wide leading-none text-white/95 drop-shadow-[0_1px_3px_rgba(3,20,60,0.9)]">
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.isAlert ? 'bg-orange-400 animate-pulse' : 'bg-cyan-300'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
                <div
                  className={`mt-0.5 pl-2.5 text-[9.5px] sm:text-[11px] lg:text-xs font-mono font-bold tabular-nums leading-none truncate drop-shadow-[0_1px_4px_rgba(3,20,60,0.95)] ${
                    item.isAlert ? 'text-orange-300' : 'text-cyan-200'
                  }`}
                >
                  {item.value}
                </div>
              </div>
            ))}
        </div>

        {/* Center Human Body Lane (trimmed 362x1031 cutout — zero text rendered inside) */}
        <div className="relative h-full shrink-0 aspect-[362/1031] max-w-[44%] flex items-center justify-center bg-transparent z-10">
          {/* Layer 1: Sculpted human body cutout floating transparently over app cobalt theme */}
          <img
            src={activeBodyPng}
            alt={
              gender === 'Perempuan'
                ? 'Model tubuh manusia perempuan statis'
                : 'Model tubuh manusia laki-laki statis'
            }
            referrerPolicy="no-referrer"
            className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-all duration-500 ${
              isScanning
                ? 'opacity-72 brightness-95 contrast-105'
                : 'opacity-98 brightness-100 contrast-105'
            }`}
          />

          {/* Layer 2: Semi-transparent orange-red blinking internal organs revealed inside the torso while scanning */}
          {isScanning && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{
                maskImage: internalOrgansMask,
                WebkitMaskImage: internalOrgansMask,
              }}
            >
              <img
                src={transparentOrgansPng}
                alt=""
                referrerPolicy="no-referrer"
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[51.5%] h-[104%] w-auto max-w-none object-contain organ-torso-red-glow"
              />
            </div>
          )}

          {/* Layer 3: Vivid orange-red blinking pulse centered on the active scanned organ(s) */}
          {isScanning &&
            bodyTargets.map((target, idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full organ-orange-red-blink mix-blend-screen z-10"
                style={{
                  left: `${target.x}%`,
                  top: `${Math.max(6, Math.min(88, target.y))}%`,
                  width: `${Math.max(22, target.w * 1.15)}%`,
                  height: `${Math.max(6.5, target.h * 1.35)}%`,
                  background:
                    'radial-gradient(ellipse at center, rgba(255,140,40,0.96) 0%, rgba(255,69,34,0.85) 38%, rgba(220,38,38,0.44) 66%, rgba(220,38,38,0) 88%)',
                  boxShadow: '0 0 18px 4px rgba(255, 82, 32, 0.35)',
                }}
              />
            ))}

          {/* Glowing Cyan Horizontal Laser Scan Beam */}
          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[112%] transition-[top] duration-150 ease-out z-20"
            style={{ top: `${laserTopPct}%` }}
          >
            <div className="h-[3px] w-full rounded-full bg-cyan-200 shadow-[0_0_16px_4px_rgba(56,189,248,0.85)]" />
            <div className="h-6 -mt-3 w-full bg-gradient-to-b from-transparent via-cyan-300/30 to-transparent" />
          </div>
        </div>

        {/* Dedicated Right-Side Telemetry Lane (never overlaps body) */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden z-20 pointer-events-none">
          {isScanning &&
            rightItems.map(({ slotIdx, item, seqKey }) => (
              <div
                key={seqKey}
                className="absolute inset-x-0 text-right medical-readout-right"
                style={{ top: `${slotPositions[slotIdx]}%` }}
              >
                <div className="flex items-center justify-end gap-1 text-[8px] sm:text-[9px] lg:text-[10px] font-mono tracking-wide leading-none text-white/95 drop-shadow-[0_1px_3px_rgba(3,20,60,0.9)]">
                  <span className="truncate">{item.label}</span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                      item.isAlert ? 'bg-orange-400 animate-pulse' : 'bg-cyan-300'
                    }`}
                  />
                </div>
                <div
                  className={`mt-0.5 pr-2.5 text-[9.5px] sm:text-[11px] lg:text-xs font-mono font-bold tabular-nums leading-none truncate drop-shadow-[0_1px_4px_rgba(3,20,60,0.95)] ${
                    item.isAlert ? 'text-orange-300' : 'text-cyan-200'
                  }`}
                >
                  {item.value}
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};
