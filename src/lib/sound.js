// Small synthesized sound effects, plus one recorded file for the cat's meow. Off unless the sound switch is on.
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

// The cat's meow is a real recording (public/sounds/meow.mp3), trimmed and cleaned up.
// The file is downloaded once and decoded into an AudioBuffer, Web Audio's in-memory
// copy of a sound, so every later tap plays instantly.
let meowBytes = null, meowBuffer = null, meowLoading = null;
const fetchMeow = () => (meowBytes ??= fetch('/sounds/meow.mp3').then((r) => r.arrayBuffer()).catch(() => { meowBytes = null; return null; }));
function loadMeow(ac) {
  meowLoading ??= fetchMeow()
    // decoding uses up the bytes it is given, so hand it a copy; the callback form is
    // what older iPad Safari understands
    .then((data) => new Promise((ok, fail) => ac.decodeAudioData(data.slice(0), ok, fail)))
    .then((buf) => { meowBuffer = buf; return buf; })
    .catch(() => { meowLoading = null; return null; });
  return meowLoading;
}
function meow(ac) {
  const go = (buf) => {
    if (!buf) return;
    const src = ac.createBufferSource(); src.buffer = buf;
    const gain = ac.createGain(); gain.gain.value = 0.9;
    src.connect(gain).connect(ac.destination);
    src.start();
  };
  if (meowBuffer) go(meowBuffer); else loadMeow(ac).then(go);
}

// A mechanical camera shutter, built from scratch: "ka" (the shutter opening) then
// "chick" (it snapping shut). Each half is a sharp burst of hiss for the click, a low
// thump for the mechanism, and the second half adds a tiny metallic ring.
function shutter(ac) {
  const t = ac.currentTime;
  const hiss = (start, seconds, volume, lowCut) => {
    const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.5);
    const src = ac.createBufferSource(); src.buffer = buf;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = lowCut;
    const gain = ac.createGain(); gain.gain.value = volume;
    src.connect(hp).connect(gain).connect(ac.destination);
    src.start(t + start);
  };
  const tone = (start, hz, seconds, volume, type = 'sine') => {
    const osc = ac.createOscillator(); osc.type = type; osc.frequency.value = hz;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(volume, t + start);
    gain.gain.exponentialRampToValueAtTime(0.001, t + start + seconds);
    osc.connect(gain).connect(ac.destination);
    osc.start(t + start); osc.stop(t + start + seconds);
  };
  hiss(0, 0.035, 0.75, 1800); tone(0, 170, 0.05, 0.35);            // ka
  hiss(0.085, 0.06, 0.9, 2600); tone(0.085, 120, 0.07, 0.4);       // chick
  tone(0.088, 3100, 0.05, 0.06, 'triangle');                       // faint metal ring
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
  if (name === 'shutter') shutter(ac);
  if (name === 'click') beep(ac, 180, 0.06, 0.25);
  if (name === 'tick') beep(ac, 660, 0.07, 0.12);
  if (name === 'clunk') { beep(ac, 90, 0.16, 0.4); noise(ac, 0.1, 0.3, 0, 900); }
  if (name === 'whirr') noise(ac, 2.0, 0.18, 0, 500);
  if (name === 'meow') meow(ac);
}

// Call from a tap handler to make sure later (timer-driven) sounds are allowed.
export const unlockSound = () => { if (getBooth().sound) audio(); };

// Fetch the meow ahead of time (called when the cat first appears) so the first tap is instant.
export const preloadMeow = () => { fetchMeow(); };
