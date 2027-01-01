import React, { useMemo, useState } from 'react';
import { Search, CheckCircle2, Utensils } from 'lucide-react';
import { BiomarkerParam, OrganCategory, OrganReport, StatusLevel } from '../types/quantum';
import { StatusIndicator } from './StatusIndicator';
import { ResonanceWaveCanvas } from './ResonanceWaveCanvas';

interface OrganInspectorViewProps {
  organs: OrganReport[];
  selectedOrganId: string;
  onSelectOrgan: (id: string) => void;
}

const CATEGORIES: ('Semua' | OrganCategory)[] = [
  'Semua',
  'Organ Vital',
  'Metabolisme & Darah',
  'Vitamin & Mineral',
  'Tulang & Sendi',
  'Sistem Lainnya',
];

function computeGaugePercent(param: BiomarkerParam): number {
  const span = param.maxNormal - param.minNormal;
  const lowBound = param.minNormal - span * 0.6;
  const highBound = param.maxNormal + span * 0.6;
  const pct = ((param.measured - lowBound) / (highBound - lowBound)) * 100;
  return Math.max(4, Math.min(96, pct));
}

export const OrganInspectorView: React.FC<OrganInspectorViewProps> = ({
  organs,
  selectedOrganId,
  onSelectOrgan,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Semua' | OrganCategory>('Semua');
  const [statusFilter, setStatusFilter] = useState<'semua' | StatusLevel>('semua');

  const filteredOrgans = useMemo(() => {
    const q = search.trim().toLowerCase();
    return organs.filter((org) => {
      if (categoryFilter !== 'Semua' && org.category !== categoryFilter) return false;
      if (statusFilter !== 'semua' && org.status !== statusFilter) return false;
      if (!q) return true;
      return (
        org.name.toLowerCase().includes(q) ||
        org.shortName.toLowerCase().includes(q) ||
        org.parameters.some((p) => p.name.toLowerCase().includes(q))
      );
    });
  }, [organs, search, categoryFilter, statusFilter]);

  const activeOrgan = organs.find((o) => o.id === selectedOrganId) || filteredOrgans[0] || organs[0];

  return (
    <div className="h-full min-h-0 grid grid-cols-12 gap-2.5 sm:gap-4 items-stretch overflow-hidden">
      {/* Left Column: 30-Organ Selector & Filter List */}
      <aside className="col-span-5 min-h-0 h-full bg-[#0a2147] border border-sky-300/15 rounded-xl p-2.5 sm:p-4 flex flex-col gap-2 overflow-hidden">
        <div className="flex items-baseline justify-between gap-2 border-b border-sky-300/15 pb-1.5 shrink-0">
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-bold text-white truncate">Daftar 30 Organ</h2>
            <p className="text-[10px] text-slate-300 truncate hidden sm:block">
              Pilih organ untuk melihat parameter resonansi
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-sky-300 whitespace-nowrap shrink-0">
            {filteredOrgans.length} / {organs.length}
          </span>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari organ, gula darah, kolesterol, zinc, tulang..."
            className="w-full bg-[#06142e] border border-sky-300/20 rounded-lg pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400"
          />
        </div>

        {/* Interactive Filter Segmented Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-sky-500 text-slate-950 font-semibold'
                  : 'bg-[#071836] text-slate-300 hover:text-white border border-sky-300/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-[#06142e] p-1 rounded-lg border border-sky-300/10">
          {(
            [
              { id: 'semua', label: 'Semua Status' },
              { id: 'normal', label: 'Normal' },
              { id: 'perhatian', label: 'Perhatian' },
              { id: 'peringatan', label: 'Peringatan' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`flex-1 px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-[#0f2f63] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {/* Organ List */}
        <div className="flex-1 min-h-0 overflow-y-auto pr-1 divide-y divide-sky-300/10">
          {filteredOrgans.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-400">
              Tidak ada organ yang cocok dengan filter pencarian.
            </div>
          ) : (
            filteredOrgans.map((org) => {
              const isSelected = org.id === activeOrgan.id;
              return (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => onSelectOrgan(org.id)}
                  className={`w-full text-left px-3 py-3 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-500/15 text-white'
                      : 'hover:bg-sky-400/5 text-slate-200'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono tabular-nums text-sky-300 w-6 shrink-0">
                        {String(org.index).padStart(2, '0')}.
                      </span>
                      <span className="text-sm font-semibold truncate">{org.name}</span>
                    </div>
                    <div className="pl-8 text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                      <span>{org.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{org.parameters.length} parameter</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <StatusIndicator status={org.status} />
                    <span className="text-xs font-mono tabular-nums text-slate-300">
                      {org.overallScore}/100
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Column: Detailed Clinical Biomarker Table & Advice */}
      <section className="col-span-7 min-h-0 h-full overflow-y-auto bg-[#0a2147] border border-sky-300/15 rounded-xl p-3 sm:p-5 flex flex-col gap-3 sm:gap-4">
        {/* Organ Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sky-300/15 pb-4">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 text-xs text-sky-300 font-mono mb-1">
              <span>Organ {String(activeOrgan.index).padStart(2, '0')} dari 30</span>
              <span aria-hidden="true">·</span>
              <span>{activeOrgan.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeOrgan.resonanceFreqHz.toFixed(2)} Hz</span>
            </div>
            <h2 className="text-2xl font-bold text-white leading-tight">{activeOrgan.name}</h2>
            <p className="text-sm text-slate-300 mt-2 leading-relaxed">{activeOrgan.summary}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5 bg-[#06142e] border border-sky-300/15 rounded-lg px-4 py-3 shrink-0">
            <span className="text-xs text-slate-400">Indeks Resonansi</span>
            <div className="text-3xl font-mono font-bold tabular-nums text-white">
              {activeOrgan.overallScore}
              <span className="text-sm font-normal text-slate-400 ml-1">/100</span>
            </div>
            <StatusIndicator status={activeOrgan.status} size="md" />
          </div>
        </div>

        {/* Live Waveform Strip */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Spektrum Gelombang Resonansi Magnetik</span>
            <span className="font-mono tabular-nums text-sky-300">
              Harmonik {activeOrgan.resonanceFreqHz.toFixed(2)} Hz
            </span>
          </div>
          <ResonanceWaveCanvas
            frequencyHz={activeOrgan.resonanceFreqHz}
            status={activeOrgan.status}
            isScanning={false}
          />
        </div>

        {/* Biomarker Data Table */}
        <div>
          <h3 className="text-sm font-semibold text-white mb-3">
            Rincian Pengukuran Biomarker
          </h3>
          <div className="overflow-x-auto border border-sky-300/15 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#06142e] border-b border-sky-300/15 text-xs text-slate-300">
                  <th className="py-2.5 px-3.5 font-semibold">Parameter Uji</th>
                  <th className="py-2.5 px-3.5 font-semibold text-right">Rentang Normal</th>
                  <th className="py-2.5 px-3.5 font-semibold text-right">Hasil Terukur</th>
                  <th className="py-2.5 px-3.5 font-semibold">Posisi Skala</th>
                  <th className="py-2.5 px-3.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-300/10 text-sm">
                {activeOrgan.parameters.map((param) => {
                  const pct = computeGaugePercent(param);
                  const markerColor =
                    param.status === 'peringatan'
                      ? 'bg-rose-400'
                      : param.status === 'perhatian'
                      ? 'bg-amber-400'
                      : 'bg-emerald-400';

                  return (
                    <tr key={param.id} className="hover:bg-sky-400/5 transition-colors">
                      <td className="py-3 px-3.5">
                        <div className="font-medium text-white">{param.name}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{param.clinicalNote}</div>
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono tabular-nums text-xs text-slate-300 whitespace-nowrap">
                        {param.minNormal.toFixed(param.precision)} – {param.maxNormal.toFixed(param.precision)}{' '}
                        <span className="text-slate-400">{param.unit}</span>
                      </td>
                      <td className="py-3 px-3.5 text-right font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                        {param.measured.toFixed(param.precision)}{' '}
                        <span className="text-xs font-normal text-slate-400">{param.unit}</span>
                      </td>
                      <td className="py-3 px-3.5 w-32">
                        <div className="relative h-2 bg-slate-800 rounded-full overflow-hidden">
                          {/* Normal zone highlight (27.3% to 72.7% in +-0.6 span scale) */}
                          <div
                            className="absolute top-0 bottom-0 bg-emerald-500/25"
                            style={{ left: '27.3%', width: '45.4%' }}
                          />
                          <div
                            className={`absolute top-0 bottom-0 w-2 rounded-full -translate-x-1/2 ${markerColor}`}
                            style={{ left: `${pct}%` }}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <StatusIndicator status={param.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Organ-Specific Actionable Advice & Nutrition */}
        <div className="pt-3 border-t border-sky-300/15 space-y-4">
          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-white mb-1.5">
              Kesimpulan & Saran Hasil Pemeriksaan ({activeOrgan.shortName})
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {activeOrgan.status === 'normal'
                ? `Seluruh parameter ${activeOrgan.shortName} berada dalam rentang normal. Pertahankan pola makan bergizi seimbang, hidrasi cukup, dan aktivitas fisik teratur.`
                : `Terdeteksi ${
                    activeOrgan.parameters.filter((p) => p.status !== 'normal').length
                  } parameter di luar rentang ideal (${activeOrgan.parameters
                    .filter((p) => p.status !== 'normal')
                    .map((p) => p.name)
                    .join(', ')}). Ikuti saran kesehatan dan penyesuaian nutrisi di bawah ini untuk memulihkan keseimbangan.`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Saran Kesehatan & Kebiasaan</span>
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-200">
                {activeOrgan.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="font-mono text-xs text-sky-400 mt-1 shrink-0">
                      {String(i + 1).padStart(2, '0')}.
                    </span>
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
                <Utensils className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Anjuran Pangan & Nutrisi Alami</span>
              </h3>
              <ul className="space-y-2 text-sm text-slate-200">
                {activeOrgan.nutritionTips.map((tip, i) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <span className="text-emerald-400 text-xs" aria-hidden="true">●</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
