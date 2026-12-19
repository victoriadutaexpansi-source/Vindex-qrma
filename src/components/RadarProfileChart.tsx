import React from 'react';
import { OrganReport } from '../types/quantum';

interface RadarProfileChartProps {
  organs: OrganReport[];
  onSelectOrgan: (id: string) => void;
}

const RADAR_IDS = [
  'gula_darah',
  'kolesterol_total',
  'asam_urat',
  'kepadatan_tulang',
  'kalsium_magnesium',
  'zinc_trace',
  'vitamin',
];

export const RadarProfileChart: React.FC<RadarProfileChartProps> = ({ organs, onSelectOrgan }) => {
  const axes = RADAR_IDS.map((id) => organs.find((o) => o.id === id)).filter(
    (o): o is OrganReport => Boolean(o)
  );

  const cx = 170;
  const cy = 155;
  const maxR = 104;
  const n = axes.length;

  const getPoint = (idx: number, ratio: number) => {
    const angle = (Math.PI * 2 * idx) / n - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
      angle,
    };
  };

  const rings = [0.25, 0.5, 0.75, 1];
  const dataPoints = axes.map((org, idx) => getPoint(idx, org.overallScore / 100));
  const polygonPoints = dataPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="w-full flex flex-col items-center">
      <svg
        viewBox="0 0 340 315"
        className="w-full max-w-[360px] h-auto select-none"
        role="img"
        aria-label="Grafik radar 7 parameter kunci kesehatan"
      >
        {/* Polygonal grid rings */}
        {rings.map((r) => {
          const pts = axes
            .map((_, idx) => {
              const p = getPoint(idx, r);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={r}
              points={pts}
              fill="none"
              stroke="rgba(148, 163, 184, 0.18)"
              strokeWidth="1"
            />
          );
        })}

        {/* Radial spokes */}
        {axes.map((org, idx) => {
          const outer = getPoint(idx, 1);
          return (
            <line
              key={org.id}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(148, 163, 184, 0.2)"
              strokeWidth="1"
            />
          );
        })}

        {/* Filled resonance area */}
        <polygon
          points={polygonPoints}
          fill="rgba(56, 189, 248, 0.22)"
          stroke="#38bdf8"
          strokeWidth="2"
        />

        {/* Vertex dots & labels */}
        {axes.map((org, idx) => {
          const pt = dataPoints[idx];
          const labelPt = getPoint(idx, 1.24);
          const color =
            org.status === 'peringatan'
              ? '#f87171'
              : org.status === 'perhatian'
              ? '#fbbf24'
              : '#34d399';
          const anchor =
            Math.abs(labelPt.x - cx) < 15
              ? 'middle'
              : labelPt.x > cx
              ? 'start'
              : 'end';

          return (
            <g
              key={org.id}
              onClick={() => onSelectOrgan(org.id)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r="4.5" fill={color} stroke="#071836" strokeWidth="1.5" />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor={anchor}
                dominantBaseline="middle"
                className="fill-slate-300 hover:fill-sky-300 text-[10px] font-mono transition-colors"
              >
                {org.shortName} ({org.overallScore})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
