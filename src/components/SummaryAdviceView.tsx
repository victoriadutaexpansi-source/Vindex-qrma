import React, { useMemo, useRef, useState } from 'react';
import {
  FileDown,
  Check,
  ArrowRight,
  HeartPulse,
  Apple,
  Sparkles,
  Stethoscope,
  Activity,
  Bone,
  Flame,
  AlertTriangle,
} from 'lucide-react';
import { KEY_HIGHLIGHT_IDS } from '../data/quantumData';
import { ScanRecord } from '../types/quantum';
import {
  ComplaintCategoryId,
  summarizeComplaintCategories,
} from '../utils/complaintCategories';
import { exportScanReportPdf } from '../utils/exportPdfReport';
import { StatusIndicator } from './StatusIndicator';
import { OrganInspectorView } from './OrganInspectorView';

interface SummaryAdviceViewProps {
  scan: ScanRecord;
  selectedOrganId: string;
  onSelectOrgan: (organId: string) => void;
}

type SectionKey = 'summary' | 'highlights' | 'advice' | 'organs';

const CATEGORY_META: Record<
  ComplaintCategoryId,
  {
    icon: React.ComponentType<{ className?: string }>;
    accentText: string;
    barClass: string;
    borderClass: string;
  }
> = {
  peredaran_darah: {
    icon: Activity,
    accentText: 'text-rose-300',
    barClass: 'bg-gradient-to-r from-orange-500 to-rose-500',
    borderClass: 'border-rose-400/35',
  },
  sendi_lutut: {
    icon: Bone,
    accentText: 'text-amber-300',
    barClass: 'bg-gradient-to-r from-amber-400 to-orange-500',
    borderClass: 'border-amber-400/35',
  },
  metabolisme_pencernaan: {
    icon: Flame,
    accentText: 'text-sky-300',
    barClass: 'bg-gradient-to-r from-sky-400 to-emerald-400',
    borderClass: 'border-sky-400/35',
  },
};

