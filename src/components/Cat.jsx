import { useState } from 'react';
import Wobble from './Wobble.jsx';
import { play } from '../lib/sound.js';

const LINE = 'Hello, I am Stick.';

// Says the line out loud in the deepest voice the device has. speechSynthesis is the
// browser's built-in text-to-speech; `pitch` near 0 makes it low, `rate` below 1 makes it slow.
function speak() {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { play('meow', true); return; }
  synth.cancel();                                   // stop a line that is still being said
  const say = new SpeechSynthesisUtterance(LINE);
  const english = synth.getVoices().filter((v) => /^en/i.test(v.lang));
  const male = english.find((v) => /daniel|aaron|arthur|fred|gordon|alex|david|mark|george|james|rishi|male/i.test(v.name));
  if (male) say.voice = male; else say.lang = 'en-US';
  say.pitch = 0.1; say.rate = 0.8; say.volume = 1;
  synth.speak(say);
}

// The booth cat, Stick. Tap him and he introduces himself (speech bubble + spoken line).
// `festive` dresses him in a Santa hat and plaid bow tie. `style` places him on the stage.
export default function Cat({ style, festive }) {
  const [taps, setTaps] = useState(0); // counting taps lets the bubble replay each time
  const hello = () => { speak(); setTaps((n) => n + 1); };
  return (
    <button type="button" onClick={hello} aria-label="Say hello to the cat" className="abs active:scale-95 transition-transform" style={{ ...style, transformOrigin: 'bottom center' }}>
      <Wobble name={festive ? 'xmas/cat' : 'outside/cat'} style={{ position: 'absolute', inset: 0 }} />
      {taps > 0 && (
        <span key={taps} className="bubble" style={{ position: 'absolute', right: '84%', bottom: '42%', width: '165%', height: '30%', animationDuration: '3000ms' }}>
          <Wobble name="ui/button" style={{ position: 'absolute', inset: 0 }} />
          <span className="boil-text" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.3cqw', whiteSpace: 'nowrap' }}>{LINE}</span>
        </span>
      )}
    </button>
  );
}
