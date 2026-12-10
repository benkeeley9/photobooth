import { useEffect, useState } from 'react';
import Wobble from './Wobble.jsx';
import { play, preloadMeow } from '../lib/sound.js';

// The booth cat, Stick. Tap him and he gives a little meow (speech bubble + sound).
// `festive` dresses him in a Santa hat and plaid bow tie. `style` places him on the stage.
export default function Cat({ style, festive }) {
  const [taps, setTaps] = useState(0); // counting taps lets the bubble replay each time
  useEffect(preloadMeow, []); // download the meow recording once, when the cat first appears
  const meow = () => { play('meow', true); setTaps((n) => n + 1); };
  return (
    <button type="button" onClick={meow} aria-label="Pet the cat" className="abs active:scale-95 transition-transform" style={{ ...style, transformOrigin: 'bottom center' }}>
      <Wobble name={festive ? 'xmas/cat' : 'outside/cat'} style={{ position: 'absolute', inset: 0 }} />
      {taps > 0 && (
        // a hand-drawn speech bubble whose lines boil like the rest of the booth; its tail
        // (the bottom 30% of the drawing) points down-right at the cat
        <span key={taps} className="bubble" style={{ position: 'absolute', right: '78%', bottom: '64%', padding: '1.3cqw 2.6cqw 3.4cqw', animationDuration: '1600ms' }}>
          <Wobble name="ui/speech" style={{ position: 'absolute', inset: 0 }} />
          {/* the bubble grows to fit the words, so nothing is cut off */}
          <span className="boil-text" style={{ position: 'relative', fontSize: '3.6cqw', whiteSpace: 'nowrap' }}>meow!</span>
        </span>
      )}
    </button>
  );
}
