import React from 'react';
import { ArrowRight, Play, UserCheck } from 'lucide-react';
import { Gender, PatientProfile } from '../types/quantum';

interface PatientDataViewProps {
  patient: PatientProfile;
  onChangePatient: (patient: PatientProfile) => void;
  onProceedToScanner: () => void;
  onStartScanNow: () => void;
}

export const PatientDataView: React.FC<PatientDataViewProps> = ({
  patient,
  onChangePatient,
  onProceedToScanner,
  onStartScanNow,
}) => {
  const heightM = Math.max(0.5, patient.heightCm / 100);
  const bmi = patient.weightKg / (heightM * heightM);
  const bmiCategory =
    bmi < 18.5
      ? 'Berat Kurang'
      : bmi < 25
      ? 'Berat Ideal'
      : bmi < 30
      ? 'Kelebihan Berat'
      : 'Obesitas';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onProceedToScanner();
  };

  return (
    <div className="min-h-[calc(100vh-110px)] flex items-center justify-center py-4">
      <section className="w-full max-w-[760px] bg-[#06327a]/95 border border-sky-200/25 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#05265e] border-b border-sky-200/20 px-6 py-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0d4eb2] border border-sky-300/30 flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Data Pasien</h1>
              <p className="text-xs text-sky-200/80 mt-0.5">
                Lengkapi identitas dan antropometri pasien sebelum masuk ke ruang pemeriksaan kuantum
              </p>
            </div>
          </div>

          <div className="hidden sm:block text-right font-mono tabular-nums">
            <div className="text-[11px] text-sky-200/75">IMT Terhitung</div>
            <div className="text-sm font-bold text-white">
              {Number.isFinite(bmi) ? bmi.toFixed(1) : '—'} · {bmiCategory}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label htmlFor="patient-name" className="sm:col-span-4 text-sm font-semibold text-sky-100">
              Nama :
            </label>
            <div className="sm:col-span-8">
              <input
                id="patient-name"
                type="text"
                required
                placeholder="Masukkan nama lengkap pasien"
                value={patient.name}
                onChange={(e) => onChangePatient({ ...patient, name: e.target.value })}
                className="w-full bg-[#042050] border border-sky-200/30 rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-sky-200/40 focus:outline-none focus:border-sky-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label htmlFor="patient-gender" className="sm:col-span-4 text-sm font-semibold text-sky-100">
              Jenis Kelamin :
            </label>
            <div className="sm:col-span-8 grid grid-cols-2 gap-3">
              {(['Laki-laki', 'Perempuan'] as Gender[]).map((g) => {
                const active = patient.gender === g;
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangePatient({ ...patient, gender: g })}
                    className={`py-2.5 px-4 rounded-lg border text-sm font-semibold transition-colors cursor-pointer ${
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

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label htmlFor="patient-age" className="sm:col-span-4 text-sm font-semibold text-sky-100">
              Usia :
            </label>
            <div className="sm:col-span-8 flex items-center gap-3">
              <input
                id="patient-age"
                type="number"
                min={1}
                max={120}
                required
                value={patient.age}
                onChange={(e) =>
                  onChangePatient({
                    ...patient,
                    age: Math.max(1, Number(e.target.value) || 1),
                  })
                }
                className="w-36 bg-[#042050] border border-sky-200/30 rounded-lg px-4 py-2.5 text-sm text-white font-mono tabular-nums focus:outline-none focus:border-sky-300"
              />
              <span className="text-xs font-medium text-sky-200/80">Tahun</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label htmlFor="patient-height" className="sm:col-span-4 text-sm font-semibold text-sky-100">
              Tinggi Badan :
            </label>
            <div className="sm:col-span-8 flex items-center gap-3">
              <input
                id="patient-height"
                type="number"
                min={50}
                max={250}
                required
                value={patient.heightCm}
                onChange={(e) =>
                  onChangePatient({
                    ...patient,
                    heightCm: Math.max(50, Number(e.target.value) || 160),
                  })
                }
                className="w-36 bg-[#042050] border border-sky-200/30 rounded-lg px-4 py-2.5 text-sm text-white font-mono tabular-nums focus:outline-none focus:border-sky-300"
              />
              <span className="text-xs font-medium text-sky-200/80">cm</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <label htmlFor="patient-weight" className="sm:col-span-4 text-sm font-semibold text-sky-100">
              Berat Badan :
            </label>
            <div className="sm:col-span-8 flex items-center gap-3">
              <input
                id="patient-weight"
                type="number"
                min={10}
                max={250}
                required
                value={patient.weightKg}
                onChange={(e) =>
                  onChangePatient({
                    ...patient,
                    weightKg: Math.max(10, Number(e.target.value) || 60),
                  })
                }
                className="w-36 bg-[#042050] border border-sky-200/30 rounded-lg px-4 py-2.5 text-sm text-white font-mono tabular-nums focus:outline-none focus:border-sky-300"
              />
              <span className="text-xs font-medium text-sky-200/80">kg</span>
            </div>
          </div>

          <div className="pt-4 border-t border-sky-200/15 flex flex-wrap items-center justify-end gap-3">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0d4eb2] border border-sky-300/35 text-sm font-semibold text-white hover:bg-[#145ed0] transition-colors cursor-pointer"
            >
              <span>Masuk Dasbor Pemeriksaan</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onStartScanNow}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-white text-[#073a8a] text-sm font-bold shadow-md hover:bg-sky-50 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Mulai Pemeriksaan (60d)</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};
