import React, { useEffect, useRef } from 'react';
import { StatusLevel } from '../types/quantum';

interface ResonanceWaveCanvasProps {
  frequencyHz: number;
  status: StatusLevel;
  isScanning: boolean;
}

export const ResonanceWaveCanvas: React.FC<ResonanceWaveCanvasProps> = ({
  frequencyHz,
  status,
  isScanning,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let phase = 0;

    const strokeColor =
      status === 'peringatan'
        ? '#f87171'
        : status === 'perhatian'
        ? '#fbbf24'
        : '#38bdf8';

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 88;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Subtle calibration grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 28) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      // Secondary harmonic envelope
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const nx = (x / w) * Math.PI * 2;
        const amp = (isScanning ? 26 : 16) * Math.sin(nx * 0.5);
        const y = h / 2 + Math.sin(nx * (frequencyHz * 0.9) - phase * 1.4) * amp;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Primary resonance waveform
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const nx = (x / w) * Math.PI * 2;
        const envelope = Math.sin((x / w) * Math.PI);
        const wave =
          Math.sin(nx * frequencyHz + phase) * 0.65 +
          Math.sin(nx * frequencyHz * 2.1 - phase * 1.5) * 0.35;
        const y = h / 2 + wave * (isScanning ? 30 : 22) * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      phase += isScanning ? 0.14 : 0.05;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [frequencyHz, status, isScanning]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[88px] rounded-lg bg-[#051023] border border-sky-300/10"
      aria-label="Grafik gelombang frekuensi resonansi kuantum"
    />
  );
};
