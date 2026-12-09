import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import FrameStrip from '../components/FrameStrip.jsx';
import Toggle from '../components/Toggle.jsx';
import Lever from '../components/Lever.jsx';
import EyeLevel from '../components/EyeLevel.jsx';
import { place, stageStyle } from '../lib/stage.js';
import { useFrames } from '../lib/frames.js';
import { startCamera, stopCamera, cameraProblem } from '../lib/camera.js';
import { useBooth, setBooth } from '../state/booth.js';
import { useIdle } from '../lib/useIdle.js';
import { play, unlockSound } from '../lib/sound.js';

const p = place(1000, 1000);
const hand = (size) => ({ fontSize: `${size}cqw` });

export default function Inside() {
  const navigate = useNavigate();
  const frames = useFrames();
  const { mode, frameIndex, sound } = useBooth();
  // camera: 'starting' | 'ready' | { text, hint } when something went wrong
  const [camera, setCamera] = useState('starting');

  const connect = () => {
    setCamera('starting');
    startCamera().then(() => setCamera('ready')).catch((err) => setCamera(cameraProblem(err)));
  };
  // Ask for the camera as soon as you step in, so permission is sorted before shooting.
  useEffect(connect, []);

  // Kiosk: nobody touched anything for 90 s -> back outside, camera off.
  useIdle(90_000, () => { stopCamera(); navigate('/'); });

  const count = frames?.length || 0;
  const index = count ? ((frameIndex % count) + count) % count : 0;
  const frame = count ? frames[index] : null;
  const step = (d) => { unlockSound(); play('tick'); setBooth({ frameIndex: (index + d + count) % count }); };

  const ready = camera === 'ready' && !!frame;
  const shoot = () => { if (ready) { unlockSound(); navigate('/shoot'); } };
  const problem = typeof camera === 'object' ? camera : null;

  return (
    <main className="h-full flex items-center justify-center overflow-hidden" style={{ paddingTop: '6vmin' }}>
      <EyeLevel />
      <div className="stage" style={stageStyle(1000, 1000, '6vmin')}>

        {/* status screen */}
        <Wobble name="inside/screen" style={p(150, 40, 700, 110)} />
        <div className="flex items-center justify-center text-center" style={{ ...p(170, 56, 660, 78), gap: '2cqw' }}>
          {problem ? (
            <>
              <span className="boil-text" style={hand(4.2)}>{problem.text}</span>
              <button type="button" onClick={connect} className="boil-text underline" style={{ ...hand(3.6), padding: '1cqw' }}>retry</button>
            </>
          ) : (
            <span className="boil-text" style={hand(4.2)}>
              {camera === 'starting' ? 'warming up the camera…' : 'camera ready · pick a frame'}
            </span>
          )}
        </div>
        {problem && (
          <div className="text-center" style={p(150, 152, 700, 30)}>
            <span className="opacity-70" style={{ fontSize: '1.7cqw' }}>{problem.hint}</span>
          </div>
        )}

        {/* lightbox with the frame picker */}
        <Wobble name="inside/lightbox" style={p(330, 185, 340, 440)} />
        <div className="flex items-center justify-center" style={p(408, 211, 184, 388)}>
          {frame && <FrameStrip frame={frame} bw={mode === 'bw'} style={{ height: '100%' }} />}
        </div>
        <button type="button" aria-label="Previous frame" onClick={() => step(-1)} disabled={count < 2} style={p(340, 345, 66, 120)}>
          <Wobble name="ui/chevL" style={{ position: 'absolute', inset: '12% 10%' }} />
        </button>
        <button type="button" aria-label="Next frame" onClick={() => step(1)} disabled={count < 2} style={p(594, 345, 66, 120)}>
          <Wobble name="ui/chevR" style={{ position: 'absolute', inset: '12% 10%' }} />
        </button>
        <div className="text-center" style={p(330, 628, 340, 30)}>
          <span className="boil-text opacity-70" style={hand(2.6)}>{frame ? `${frame.name} · ${index + 1}/${count}` : ''}</span>
        </div>

        {/* eye level sign */}
        <div className="text-center" style={p(150, 262, 170, 44)}><span className="boil-text" style={hand(4)}>eye level</span></div>
        <Wobble name="inside/eyeArrow" style={p(160, 308, 150, 50)} />

        {/* price sticker */}
        <Wobble name="inside/sticker" style={{ ...p(712, 400, 140, 140), transform: 'rotate(6deg)' }} />
        <div className="flex items-center justify-center text-center" style={{ ...p(712, 400, 140, 140), transform: 'rotate(6deg)' }}>
          <span className="boil-text" style={{ ...hand(3.3), lineHeight: 0.9 }}>$0<br />=<br />4 pics</span>
        </div>

        {/* b&w / color switch */}
        <div className="flex items-center justify-end" style={p(300, 668, 122, 60)}>
          <span className="boil-text" style={{ ...hand(3.6), opacity: mode === 'bw' ? 1 : 0.45 }}>b&amp;w</span>
        </div>
        <Toggle style={p(435, 668, 130, 60)} />
        <div className="flex items-center" style={p(578, 668, 122, 60)}>
          <span className="boil-text" style={{ ...hand(3.6), opacity: mode === 'color' ? 1 : 0.45 }}>color</span>
        </div>

        {/* instructions */}
        <Wobble name="inside/instructions" style={p(40, 758, 640, 220)} />
        {[
          ['1', 'flip the switch for b&w or color'],
          ['2', 'pick a frame with the arrows'],
          ['3', 'pull the lever (or press green) and smile 4 times'],
        ].map(([n, text], i) => (
          <div key={n} className="flex items-start" style={{ ...p(58 + i * 210, 778, 190, 180), gap: '1cqw' }}>
            <span className="font-sign" style={{ fontSize: '5cqw', lineHeight: 1 }}>{n}</span>
            <span className="boil-text" style={{ ...hand(2.9), lineHeight: 1.05, paddingTop: '1.2cqw' }}>{text}</span>
          </div>
        ))}

        {/* select panel with the green button */}
        <div className="text-center" style={p(700, 722, 110, 32)}><span className="boil-text" style={hand(3)}>select</span></div>
        <Wobble name="inside/selectPanel" style={p(700, 758, 110, 220)} />
        <button type="button" onClick={shoot} disabled={!ready} aria-label="Start taking photos"
          className="rounded-full active:scale-90 transition-transform"
          style={{ ...p(734, 785, 42, 42), background: 'var(--color-go)', opacity: ready ? 1 : 0.35,
                   boxShadow: 'inset 0 -0.4cqw 0 rgba(0,0,0,.18)' }} />

        {/* pull lever */}
        <div className="text-center" style={p(840, 566, 140, 34)}><span className="boil-text" style={hand(3.2)}>pull ↓</span></div>
        <Lever onPull={shoot} disabled={!ready} style={{ ...p(860, 608, 100, 370), opacity: ready ? 1 : 0.4 }} />

        {/* corner controls */}
        <button type="button" onClick={() => { stopCamera(); navigate('/'); }} className="boil-text underline"
          style={{ ...p(20, 20, 120, 50), ...hand(2.8) }}>← out</button>
        <button type="button" onClick={() => setBooth({ sound: !sound })} className="boil-text underline"
          style={{ ...p(850, 20, 140, 50), ...hand(2.8) }} aria-pressed={sound}>sound: {sound ? 'on' : 'off'}</button>
      </div>
    </main>
  );
}
