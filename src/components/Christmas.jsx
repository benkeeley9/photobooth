// Everything the Christmas theme adds to the front of the booth.
// Colours are soft "washes" painted behind the black line drawings, like watercolour.
import { useEffect, useMemo, useState } from 'react';
import Wobble from './Wobble.jsx';

const RED = 'rgba(196, 40, 40, 0.16)';
const GREEN = 'rgba(30, 130, 70, 0.18)';
const BULB_COLORS = ['#e23b3b', '#2fa84f', '#f2b01e', '#3b7be2', '#f27a1e', '#d94fb0'];
const rand = (min, max) => min + Math.random() * (max - min);

// One light bulb. It picks a new colour (or goes dim) at its own random pace,
// so the string twinkles unevenly like old lights.
function Bulb({ style, start }) {
  const [look, setLook] = useState({ color: BULB_COLORS[start % BULB_COLORS.length], on: true });
  useEffect(() => {
    let timer;
    const blink = () => {
      setLook({ color: BULB_COLORS[Math.floor(Math.random() * BULB_COLORS.length)], on: Math.random() > 0.22 });
      timer = setTimeout(blink, rand(350, 1900));
    };
    timer = setTimeout(blink, rand(200, 1500));
    return () => clearTimeout(timer);
  }, []);
  return (
    <span style={style}>
      {/* the glass: a coloured oval sitting behind the drawn outline */}
      <span style={{ position: 'absolute', left: '15%', top: '28%', width: '70%', height: '66%', borderRadius: '50%',
                     background: look.color, opacity: look.on ? 0.9 : 0.22,
                     boxShadow: look.on ? `0 0 1.6cqw 0.3cqw ${look.color}` : 'none',
                     transition: 'opacity 180ms, background 180ms, box-shadow 180ms' }} />
      <Wobble name="xmas/bulb" style={{ position: 'absolute', inset: 0 }} />
    </span>
  );
}

// Snow falling over the whole screen. Flake positions are rolled once (useMemo) so
// they do not jump every time React re-draws.
export function Snowfall({ count = 34 }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i, left: rand(0, 100), size: rand(1.2, 3.2), time: rand(9, 22), delay: -rand(0, 22),
    drift: rand(-12, 12), spin: rand(-260, 260), opacity: rand(0.25, 0.6), rest: rand(5, 95),
  })), [count]);
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <img key={f.id} src="/drawings/xmas/flake1.svg" alt=""
          style={{ left: `${f.left}%`, width: `${f.size}vmin`, height: `${f.size}vmin`, opacity: f.opacity,
                   animationDuration: `${f.time}s`, animationDelay: `${f.delay}s`,
                   '--drift': `${f.drift}vw`, '--spin': `${f.spin}deg`, '--rest': `${f.rest}%` }} />
      ))}
    </div>
  );
}

// Big faint snowflakes pinned in the background, wobbling with everything else.
const BACK_FLAKES = [
  [4, 8, 13, -8], [86, 5, 10, 14], [92, 44, 15, 5], [2, 52, 11, 20], [10, 86, 14, -12], [80, 84, 12, 9], [46, 2, 8, 0],
];
export function BackgroundFlakes() {
  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {BACK_FLAKES.map(([x, y, size, turn], i) => (
        <Wobble key={i} name="xmas/flake"
          style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: `${size}vmin`, height: `${size}vmin`,
                   opacity: 0.13, transform: `rotate(${turn}deg)` }} />
      ))}
    </div>
  );
}

// Soft colour behind parts of the booth. Goes UNDER the booth drawing.
export function ChristmasWashes({ at }) {
  return (
    <>
      <div className="abs" style={{ ...at(76, 46, 608, 98), background: RED }} />           {/* sign */}
      <div className="abs" style={{ ...at(60, 192, 880, 50), background: GREEN }} />         {/* roof band */}
      <div className="abs" style={{ ...at(528, 246, 244, 380), background: RED, borderRadius: '0 0 30% 30% / 0 0 6% 6%' }} /> {/* curtain */}
    </>
  );
}

// Lights, stockings and tree. Goes OVER the booth drawing.
export function ChristmasDecor({ at }) {
  return (
    <>
      {/* string of lights along the roof: 11 bulbs hang from the low points of the wire */}
      <Wobble name="xmas/wire" className="abs" style={at(60, 190, 880, 60)} />
      {Array.from({ length: 11 }, (_, i) => (
        <Bulb key={i} start={i} style={{ ...at(60 + 40 + i * 80 - 15, 190 + 24, 30, 46), position: 'absolute' }} />
      ))}

      {/* three stockings on a string */}
      <Wobble name="xmas/string" className="abs" style={at(72, 540, 190, 20)} />
      {[[84, 548, RED], [138, 553, GREEN], [192, 548, RED]].map(([x, y, wash], i) => (
        <span key={i} className="abs" style={{ ...at(x, y, 60, 92), transform: `rotate(${[-4, 2, 5][i]}deg)`, transformOrigin: 'top center' }}>
          <span style={{ position: 'absolute', left: '20%', top: '24%', width: '58%', height: '70%', background: wash, borderRadius: '10% 10% 45% 45%' }} />
          <Wobble name="xmas/stocking" style={{ position: 'absolute', inset: 0 }} />
        </span>
      ))}

      {/* tree in front of the right-hand panel; clip-path cuts the green wash into a triangle */}
      <span className="abs" style={at(782, 542, 160, 310)}>
        <span style={{ position: 'absolute', inset: 0, background: 'rgba(30, 130, 70, 0.26)',
                       clipPath: 'polygon(50% 13%, 5% 84.5%, 95% 84.5%)' }} />
        <span style={{ position: 'absolute', left: '37%', top: '1%', width: '26%', height: '13%', background: 'rgba(242, 176, 30, 0.55)',
                       clipPath: 'polygon(50% 0, 62% 36%, 100% 38%, 70% 60%, 80% 100%, 50% 76%, 20% 100%, 30% 60%, 0 38%, 38% 36%)' }} />
        <Wobble name="xmas/tree" style={{ position: 'absolute', inset: 0 }} />
        {/* a few ornaments */}
        {[[38, 33, '#e23b3b'], [58, 47, '#f2b01e'], [30, 62, '#3b7be2'], [66, 68, '#e23b3b'], [48, 76, '#f2b01e']].map(([x, y, c], i) => (
          <span key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: '8%', aspectRatio: '1', borderRadius: '50%',
                                 background: c, opacity: 0.85, boxShadow: '0 0 0 0.18cqw #111' }} />
        ))}
      </span>
    </>
  );
}
