// Tiny WebAudio synth: every sound is made here, no audio files, nothing loads.
let ctx = null;
let muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }
function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; silence is fine */ }
}
export const sfx = {
  card: () => tone(620, 0.09, 'triangle', 0.05, 880),
  hit: () => tone(160, 0.16, 'sawtooth', 0.07, 70),
  block: () => tone(340, 0.12, 'square', 0.035, 300),
  hurt: () => tone(220, 0.2, 'sawtooth', 0.06, 110),
  coin: () => { tone(990, 0.08, 'sine', 0.05); setTimeout(() => tone(1320, 0.12, 'sine', 0.05), 70); },
  turn: () => tone(440, 0.1, 'triangle', 0.04, 520),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.05), i * 120)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.05), i * 150)),
};
