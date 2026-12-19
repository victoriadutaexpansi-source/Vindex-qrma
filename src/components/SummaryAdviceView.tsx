import React, { useRef, useState } from 'react';
import { FileDown, Check, ArrowRight, HeartPulse, Apple, Sparkles, Stethoscope } from 'lucide-react';
import { KEY_HIGHLIGHT_IDS } from '../data/quantumData';
import { ScanRecord } from '../types/quantum';
import { exportScanReportPdf } from '../utils/exportPdfReport';
import { StatusIndicator } from './StatusIndicator';
import { OrganInspectorView } from './OrganInspectorView';

interface SummaryAdviceViewProps {
  scan: ScanRecord;
  selectedOrganId: string;
  onSelectOrgan: (organId: string) => void;
}

export const SummaryAdviceView: React.FC<SummaryAdviceViewProps> = ({
  scan,
  selectedOrganId,
  onSelectOrgan,
}) => {
  const inspectorRef = useRef<HTMLDivElement | null>(null);
  const [pdfNotice, setPdfNotice] = useState<string>('');

  const handleInspectOrgan = (organId: string) => {
    onSelectOrgan(organId);
    inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSavePdf = () => {
    const fileName = exportScanReportPdf(scan);
    setPdfNotice(`File tersimpan: ${fileName}`);
    window.setTimeout(() => setPdfNotice(''), 4000);
  };

  const highlightOrgans = KEY_HIGHLIGHT_IDS.map((id) =>
    scan.organs.find((o) => o.id === id)
  ).filter((o): o is NonNullable<typeof o> => Boolean(o));

  const deviatedOrgans = scan.organs.filter((o) => o.status !== 'normal');

  const bmi = scan.patient.weightKg / Math.pow(scan.patient.heightCm / 100, 2);
  const bmiLabel =
    bmi < 18.5
      ? 'Berat Kurang'
      : bmi < 25
      ? 'Berat Ideal'
      : bmi < 30
      ? 'Kelebihan Berat'
      : 'Obesitas';

  return (
    <div className="space-y-6">
      {/* Executive Patient Summary Strip with Company Identity */}
      <section className="print-surface bg-[#0a2147] border border-sky-300/15 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-300/15 pb-4 mb-5">
          <div>
            <div className="text-sm sm:text-base font-extrabold tracking-wide text-amber-300 uppercase">
              PT. VICTORIA DUTA EXPANSI
            </div>
            <div className="text-xs font-mono tabular-nums text-sky-200 mb-1">
              NIB : 2907240077019 · {scan.id} ·{' '}
              {new Date(scan.timestamp).toLocaleString('id-ID')}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Hasil Analisis & Saran Kesehatan Terpadu
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Pasien: <strong className="text-white">{scan.patient.name}</strong> ·{' '}
              {scan.patient.age} tahun · {scan.patient.gender} ·{' '}
              <span className="font-mono tabular-nums">
                {scan.patient.heightCm} cm / {scan.patient.weightKg} kg
              </span>{' '}
              · IMT <span className="font-mono tabular-nums">{bmi.toFixed(1)}</span> ({bmiLabel})
            </p>
          </div>

          <div className="no-print flex flex-col items-end gap-1.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSavePdf}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Simpan PDF</span>
              </button>
            </div>
            {pdfNotice && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                <Check className="w-3.5 h-3.5" />
                <span>{pdfNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* 4-column Key KPI Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <div className="text-xs text-slate-400">Indeks Kesehatan Total</div>
            <div className="text-3xl font-mono font-bold tabular-nums text-white mt-1">
              {scan.overallIndex}
              <span className="text-sm font-normal text-slate-400 ml-1">/100</span>
            </div>
            <div className="text-xs text-sky-300 mt-1">Rata-rata 30 organ tubuh</div>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <div className="text-xs text-slate-400">Organ Kondisi Normal</div>
            <div className="text-3xl font-mono font-bold tabular-nums text-emerald-400 mt-1">
              {scan.normalCount}
              <span className="text-sm font-normal text-slate-400 ml-1">/30</span>
            </div>
            <div className="text-xs text-slate-300 mt-1">● Keseimbangan optimal</div>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <div className="text-xs text-slate-400">Butuh Perhatian Ringan</div>
            <div className="text-3xl font-mono font-bold tabular-nums text-amber-400 mt-1">
              {scan.attentionCount}
              <span className="text-sm font-normal text-slate-400 ml-1">organ</span>
            </div>
            <div className="text-xs text-slate-300 mt-1">▲ Perlu koreksi pola hidup</div>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <div className="text-xs text-slate-400">Status Peringatan</div>
            <div className="text-3xl font-mono font-bold tabular-nums text-rose-400 mt-1">
              {scan.warningCount}
              <span className="text-sm font-normal text-slate-400 ml-1">organ</span>
            </div>
            <div className="text-xs text-slate-300 mt-1">✖ Prioritas tindak lanjut</div>
          </div>
        </div>
      </section>

      {/* 7 Core Highlights (Gula Darah, Kolesterol Total, Asam Urat, Tulang, Kalsium, Zinc, Vitamin) */}
      <section className="print-surface bg-[#0a2147] border border-sky-300/15 rounded-xl p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white">
              Panel Sorotan: Gula Darah, Kolesterol, Asam Urat, Vitamin, Kalsium, Zinc & Tulang
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Nilai biomarker inti hasil pemindaian resonansi magnetik kuantum ·{' '}
              {scan.integratedAdvice.priorityTitle}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto border border-sky-300/15 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#06142e] border-b border-sky-300/15 text-xs text-slate-300">
                <th className="py-2.5 px-3.5 font-semibold">Organ / Panel</th>
                <th className="py-2.5 px-3.5 font-semibold">Parameter & Saran Langsung</th>
                <th className="py-2.5 px-3.5 font-semibold text-right">Hasil</th>
                <th className="py-2.5 px-3.5 font-semibold text-right">Status</th>
                <th className="py-2.5 px-3.5 font-semibold text-right no-print">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-300/10 text-sm">
              {highlightOrgans.map((org) => {
                const mainParam = org.parameters[0];
                const adviceLine =
                  org.status === 'normal'
                    ? mainParam.clinicalNote
                    : org.recommendations[0];
                return (
                  <tr key={org.id} className="hover:bg-sky-400/5 transition-colors">
                    <td className="py-3 px-3.5 font-semibold text-white align-top">
                      {org.shortName}
                    </td>
                    <td className="py-3 px-3.5 align-top">
                      <div className="text-slate-200 font-medium">{mainParam.name}</div>
                      <div className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        Saran: {adviceLine}
                      </div>
                    </td>
                    <td className="py-3 px-3.5 text-right font-mono tabular-nums text-white whitespace-nowrap align-top">
                      {mainParam.measured.toFixed(mainParam.precision)}{' '}
                      <span className="text-xs text-slate-400">{mainParam.unit}</span>
                    </td>
                    <td className="py-3 px-3.5 text-right align-top">
                      <StatusIndicator status={org.status} />
                    </td>
                    <td className="py-3 px-3.5 text-right no-print align-top">
                      <button
                        type="button"
                        onClick={() => handleInspectOrgan(org.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                      >
                        <span>Buka</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Integrated Actionable Health Advice Grid */}
      <section className="print-surface bg-[#0a2147] border border-sky-300/15 rounded-xl p-6">
        <div className="border-b border-sky-300/15 pb-3 mb-5">
          <h3 className="text-lg font-bold text-white">
            Rencana Aksi & Saran Kesehatan Personalisasi
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Disusun otomatis berdasarkan {deviatedOrgans.length} organ yang mengalami deviasi dari rentang normal
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Apple className="w-4 h-4 text-emerald-400" />
              <span>Pola Makan & Pengaturan Gizi</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-200">
              {scan.integratedAdvice.dietaryPlan.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {String(i + 1).padStart(2, '0')}. {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <HeartPulse className="w-4 h-4 text-sky-400" />
              <span>Aktivitas Fisik & Gaya Hidup</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-200">
              {scan.integratedAdvice.lifestylePlan.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {String(i + 1).padStart(2, '0')}. {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Fokus Mikronutrien (Vitamin, Kalsium & Zinc)</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-200">
              {scan.integratedAdvice.micronutrientFocus.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {String(i + 1).padStart(2, '0')}. {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-white flex items-center gap-2 mb-3">
              <Stethoscope className="w-4 h-4 text-rose-400" />
              <span>Anjuran Evaluasi Klinis Lanjutan</span>
            </h4>
            <ul className="space-y-2 text-sm text-slate-200">
              {scan.integratedAdvice.medicalFollowUp.map((item, i) => (
                <li key={i} className="leading-relaxed">
                  {String(i + 1).padStart(2, '0')}. {item}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 mt-3 pt-2 border-t border-sky-300/10">
              Catatan: Hasil pemindaian kuantum bersifat skrining preventif dan tidak menggantikan diagnosis laboratorium klinis dokter.
            </p>
          </div>
        </div>
      </section>

      {/* Per-Organ Actionable Advice for Deviated Findings */}
      <section className="print-surface bg-[#0a2147] border border-sky-300/15 rounded-xl p-6">
        <div className="border-b border-sky-300/15 pb-3 mb-5">
          <h3 className="text-lg font-bold text-white">
            Saran Spesifik Per Organ Hasil Pemeriksaan
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            {deviatedOrgans.length > 0
              ? `Rincian temuan dan saran perbaikan untuk ${deviatedOrgans.length} organ yang perlu perhatian`
              : 'Seluruh 30 organ berada pada kondisi seimbang — berikut panduan pemeliharaan kesehatan rutin'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(deviatedOrgans.length > 0 ? deviatedOrgans : scan.organs.slice(0, 6)).map((org) => {
            const abnormalParams = org.parameters.filter((p) => p.status !== 'normal');
            return (
              <div
                key={org.id}
                className="bg-[#06142e] border border-sky-300/15 rounded-lg p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono text-sky-300">
                        Organ {String(org.index).padStart(2, '0')} · Skor {org.overallScore}/100
                      </span>
                      <h4 className="text-sm font-bold text-white">{org.name}</h4>
                    </div>
                    <StatusIndicator status={org.status} />
                  </div>

                  {abnormalParams.length > 0 && (
                    <div className="text-xs text-amber-200/90 space-y-1 border-t border-sky-300/10 pt-2">
                      {abnormalParams.map((p) => (
                        <div key={p.id}>
                          <span className="font-semibold">{p.name}:</span>{' '}
                          <span className="font-mono tabular-nums">
                            {p.measured.toFixed(p.precision)} {p.unit}
                          </span>{' '}
                          — {p.clinicalNote}
                        </div>
                      ))}
                    </div>
                  )}

                  <ul className="space-y-1 text-xs text-slate-200 leading-relaxed pt-1">
                    {org.recommendations.map((rec, idx) => (
                      <li key={idx}>
                        {String(idx + 1).padStart(2, '0')}. {rec}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-sky-300/10 text-xs">
                  <span className="text-emerald-300 truncate">
                    Pangan: {org.nutritionTips.join(', ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleInspectOrgan(org.id)}
                    className="no-print text-sky-300 hover:text-sky-200 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Rincian →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Embedded Full Organ & Biomarker Results */}
      <div ref={inspectorRef} className="no-print scroll-mt-20">
        <OrganInspectorView
          organs={scan.organs}
          selectedOrganId={selectedOrganId}
          onSelectOrgan={onSelectOrgan}
        />
      </div>
    </div>
  );
};
