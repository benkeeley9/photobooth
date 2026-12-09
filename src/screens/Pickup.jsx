import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import { place, stageStyle } from '../lib/stage.js';
import { loadFrames } from '../lib/frames.js';
import { finishStrip } from '../lib/storage.js';
import { stopCamera } from '../lib/camera.js';
import { getBooth, getShots } from '../state/booth.js';
import { play } from '../lib/sound.js';
import { shareStrip } from '../lib/share.js';

const p = place(1000, 1000);
const WAIT_SECONDS = 5;

export default function Pickup() {
  const navigate = useNavigate();
  const [seconds, setSeconds] = useState(WAIT_SECONDS);
  const [strip, setStrip] = useState(null);   // { id, url } once composed and saved
  const [failed, setFailed] = useState(false);
  const [out, setOut] = useState(false);      // true = strip has started sliding out

  // Compose and save straight away: the strip is safely in the gallery before the
  // countdown even finishes, with no tap needed.
  useEffect(() => {
    stopCamera();
    const shots = getShots();
    if (!shots.length) { navigate('/booth', { replace: true }); return; }
    let alive = true, url = null;
    (async () => {
      try {
        const frames = await loadFrames();
        const { mode, frameIndex } = getBooth();
        const frame = frames[((frameIndex % frames.length) + frames.length) % frames.length];
        const record = await finishStrip(shots, frame, mode);
        if (!alive) return;
        url = URL.createObjectURL(record.blob); // temporary address for showing the saved image
        setStrip({ id: record.id, url, blob: record.blob, createdAt: record.createdAt });
      } catch (err) {
        console.error(err);
        if (alive) setFailed(true);
      }
    })();
    return () => { alive = false; if (url) URL.revokeObjectURL(url); };
  }, [navigate]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  // When the timer is done AND the strip is ready, print it.
  const ready = seconds <= 0 && !!strip;
  useEffect(() => {
    if (!ready) return;
    play('whirr');
    const t = setTimeout(() => setOut(true), 60); // next tick, so the slide animates
    return () => clearTimeout(t);
  }, [ready]);

  // Taking the strip counts as a tap, and a tap is the one moment a website may open the
  // share sheet. So we open it right here: "Save Image" is then the only thing left to press.
  const takeStrip = () => {
    if (getBooth().autoShare) shareStrip(strip.blob, strip.createdAt, { fallback: false }).catch(() => {});
    navigate(`/strip/${strip.id}`, { replace: true });
  };

  return (
    <main className="h-full flex items-center justify-center overflow-hidden">
      <div className="stage" style={stageStyle(1000, 1000)}>
        <Wobble name="pickup/sign" style={p(240, 30, 520, 280)} />
        <div className="flex flex-col items-center justify-center font-sign font-light" style={{ ...p(260, 50, 480, 240), fontSize: '6.4cqw', letterSpacing: '0.08em', lineHeight: 1.12 }}>
          <span>PHOTOS</span><span>DELIVERED</span><span>HERE IN</span>
        </div>

        <Wobble name="pickup/timer" style={p(425, 322, 150, 150)} />
        <div className="flex items-center justify-center" style={p(425, 322, 150, 150)}>
          <span className="boil-text" style={{ fontSize: failed ? '3.4cqw' : '9cqw' }}>
            {failed ? 'oops' : seconds > 0 ? seconds : strip ? '✓' : '…'}
          </span>
        </div>
        <Wobble name="pickup/arrow" style={p(470, 482, 60, 100)} />

        {/* the strip slides down out of the slot */}
        <div style={{ ...p(442, 632, 116, 350), overflow: 'hidden' }}>
          {strip && (
            <button type="button" onClick={takeStrip} aria-label="Take your photo strip"
              style={{ display: 'block', width: '100%', transform: out ? 'translateY(0)' : 'translateY(-104%)',
                       transition: 'transform 2200ms cubic-bezier(.3,.1,.3,1)' }}>
              <img src={strip.url} alt="Your photo strip" draggable={false}
                style={{ display: 'block', width: '100%', boxShadow: '0 0 0 1px rgba(17,17,17,.5)' }} />
            </button>
          )}
        </div>
        <Wobble name="pickup/slot" style={p(290, 588, 420, 70)} />

        <div className="text-center" style={p(590, 760, 380, 110)}>
          {out && <span className="boil-text" style={{ fontSize: '4.2cqw' }}>← tap your strip<br />to save it</span>}
          {failed && (
            <button type="button" onClick={() => navigate('/booth', { replace: true })} className="boil-text underline" style={{ fontSize: '3.6cqw' }}>
              printing failed · try again
            </button>
          )}
        </div>
        <div className="text-center" style={p(30, 770, 380, 60)}>
          {strip && <span className="boil-text opacity-70" style={{ fontSize: '3.2cqw' }}>saved to gallery ✓</span>}
        </div>
      </div>
    </main>
  );
}
