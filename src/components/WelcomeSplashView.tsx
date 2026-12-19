import React, { useEffect, useState } from 'react';
import { QrmaUsbState, qrmaUsb } from '../services/qrmaUsbDevice';

interface WelcomeSplashViewProps {
  onConnect: () => void;
}

const EMBLEM_SRC =
  '/assets/aistudio/file_0000000016ac8207a13325887eafcb7a_8e3e6c22_8e3e6c22.png';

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
      className="min-h-screen w-full flex flex-col items-center justify-center px-3 sm:px-6 py-8 select-none cursor-pointer"
      style={{
        background: 'radial-gradient(circle at 50% 42%, #193c72 0%, #132d56 58%, #0d2140 100%)',
      }}
    >
      <div className="w-[95%] max-w-[930px] flex flex-col items-center">
        {/* Main Dark Card with Overlapping Circular Emblem on Left */}
        <div className="relative w-full flex items-center justify-center pl-2 sm:pl-6 md:pl-12">
          <div className="relative w-full max-w-[855px] bg-[#141518] rounded-xl sm:rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.55)] border border-white/5 px-3 py-5 sm:px-8 sm:py-9 md:px-10 md:py-10 flex flex-row items-center gap-3 sm:gap-6 md:gap-8">
            {/* Left Overlapping Circular Brand Emblem */}
            <div className="relative shrink-0 -ml-5 sm:-ml-12 md:-ml-16 -my-6 sm:-my-10 md:-my-14 z-10">
              <div className="w-32 h-32 sm:w-56 sm:h-56 md:w-[340px] md:h-[340px] rounded-full overflow-hidden shadow-[0_14px_38px_rgba(0,0,0,0.65)] ring-2 ring-slate-300/20 bg-[#051845]">
                <img
                  src={EMBLEM_SRC}
                  alt="PT. Victoria Duta Expansi - For More Best Future"
                  className="w-full h-full object-cover scale-[1.03] pointer-events-none"
                />
              </div>
            </div>

            {/* Vertical Divider Line with Top Dot */}
            <div className="flex flex-col items-center self-stretch py-1 sm:py-3 shrink-0">
              <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-200 mb-0.5" />
              <div className="w-[1.5px] flex-1 bg-slate-200/85" />
            </div>

            {/* Right Typography Content */}
            <div className="flex-1 min-w-0 text-left flex flex-col justify-center py-0.5 sm:py-1">
              <h1 className="text-lg sm:text-3xl md:text-[42px] font-medium text-white leading-[1.18] tracking-tight">
                Kuantum Resonansi
                <br />
                Analisa Magnetik
              </h1>

              <div className="mt-3 sm:mt-8 md:mt-10 space-y-0.5 sm:space-y-1 text-xs sm:text-base md:text-lg text-slate-200 font-normal">
                <div>Versi 2026</div>
                <div>Copyright © 2008-2026 Health Leader.</div>
              </div>

              <button
                type="button"
                onClick={handleUsbPromptClick}
                className={`mt-2.5 sm:mt-5 text-left text-[11px] sm:text-sm font-normal underline-offset-4 hover:underline cursor-pointer ${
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
                <div className="mt-1.5 text-[11px] text-amber-300/90">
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
