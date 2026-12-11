// The "photo look": how black & white and colour photos are toned, plus a light film grain.
// The same code runs on the live previews (small, every frame) and on the printed strip,
// so what you see while shooting is what you get. Tuned once in settings (/look).

// Defaults: black & white is a touch warm (like old photo paper), colour is nearly neutral.
export const DEFAULT_LOOK = {
  bw:    { bright: 1, contrast: 1.12, black: 0.03, warmth: 0.35 },
  color: { bright: 1, contrast: 1.04, black: 0.02, warmth: 0.05, saturation: 1.05 },
  grain: true,
};

// The sliders on the settings screen: [key, label, min, max, step]. Saturation is colour only.
export const SLIDERS = [
  ['bright', 'brightness', 0.7, 1.3, 0.01],
  ['contrast', 'contrast', 0.7, 1.6, 0.01],
  ['black', 'black point', -0.1, 0.25, 0.005],
  ['warmth', 'warmth', -1, 1, 0.05],
  ['saturation', 'saturation', 0, 1.8, 0.01],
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

// Lookup tables: for every input level 0..255, the output level for red, green and blue.
// Working out the tone curve once per setting change, instead of per pixel, keeps it fast.
// Black point pulls dark greys down to black (negative values lift blacks instead), contrast
// spreads tones away from mid-grey, and warmth nudges the midtones towards red/yellow (or
// blue below 0) while pure black and white stay neutral.
export function makeTables(mode, look) {
  const t = withDefaults(look)[mode];
  const r = new Uint8ClampedArray(256), g = new Uint8ClampedArray(256), b = new Uint8ClampedArray(256);
  for (let i = 0; i < 256; i++) {
    let v = (i / 255 - t.black) / (1 - t.black);
    v = ((v - 0.5) * t.contrast + 0.5) * t.bright;
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    r[i] = 255 * v ** (1 - 0.1 * t.warmth);
    g[i] = 255 * v ** (1 + 0.02 * t.warmth);
    b[i] = 255 * v ** (1 + 0.22 * t.warmth);
  }
  return { r, g, b, bw: mode === 'bw', saturation: mode === 'bw' ? 1 : t.saturation, grain: withDefaults(look).grain ? GRAIN : 0 };
}

// Applies the look to raw pixels ([r, g, b, a, r, g, b, a, ...]) in place.
export function applyLook(px, tables) {
  const { r, g, b, bw, saturation: s, grain } = tables;
  for (let i = 0; i < px.length; i += 4) {
    let R = px[i], G = px[i + 1], B = px[i + 2];
    const l = 0.299 * R + 0.587 * G + 0.114 * B;
    if (bw) { R = G = B = l; }
    else if (s !== 1) {
      R = l + (R - l) * s; G = l + (G - l) * s; B = l + (B - l) * s;
      R = R < 0 ? 0 : R > 255 ? 255 : R; G = G < 0 ? 0 : G > 255 ? 255 : G; B = B < 0 ? 0 : B > 255 ? 255 : B;
    }
    // grain: the same random nudge on all three channels, so it is speckle, not colour noise
    const n = grain ? (Math.random() + Math.random() - 1) * grain : 0;
    px[i] = r[R | 0] + n; px[i + 1] = g[G | 0] + n; px[i + 2] = b[B | 0] + n;
  }
}

// Applies the look to one rectangle of a canvas.
export function lookOnCanvas(ctx, x, y, w, h, mode, look) {
  const data = ctx.getImageData(x, y, w, h);
  applyLook(data.data, makeTables(mode, look));
  ctx.putImageData(data, x, y);
}
