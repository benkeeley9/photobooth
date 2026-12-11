import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import { startCamera, stopCamera, cameraProblem, visibleRect, zoomRange, setZoom, MIRROR } from '../lib/camera.js';
import { getBooth, setBooth } from '../state/booth.js';

// Settings screen for zooming the camera in: shows the whole live camera picture with a
// box on it. Only what is inside the box ends up in the photos. Set once by the booth
// owner (it is tucked away in settings), so guests just see the zoomed-in view.
//
// The box always has the photos' shape (4:3). Drag inside it to move it, drag a corner
// to resize it, or drag anywhere outside it to draw a new one.

const ASPECT = 4 / 3;   // every frame's photo holes are 4:3
const MIN = 0.15;       // smallest box, as a share of the picture's width
const HANDLE_PX = 36;   // how close to a corner a finger must land to grab it
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export default function Crop() {
  const navigate = useNavigate();
  const video = useRef(null);
  const area = useRef(null);             // the picture's box on screen, for finger maths
  const drag = useRef(null);             // what the current finger drag is doing
  const [size, setSize] = useState(null);       // camera picture [width, height]
  const [rect, setRect] = useState(null);       // the crop box, as fractions of the picture
  const [problem, setProblem] = useState(null);
  const [range, setRange] = useState(null);     // the camera's own zoom, if Safari offers it
  const [zoom, setZoomLevel] = useState(getBooth().zoom);

  // Box height per unit of box width, in fractions, so the box stays 4:3 on the real picture.
  const k = size ? size[0] / (size[1] * ASPECT) : 1;
  const whole = (vw, vh) => {
    const r = visibleRect(vw, vh, null, ASPECT);  // the biggest 4:3 box that fits, centred
    return { x: r.x / vw, y: r.y / vh, w: r.w / vw, h: r.h / vh };
  };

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
        if (!alive) return;
        const vw = v.videoWidth, vh = v.videoHeight;
        setSize([vw, vh]);
        setRange(zoomRange());
        // start from the saved crop (snapped to 4:3 for this camera) or the whole picture
        const saved = getBooth().crop;
        const r = visibleRect(vw, vh, saved, ASPECT);
        setRect(saved ? { x: r.x / vw, y: r.y / vh, w: r.w / vw, h: r.h / vh } : whole(vw, vh));
      } catch (err) {
        if (alive) setProblem(cameraProblem(err));
      }
    })();
    return () => { alive = false; stopCamera(); };
  }, []);

  // Where a finger is, as fractions of the picture (0..1 across and down).
  const at = (e) => {
    const b = area.current.getBoundingClientRect();
    return { x: clamp((e.clientX - b.left) / b.width, 0, 1), y: clamp((e.clientY - b.top) / b.height, 0, 1), b };
  };

  // Grows a 4:3 box out from a fixed corner (`a`) towards the finger, staying inside the picture.
  const fromCorner = (a, p) => {
    const dx = p.x - a.x, dy = p.y - a.y;
    const room = Math.min(dx >= 0 ? 1 - a.x : a.x, (dy >= 0 ? 1 - a.y : a.y) / k);
    const w = clamp(Math.max(Math.abs(dx), Math.abs(dy) / k), Math.min(MIN, room), room);
    return { x: dx >= 0 ? a.x : a.x - w, y: dy >= 0 ? a.y : a.y - w * k, w, h: w * k };
  };

  const down = (e) => {
    if (!rect) return;
    e.currentTarget.setPointerCapture(e.pointerId); // keep getting moves even off the box
    const p = at(e);
    const corners = [[rect.x, rect.y], [rect.x + rect.w, rect.y], [rect.x, rect.y + rect.h], [rect.x + rect.w, rect.y + rect.h]];
    const hit = corners.findIndex(([cx, cy]) => Math.hypot((p.x - cx) * p.b.width, (p.y - cy) * p.b.height) < HANDLE_PX);
    if (hit >= 0) {
      const [ox, oy] = corners[3 - hit];          // the opposite corner stays put
      drag.current = { kind: 'resize', anchor: { x: ox, y: oy } };
    } else if (p.x > rect.x && p.x < rect.x + rect.w && p.y > rect.y && p.y < rect.y + rect.h) {
      drag.current = { kind: 'move', dx: p.x - rect.x, dy: p.y - rect.y };
    } else {
      drag.current = { kind: 'resize', anchor: { x: p.x, y: p.y } };   // draw a new box
    }
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = at(e);
    if (d.kind === 'move') {
      setRect((r) => ({ ...r, x: clamp(p.x - d.dx, 0, 1 - r.w), y: clamp(p.y - d.dy, 0, 1 - r.h) }));
    } else {
      setRect(fromCorner(d.anchor, p));
    }
  };
  const up = () => { drag.current = null; };

  const save = () => {
    // a box covering (almost) the whole picture means "no crop"
    const full = size && rect.w >= whole(size[0], size[1]).w - 0.001;
    setBooth({ crop: full ? null : rect, zoom: range ? zoom : null });
    navigate('/help?settings', { replace: true });
  };

  const pct = (v) => `${v * 100}%`;
  return (
    <main className="page h-full flex flex-col items-center justify-center" style={{ padding: '3vmin', gap: '2.4vmin' }}>
      <span className="font-sign font-light" style={{ fontSize: '1.6em', letterSpacing: '0.12em' }}>CAMERA CROP</span>
      <span className="boil-text text-center" style={{ maxWidth: '34em' }}>
        Only what is inside the box goes in the photos. Drag the box to move it, drag a corner to resize it, or drag outside it to draw a new one.
      </span>

      <div ref={area} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        style={{ position: 'relative', overflow: 'hidden', background: '#222', touchAction: 'none', userSelect: 'none',
                 aspectRatio: size ? `${size[0]} / ${size[1]}` : '4 / 3',
                 width: `min(92vw, calc(62dvh * ${size ? size[0] / size[1] : ASPECT}))` }}>
        <video ref={video} playsInline muted autoPlay
          style={{ width: '100%', height: '100%', objectFit: 'fill', maxWidth: 'none', transform: MIRROR ? 'scaleX(-1)' : 'none' }} />
        {rect && (
          // the huge shadow darkens everything outside the box
          <div style={{ position: 'absolute', left: pct(rect.x), top: pct(rect.y), width: pct(rect.w), height: pct(rect.h),
                        boxShadow: '0 0 0 100vmax rgba(0,0,0,0.55)', outline: '0.35vmin dashed #fff', pointerEvents: 'none' }}>
            {[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => (
              <span key={`${cx}${cy}`} style={{ position: 'absolute', left: pct(cx), top: pct(cy), width: '2.6vmin', height: '2.6vmin',
                transform: 'translate(-50%, -50%)', background: '#fff', border: '0.3vmin solid #111', borderRadius: '0.6vmin' }} />
            ))}
          </div>
        )}
        {problem && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ color: '#fff', padding: '4vmin' }}>
            <span style={{ fontSize: '1.3em' }}>{problem.text}</span>
            <span style={{ fontSize: '0.8em', marginTop: '1vmin' }}>{problem.hint}</span>
          </div>
        )}
      </div>

      {/* the camera's own zoom: sharper than cropping, but only some browsers allow it */}
      {range && (
        <label className="flex items-center" style={{ gap: '1em' }}>
          <span className="boil-text">camera zoom</span>
          <input type="range" min={range.min} max={range.max} step={range.step || 0.1} value={zoom || range.min}
            onChange={(e) => { const z = Number(e.target.value); setZoomLevel(z); setZoom(z); }}
            style={{ accentColor: '#111', width: '16em' }} />
          <span style={{ fontSize: '0.8em' }}>{(zoom || range.min).toFixed(1)}x</span>
        </label>
      )}
      {/* how many camera pixels each photo gets: a small box means a softer photo */}
      {size && rect && (() => {
        const px = Math.round(rect.w * size[0]);
        return (
          <span style={{ fontSize: '0.8em', opacity: 0.75 }}>
            camera {size[0]}×{size[1]} · each photo {px}×{Math.round(px * 3 / 4)}{px < 900 ? ' · a little soft, try a bigger box' : ''}
          </span>
        );
      })()}
      <div className="flex flex-wrap justify-center" style={{ gap: '2.4vmin' }}>
        <DoodleButton onClick={() => { if (range) setZoom(getBooth().zoom || range.min); navigate('/help?settings', { replace: true }); }}>cancel</DoodleButton>
        <DoodleButton onClick={() => size && setRect(whole(size[0], size[1]))}>whole picture</DoodleButton>
        <DoodleButton onClick={() => rect && save()}>save</DoodleButton>
      </div>
    </main>
  );
}
