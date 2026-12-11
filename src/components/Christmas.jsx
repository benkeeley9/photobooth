// Everything the Christmas theme adds to the front of the booth: a doodled winter
// wonderland. The drawings come from scripts/xmas-drawings.mjs.
import { useMemo, useState } from 'react';
import Wobble from './Wobble.jsx';
import { BULBS } from '../lib/lightsGeometry.js';

const PAPER = '#f4efe4';
const rand = (min, max) => min + Math.random() * (max - min);

// Snow drifting gently down the whole screen. Each flake falls at a steady pace while
// swaying side to side, all in smooth CSS animation: a calm contrast to the boiling lines.
// Flakes are rolled once (useMemo) so they do not jump every time React re-draws.
export function Snowfall({ count = 42 }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, i) => {
    const size = rand(1.3, 4.2);
    return { id: i, left: rand(-2, 100), size, fall: rand(16, 34) - size * 1.5, delay: -rand(0, 34),
             sway: rand(1.5, 5), swayTime: rand(4, 8), turn: rand(-50, 50), opacity: rand(0.5, 0.95), rest: rand(5, 95) };
  }), [count]);
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <span key={f.id} style={{ left: `${f.left}%`, opacity: f.opacity, animationDuration: `${f.fall}s`, animationDelay: `${f.delay}s`, '--rest': `${f.rest}%` }}>
          <img src="/drawings/xmas/flake1.svg" alt="" draggable={false}
            style={{ width: `${f.size}vmin`, height: `${f.size}vmin`, animationDuration: `${f.swayTime}s`, animationDelay: `${f.delay}s`,
                     '--sway': `${f.sway}vmin`, '--turn': `${f.turn}deg` }} />
        </span>
      ))}
    </div>
  );
}

// BEHIND the booth: two big trees peeking out at the sides, and a sheet of
// "paper" the shape of the booth so the trees do not show through its walls.
export function ChristmasBack({ at }) {
  return (
    <>
      <Wobble name="xmas/tree" className="abs" style={at(-209, 250, 418, 636)} />
      <Wobble name="xmas/tree" className="abs" style={at(834, 330, 352, 536)} />
      <div className="abs" style={{ ...at(61, 31, 638, 128), background: PAPER }} />
      <div className="abs" style={{ ...at(61, 193, 878, 658), background: PAPER }} />
    </>
  );
}

// ON the booth: snow on the sign and roof, the two strands of lights, and the stockings.
export function ChristmasDecor({ at }) {
  return (
    <>
      <Wobble name="xmas/snowcaps" className="abs" style={at(40, -10, 920, 240)} />
      {/* a soft glow behind every bulb, slowly breathing brighter and dimmer */}
      {BULBS.map((b, i) => (
        <span key={i} className="abs bulb-glow" aria-hidden="true"
          style={{ ...at(60 + b.gx * 0.978 - 32, 190 + b.gy * 0.978 - 32, 64, 64),
                   background: `radial-gradient(circle, ${b.color} 0%, ${b.color}88 28%, transparent 68%)`,
                   animationDuration: `${3.2 + (i % 5) * 0.55}s`, animationDelay: `${-(i * 0.83) % 5}s` }} />
      ))}
      <Wobble name="xmas/lights" className="abs" style={at(50.2, 180.2, 919.3, 176)} />
      <Wobble name="xmas/stockings" className="abs" style={at(76, 536, 190, 120)} />
    </>
  );
}

// IN FRONT of the booth: snowy ground over its base, the snowman and a little tree, plus a tap spot over the top of
// the big tree on the right that shows a little hand-written note with an arrow.
export function ChristmasFront({ at }) {
  const [taps, setTaps] = useState(0); // counting taps replays the note each time
  return (
    <>
      {/* raised a little so its wavy top always sits above the booth's bottom line (y 852) */}
      <Wobble name="xmas/ground" className="abs" style={{ ...at(-260, 794, 1520, 130), pointerEvents: 'none' }} />
      <Wobble name="xmas/tree" className="abs" style={at(951, 560, 198, 301)} />
      <Wobble name="xmas/snowman" className="abs" style={at(-55, 596, 190, 290)} />
      <button type="button" aria-label="Our Christmas tree" className="abs" onClick={() => setTaps((n) => n + 1)}
        style={at(945, 330, 240, 235)} />
      {taps > 0 && (
        <span key={taps} className="abs tree-note" aria-live="polite" style={at(930, 80, 130, 230)}>
          <span className="boil-text" style={{ position: 'absolute', left: 0, top: 0, fontSize: '3.1cqw', lineHeight: 1, whiteSpace: 'nowrap' }}>
            {/* three short lines so it fits beside the cat, even on a narrow phone */}
            this is<br />our tree<br />treesa!
          </span>
          {/* the arrow swoops down and to the right, landing on the tree's star */}
          <Wobble name="ui/swoop" style={{ position: 'absolute', left: '18%', top: '44%', width: '76%', aspectRatio: '1' }} />
        </span>
      )}
    </>
  );
}
