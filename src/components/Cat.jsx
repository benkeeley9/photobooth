import { useState } from 'react';
import Wobble from './Wobble.jsx';
import { play } from '../lib/sound.js';

// The booth cat. Tap it and it says meow (speech bubble + a little synthesized sound).
// `festive` dresses it in a Santa hat and plaid bow tie. `style` places it on the stage.
export default function Cat({ style, festive }) {
  const [meows, setMeows] = useState(0); // counting taps lets the bubble replay each time
  const meow = () => { play('meow', true); setMeows((n) => n + 1); };
  return (
    <button type="button" onClick={meow} aria-label="Pet the cat" className="abs active:scale-95 transition-transform" style={{ ...style, transformOrigin: 'bottom center' }}>
      <Wobble name={festive ? 'xmas/cat' : 'outside/cat'} style={{ position: 'absolute', inset: 0 }} />
      {meows > 0 && (
        <span key={meows} className="bubble" style={{ position: 'absolute', right: '82%', bottom: '44%', width: '82%', height: '30%' }}>
          <Wobble name="ui/button" style={{ position: 'absolute', inset: 0 }} />
          <span className="boil-text" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '4.4cqw' }}>meow!</span>
        </span>
      )}
    </button>
  );
}
