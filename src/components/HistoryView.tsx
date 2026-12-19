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
    <section className="bg-[#0a2147] border border-sky-300/15 rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-300/15 pb-4 mb-5">
        <div>
          <h2 className="text-xl font-bold text-white">Riwayat Pemeriksaan Pasien</h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Rekam jejak hasil pemindaian 30 organ tersimpan lokal pada perangkat ini
          </p>
        </div>

          <button
            type="button"
            onClick={onStartNewScan}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-500 text-slate-950 font-semibold text-xs hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Pemindaian Baru</span>
          </button>
        </div>

      {history.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-slate-300 mb-4">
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
        <div className="overflow-x-auto border border-sky-300/15 rounded-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#06142e] border-b border-sky-300/15 text-xs text-slate-300">
                <th className="py-3 px-4 font-semibold">ID & Waktu</th>
                <th className="py-3 px-4 font-semibold">Nama Pasien</th>
                <th className="py-3 px-4 font-semibold">Profil</th>
                <th className="py-3 px-4 font-semibold text-right">Indeks Total</th>
                <th className="py-3 px-4 font-semibold text-right">Normal / Perhatian / Peringatan</th>
                <th className="py-3 px-4 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-300/10 text-sm">
              {history.map((item) => {
                const isActive = item.id === activeScanId;
                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isActive ? 'bg-sky-500/10' : 'hover:bg-sky-400/5'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="font-mono text-xs text-sky-300">{item.id}</div>
                      <div className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
                        {new Date(item.timestamp).toLocaleString('id-ID')}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-white">{item.patient.name}</div>
                      <div className="text-xs text-slate-400">
                        {item.patient.age} thn · {item.patient.gender}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 max-w-[240px] truncate">
                      {item.patient.complaint || 'Pemeriksaan umum'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-white">
                      {item.overallIndex}/100
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                      <span className="text-emerald-400">{item.normalCount}</span>
                      <span className="text-slate-500 mx-1.5">/</span>
                      <span className="text-amber-400">{item.attentionCount}</span>
                      <span className="text-slate-500 mx-1.5">/</span>
                      <span className="text-rose-400">{item.warningCount}</span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onLoadScan(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-sky-500/15 text-sky-300 hover:bg-sky-500/25 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <FolderOpen className="w-3.5 h-3.5" />
                          <span>{isActive ? 'Aktif' : 'Buka'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScan(item.id)}
                          aria-label={`Hapus riwayat ${item.patient.name}`}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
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
