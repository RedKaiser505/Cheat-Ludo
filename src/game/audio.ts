let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  endFrequency?: number,
  delaySec = 0,
): void {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFrequency), now + durationMs / 1000);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function triggerHaptic(pattern: number | number[], enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return;
  }
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported vibration errors
  }
}

export function playDiceRattle(enabled: boolean): void {
  if (!enabled) return;
  const offsets = [0, 0.055, 0.11, 0.175, 0.25, 0.34];
  const pitches = [210, 290, 240, 320, 260, 195];
  offsets.forEach((delay, idx) => {
    playTone(pitches[idx], 42, 'triangle', 0.075, pitches[idx] * 0.58, delay);
  });
}

export function playSixChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 130, 'sine', 0.075, undefined, 0);
  playTone(659.25, 180, 'sine', 0.075, undefined, 0.075);
}

export function playPawnHop(enabled: boolean): void {
  if (!enabled) return;
  playTone(340, 68, 'triangle', 0.065, 165);
}

export function playCaptureKnock(enabled: boolean): void {
  if (!enabled) return;
  playTone(180, 95, 'sawtooth', 0.075, 72, 0);
  playTone(420, 130, 'triangle', 0.065, 290, 0.06);
}

export function playHomeChime(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 140, 'sine', 0.08, undefined, 0);
  playTone(659.25, 140, 'sine', 0.08, undefined, 0.09);
  playTone(783.99, 240, 'sine', 0.09, undefined, 0.18);
}

export function playVictoryChord(enabled: boolean): void {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, 460, 'triangle', 0.07, undefined, i * 0.095);
  });
}
