import { useEffect, useRef, useState } from 'react';
import Wobble from './Wobble.jsx';
import { play, preloadLever, unlockSound } from '../lib/sound.js';

const TRACK_H = 370;   // drawing units (see inside/leverTrack in gen-drawings.mjs)
const TRAVEL = 262;    // how far the knob can slide, in the same units
const TRIGGER = 0.7;   // pull past 70% and let go to fire

// A pull-down lever. Drag the knob down; releasing past the trigger point calls onPull.
// It always springs back up with a little overshoot.
export default function Lever({ onPull, disabled, style }) {
  const [progress, setProgress] = useState(0);   // 0 = top, 1 = fully pulled
  const [dragging, setDragging] = useState(false);
  const drag = useRef(null);                     // remembers where the finger started
  const box = useRef(null);
  useEffect(preloadLever, []);                   // fetch the ratchet sound before the first pull

  // Pointer events cover finger, Apple Pencil and mouse with one set of handlers.
  const down = (e) => {
    if (disabled) return;
    unlockSound();
    e.currentTarget.setPointerCapture(e.pointerId); // keep receiving moves even off the knob
    const travelPx = box.current.getBoundingClientRect().height * (TRAVEL / TRACK_H);
    drag.current = { startY: e.clientY, travelPx };
    setDragging(true);
  };
  const move = (e) => {
    if (!drag.current) return;
    const p = (e.clientY - drag.current.startY) / drag.current.travelPx;
    setProgress(Math.max(0, Math.min(1, p)));
  };
  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    const fired = progress >= TRIGGER;
    setProgress(0);
    if (fired) { play('lever'); onPull?.(); }
  };

  return (
    <div ref={box} style={{ ...style, touchAction: 'none' }}>
      <Wobble name="inside/leverTrack" style={{ position: 'absolute', inset: 0 }} />
      <button type="button" aria-label="Pull the lever down to start taking photos" disabled={disabled}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPull?.(); } }}
        style={{ position: 'absolute', left: 0, top: 0, width: '100%', aspectRatio: '1 / 1', touchAction: 'none',
                 transform: `translateY(${progress * TRAVEL}%)`,
                 // while dragging the knob follows the finger; on release it springs back
                 transition: dragging ? 'none' : 'transform 420ms cubic-bezier(.3,1.7,.5,1)',
                 cursor: disabled ? 'default' : 'grab' }}>
        <Wobble name="inside/leverKnob" style={{ position: 'absolute', inset: 0 }} />
        {progress >= TRIGGER && (
          <span className="boil-text" style={{ position: 'absolute', right: '105%', top: '30%', fontSize: '3cqw', whiteSpace: 'nowrap' }}>let go!</span>
        )}
      </button>
    </div>
  );
}
