import React, { useEffect, useState } from 'react';
import { QrmaUsbState, qrmaUsb } from '../services/qrmaUsbDevice';

interface WelcomeSplashViewProps {
  onConnect: () => void;
}

const EMBLEM_SRC =
  './assets/aistudio/file_0000000098488211a27a828fe0b367ba_2cc3bda8.png';

export const WelcomeSplashView: React.FC<WelcomeSplashViewProps> = ({ onConnect }) => {
  const [usbState, setUsbState] = useState<QrmaUsbState>(() => qrmaUsb.getState());

  useEffect(() => {
    const unsub = qrmaUsb.subscribe(setUsbState);
    void qrmaUsb.autoConnect();
    return unsub;
  }, []);

  const isUsbConnected = usbState.status === 'connected';
  const isConnecting = usbState.status === 'connecting';

  const handleUsbPromptClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isUsbConnected) {
      onConnect();
      return;
    }
    void qrmaUsb.requestAndConnect();
  };

  return (
    <div
      onClick={onConnect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onConnect();
        }
      }}
      className="h-dvh w-full overflow-hidden flex flex-col items-center justify-center px-3 sm:px-6 py-2 sm:py-4 select-none cursor-pointer"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #193c72 0%, #132d56 58%, #0d2140 100%)',
      }}
    >
      <div className="w-[95%] max-w-[930px] max-h-full flex flex-col items-center justify-center">
        {/* Main Dark Card with Overlapping Circular Emblem on Left */}
        <div className="relative w-full flex items-center justify-center pl-2 sm:pl-6 md:pl-10">
          <div className="relative w-full max-w-[855px] bg-[#141518] rounded-xl sm:rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.55)] border border-white/5 px-3 py-3 sm:px-7 sm:py-5 md:px-10 md:py-8 flex flex-row items-center gap-3 sm:gap-6 md:gap-8">
            {/* Left Overlapping Circular Brand Emblem sized by viewport height so it never clips */}
            <div className="relative shrink-0 -ml-3 sm:-ml-9 md:-ml-14 z-10">
              <div className="w-[min(58dvh,320px)] h-[min(58dvh,320px)] max-w-[40vw] max-h-[40vw] rounded-full overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.65)] ring-2 ring-sky-200/35 bg-white flex items-center justify-center">
                <img
                  src={EMBLEM_SRC}
                  alt="PT. Victoria Duta Expansi - For More Best Future"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain pointer-events-none"
                />
              </div>
            </div>

            {/* Vertical Divider Line with Top Dot */}
            <div className="flex flex-col items-center self-stretch py-1 sm:py-2 shrink-0">
              <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-200 mb-0.5" />
              <div className="w-[1.5px] flex-1 bg-slate-200/85" />
            </div>

            {/* Right Typography Content */}
            <div className="flex-1 min-w-0 text-left flex flex-col justify-center py-0.5">
              <h1 className="text-[clamp(1.1rem,4.5dvh,2.6rem)] font-medium text-white leading-[1.16] tracking-tight">
                Kuantum Resonansi
                <br />
                Analisa Magnetik
              </h1>

              <div className="mt-2 sm:mt-5 md:mt-8 space-y-0.5 text-[clamp(0.7rem,2.4dvh,1.1rem)] text-slate-200 font-normal">
                <div>Versi 2026</div>
                <div>Copyright © 2008-2026 Health Leader.</div>
              </div>

              <button
                type="button"
                onClick={handleUsbPromptClick}
                className={`mt-2 sm:mt-4 text-left text-[clamp(0.68rem,2.2dvh,0.9rem)] font-normal underline-offset-4 hover:underline cursor-pointer ${
                  isUsbConnected
                    ? 'text-emerald-400'
                    : isConnecting
                    ? 'text-sky-300'
                    : 'text-slate-300 qrma-usb-blink'
                }`}
              >
                {isUsbConnected
                  ? `Alat QRMA 999 terpasang (${
                      usbState.transport === 'android-usb'
                        ? 'USB OTG'
                        : usbState.transport === 'webhid'
                        ? 'USB HID'
                        : 'WebUSB'
                    } 5608:0808)`
                  : isConnecting
                  ? 'Menghubungkan ke alat QRMA 999...'
                  : 'Hubungkan kabel USB alat QRMA 999...'}
              </button>

              {usbState.errorMessage && (
                <div className="mt-1 text-[10px] sm:text-[11px] text-amber-300/90 line-clamp-2">
                  {usbState.errorMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