export const SummaryAdviceView: React.FC<SummaryAdviceViewProps> = ({
  scan,
  selectedOrganId,
  onSelectOrgan,
}) => {
  const [pdfNotice, setPdfNotice] = useState<string>('');
  const [activeJump, setActiveJump] = useState<SectionKey>('summary');

  const summaryRef = useRef<HTMLElement | null>(null);
  const highlightsRef = useRef<HTMLElement | null>(null);
  const adviceRef = useRef<HTMLElement | null>(null);
  const organsRef = useRef<HTMLDivElement | null>(null);

  const jumpTo = (key: SectionKey) => {
    setActiveJump(key);
    const map: Record<SectionKey, HTMLElement | null> = {
      summary: summaryRef.current,
      highlights: highlightsRef.current,
      advice: adviceRef.current,
      organs: organsRef.current,
    };
    map[key]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleInspectOrgan = (organId: string) => {
    onSelectOrgan(organId);
    jumpTo('organs');
  };

  const handleSavePdf = () => {
    const fileName = exportScanReportPdf(scan);
    setPdfNotice(`Tersimpan: ${fileName}`);
    window.setTimeout(() => setPdfNotice(''), 4000);
  };

  const complaintCategories = useMemo(
    () => summarizeComplaintCategories(scan.organs),
    [scan.organs]
  );

  const primaryCategories = complaintCategories.filter((c) => c.isPrimary);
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
    <div className="h-full min-h-0 flex flex-col gap-2 overflow-hidden">
      {/* Compact Sticky Header with Identity, Quick-Jump Buttons, and PDF Save */}
      <section className="print-surface shrink-0 bg-[#0a2147] border border-sky-300/20 rounded-xl px-3 py-2 sm:px-4 sm:py-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="./assets/aistudio/file_0000000098488211a27a828fe0b367ba_2cc3bda8.png"
            alt="Logo PT. Victoria Duta Expansi"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full bg-white object-contain p-0.5 shrink-0 hidden sm:block"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] sm:text-xs font-extrabold tracking-wide text-amber-300 uppercase truncate">
                PT. VICTORIA DUTA EXPANSI
              </span>
              <span className="hidden lg:inline text-[10px] font-mono tabular-nums text-sky-200/80">
                NIB: 2907240077019 · {scan.id}
              </span>
            </div>
            <div className="text-[11px] text-slate-200 truncate">
              <strong className="text-white">{scan.patient.name}</strong> · {scan.patient.age} thn ·{' '}
              {scan.patient.gender} · IMT{' '}
              <span className="font-mono tabular-nums">{bmi.toFixed(1)}</span> ({bmiLabel})
            </div>
          </div>
        </div>

        <div className="no-print flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-[#06142e] border border-sky-300/15 rounded-lg p-0.5 gap-0.5">
            {(
              [
                { id: 'summary', label: 'Rangkuman' },
                { id: 'highlights', label: 'Biomarker' },
                { id: 'advice', label: 'Saran & Aksi' },
                { id: 'organs', label: '30 Organ' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => jumpTo(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeJump === tab.id
                    ? 'bg-sky-500 text-slate-950'
                    : 'text-sky-100/80 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleSavePdf}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#073a8a] font-bold text-[11px] hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Simpan PDF</span>
          </button>
        </div>

        {pdfNotice && (
          <div className="w-full flex items-center justify-end gap-1 text-[10px] font-medium text-emerald-300">
            <Check className="w-3 h-3" />
            <span>{pdfNotice}</span>
          </div>
        )}
      </section>

      {/* Smoothly Scrollable Full Report Body */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-1 space-y-3 pb-4">
        {/* SECTION 1: KPI Cards + 3 Complaint Categories */}
        <section ref={summaryRef} className="space-y-3 scroll-mt-2">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-[#0a2147] border border-sky-300/20 rounded-lg px-3 py-2.5">
              <div className="text-[11px] text-slate-300">Indeks Total</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-white leading-tight mt-0.5">
                {scan.overallIndex}
                <span className="text-xs font-normal text-slate-400 ml-1">/100</span>
              </div>
              <div className="text-[10px] text-sky-300 mt-0.5">Rata-rata 30 organ</div>
            </div>

            <div className="bg-[#0a2147] border border-emerald-400/25 rounded-lg px-3 py-2.5">
              <div className="text-[11px] text-slate-300">Organ Normal</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-emerald-400 leading-tight mt-0.5">
                {scan.normalCount}
                <span className="text-xs font-normal text-slate-400 ml-1">/30</span>
              </div>
              <div className="text-[10px] text-emerald-300 mt-0.5">● Keseimbangan optimal</div>
            </div>

            <div className="bg-[#0a2147] border border-amber-400/25 rounded-lg px-3 py-2.5">
              <div className="text-[11px] text-slate-300">Perhatian Ringan</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-amber-400 leading-tight mt-0.5">
                {scan.attentionCount}
                <span className="text-xs font-normal text-slate-400 ml-1">organ</span>
              </div>
              <div className="text-[10px] text-amber-300 mt-0.5">▲ Koreksi pola hidup</div>
            </div>

            <div className="bg-[#0a2147] border border-rose-400/30 rounded-lg px-3 py-2.5">
              <div className="text-[11px] text-slate-300">Status Peringatan</div>
              <div className="text-2xl font-mono font-bold tabular-nums text-rose-400 leading-tight mt-0.5">
                {scan.warningCount}
                <span className="text-xs font-normal text-slate-400 ml-1">organ</span>
              </div>
              <div className="text-[10px] text-rose-300 mt-0.5">✖ Prioritas tindak lanjut</div>
            </div>
          </div>

          <div className="bg-[#0a2147] border border-sky-300/20 rounded-xl p-3 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/15 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                <h2 className="text-sm sm:text-base font-bold text-white leading-tight">
                  Rangkuman Kategori Keluhan (Berdasarkan Organ Nilai Peringatan)
                </h2>
              </div>
              <div className="text-[11px] text-sky-200">
                {primaryCategories.length > 0 ? (
                  <>
                    Dominan:{' '}
                    <strong className="text-rose-300">
                      {primaryCategories.map((c) => c.title).join(' & ')}
                    </strong>{' '}
                    ({primaryCategories[0].warningCount} organ peringatan)
                  </>
                ) : (
                  <span className="text-emerald-300 font-semibold">
                    Tidak ada organ pada nilai peringatan
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {complaintCategories.map((cat) => {
                const meta = CATEGORY_META[cat.id];
                const Icon = meta.icon;
                const displayOrgans =
                  cat.warningOrgans.length > 0 ? cat.warningOrgans : cat.attentionOrgans;
                const hasWarning = cat.warningCount > 0;

                return (
                  <div
                    key={cat.id}
                    className={`bg-[#06142e] border rounded-lg p-3 flex flex-col justify-between gap-2.5 ${
                      cat.isPrimary
                        ? 'border-rose-400/75 ring-1 ring-rose-400/35'
                        : meta.borderClass
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Icon className={`w-4 h-4 shrink-0 ${meta.accentText}`} />
                          <h3 className="text-sm font-bold text-white leading-tight">
                            {cat.title}
                          </h3>
                        </div>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded whitespace-nowrap shrink-0 ${
                            cat.isPrimary
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                              : hasWarning
                              ? 'bg-orange-500/15 text-orange-300 border border-orange-400/30'
                              : 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                          }`}
                        >
                          {cat.isPrimary
                            ? 'Keluhan Utama'
                            : hasWarning
                            ? `Peringkat #${cat.rank}`
                            : 'Terkendali'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-snug">{cat.shortDesc}</p>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-1">
                        <div className="flex items-baseline gap-1 font-mono tabular-nums">
                          <span
                            className={`text-2xl sm:text-3xl font-extrabold leading-none ${
                              hasWarning ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {cat.warningCount}
                          </span>
                          <span className="text-[11px] text-slate-300">organ peringatan</span>
                        </div>
                        <span className="text-[10px] font-mono tabular-nums text-slate-400">
                          {cat.warningRatioPct}% dari {cat.totalOrgans}
                        </span>
                      </div>

                      <div className="mt-1.5 h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            hasWarning ? meta.barClass : 'bg-emerald-500/50'
                          }`}
                          style={{
                            width: `${hasWarning ? Math.max(12, cat.warningRatioPct) : 4}%`,
                          }}
                        />
                      </div>
                      <div className="mt-1 text-[10px] text-amber-300/90 font-mono tabular-nums">
                        Perhatian ringan: {cat.attentionCount} organ
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="text-[10px] font-semibold text-slate-300">
                        {hasWarning
                          ? 'Organ nilai peringatan:'
                          : cat.attentionCount > 0
                          ? 'Organ perlu perhatian:'
                          : 'Status seluruh organ kategori:'}
                      </div>
                      {displayOrgans.length > 0 ? (
                        <div className="space-y-1">
                          {displayOrgans.map((org) => (
                            <button
                              key={org.id}
                              type="button"
                              onClick={() => handleInspectOrgan(org.id)}
                              className="w-full text-left flex items-center justify-between gap-2 px-2 py-1 rounded bg-white/5 hover:bg-sky-500/15 transition-colors text-[11px] cursor-pointer"
                            >
                              <span
                                className={`truncate font-medium ${
                                  org.status === 'peringatan' ? 'text-rose-200' : 'text-amber-200'
                                }`}
                              >
                                {org.status === 'peringatan' ? '✖' : '▲'} {org.shortName}
                              </span>
                              <span className="font-mono tabular-nums text-[10px] text-slate-300 shrink-0">
                                {org.overallScore}/100
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="text-[11px] text-emerald-300/90 py-1">
                          ● Semua organ kategori ini normal.
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-sky-300/10 flex items-start justify-between gap-2">
                      <span className="text-[10.5px] text-slate-300 leading-snug">
                        {cat.adviceSummary}
                      </span>
                      {displayOrgans[0] && (
                        <button
                          type="button"
                          onClick={() => handleInspectOrgan(displayOrgans[0].id)}
                          className="text-[10.5px] font-semibold text-sky-300 hover:text-sky-200 whitespace-nowrap shrink-0 inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <span>Cek</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SECTION 2: 7 Highlight Biomarkers */}
        <section
          ref={highlightsRef}
          className="print-surface bg-[#0a2147] border border-sky-300/20 rounded-xl p-3 sm:p-4 scroll-mt-2"
        >
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-bold text-white">
              Panel Sorotan: Gula Darah, Kolesterol, Asam Urat, Vitamin, Kalsium, Zinc & Tulang
            </h3>
            <p className="text-[11px] text-slate-300">
              Nilai biomarker inti hasil pemindaian resonansi magnetik kuantum ·{' '}
              {scan.integratedAdvice.priorityTitle}
            </p>
          </div>

          <div className="overflow-x-auto border border-sky-300/15 rounded-lg">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#06142e] border-b border-sky-300/15 text-[11px] text-slate-300">
                  <th className="py-2 px-3 font-semibold">Organ / Panel</th>
                  <th className="py-2 px-3 font-semibold">Parameter & Saran Langsung</th>
                  <th className="py-2 px-3 font-semibold text-right">Hasil</th>
                  <th className="py-2 px-3 font-semibold text-right">Status</th>
                  <th className="py-2 px-3 font-semibold text-right no-print">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-300/10 text-xs sm:text-sm">
                {highlightOrgans.map((org) => {
                  const mainParam = org.parameters[0];
                  const adviceLine =
                    org.status === 'normal'
                      ? mainParam.clinicalNote
                      : org.recommendations[0];
                  return (
                    <tr key={org.id} className="hover:bg-sky-400/5 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-white align-top whitespace-nowrap">
                        {org.shortName}
                      </td>
                      <td className="py-2.5 px-3 align-top">
                        <div className="text-slate-200 font-medium">{mainParam.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                          {adviceLine}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-white whitespace-nowrap align-top">
                        {mainParam.measured.toFixed(mainParam.precision)}{' '}
                        <span className="text-[11px] text-slate-400">{mainParam.unit}</span>
                      </td>
                      <td className="py-2.5 px-3 text-right align-top">
                        <StatusIndicator status={org.status} />
                      </td>
                      <td className="py-2.5 px-3 text-right no-print align-top">
                        <button
                          type="button"
                          onClick={() => handleInspectOrgan(org.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                        >
                          <span>Buka</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 3: Integrated Actionable Health Advice */}
        <section
          ref={adviceRef}
          className="print-surface bg-[#0a2147] border border-sky-300/20 rounded-xl p-3 sm:p-4 scroll-mt-2"
        >
          <div className="border-b border-sky-300/15 pb-2 mb-3">
            <h3 className="text-sm sm:text-base font-bold text-white">
              Rencana Aksi & Saran Kesehatan Personalisasi
            </h3>
            <p className="text-[11px] text-slate-300">
              Disusun otomatis berdasarkan {deviatedOrgans.length} organ yang mengalami deviasi dari rentang normal
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-3">
              <h4 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <Apple className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Pola Makan & Pengaturan Gizi</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {scan.integratedAdvice.dietaryPlan.map((item, i) => (
                  <li key={i} className="leading-snug">
                    {String(i + 1).padStart(2, '0')}. {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-3">
              <h4 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <HeartPulse className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Aktivitas Fisik & Gaya Hidup</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {scan.integratedAdvice.lifestylePlan.map((item, i) => (
                  <li key={i} className="leading-snug">
                    {String(i + 1).padStart(2, '0')}. {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-3">
              <h4 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Fokus Mikronutrien (Vitamin, Kalsium & Zinc)</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {scan.integratedAdvice.micronutrientFocus.map((item, i) => (
                  <li key={i} className="leading-snug">
                    {String(i + 1).padStart(2, '0')}. {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#06142e] border border-sky-300/15 rounded-lg p-3">
              <h4 className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 mb-2">
                <Stethoscope className="w-4 h-4 text-rose-400 shrink-0" />
                <span>Anjuran Evaluasi Klinis Lanjutan</span>
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-200">
                {scan.integratedAdvice.medicalFollowUp.map((item, i) => (
                  <li key={i} className="leading-snug">
                    {String(i + 1).padStart(2, '0')}. {item}
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-400 mt-2 pt-2 border-t border-sky-300/10">
                Catatan: Hasil pemindaian kuantum bersifat skrining preventif dan tidak menggantikan diagnosis dokter.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 4: Full 30-Organ Inspector */}
        <div ref={organsRef} className="no-print min-h-[460px] h-[540px] scroll-mt-2">
          <OrganInspectorView
            organs={scan.organs}
            selectedOrganId={selectedOrganId}
            onSelectOrgan={onSelectOrgan}
          />
        </div>
      </div>
    </div>
  );
};
