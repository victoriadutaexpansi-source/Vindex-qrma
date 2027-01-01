import React, { useEffect } from 'react';
import { Smartphone } from 'lucide-react';

async function tryLockLandscape(requestFs: boolean): Promise<void> {
  try {
    if (requestFs && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
  } catch {
    // Fullscreen may be blocked outside user gesture or in iframe
  }

  try {
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: 'landscape' | 'landscape-primary' | 'landscape-secondary') => Promise<void>;
    };
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Orientation lock is only allowed in fullscreen/installed web apps on supported browsers
  }
}

export const LandscapeGuard: React.FC = () => {
  useEffect(() => {
    void tryLockLandscape(false);
  }, []);

  return (
    <div
      className="qrma-portrait-guard fixed inset-0 z-[100] flex-col items-center justify-center bg-[#061838] text-white px-6 text-center"
      role="dialog"
      aria-modal="true"
      aria-label="Mode Horisontal Diperlukan"
    >
      <div className="max-w-xs w-full bg-[#0a2a66]/90 border border-sky-300/30 rounded-2xl p-6 shadow-2xl flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-sky-500/15 border border-sky-300/40 flex items-center justify-center">
          <Smartphone className="w-8 h-8 text-sky-300 qrma-rotate-hint" />
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-bold text-white">Gunakan Mode Horisontal</h2>
          <p className="text-xs text-sky-100/80 leading-relaxed">
            Aplikasi Quantum Analyzer hanya berjalan dalam posisi layar mendatar (landscape). Putar perangkat Anda untuk melanjutkan.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            void tryLockLandscape(true);
          }}
          className="w-full py-2.5 px-4 rounded-lg bg-white text-[#073a8a] text-xs font-bold shadow hover:bg-sky-50 transition-colors cursor-pointer"
        >
          Kunci Layar Horisontal
        </button>
      </div>
    </div>
  );
};
