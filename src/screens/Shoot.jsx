import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import LookPreview from '../components/LookPreview.jsx';
import { place, stageStyle } from '../lib/stage.js';
import { useFrames } from '../lib/frames.js';
import { startCamera, stopCamera, grabFrame, visibleRect, zoomStyle, MIRROR } from '../lib/camera.js';
import { useBooth, setShots } from '../state/booth.js';
import { play } from '../lib/sound.js';

const p = place(1000, 800);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SHOTS = 4;

// Little cheers shown between photos. Each session picks a few at random, never the
// same one twice in a row.
const CHEERS = [
  'looking good!', 'work it!', 'silly one!', 'cute!', 'gorgeous!', 'say cheese!', 'strike a pose!',
  'love it!', 'big smile!', 'so photogenic!', 'make a face!', 'one for grandma!', 'squish together!',
  'nailed it!', 'superstar!', 'now a goofy one!', 'that is the one!', 'too cool!',
];
function pickCheers(n) {
  const pool = [...CHEERS];
  // shuffle: swap each card with a random earlier one, then take the first n
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}

export default function Shoot() {
  const navigate = useNavigate();
  const frames = useFrames();
  const { mode, frameIndex, crop, look } = useBooth();
  const [size, setSize] = useState(null);     // the camera picture's [width, height], once known
  const view = useRef({});                   // latest crop + photo shape, read by the picture-taking loop
  const video = useRef(null);            // a ref gives us the real <video> element
  const [count, setCount] = useState(null);   // 3, 2, 1 or null
  const [taken, setTaken] = useState(0);
  const [flash, setFlash] = useState(0);      // bumping this number replays the flash
  const [note, setNote] = useState('get ready…');

  useEffect(() => {
    let cancelled = false; // set when you leave the screen, so the sequence stops quietly
    (async () => {
      let stream;
      try { stream = await startCamera(); } catch { navigate('/booth', { replace: true }); return; }
      if (cancelled) return;
      const v = video.current;
      v.srcObject = stream;                 // plug the live camera into the <video>
      await v.play().catch(() => {});
      while (!v.videoWidth && !cancelled) await wait(50); // wait for the first picture
      setSize([v.videoWidth, v.videoHeight]);
      await wait(1400);

      const photos = [];
      const cheers = pickCheers(SHOTS - 1);
      for (let i = 0; i < SHOTS; i++) {
        for (const n of [3, 2, 1]) {
          if (cancelled) return;
          setCount(n); play('tick');
          await wait(1250);   // a little over a second, so each number can be read
        }
        if (cancelled) return;
        setCount(null);
        // take the picture: just the cropped part the preview shows
        photos.push(grabFrame(v, visibleRect(v.videoWidth, v.videoHeight, view.current.crop, view.current.aspect)));
        setFlash((f) => f + 1); play('shutter');
        setTaken(i + 1);
        setNote(i + 1 < SHOTS ? cheers[i] : 'all done!');
        await wait(i + 1 < SHOTS ? 1500 : 800);
      }
      if (cancelled) return;
      setShots(photos);
      stopCamera();
      navigate('/pickup', { replace: true });
    })();
    return () => { cancelled = true; };
  }, [navigate]);

  // The preview is cropped to the same shape as the frame's photo holes,
  // so what you see is what gets printed.
  const frame = frames?.length ? frames[((frameIndex % frames.length) + frames.length) % frames.length] : null;
  const slot = frame?.photos[0] || { w: 4, h: 3 };
  view.current = { crop, aspect: slot.w / slot.h };
  // once the camera size is known, zoom the preview into the saved crop
  const shown = size ? visibleRect(size[0], size[1], crop, slot.w / slot.h) : null;
  const zoom = shown ? zoomStyle(size[0], size[1], shown) : null;

  return (
    <main className="h-full flex items-center justify-center overflow-hidden">
      <div className="stage" style={stageStyle(1000, 800)}>
        <Wobble name="shoot/window" style={p(100, 50, 800, 620)} />
        <div className="flex items-center justify-center" style={p(124, 74, 752, 572)}>
          <div style={{ position: 'relative', height: '100%', maxWidth: '100%', aspectRatio: `${slot.w} / ${slot.h}`, overflow: 'hidden', background: '#222' }}>
            {/* playsInline stops iPhone/iPad Safari from going full-screen; muted lets it autoplay */}
            <video ref={video} playsInline muted autoPlay
              style={{ ...(zoom || { width: '100%', height: '100%', objectFit: 'cover' }),
                       transform: MIRROR ? 'scaleX(-1)' : 'none',
                       filter: mode === 'bw' ? 'grayscale(1)' : 'none' }} />
            {/* the toned preview (black & white / colour look + grain) sits on top of the plain video */}
            {shown && <LookPreview video={video} rect={shown} mode={mode} look={look} style={{ position: 'absolute', inset: 0 }} />}
            {count !== null && (
              <div key={count} className="pop absolute inset-0 flex items-center justify-center">
                <span className="boil-text" style={{ fontSize: '26cqw', color: '#fff', textShadow: '0 0 1.2cqw rgba(0,0,0,.75)', WebkitTextStroke: '0.35cqw #111', paintOrder: 'stroke fill' }}>{count}</span>
              </div>
            )}
            {flash > 0 && <div key={`f${flash}`} className="flash absolute inset-0 bg-white pointer-events-none" />}
          </div>
        </div>

        {/* tally: one stroke per photo taken */}
        <div className="flex items-center justify-center" style={{ ...p(100, 686, 800, 100), gap: '4cqw' }}>
          <span className="boil-text" style={{ fontSize: '4.2cqw' }}>{note}</span>
          <span className="flex" style={{ gap: '1.6cqw' }} aria-label={`${taken} of ${SHOTS} photos taken`}>
            {Array.from({ length: SHOTS }, (_, i) => (
              <span key={i} style={{ width: '0.7cqw', height: '5.5cqw', borderRadius: '1cqw', background: '#111',
                                     opacity: i < taken ? 1 : 0.15, transform: `rotate(${[4, -3, 5, -4][i]}deg)` }} />
            ))}
          </span>
        </div>

        <button type="button" onClick={() => navigate('/booth', { replace: true })} className="boil-text underline"
          style={{ ...p(0, 0, 130, 50), fontSize: '3cqw' }}>← cancel</button>
      </div>
    </main>
  );
}
