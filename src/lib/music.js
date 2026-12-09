// Soft background Christmas music, made in the browser like a little music box.
// No recordings and no outside service: the tunes are old public-domain carols written
// here as notes, and the Web Audio API plays them. That keeps it free to use, working
// offline, and quiet (the volume is ours to set, which iPad does not allow for streams).
import { getBooth, subscribe } from '../state/booth.js';

// Notes are [pitch, length in beats]. Pitch is a MIDI number (60 = middle C); 0 is a rest.
const C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, G5 = 79;
const jingleA = [[E4, 1], [E4, 1], [E4, 2], [E4, 1], [E4, 1], [E4, 2], [E4, 1], [G4, 1], [C4, 1.5], [D4, 0.5], [E4, 4],
                 [F4, 1], [F4, 1], [F4, 1.5], [F4, 0.5], [F4, 1], [E4, 1], [E4, 1], [E4, 0.5], [E4, 0.5]];
const deck = [[G5, 1.5], [F5, 0.5], [E5, 1], [D5, 1], [C5, 1], [D5, 1], [E5, 1], [C5, 1],
              [D5, 0.5], [E5, 0.5], [F5, 0.5], [D5, 0.5], [E5, 1.5], [D5, 0.5], [C5, 1], [B4, 1], [C5, 2]];
const SONGS = [
  { name: 'Jingle Bells', bpm: 104, up: 12, notes: [...jingleA, [E4, 1], [D4, 1], [D4, 1], [E4, 1], [D4, 2], [G4, 2],
      ...jingleA, [G4, 1], [G4, 1], [F4, 1], [D4, 1], [C4, 4]] },
  { name: 'Silent Night', bpm: 84, up: 0, notes: [[G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3],
      [D5, 2], [D5, 1], [B4, 3], [C5, 2], [C5, 1], [G4, 3],
      [A4, 2], [A4, 1], [C5, 1.5], [B4, 0.5], [A4, 1], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3],
      [A4, 2], [A4, 1], [C5, 1.5], [B4, 0.5], [A4, 1], [G4, 1.5], [A4, 0.5], [G4, 1], [E4, 3],
      [D5, 2], [D5, 1], [F5, 1.5], [D5, 0.5], [B4, 1], [C5, 3], [E5, 3],
      [C5, 1.5], [G4, 0.5], [E4, 1], [G4, 1.5], [F4, 0.5], [D4, 1], [C4, 6]] },
  { name: 'Deck the Halls', bpm: 108, up: 0, notes: [...deck, ...deck] },
  { name: 'We Wish You a Merry Christmas', bpm: 120, up: 0, notes: [[G4, 1],
      [C5, 1], [C5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 0.5], [A4, 1], [A4, 1], [A4, 1],
      [D5, 1], [D5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 0.5], [B4, 1], [G4, 1], [G4, 1],
      [E5, 1], [E5, 0.5], [F5, 0.5], [E5, 0.5], [D5, 0.5], [C5, 1], [A4, 1], [G4, 0.5], [G4, 0.5],
      [A4, 1], [D5, 1], [B4, 1], [C5, 3]] },
];
const VOLUME = 0.09;          // soft: background, not a performance
const GAP_BEATS = 6;          // quiet pause between songs

let ac = null, master = null, timer = null;
let song = 0, note = 0, nextTime = 0, unlocked = false;

// One music-box "plink": a pure tone with a faint octave shimmer that rings and fades.
function plink(midi, when, beats, secPerBeat) {
  const hz = 440 * Math.pow(2, (midi - 69) / 12);
  const ring = Math.min(2.4, Math.max(0.9, beats * secPerBeat * 1.6));
  for (const [mult, level] of [[1, 1], [2, 0.28], [3, 0.07]]) {
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = 'sine'; osc.frequency.value = hz * mult;
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(level, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + ring / mult);
    osc.connect(gain).connect(master);
    osc.start(when); osc.stop(when + ring / mult + 0.05);
  }
}

// Called a few times a second: queues up the notes due in the next half second.
// (Scheduling slightly ahead on the audio clock keeps the rhythm steady.)
function pump() {
  while (nextTime < ac.currentTime + 0.5) {
    const s = SONGS[song], secPerBeat = 60 / s.bpm, [midi, beats] = s.notes[note];
    if (midi) plink(midi + s.up + 12, nextTime, beats, secPerBeat);
    nextTime += beats * secPerBeat;
    if (++note >= s.notes.length) { note = 0; song = (song + 1) % SONGS.length; nextTime += GAP_BEATS * secPerBeat; }
  }
}

const wanted = () => { const b = getBooth(); return unlocked && b.music && b.theme === 'christmas' && !document.hidden; };

function sync() {
  if (wanted()) {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC(); master = ac.createGain(); master.gain.value = VOLUME; master.connect(ac.destination);
    }
    ac.resume();
    if (!timer) { nextTime = ac.currentTime + 0.3; timer = setInterval(pump, 120); pump(); }
  } else if (timer) {
    clearInterval(timer); timer = null; note = 0;   // next time, start the current song over
    ac.suspend();
  }
}

// Browsers only allow sound after the person has touched the page, so the music waits
// for the first tap. Call once when the app starts.
export function initMusic() {
  const unlock = () => { unlocked = true; sync(); };
  window.addEventListener('pointerdown', unlock, { once: true });
  window.addEventListener('keydown', unlock, { once: true });
  document.addEventListener('visibilitychange', sync);
  subscribe(sync);
}
