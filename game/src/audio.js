// audio.js — tiny WebAudio synth for chimes, thuds and fanfares. No audio files.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Bright two-note chime, rising a step with each find in a row. */
export function playFound(combo = 0) {
  const base = 660 * Math.pow(2, Math.min(combo, 6) / 12);
  tone(base, 0, 0.22, 'sine', 0.18);
  tone(base * 1.5, 0.09, 0.3, 'sine', 0.16);
  tone(base * 2, 0.18, 0.34, 'triangle', 0.1);
}

/** Low soft thud for a wrong guess. */
export function playWrong() {
  tone(150, 0, 0.2, 'triangle', 0.2);
  tone(105, 0.05, 0.26, 'sine', 0.18);
}

/** Sparkly arpeggio when a hint is spent. */
export function playHint() {
  [880, 1108, 1318].forEach((f, i) => tone(f, i * 0.07, 0.24, 'triangle', 0.11));
}

/** Little fanfare for finishing a level. */
export function playWin() {
  [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.42, 'triangle', 0.16));
  tone(1318, 0.82, 0.7, 'sine', 0.14);
}

/** Click for buttons and level cards. */
export function playClick() {
  tone(520, 0, 0.08, 'triangle', 0.08);
}
