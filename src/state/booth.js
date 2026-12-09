// Tiny app-wide store: the choices that several screens need to share.
// Components read it with useBooth() and change it with setBooth({ ... }).
import { useSyncExternalStore } from 'react';

const saved = (key, fallback) => {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
};

let state = {
  mode: saved('pb.mode', 'bw'),            // 'bw' | 'color'
  frameIndex: Number(saved('pb.frame', '0')) || 0,
  sound: saved('pb.sound', '0') === '1',   // muted by default
  eyeEdge: saved('pb.eye', 'top'),         // which screen edge the camera is on: top | left | right
  theme: saved('pb.theme', 'christmas'),   // 'plain' | 'christmas'
  autoShare: saved('pb.autoshare', '1') === '1', // open the share sheet when the printed strip is tapped
  music: saved('pb.music', '1') === '1',   // soft background music (Christmas theme only)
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
    localStorage.setItem('pb.eye', state.eyeEdge);
    localStorage.setItem('pb.theme', state.theme);
    localStorage.setItem('pb.autoshare', state.autoShare ? '1' : '0');
    localStorage.setItem('pb.music', state.music ? '1' : '0');
  } catch { /* private mode: settings just won't persist */ }
  listeners.forEach((fn) => fn());
}
export const getBooth = () => state;
// For plain (non-React) code that wants to hear about changes, like the music player.
export const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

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
