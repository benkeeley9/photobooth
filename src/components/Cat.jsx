import { useState } from 'react';
import Wobble from './Wobble.jsx';
import { play } from '../lib/sound.js';

// The booth cat. Tap it and it says meow (speech bubble + a little synthesized sound).
// `hat` adds a Santa hat for the Christmas theme. `style` places it on the stage.
export default function Cat({ style, hat }) {
  const [meows, setMeows] = useState(0); // counting taps lets the bubble replay each time
  const meow = () => { play('meow', true); setMeows((n) => n + 1); };
  return (
    <button type="button" onClick={meow} aria-label="Pet the cat" className="abs active:scale-95 transition-transform" style={{ ...style, transformOrigin: 'bottom center' }}>
      <Wobble name="outside/cat" style={{ position: 'absolute', inset: 0 }} />
      {hat && (
        <span style={{ position: 'absolute', left: '33%', top: '-17%', width: '40%', height: '38%', transform: 'rotate(8deg)' }}>
          <span style={{ position: 'absolute', left: '14%', top: '16%', width: '70%', height: '58%', background: 'rgba(196, 40, 40, 0.5)',
                         clipPath: 'polygon(8% 100%, 30% 30%, 66% 8%, 86% 40%, 82% 78%)' }} />
          <Wobble name="xmas/hat" style={{ position: 'absolute', inset: 0 }} />
        </span>
      )}
      {meows > 0 && (
        <span key={meows} className="bubble" style={{ position: 'absolute', right: '78%', bottom: '62%', width: '95%', height: '46%' }}>
          <Wobble name="ui/button" style={{ position: 'absolute', inset: 0 }} />
          <span className="boil-text" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4.4cqw' }}>meow!</span>
        </span>
      )}
    </button>
  );
}
