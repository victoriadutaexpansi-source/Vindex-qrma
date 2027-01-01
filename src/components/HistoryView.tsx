import React from 'react';
import { Trash2, FolderOpen, Plus } from 'lucide-react';
import { ScanRecord } from '../types/quantum';

interface HistoryViewProps {
  history: ScanRecord[];
  activeScanId: string;
  onLoadScan: (scan: ScanRecord) => void;
  onDeleteScan: (id: string) => void;
  onStartNewScan: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  history,
  activeScanId,
  onLoadScan,
  onDeleteScan,
  onStartNewScan,
}) => {
  return (
    <section className="h-full min-h-0 flex flex-col bg-[#0a2147] border border-sky-300/15 rounded-xl p-3 sm:p-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-300/15 pb-2.5 mb-3 shrink-0">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
            Riwayat Pemeriksaan Pasien
          </h2>
          <p className="text-[11px] text-slate-300 mt-0.5">
            Rekam jejak hasil pemindaian 30 organ tersimpan lokal pada perangkat ini
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewScan}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Pemindaian Baru</span>
        </button>
      </div>

      {history.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-sm text-slate-300 mb-3">
            Belum ada riwayat pemeriksaan tersimpan. Jalankan pemindaian untuk menyimpan laporan pasien.
          </p>
          <button
            type="button"
            onClick={onStartNewScan}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 transition-colors cursor-pointer"
          >
            Mulai Pemindaian Pertama
          </button>
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-auto border border-sky-300/15 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 z-10">
              <tr className="bg-[#06142e] border-b border-sky-300/15 text-[11px] text-slate-300">
                <th className="py-2 px-3 font-semibold">ID & Waktu</th>
                <th className="py-2 px-3 font-semibold">Nama Pasien</th>
                <th className="py-2 px-3 font-semibold hidden md:table-cell">Profil</th>
                <th className="py-2 px-3 font-semibold text-right">Indeks Total</th>
                <th className="py-2 px-3 font-semibold text-right">N / PR / PG</th>
                <th className="py-2 px-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-300/10 text-xs sm:text-sm">
              {history.map((item) => {
                const isActive = item.id === activeScanId;
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isActive ? 'bg-sky-500/10' : 'hover:bg-sky-400/5'
                    }`}
                  >
                    <td className="py-2 px-3">
                      <div className="font-mono text-[11px] text-sky-300">{item.id}</div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                        {new Date(item.timestamp).toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="py-2 px-3">
                      <div className="font-semibold text-white">{item.patient.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {item.patient.age} thn · {item.patient.gender}
                      </div>
                    </td>
                    <td className="py-2 px-3 text-xs text-slate-300 max-w-[220px] truncate hidden md:table-cell">
                      {item.patient.complaint || 'Pemeriksaan umum'}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-white">
                      {item.overallIndex}/100
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                      <span className="text-emerald-400">{item.normalCount}</span>
                      <span className="text-slate-500 mx-1">/</span>
                      <span className="text-amber-400">{item.attentionCount}</span>
                      <span className="text-slate-500 mx-1">/</span>
                      <span className="text-rose-400">{item.warningCount}</span>
                    </td>
                    <td className="py-2 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadScan(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>{isActive ? 'Aktif' : 'Buka'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(item.id)}
                          aria-label={`Hapus riwayat ${item.patient.name}`}
                          className="p-1 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
