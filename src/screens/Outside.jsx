import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import Cat from '../components/Cat.jsx';
import { Snowfall, ChristmasBack, ChristmasDecor, ChristmasFront } from '../components/Christmas.jsx';
import { listStrips } from '../lib/storage.js';
import { stopCamera } from '../lib/camera.js';
import { useBooth, setBooth } from '../state/booth.js';

// Sample strips shown in the lightbox until you have taken real ones.
const SAMPLE_STRIPS = [
  { tilt: -4, lift: 0 }, { tilt: 2, lift: -3 }, { tilt: -2, lift: 2 }, { tilt: 3, lift: -2 }, { tilt: -3, lift: 1 },
];

// Themes, in the order the "theme" link cycles through them. Add new ones here.
const THEMES = ['plain', 'christmas'];

// Turns drawing coordinates (the booth SVG is 1000 x 900 units) into % positions,
// so HTML overlays sit exactly on top of the drawing at any screen size.
const at = (x, y, w, h) => ({
  left: `${x / 10}%`, top: `${y / 9}%`, width: `${w / 10}%`, height: `${h / 9}%`,
});

export default function Outside() {
  // useState: a value React remembers between renders. Changing it re-draws the screen.
  const [opening, setOpening] = useState(false);
  const navigate = useNavigate();
  const { theme } = useBooth();
  const xmas = theme === 'christmas';
  const [recent, setRecent] = useState([]);   // image addresses of your last 5 strips

  // useEffect runs once the screen is showing: load the newest strips from the gallery.
  useEffect(() => {
    stopCamera();
    let alive = true, urls = [];
    listStrips().then((list) => {
      if (!alive) return;
      urls = list.slice(0, 5).map((s) => URL.createObjectURL(s.blob));
      setRecent(urls);
    }).catch(() => {});
    return () => { alive = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  function enter() {
    if (opening) return;
    setOpening(true);                          // starts the curtain sliding (CSS transition below)
    setTimeout(() => navigate('/booth'), 380); // then walk in
  }

  const nextTheme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] || THEMES[0];

  return (
    <main className="h-full flex items-center justify-center overflow-hidden">
      {/* The stage keeps the booth's 10:9 shape and fits inside any screen, either orientation */}
      <div className="stage" style={{ width: xmas ? 'min(84vw, calc(90dvh * 10 / 9))' : 'min(96vw, calc(94dvh * 10 / 9))', aspectRatio: '10 / 9' }}>
        {xmas && <ChristmasBack at={at} />}
        <Wobble name="outside/booth" className="abs inset-0" />

        {/* sign lettering */}
        <div className="abs flex items-center justify-center" style={at(76, 46, 608, 98)}>
          <span className="font-sign font-light" style={{ fontSize: '6.7cqw', letterSpacing: '0.08em', paddingTop: '0.12em', color: xmas ? '#7a1414' : undefined }}>
            PHOTOBOOTH
          </span>
        </div>

        {/* lightbox: your latest strips (samples until you have some). Tap to open the gallery. */}
        <button type="button" onClick={() => navigate('/gallery')} aria-label="Open the gallery of your strips"
          className="abs flex items-center justify-center" style={{ ...at(130, 308, 320, 184), gap: '2.2cqw' }}>
          {SAMPLE_STRIPS.map((s, i) => {
            const tilt = { transform: `rotate(${s.tilt}deg) translateY(${s.lift}%)` };
            return recent[i] ? (
              <img key={i} src={recent[i]} alt="" draggable={false}
                style={{ height: '13.6cqw', boxShadow: '0 0 0 1px rgba(17,17,17,.6)', ...tilt }} />
            ) : (
              <div key={i} className="bg-white border border-ink/70 flex flex-col"
                style={{ width: '3.4cqw', height: '13.6cqw', padding: '0.3cqw', gap: '0.3cqw', ...tilt }}>
                {[0, 1, 2, 3].map((c) => (
                  <div key={c} className="flex-1" style={{ background: `hsl(0 0% ${34 + ((i * 3 + c * 5) % 4) * 9}%)` }} />
                ))}
              </div>
            );
          })}
        </button>
        <div className="abs text-center" style={at(300, 592, 130, 70)}>
          <span className="boil-text" style={{ fontSize: '3.3cqw' }}>your<br />strips</span>
        </div>

        {/* curtain: slides left and squeezes when entering */}
        <Wobble name="outside/curtain" className="abs"
          style={{ ...at(528, 242, 244, 404), transformOrigin: 'left center',
                   transition: 'transform 360ms cubic-bezier(.5,0,.2,1)',
                   transform: opening ? 'scaleX(0.28)' : 'none' }} />

        {/* enter button: a real <button> so it works with touch and keyboard */}
        <button type="button" onClick={enter} aria-label="Enter the photobooth"
          className="abs cursor-pointer active:scale-95 transition-transform"
          style={{ ...at(548, 405, 204, 94), opacity: opening ? 0 : 1, transitionDuration: '150ms' }}>
          <Wobble name="outside/enter" className="abs inset-0" />
          <span className="abs boil-text" style={{ left: '10%', top: '27%', fontSize: '4.6cqw' }}>enter</span>
        </button>

        {xmas ? <ChristmasDecor at={at} /> : (
          <div className="abs text-center" style={at(60, 198, 880, 40)}>
            <span className="boil-text opacity-60" style={{ fontSize: '2.6cqw' }}>4 pics · $0 · no coins needed</span>
          </div>
        )}

        {/* the cat sits on the roof, right of the sign */}
        <Cat festive={xmas} style={at(750, 38, 140, 157)} />
        {xmas && <ChristmasFront at={at} />}

        <button type="button" onClick={() => navigate('/help')} aria-label="Help" className="abs" style={at(128, 752, 78, 78)}>
          <Wobble name="ui/round" className="abs inset-0" />
          <span className="abs boil-text" style={{ inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5cqw' }}>?</span>
        </button>

        <button type="button" onClick={() => setBooth({ theme: nextTheme })} className="abs boil-text underline opacity-70"
          style={{ ...at(xmas ? 150 : 60, 862, 320, 36), fontSize: '2.6cqw', textAlign: 'left' }}>
          theme: {theme} · change
        </button>
      </div>
      {xmas && <Snowfall />}
    </main>
  );
}
