import React, { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  DEFAULT_PATIENT,
  generateQuantumScan,
} from './data/quantumData';
import {
  QrmaUsbState,
  buildQrmaCompletePacket,
  buildQrmaIdlePacket,
  buildQrmaScanPacket,
  qrmaUsb,
} from './services/qrmaUsbDevice';
import { PatientProfile, ScanRecord } from './types/quantum';
import { QuantumBody3D } from './components/QuantumBody3D';
import {
  EkgSpo2Monitor,
  MagneticWaveGauge,
  OrganXrayViewport,
  TestItemIndicator,
} from './components/QrmaInstrumentWidgets';
import { SummaryAdviceView } from './components/SummaryAdviceView';
import { HistoryView } from './components/HistoryView';
import { PatientDataView } from './components/PatientDataView';
import { WelcomeSplashView } from './components/WelcomeSplashView';
import { GripSensorPromptModal } from './components/GripSensorPromptModal';
import { LandscapeGuard } from './components/LandscapeGuard';
import {
  playScanBeep,
  playScanCompleteTone,
  unlockScanAudio,
} from './utils/scanAudio';

type TabId = 'intro' | 'patient' | 'scanner' | 'hasil' | 'history';

const STORAGE_KEY = 'quantum_analyzer_history_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('intro');
  const [patient, setPatient] = useState<PatientProfile>(DEFAULT_PATIENT);
  const [history, setHistory] = useState<ScanRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ScanRecord[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [generateQuantumScan(DEFAULT_PATIENT, 'initial')];
  });

  const [currentScan, setCurrentScan] = useState<ScanRecord>(() => history[0]);
  const [selectedOrganId, setSelectedOrganId] = useState<string>('gastrointestinal');

  // Scanning console state (60-second real-time countdown across 30 organs)
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(36);
  const [tickSeed, setTickSeed] = useState<number>(1);
  const [saveNotice, setSaveNotice] = useState<string>('');
  const [showGripPrompt, setShowGripPrompt] = useState<boolean>(false);
  const [usbState, setUsbState] = useState<QrmaUsbState>(() => qrmaUsb.getState());
  const scanTimerRef = useRef<number | null>(null);
  const saveNoticeTimerRef = useRef<number | null>(null);
  const startedWithHardwareRef = useRef<boolean>(false);

  useEffect(() => {
    const unsub = qrmaUsb.subscribe(setUsbState);
    void qrmaUsb.autoConnect();
    return unsub;
  }, []);

  useEffect(() => {
    if (!isScanning && usbState.status === 'connected') {
      void qrmaUsb.sendFrame(buildQrmaIdlePacket(false));
    }
  }, [isScanning, usbState.status]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, 25)));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  useEffect(() => {
    return () => {
      if (scanTimerRef.current !== null) {
        window.clearInterval(scanTimerRef.current);
      }
      if (saveNoticeTimerRef.current !== null) {
        window.clearTimeout(saveNoticeTimerRef.current);
      }
    };
  }, []);

  const stopScanForGripLoss = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    startedWithHardwareRef.current = false;
    setIsScanning(false);
    setScanProgress(0);
    setShowGripPrompt(true);
    if (qrmaUsb.getState().status === 'connected') {
      void qrmaUsb.sendFrame(buildQrmaIdlePacket(false));
    }
  };

  const cancelQuantumScan = () => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    startedWithHardwareRef.current = false;
    setIsScanning(false);
    setScanProgress(0);
    if (qrmaUsb.getState().status === 'connected') {
      void qrmaUsb.sendFrame(buildQrmaIdlePacket(false));
    }
  };

  const beginQuantumScan = (withHardwareSensor: boolean) => {
    if (isScanning) return;

    const durationMs = 60_000;
    const startTime = Date.now();
    let stepIndex = 0;
    let lastBeepTick = 0;

    unlockScanAudio();
    playScanBeep();

    startedWithHardwareRef.current = withHardwareSensor;
    setShowGripPrompt(false);
    setActiveTab('scanner');
    setIsScanning(true);
    setScanProgress(0);
    setSaveNotice('');
    if (currentScan.organs[0]) {
      setSelectedOrganId(currentScan.organs[0].id);
    }

    if (qrmaUsb.getState().status === 'connected') {
      void qrmaUsb.sendFrame(buildQrmaScanPacket(0, durationMs, 0));
    }

    scanTimerRef.current = window.setInterval(() => {
      const currentUsb = qrmaUsb.getState();
      if (
        startedWithHardwareRef.current &&
        !(
          currentUsb.status === 'connected' &&
          currentUsb.sensorPacketReceived &&
          currentUsb.probeTouched
        )
      ) {
        stopScanForGripLoss();
        return;
      }

      stepIndex += 1;
      const elapsedMs = Math.min(durationMs, Date.now() - startTime);
      const pct = Math.min(100, (elapsedMs / durationMs) * 100);

      setScanProgress(pct);
      setTickSeed((s) => s + 1);

      // Step through all 30 organs evenly (2 seconds per organ over 60 seconds)
      const organIdx = Math.min(29, Math.floor((elapsedMs / durationMs) * 30));
      const org = currentScan.organs[organIdx];
      if (org) {
        setSelectedOrganId(org.id);
      }

      if (elapsedMs < durationMs) {
        // Rhythmic "tit.. tit.. tit.." beep synced with the 800ms pulse cadence
        const beepTick = Math.floor(elapsedMs / 800);
        if (beepTick > lastBeepTick) {
          lastBeepTick = beepTick;
          playScanBeep();
        }
        // Drive QRMA 999 hardware LED chasing pattern, 00..60 digit counter, and pulse lamp
        if (currentUsb.status === 'connected') {
          void qrmaUsb.sendFrame(buildQrmaScanPacket(elapsedMs, durationMs, stepIndex));
        }
      } else {
        if (scanTimerRef.current !== null) {
          window.clearInterval(scanTimerRef.current);
          scanTimerRef.current = null;
        }
        startedWithHardwareRef.current = false;
        playScanCompleteTone();
        if (currentUsb.status === 'connected') {
          void qrmaUsb.sendFrame(buildQrmaCompletePacket());
          window.setTimeout(() => {
            if (scanTimerRef.current === null && qrmaUsb.getState().status === 'connected') {
              void qrmaUsb.sendFrame(buildQrmaIdlePacket(false));
            }
          }, 180);
          window.setTimeout(() => {
            if (scanTimerRef.current === null && qrmaUsb.getState().status === 'connected') {
              void qrmaUsb.sendFrame(buildQrmaIdlePacket(false));
            }
          }, 450);
        }
        const completed = generateQuantumScan(patient, Date.now().toString());
        setCurrentScan(completed);
        setHistory((prev) => [completed, ...prev]);
        setSelectedOrganId('gula_darah');
        setIsScanning(false);
        setScanProgress(100);
        setSaveNotice('Pemindaian 30 organ selesai dan tersimpan.');
      }
    }, 125);
  };

  const startQuantumScan = () => {
    if (isScanning) return;

    unlockScanAudio();

    const currentUsb = qrmaUsb.getState();
    const hasGripSensor =
      currentUsb.status === 'connected' &&
      currentUsb.sensorPacketReceived &&
      currentUsb.probeTouched;

    setActiveTab('scanner');

    if (!hasGripSensor) {
      setShowGripPrompt(true);
      return;
    }

    beginQuantumScan(true);
  };

  // Auto-start scan when the grip prompt image is open and hand grip is detected
  useEffect(() => {
    if (
      showGripPrompt &&
      !isScanning &&
      usbState.status === 'connected' &&
      usbState.sensorPacketReceived &&
      usbState.probeTouched
    ) {
      beginQuantumScan(true);
    }
  }, [
    showGripPrompt,
    isScanning,
    usbState.status,
    usbState.sensorPacketReceived,
    usbState.probeTouched,
  ]);

  // If a real hardware scan loses hand-grip contact mid-scan, immediately stop, turn off QRMA LEDs, and show the image
  useEffect(() => {
    if (!isScanning || !startedWithHardwareRef.current) {
      return;
    }

    const stillGripping =
      usbState.status === 'connected' &&
      usbState.sensorPacketReceived &&
      usbState.probeTouched;

    if (!stillGripping) {
      stopScanForGripLoss();
    }
  }, [
    isScanning,
    usbState.status,
    usbState.sensorPacketReceived,
    usbState.probeTouched,
  ]);

  const handleSaveScan = () => {
    const freshScan = generateQuantumScan(patient, `manual-${Date.now()}`);
    setCurrentScan(freshScan);
    setHistory((prev) => {
      const exists = prev.some((p) => p.id === freshScan.id);
      return exists ? prev : [freshScan, ...prev];
    });
    setSaveNotice(`Hasil ${patient.name} tersimpan ke Riwayat.`);
    if (saveNoticeTimerRef.current !== null) {
      window.clearTimeout(saveNoticeTimerRef.current);
    }
    saveNoticeTimerRef.current = window.setTimeout(() => {
      setSaveNotice('');
      saveNoticeTimerRef.current = null;
    }, 3200);
  };

  const handleLoadHistoryScan = (scan: ScanRecord) => {
    cancelQuantumScan();
    setCurrentScan(scan);
    setPatient(scan.patient);
    setSelectedOrganId('gula_darah');
    setActiveTab('hasil');
  };

  const handleDeleteHistoryScan = (id: string) => {
    setHistory((prev) => prev.filter((s) => s.id !== id));
  };

  const selectedOrgan =
    currentScan.organs.find((o) => o.id === selectedOrganId) || currentScan.organs[0];

  if (activeTab === 'intro') {
    return (
      <>
        <LandscapeGuard />
        <WelcomeSplashView onConnect={() => setActiveTab('patient')} />
      </>
    );
  }

  return (
    <div className="h-dvh w-full overflow-hidden qrma-stage-bg text-slate-100 flex flex-col">
      <LandscapeGuard />
      {/* Top Bar Contract: 3 exact zones */}
      <header className="no-print shrink-0 z-30 bg-[#053585]/95 border-b border-sky-200/20 px-2.5 sm:px-5 py-1.5 sm:py-2">
        <div className="w-[95%] max-w-[1368px] mx-auto flex items-center justify-between gap-3 sm:gap-6">
          <div className="inline-flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (usbState.status === 'connected') {
                  void qrmaUsb.disconnect();
                } else {
                  void qrmaUsb.requestAndConnect();
                }
              }}
              aria-label={
                usbState.status === 'connected'
                  ? 'USB Terhubung (klik untuk memutuskan)'
                  : usbState.status === 'connecting'
                  ? 'Menghubungkan USB...'
                  : 'USB Belum Terhubung (klik untuk menyambung)'
              }
              title={
                usbState.status === 'connected'
                  ? 'USB Terhubung — QRMA 999 (5608:0808)'
                  : 'USB Belum Terhubung — Klik untuk menyambung QRMA 999 (5608:0808)'
              }
              className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white p-0.5 transition-all shrink-0 cursor-pointer border-2 ${
                usbState.status === 'connected'
                  ? 'border-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]'
                  : 'border-sky-200/70 hover:border-white qrma-usb-blink'
              }`}
            >
              <img
                src="./assets/aistudio/file_0000000098488211a27a828fe0b367ba_2cc3bda8.png"
                alt="Ikon PT. Victoria Duta Expansi"
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-contain"
              />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('intro')}
              className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-sky-100 transition-colors"
            >
              Quantum Analyzer
            </button>
          </div>

          <nav className="hidden sm:flex items-center gap-5 text-xs sm:text-sm font-medium">
            {(
              [
                { id: 'patient', label: 'Data Pasien' },
                { id: 'scanner', label: 'Pemindai Utama' },
                { id: 'hasil', label: 'Hasil' },
                { id: 'history', label: 'Riwayat Pasien' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 cursor-pointer ${
                  activeTab === tab.id
                    ? 'text-white border-sky-300 font-semibold'
                    : 'text-sky-100/80 border-transparent hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={isScanning ? cancelQuantumScan : startQuantumScan}
              className="px-4 py-1.5 rounded bg-white text-[#073a8a] text-xs font-bold shadow-sm hover:bg-sky-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isScanning ? `Hentikan (${Math.round(scanProgress)}%)` : 'Mulai Pemindaian'}
            </button>
          </div>
        </div>

        <nav className="sm:hidden flex items-center gap-4 overflow-x-auto pt-2 mt-2 border-t border-sky-200/15 text-xs font-medium">
          {(
            [
              { id: 'patient', label: 'Data Pasien' },
              { id: 'scanner', label: 'Pemindai' },
              { id: 'hasil', label: 'Hasil' },
              { id: 'history', label: 'Riwayat' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id ? 'text-white font-semibold' : 'text-sky-100/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 min-h-0 w-[95%] max-w-[1368px] mx-auto overflow-hidden flex flex-col px-1 sm:px-3 py-1.5 sm:py-2">
        {activeTab === 'patient' && (
          <PatientDataView
            patient={patient}
            onChangePatient={setPatient}
            onProceedToScanner={() => setActiveTab('scanner')}
            onStartScanNow={startQuantumScan}
          />
        )}

        {activeTab === 'scanner' && (
          <section className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden">
            <div className="flex-1 min-h-0 w-full max-w-[1292px] mx-auto flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 relative z-10 grid grid-cols-12 gap-2 lg:gap-3 items-stretch px-1 sm:px-2 overflow-hidden">
                {/* LEFT + CENTER AREA (col-span-7): Extended EKG/SpO2 waveform reaching the body column */}
                <div className="col-span-7 min-w-0 min-h-0 flex flex-col gap-1.5 lg:gap-2 overflow-hidden">
                  <div className="shrink-0 bg-[#084db3]/45 p-1 lg:p-1.5 border border-sky-200/25">
                    <EkgSpo2Monitor
                      organ={selectedOrgan}
                      isScanning={isScanning}
                      tickSeed={tickSeed}
                      usbConnected={usbState.status === 'connected'}
                      usbSensorValue={usbState.lastSensorValue}
                    />
                  </div>

                  <div className="flex-1 min-h-0 grid grid-cols-7 gap-2 lg:gap-3 items-stretch overflow-hidden">
                    {/* Organ X-Ray Viewport */}
                    <div className="col-span-4 min-w-0 min-h-0 bg-[#084db3]/45 p-1 lg:p-1.5 border border-sky-200/25 flex flex-col overflow-hidden">
                      <OrganXrayViewport
                        organ={selectedOrgan}
                        isScanning={isScanning}
                        scanProgress={scanProgress}
                      />
                    </div>

                    {/* Telemetry Gauges */}
                    <div className="col-span-3 min-w-0 min-h-0 flex flex-col gap-1.5 lg:gap-2.5 overflow-hidden">
                      <TestItemIndicator
                        organ={selectedOrgan}
                        isScanning={isScanning}
                        tickSeed={tickSeed}
                      />

                      <MagneticWaveGauge
                        score={selectedOrgan.overallScore}
                        isScanning={isScanning}
                        tickSeed={tickSeed}
                      />
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Static Full-Body Human Scanner with Laser Sweep */}
                <div className="col-span-5 min-w-0 min-h-0 flex flex-col overflow-hidden">
                  <QuantumBody3D
                    organs={currentScan.organs}
                    selectedOrganId={selectedOrganId}
                    onSelectOrgan={(id) => setSelectedOrganId(id)}
                    isScanning={isScanning}
                    scanProgress={scanProgress}
                    gender={patient.gender}
                  />
                </div>
              </div>

              {/* Perspective Floor Slab beneath the 3-column instrument stage */}
              <div className="-mt-2 shrink-0 relative z-0">
                <div className="h-4 sm:h-5 lg:h-7 qrma-perspective-floor border-b-2 border-[#03235c] shadow-lg" />
              </div>
            </div>

            {/* 4 Crisp Console Action Buttons in Horizontal Row */}
            <div className="shrink-0 mt-1.5 flex items-center justify-center gap-2 sm:gap-4 px-2">
              <button
                type="button"
                onClick={startQuantumScan}
                disabled={isScanning}
                className={`min-w-[78px] sm:min-w-[112px] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-[2px] shadow-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isScanning
                    ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    : 'bg-white text-slate-900 hover:bg-sky-50 active:translate-y-px'
                }`}
              >
                Start
              </button>

              <button
                type="button"
                onClick={cancelQuantumScan}
                className="min-w-[78px] sm:min-w-[112px] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold bg-white text-slate-900 rounded-[2px] shadow-md hover:bg-sky-50 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSaveScan}
                className="min-w-[72px] sm:min-w-[104px] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold bg-white text-slate-900 rounded-[2px] shadow-md hover:bg-sky-50 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Save
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('hasil')}
                className="min-w-[80px] sm:min-w-[112px] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold bg-white text-slate-900 rounded-[2px] shadow-md hover:bg-sky-50 active:translate-y-px transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                Laporan
              </button>
            </div>

            {saveNotice && (
              <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 z-30 bg-[#042050]/95 border border-emerald-400/45 rounded-md px-3 py-1 flex items-center gap-1.5 text-[11px] font-medium text-emerald-200 shadow-lg whitespace-nowrap">
                <Check className="w-3.5 h-3.5" />
                <span>{saveNotice}</span>
              </div>
            )}
          </section>
        )}

        {activeTab === 'hasil' && (
          <SummaryAdviceView
            scan={currentScan}
            selectedOrganId={selectedOrganId}
            onSelectOrgan={setSelectedOrganId}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            history={history}
            activeScanId={currentScan.id}
            onLoadScan={handleLoadHistoryScan}
            onDeleteScan={handleDeleteHistoryScan}
            onStartNewScan={() => {
              setActiveTab('scanner');
              startQuantumScan();
            }}
          />
        )}
      </main>

      <GripSensorPromptModal
        open={showGripPrompt}
        onClose={() => setShowGripPrompt(false)}
        usbConnected={usbState.status === 'connected'}
        usbError={usbState.errorMessage}
        onConnectUsb={() => {
          void qrmaUsb.requestAndConnect();
        }}
      />
    </div>
  );
}
