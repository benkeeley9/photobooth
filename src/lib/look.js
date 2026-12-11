// The "photo look": how black & white and colour photos are toned, plus a light film grain.
// The same code runs on the live previews (small, every frame) and on the printed strip,
// so what you see while shooting is what you get. Tuned once in settings (/look).

// Defaults. Black & white is modelled on a real photo-booth strip: warm sepia, deep
// crushed blacks, dimmed highlights and dark edges (vignette). Colour is nearly neutral.
export const DEFAULT_LOOK = {
  bw:    { bright: 0.97, contrast: 1.3, black: 0.06, white: 0.9, warmth: 1, vignette: 0.6 },
  color: { bright: 1, contrast: 1.04, black: 0.02, white: 1, warmth: 0.1, saturation: 1.05, vignette: 0.15 },
  grain: true,
};

// The sliders on the settings screen: [key, label, min, max, step]. Saturation is colour only.
export const SLIDERS = [
  ['bright', 'brightness', 0.7, 1.3, 0.01],
  ['contrast', 'contrast', 0.7, 1.8, 0.01],
  ['black', 'black point', -0.1, 0.25, 0.005],
  ['white', 'white point', 0.6, 1, 0.01],
  ['warmth', 'warmth', -1, 1.5, 0.05],
  ['saturation', 'saturation', 0, 1.8, 0.01],
  ['vignette', 'dark edges', 0, 1, 0.01],
];

const GRAIN = 9; // film grain strength: each pixel moves by up to ±9 of 255 levels. Very light.

// Fills in any missing values (from an older saved look) with the defaults.
export function withDefaults(look) {
  return {
    bw: { ...DEFAULT_LOOK.bw, ...look?.bw },
    color: { ...DEFAULT_LOOK.color, ...look?.color },
    grain: look?.grain ?? DEFAULT_LOOK.grain,
  };
}

// Lookup tables, worked out once per setting change instead of per pixel, to keep it fast.
//  tone: input level -> output level. Black point pulls dark greys to black (negative values
//        lift blacks instead), contrast spreads tones from mid-grey, white point dims the
//        brightest tones, brightness scales everything.
//  r/g/b: output level -> each colour channel, adding the warm tint. At warmth 1 this is the
//        reference strip's sepia: red about +5, blue about -11 levels, fading out at pure black.
export function makeTables(mode, look) {
  const full = withDefaults(look), t = full[mode];
  const tone = new Float32Array(256);
  const r = new Uint8ClampedArray(256), g = new Uint8ClampedArray(256), b = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    let v = (i / 255 - t.black) / (1 - t.black);
    v = ((v - 0.5) * t.contrast + 0.5) * t.bright;
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    tone[i] = 255 * v * t.white;
    const fade = Math.min(1, i / 25) * (i > 215 ? 1 - ((i - 215) / 40) * 0.5 : 1); // tint is weaker at the very ends
    r[i] = i + 5 * t.warmth * fade;
    g[i] = i;
    b[i] = i - 11 * t.warmth * fade;
  }
  return { tone, r, g, b, bw: mode === 'bw', saturation: mode === 'bw' ? 1 : t.saturation,
           vignette: t.vignette, grain: full.grain ? GRAIN : 0, masks: new Map() };
}

// Vignette: how much light each pixel keeps (1 in the middle, darker towards the edges and
// most in the corners). Worked out once per picture size and kept in the tables.
function vignetteMask(tables, w, h) {
  const key = `${w}x${h}`;
  if (!tables.masks.has(key)) {
    const m = new Float32Array(w * h), a = tables.vignette;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const d = Math.hypot((x / (w - 1)) * 2 - 1, (y / (h - 1)) * 2 - 1);  // 0 centre, 1 edge middle, 1.41 corner
        const e = Math.min(1, Math.max(0, (d - 0.55) / 0.85));
        m[y * w + x] = 1 - a * e * e * (3 - 2 * e);                       // smooth fall-off
      }
    }
    tables.masks.set(key, m);
  }
  return tables.masks.get(key);
}

// Applies the look to raw pixels ([r, g, b, a, r, g, b, a, ...]) of a w x h picture, in place.
export function applyLook(px, tables, w, h) {
  const { tone, r, g, b, bw, saturation: s, grain } = tables;
  const mask = tables.vignette > 0 ? vignetteMask(tables, w, h) : null;
  for (let i = 0, p = 0; i < px.length; i += 4, p++) {
    let R = px[i], G = px[i + 1], B = px[i + 2];
    const l = 0.299 * R + 0.587 * G + 0.114 * B;
    const m = mask ? mask[p] : 1;
    // grain: the same random nudge on all three channels, so it is speckle, not colour noise
    const n = grain ? (Math.random() + Math.random() - 1) * grain : 0;
    if (bw) {
      const v = tone[l | 0] * m | 0;
      px[i] = r[v] + n; px[i + 1] = g[v] + n; px[i + 2] = b[v] + n;
    } else {
      if (s !== 1) {
        R = l + (R - l) * s; G = l + (G - l) * s; B = l + (B - l) * s;
        R = R < 0 ? 0 : R > 255 ? 255 : R; G = G < 0 ? 0 : G > 255 ? 255 : G; B = B < 0 ? 0 : B > 255 ? 255 : B;
      }
      px[i] = r[tone[R | 0] * m | 0] + n; px[i + 1] = g[tone[G | 0] * m | 0] + n; px[i + 2] = b[tone[B | 0] * m | 0] + n;
    }
  }
}

// Applies the look to one rectangle of a canvas.
export function lookOnCanvas(ctx, x, y, w, h, mode, look) {
  const data = ctx.getImageData(x, y, w, h);
  applyLook(data.data, makeTables(mode, look), w, h);
  ctx.putImageData(data, x, y);
}
