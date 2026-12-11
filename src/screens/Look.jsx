import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import LookPreview from '../components/LookPreview.jsx';
import { startCamera, stopCamera, cameraProblem, visibleRect } from '../lib/camera.js';
import { DEFAULT_LOOK, SLIDERS } from '../lib/look.js';
import { useBooth, setBooth } from '../state/booth.js';

// Settings screen for the photo look: brightness, contrast, black point, warmth (and
// saturation for color), separately for black & white and color, plus film grain on/off.
// A live camera preview shows the result. Changes save as you go.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Look() {
  const navigate = useNavigate();
  const { look, crop, mode: boothMode } = useBooth();
  const [mode, setMode] = useState(boothMode);   // which look is being edited
  const video = useRef(null);
  const [size, setSize] = useState(null);
  const [problem, setProblem] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const stream = await startCamera();
        if (!alive) return;
        const v = video.current;
        v.srcObject = stream;
        await v.play().catch(() => {});
        while (!v.videoWidth && alive) await wait(50);
        if (alive) setSize([v.videoWidth, v.videoHeight]);
      } catch (err) {
        if (alive) setProblem(cameraProblem(err));
      }
    })();
    return () => { alive = false; stopCamera(); };
  }, []);

  const set = (key, value) => setBooth({ look: { ...look, [mode]: { ...look[mode], [key]: value } } });
  const shown = size ? visibleRect(size[0], size[1], crop, 4 / 3) : null;
  const tab = (m, label) => (
    <DoodleButton onClick={() => setMode(m)} style={{ opacity: mode === m ? 1 : 0.45 }}>{label}</DoodleButton>
  );

  return (
    <main className="page h-full overflow-auto flex flex-col items-center" style={{ padding: '3vmin', gap: '2vmin' }}>
      <span className="font-sign font-light" style={{ fontSize: '1.6em', letterSpacing: '0.12em' }}>PHOTO LOOK</span>
      <div className="flex" style={{ gap: '2vmin' }}>{tab('bw', 'black & white')}{tab('color', 'color')}</div>

      <div style={{ position: 'relative', overflow: 'hidden', background: '#222', aspectRatio: '4 / 3', flexShrink: 0,
                    width: 'min(88vw, calc(40dvh * 4 / 3))' }}>
        {/* the plain camera feeds the toned preview; it sits underneath, covered */}
        <video ref={video} playsInline muted autoPlay style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.01 }} />
        {shown && <LookPreview video={video} rect={shown} mode={mode} look={look} style={{ position: 'absolute', inset: 0 }} />}
        {problem && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ color: '#fff', padding: '4vmin' }}>
            <span style={{ fontSize: '1.3em' }}>{problem.text}</span>
            <span style={{ fontSize: '0.8em', marginTop: '1vmin' }}>{problem.hint}</span>
          </div>
        )}
      </div>

      {/* one slider per setting; <input type="range"> is the browser's built-in slider */}
      <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(10em, 22em) 3em', alignItems: 'center', columnGap: '1em', rowGap: '0.3em' }}>
        {SLIDERS.filter(([key]) => key in look[mode]).map(([key, label, min, max, step]) => (
          <label key={key} style={{ display: 'contents' }}>
            <span className="boil-text">{label}</span>
            <input type="range" min={min} max={max} step={step} value={look[mode][key]}
              onChange={(e) => set(key, Number(e.target.value))} style={{ accentColor: '#111', width: '100%' }} />
            <span style={{ fontSize: '0.8em', textAlign: 'right' }}>{look[mode][key].toFixed(2)}</span>
          </label>
        ))}
      </div>

      <div className="flex flex-wrap justify-center" style={{ gap: '2vmin' }}>
        <DoodleButton onClick={() => setBooth({ look: { ...look, grain: !look.grain } })}>grain {look.grain ? 'on' : 'off'}</DoodleButton>
        <DoodleButton onClick={() => setBooth({ look: { ...look, [mode]: DEFAULT_LOOK[mode] } })}>reset {mode === 'bw' ? 'b&w' : 'color'}</DoodleButton>
        <DoodleButton onClick={() => navigate('/help?settings', { replace: true })}>done</DoodleButton>
      </div>
    </main>
  );
}
