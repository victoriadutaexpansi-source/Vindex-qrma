let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume().catch(() => {
      // Ignore autoplay resume errors when outside user gesture
    });
  }
  return sharedAudioCtx;
}

export function unlockScanAudio(): void {
  getAudioContext();
}

export function playScanBeep(freqHz = 1850, durationSec = 0.075, peakGain = 0.14): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqHz, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakGain, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.01);
  } catch {
    // Ignore audio context errors
  }
}

export function playScanCompleteTone(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  playScanBeep(1650, 0.09, 0.14);
  window.setTimeout(() => {
    playScanBeep(2200, 0.18, 0.16);
  }, 130);
}
