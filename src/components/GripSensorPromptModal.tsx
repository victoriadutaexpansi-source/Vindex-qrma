import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import gripRodGuideImg from '../assets/images/grip_rod_guide_hd_1797242558221.jpg';

interface GripSensorPromptModalProps {
  open: boolean;
  onClose: () => void;
  usbConnected?: boolean;
  usbError?: string;
  onConnectUsb?: () => void;
}

export const GripSensorPromptModal: React.FC<GripSensorPromptModalProps> = ({
  open,
  onClose,
  usbConnected = false,
  usbError = '',
  onConnectUsb,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Instruksi menggenggam batang uji"
      onClick={onClose}
    >
      <div
        className="relative w-[min(420px,42vw)] min-w-[260px] bg-white border border-slate-300 rounded shadow-[0_20px_50px_rgba(0,0,0,0.55)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-1.5 right-1.5 z-10 p-1 rounded-full bg-slate-900/60 hover:bg-slate-900/80 text-white transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <img
          src={gripRodGuideImg}
          alt="Silahkan arahkan orang yang diuji untuk menggenggam batang ujian (kiri buat pria, kanan buat wanita)"
          referrerPolicy="no-referrer"
          className="w-full h-auto block object-contain"
        />

        <div className="bg-[#053585] px-3 py-2 flex items-center justify-between gap-2 text-white">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold leading-tight">
              {usbConnected
                ? 'USB terhubung — silakan genggam batang sensor.'
                : 'USB alat belum tersambung.'}
            </div>
            {!usbConnected && usbError && (
              <div className="text-[10px] text-amber-200 leading-tight mt-0.5 truncate">
                {usbError}
              </div>
            )}
          </div>

          {!usbConnected && onConnectUsb && (
            <button
              type="button"
              onClick={onConnectUsb}
              className="px-2.5 py-1 rounded bg-white text-[#073a8a] text-[10px] font-bold hover:bg-sky-50 shrink-0 cursor-pointer whitespace-nowrap"
            >
              Sambungkan USB
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
