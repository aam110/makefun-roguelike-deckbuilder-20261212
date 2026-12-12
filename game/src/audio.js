// Tiny WebAudio synth: no audio files, every sound is an oscillator envelope.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slide) {
  const a = ensure(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  card() { tone(520, 0.09, 'triangle', 0.05, 260); },
  hit() { tone(140, 0.16, 'sawtooth', 0.07, -80); tone(70, 0.2, 'square', 0.04, -30); },
  block() { tone(220, 0.12, 'sine', 0.06, 60); },
  coin() { tone(880, 0.08, 'sine', 0.05); setTimeout(() => tone(1320, 0.12, 'sine', 0.05), 70); },
  hurt() { tone(180, 0.22, 'sawtooth', 0.07, -110); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.06), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.06), i * 140)); },
  turn() { tone(330, 0.1, 'sine', 0.04, 110); },
};
