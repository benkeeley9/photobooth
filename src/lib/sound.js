// Small synthesized sound effects (no audio files). Off unless the sound switch is on.
// Web Audio needs a tap before it may play, so the first sound after a tap "unlocks" it.
import { getBooth } from '../state/booth.js';

let ctx = null;
function audio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function noise(ac, seconds, volume, start = 0, filterHz = 0) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = ac.createBufferSource(); src.buffer = buf;
  const gain = ac.createGain(); gain.gain.value = volume;
  let node = src;
  if (filterHz) {
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterHz;
    src.connect(f); node = f;
  }
  node.connect(gain).connect(ac.destination);
  src.start(ac.currentTime + start);
}

// A cartoon "meow": a tone that slides up then down, through a filter that opens and closes.
function meow(ac) {
  const t = ac.currentTime;
  const osc = ac.createOscillator(); osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(620, t);
  osc.frequency.linearRampToValueAtTime(980, t + 0.14);
  osc.frequency.linearRampToValueAtTime(520, t + 0.55);
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.Q.value = 3;
  filter.frequency.setValueAtTime(900, t);
  filter.frequency.linearRampToValueAtTime(2200, t + 0.18);
  filter.frequency.linearRampToValueAtTime(800, t + 0.55);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.5, t + 0.06);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + 0.62);
}

function beep(ac, hz, seconds, volume, start = 0) {
  const osc = ac.createOscillator(); osc.type = 'square'; osc.frequency.value = hz;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(volume, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + start + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start); osc.stop(ac.currentTime + start + seconds);
}

// `force` plays even when the sound switch is off (used for the cat, which you tap on purpose).
export function play(name, force = false) {
  if (!force && !getBooth().sound) return;
  const ac = audio();
  if (!ac) return;
  if (name === 'shutter') { noise(ac, 0.05, 0.5); noise(ac, 0.08, 0.35, 0.09); }
  if (name === 'click') beep(ac, 180, 0.06, 0.25);
  if (name === 'tick') beep(ac, 660, 0.07, 0.12);
  if (name === 'clunk') { beep(ac, 90, 0.16, 0.4); noise(ac, 0.1, 0.3, 0, 900); }
  if (name === 'whirr') noise(ac, 2.0, 0.18, 0, 500);
  if (name === 'meow') meow(ac);
}

// Call from a tap handler to make sure later (timer-driven) sounds are allowed.
export const unlockSound = () => { if (getBooth().sound) audio(); };
