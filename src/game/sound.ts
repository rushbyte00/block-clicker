// Lightweight Web Audio sound effects — no assets required.
let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function env(c: AudioContext, freq: number, type: OscillatorType, t: number, dur: number, peak: number) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function blip(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(440 + Math.random() * 160, t);
  o.frequency.exponentialRampToValueAtTime(190, t + 0.09);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.14);
}

export function coin(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  env(c, 988, 'square', t, 0.1, 0.07);
  env(c, 1319, 'square', t + 0.05, 0.12, 0.06);
}

export function chime(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => env(c, f, 'triangle', t + i * 0.085, 0.32, 0.11));
}

export function fanfare(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  [392, 523, 659, 784, 1047].forEach((f, i) => env(c, f, 'sawtooth', t + i * 0.07, 0.34, 0.08));
}

export function purchase(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  env(c, 660, 'triangle', t, 0.1, 0.1);
  env(c, 880, 'triangle', t + 0.06, 0.14, 0.09);
}

export function whoosh(muted: boolean) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(880, t + 0.3);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.08, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + 0.34);
}
