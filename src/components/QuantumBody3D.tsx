import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { OrganReport } from '../types/quantum';
import { getOrganVisualMapping } from '../utils/organFrameMap';

interface QuantumBody3DProps {
  organs: OrganReport[];
  selectedOrganId: string;
  onSelectOrgan: (organId: string) => void;
  isScanning: boolean;
  scanProgress: number; // 0 to 100
}

const RIGHT_BODY_VIDEO_SRC =
  '/assets/aistudio/gemini_generated_video_e7c2629c_a8f0395b_a8f0395b.mp4';

function getOrganVerticalPct(organ: OrganReport): number {
  const mapping = getOrganVisualMapping(organ.id);
  return Math.max(8, Math.min(86, mapping.bodyRect.y));
}

export const QuantumBody3D: React.FC<QuantumBody3DProps> = ({
  organs,
  selectedOrganId,
  isScanning,
  scanProgress,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isRotating, setIsRotating] = useState<boolean>(true);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (isRotating) {
      vid.play().catch(() => {
        // Ignore autoplay promise rejection
      });
    } else {
      vid.pause();
    }
  }, [isRotating]);

  const selectedOrgan = organs.find((o) => o.id === selectedOrganId) || organs[0];

  let laserTopPct = 76;
  if (isScanning) {
    const wave = 0.5 - 0.5 * Math.cos((scanProgress / 100) * Math.PI * 2);
    laserTopPct = 10 + wave * 76;
  } else {
    laserTopPct = getOrganVerticalPct(selectedOrgan);
  }

  return (
    <div className="relative w-full h-[calc(100vh-175px)] min-h-[340px] lg:min-h-[430px] max-h-[640px] flex flex-col select-none">
      <div className="relative flex-1 w-full h-full flex items-center justify-center overflow-hidden">
        {/* Soft Luminous Blue Halo Backdrop */}
        <div
          className="pointer-events-none absolute inset-2 rounded-full"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(186, 230, 253, 0.58) 0%, rgba(56, 189, 248, 0.32) 36%, rgba(14, 116, 224, 0.14) 64%, rgba(7, 87, 201, 0) 80%)',
          }}
        />

        {/* L-Shaped Coordinate Calibration Axis */}
        <div className="pointer-events-none absolute left-1 top-3 bottom-5 w-3 border-l border-sky-200/45 flex flex-col justify-between py-2 z-10">
          {Array.from({ length: 18 }).map((_, i) => (
            <div
              key={i}
              className={`h-[1px] bg-sky-200/45 ${i % 3 === 0 ? 'w-2.5' : 'w-1.5'}`}
            />
          ))}
        </div>

        <div className="pointer-events-none absolute left-1 right-4 bottom-4 h-3 border-b border-sky-200/45 flex items-end justify-between px-2 z-10">
          {Array.from({ length: 16 }).map((_, i) => (
            <div
              key={i}
              className={`w-[1px] bg-sky-200/45 ${i % 3 === 0 ? 'h-2.5' : 'h-1.5'}`}
            />
          ))}
        </div>

        {/* Contact Shadow Grounding under Feet */}
        <div
          className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 w-52 h-6 rounded-full opacity-65"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(2, 16, 48, 0.85) 0%, rgba(2, 16, 48, 0) 75%)',
          }}
        />

        {/* Rotating Anatomical Body Video (Full body head-to-toe visible) */}
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            src={RIGHT_BODY_VIDEO_SRC}
            autoPlay
            loop
            muted
            playsInline
            aria-label="Model anatomi tubuh manusia 3D berputar"
            className="h-[92%] w-auto max-w-none mix-blend-screen brightness-125 contrast-110 pointer-events-none"
          />

          {/* Glowing Cyan Horizontal Laser Scan Beam */}
          <div
            className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-[78%] transition-[top] duration-150 ease-out z-20"
            style={{ top: `${laserTopPct}%` }}
          >
            <div className="h-[3px] w-full rounded-full bg-cyan-200 shadow-[0_0_16px_4px_rgba(56,189,248,0.85)]" />
            <div className="h-5 -mt-2.5 w-full bg-gradient-to-b from-transparent via-cyan-300/25 to-transparent" />
          </div>
        </div>

        {/* Subtle Top-Right Active Organ Readout */}
        <div className="pointer-events-none absolute top-2 right-2 text-right bg-[#083884]/85 border border-sky-200/30 rounded px-2.5 py-1.5 z-30">
          <div className="text-[11px] font-mono text-sky-200">
            {isScanning ? 'MEMINDAI · ' : ''}
            {selectedOrgan.index}. {selectedOrgan.shortName}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-white">
            {selectedOrgan.resonanceFreqHz.toFixed(2)} Hz · {selectedOrgan.overallScore}/100
          </div>
        </div>

        {/* Compact Rotation Play/Pause Control */}
        <div className="absolute bottom-6 right-3 flex items-center z-30">
          <button
            type="button"
            onClick={() => setIsRotating((r) => !r)}
            title={isRotating ? 'Jeda rotasi tubuh' : 'Putar rotasi tubuh'}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#083884]/90 border border-sky-200/30 text-[11px] font-medium text-sky-100 hover:bg-[#0d4eb2] transition-colors cursor-pointer"
          >
            {isRotating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isRotating ? 'Jeda' : 'Putar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
