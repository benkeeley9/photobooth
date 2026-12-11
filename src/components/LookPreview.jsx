import { useEffect, useMemo, useRef } from 'react';
import { drawVisible } from '../lib/camera.js';
import { makeTables, applyLook } from '../lib/look.js';

const WIDTH = 480; // preview resolution: small enough to tone every frame on an iPad

// Live camera preview with the photo look applied (tones + grain), so it matches the print.
// It copies the cropped camera picture into a small canvas many times a second and tones
// the pixels with the same code the strip uses. `video` is a ref to a playing <video>;
// `rect` is the part of the picture to show (from visibleRect).
export default function LookPreview({ video, rect, mode, look, style }) {
  const canvas = useRef(null);
  const tables = useMemo(() => makeTables(mode, look), [mode, look]); // rebuilt only when settings change
  const latest = useRef({});
  latest.current = { rect, tables };

  useEffect(() => {
    let id;
    const draw = () => {
      const v = video.current, c = canvas.current, { rect: r, tables: t } = latest.current;
      if (v && c && v.videoWidth && r) {
        const H = Math.round((WIDTH * r.h) / r.w);
        if (c.width !== WIDTH || c.height !== H) { c.width = WIDTH; c.height = H; }
        // willReadFrequently tells the browser we read pixels back every frame
        const ctx = c.getContext('2d', { willReadFrequently: true });
        drawVisible(ctx, v, r, WIDTH, H);
        const data = ctx.getImageData(0, 0, WIDTH, H);
        applyLook(data.data, t, WIDTH, H);
        ctx.putImageData(data, 0, 0);
      }
      id = requestAnimationFrame(draw); // run again on the next screen refresh
    };
    draw();
    return () => cancelAnimationFrame(id);
  }, [video]);

  return <canvas ref={canvas} style={{ display: 'block', width: '100%', height: '100%', ...style }} />;
}
