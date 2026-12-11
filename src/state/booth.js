// Tiny app-wide store: the choices that several screens need to share.
// Components read it with useBooth() and change it with setBooth({ ... }).
import { useSyncExternalStore } from 'react';
import { withDefaults } from '../lib/look.js';

const saved = (key, fallback) => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};

// The camera crop is stored as fractions of the camera picture, e.g. { x: 0.2, y: 0.1, w: 0.5, h: 0.5 }.
// null means "use the whole picture". JSON.stringify/parse turn it into text and back for storage.
const savedCrop = () => {
  try { const c = JSON.parse(saved('pb.crop', 'null')); return c && c.w > 0 && c.h > 0 ? c : null; } catch { return null; }
};

let state = {
  mode: saved('pb.mode', 'bw'),            // 'bw' | 'color'
  frameIndex: Number(saved('pb.frame', '0')) || 0,
  sound: saved('pb.sound', '0') === '1',   // muted by default
  theme: saved('pb.theme', 'christmas'),   // 'plain' | 'christmas'
  crop: savedCrop(),                       // camera zoom/crop, set once in settings
  zoom: Number(saved('pb.zoom', '0')) || null, // the camera's own zoom, if the browser allows it
  look: (() => { try { return withDefaults(JSON.parse(saved('pb.look2', 'null'))); } catch { return withDefaults(null); } })(), // photo tones + grain
};
const listeners = new Set();

// Themes, in the order the settings button cycles through them. Add new ones here.
export const THEMES = ['plain', 'christmas'];

export function setBooth(patch) {
  state = { ...state, ...patch };
  // localStorage keeps small settings between visits (survives closing the tab).
  try {
    localStorage.setItem('pb.mode', state.mode);
    localStorage.setItem('pb.frame', String(state.frameIndex));
    localStorage.setItem('pb.sound', state.sound ? '1' : '0');
    localStorage.setItem('pb.theme', state.theme);
    localStorage.setItem('pb.crop', JSON.stringify(state.crop));
    localStorage.setItem('pb.zoom', String(state.zoom || 0));
    localStorage.setItem('pb.look2', JSON.stringify(state.look));
  } catch { /* private mode: settings just won't persist */ }
  listeners.forEach((fn) => fn());
}
export const getBooth = () => state;

// useSyncExternalStore is React's hook for "re-render me when this outside value changes".
export function useBooth() {
  return useSyncExternalStore(
    (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
    () => state,
  );
}

// The 4 captured photos (canvases) travel from the Shoot screen to the Pickup screen.
// They are big, so they live outside React state.
let shots = [];
export const setShots = (list) => { shots = list; };
export const getShots = () => shots;
