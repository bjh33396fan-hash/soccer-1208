// ROLE: sound with no audio files — a whistle, a kick thump and a crowd swell,
// all synthesised with WebAudio. Silent when there is no audio context.
let ctx = null;
function audio() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}
function tone(freq, dur, type, gain) {
  const ac = audio();
  if (!ac) return;
  try {
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.12, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  } catch { /* sound is decoration, never a failure */ }
}
export function kickSound() { tone(140, 0.09, 'triangle', 0.2); }
export function whistleSound(long) {
  tone(2200, long ? 0.7 : 0.25, 'square', 0.05);
  setTimeout(() => tone(2200, long ? 0.7 : 0.25, 'square', 0.05), long ? 0 : 180);
}
export function cheerSound() {
  const ac = audio();
  if (!ac) return;
  try {
    const dur = 1.2;
    const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.25;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900;
    src.connect(filter).connect(ac.destination);
    src.start();
  } catch { /* sound is decoration, never a failure */ }
}
