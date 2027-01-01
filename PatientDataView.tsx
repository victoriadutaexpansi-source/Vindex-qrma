import React, { useEffect, useState } from 'react';
import { ArrowRight, Play, UserCheck } from 'lucide-react';
import { Gender, PatientProfile } from '../types/quantum';

interface PatientDataViewProps {
  patient: PatientProfile;
  onChangePatient: (patient: PatientProfile) => void;
  onProceedToScanner: () => void;
  onStartScanNow: () => void;
}

const LIMITS = {
  age: { min: 1, max: 120 },
  heightCm: { min: 50, max: 250 },
  weightKg: { min: 10, max: 250 },
} as const;

function clampInt(raw: string, min: number, max: number, fallback: number): number {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export const PatientDataView: React.FC<PatientDataViewProps> = ({
  patient,
  onChangePatient,
  onProceedToScanner,
  onStartScanNow,
}) => {
  const [ageDraft, setAgeDraft] = useState<string>(String(patient.age));
  const [heightDraft, setHeightDraft] = useState<string>(String(patient.heightCm));
  const [weightDraft, setWeightDraft] = useState<string>(String(patient.weightKg));

  useEffect(() => {
    setAgeDraft(String(patient.age));
  }, [patient.age]);

  useEffect(() => {
    setHeightDraft(String(patient.heightCm));
  }, [patient.heightCm]);

  useEffect(() => {
    setWeightDraft(String(patient.weightKg));
  }, [patient.weightKg]);

  const effectiveHeightCm = clampInt(
    heightDraft,
    LIMITS.heightCm.min,
    LIMITS.heightCm.max,
    patient.heightCm
  );
  const effectiveWeightKg = clampInt(
    weightDraft,
    LIMITS.weightKg.min,
    LIMITS.weightKg.max,
    patient.weightKg
  );

  const heightM = Math.max(0.5, effectiveHeightCm / 100);
  const bmi = effectiveWeightKg / (heightM * heightM);
  const bmiCategory =
    bmi < 18.5
      ? 'Berat Kurang'
      : bmi < 25
      ? 'Berat Ideal'
      : bmi < 30
      ? 'Kelebihan Berat'
      : 'Obesitas';

  const commitAllDrafts = (): PatientProfile => {
    const nextAge = clampInt(ageDraft, LIMITS.age.min, LIMITS.age.max, patient.age);
    const nextHeight = clampInt(
      heightDraft,
      LIMITS.heightCm.min,
      LIMITS.heightCm.max,
      patient.heightCm
    );
    const nextWeight = clampInt(
      weightDraft,
      LIMITS.weightKg.min,
      LIMITS.weightKg.max,
      patient.weightKg
    );

    const updated: PatientProfile = {
      ...patient,
      age: nextAge,
      heightCm: nextHeight,
      weightKg: nextWeight,
    };

    setAgeDraft(String(nextAge));
    setHeightDraft(String(nextHeight));
    setWeightDraft(String(nextWeight));
    onChangePatient(updated);
    return updated;
  };

  const handleNumericChange = (
    field: 'age' | 'heightCm' | 'weightKg',
    rawValue: string,
    setDraft: React.Dispatch<React.SetStateAction<string>>
  ) => {
    // Allow empty string or up to 3 digits so typing e.g. "170" or "65" never snaps mid-keystroke
    const cleaned = rawValue.replace(/[^\d]/g, '').slice(0, 3);
    setDraft(cleaned);

    if (cleaned.length > 0) {
      const parsed = Number.parseInt(cleaned, 10);
      const { min, max } = LIMITS[field];
      if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
        onChangePatient({ ...patient, [field]: parsed });
      }
    }
  };

  const handleNumericBlur = (
    field: 'age' | 'heightCm' | 'weightKg',
    draftValue: string,
    setDraft: React.Dispatch<React.SetStateAction<string>>
  ) => {
    const { min, max } = LIMITS[field];
    const committed = clampInt(draftValue, min, max, patient[field]);
    setDraft(String(committed));
    if (committed !== patient[field]) {
      onChangePatient({ ...patient, [field]: committed });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    commitAllDrafts();
    onProceedToScanner();
  };

  const handleStartNow = () => {
    commitAllDrafts();
    onStartScanNow();
  };

  return (
    <div className="h-full min-h-0 flex items-center justify-center py-1 overflow-hidden">
      <section className="w-full max-w-[820px] max-h-full bg-[#06327a]/95 border border-sky-200/25 rounded-xl shadow-xl overflow-hidden flex flex-col">
        <div className="bg-[#05265e] border-b border-sky-200/20 px-4 py-2.5 sm:px-5 sm:py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0d4eb2] border border-sky-300/30 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4 text-sky-200" />
            </div>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight leading-tight">
                Data Pasien
              </h1>
              <p className="text-[11px] text-sky-200/80 truncate">
                Lengkapi identitas pasien sebelum memulai pemindaian kuantum
              </p>
            </div>
          </div>

          <div className="text-right font-mono tabular-nums shrink-0">
            <div className="text-[10px] text-sky-200/75 leading-none">IMT Terhitung</div>
            <div className="text-xs sm:text-sm font-bold text-white mt-0.5">
              {Number.isFinite(bmi) ? bmi.toFixed(1) : '—'} · {bmiCategory}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-3.5 sm:p-5 flex-1 min-h-0 flex flex-col justify-between gap-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:gap-y-3.5">
            {/* Nama - full width */}
            <div className="col-span-2 flex flex-col gap-1">
              <label htmlFor="patient-name" className="text-xs font-semibold text-sky-100">
                Nama Lengkap
              </label>
              <input
                id="patient-name"
                type="text"
                required
                placeholder="Masukkan nama lengkap pasien"
                value={patient.name}
                onChange={(e) => onChangePatient({ ...patient, name: e.target.value })}
                className="w-full bg-[#042050] border border-sky-200/30 rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-white placeholder:text-sky-200/40 focus:outline-none focus:border-sky-300"
              />
            </div>

            {/* Jenis Kelamin */}
            <div className="flex flex-col gap-1">
              <label htmlFor="patient-gender" className="text-xs font-semibold text-sky-100">
                Jenis Kelamin
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['Laki-laki', 'Perempuan'] as Gender[]).map((g) => {
                  const active = patient.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() => onChangePatient({ ...patient, gender: g })}
                      className={`py-1.5 sm:py-2 px-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#073a8a] border-white shadow-sm'
                          : 'bg-[#042050] text-sky-100 border-sky-200/25 hover:border-sky-300/60'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Usia */}
            <div className="flex flex-col gap-1">
              <label htmlFor="patient-age" className="text-xs font-semibold text-sky-100">
                Usia
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="patient-age"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  placeholder="1 - 120"
                  value={ageDraft}
                  onChange={(e) => handleNumericChange('age', e.target.value, setAgeDraft)}
                  onBlur={() => handleNumericBlur('age', ageDraft, setAgeDraft)}
                  className="w-full bg-[#042050] border border-sky-200/30 rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-white font-mono tabular-nums placeholder:text-sky-200/35 focus:outline-none focus:border-sky-300"
                />
                <span className="text-[11px] font-medium text-sky-200/80 shrink-0">Tahun</span>
              </div>
            </div>

            {/* Tinggi Badan */}
            <div className="flex flex-col gap-1">
              <label htmlFor="patient-height" className="text-xs font-semibold text-sky-100">
                Tinggi Badan
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="patient-height"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  placeholder="50 - 250"
                  value={heightDraft}
                  onChange={(e) =>
                    handleNumericChange('heightCm', e.target.value, setHeightDraft)
                  }
                  onBlur={() => handleNumericBlur('heightCm', heightDraft, setHeightDraft)}
                  className="w-full bg-[#042050] border border-sky-200/30 rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-white font-mono tabular-nums placeholder:text-sky-200/35 focus:outline-none focus:border-sky-300"
                />
                <span className="text-[11px] font-medium text-sky-200/80 shrink-0">cm</span>
              </div>
            </div>

            {/* Berat Badan */}
            <div className="flex flex-col gap-1">
              <label htmlFor="patient-weight" className="text-xs font-semibold text-sky-100">
                Berat Badan
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="patient-weight"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  placeholder="10 - 250"
                  value={weightDraft}
                  onChange={(e) =>
                    handleNumericChange('weightKg', e.target.value, setWeightDraft)
                  }
                  onBlur={() => handleNumericBlur('weightKg', weightDraft, setWeightDraft)}
                  className="w-full bg-[#042050] border border-sky-200/30 rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-white font-mono tabular-nums placeholder:text-sky-200/35 focus:outline-none focus:border-sky-300"
                />
                <span className="text-[11px] font-medium text-sky-200/80 shrink-0">kg</span>
              </div>
            </div>
          </div>

          <div className="pt-2.5 border-t border-sky-200/15 flex items-center justify-end gap-2.5 shrink-0">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 sm:py-2 rounded-lg bg-[#0d4eb2] border border-sky-300/35 text-xs sm:text-sm font-semibold text-white hover:bg-[#145ed0] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Masuk Dasbor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleStartNow}
              className="inline-flex items-center gap-1.5 px-5 py-1.5 sm:py-2 rounded-lg bg-white text-[#073a8a] text-xs sm:text-sm font-bold shadow-md hover:bg-sky-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Mulai Pemeriksaan (60d)</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
