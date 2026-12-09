// Generates the hand-drawn SVGs. Every drawing is described once as plain geometry,
// then rendered 3 times with rough.js using different random seeds. The app cycles the
// 3 variants (see src/components/Wobble.jsx) so the lines appear to "boil".
// Run with: npm run gen   (also runs automatically before dev and build)
import rough from 'roughjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'drawings');
const INK = '#111';
const PAPER = '#f6f6f6';
const VARIANTS = 3;

// Small helpers so the scene descriptions below stay readable.
// Each returns a "shape spec": [rough.js method name, arguments, optional style overrides].
const rect = (x, y, w, h, o) => ['rectangle', [x, y, w, h], o];
const line = (x1, y1, x2, y2, o) => ['line', [x1, y1, x2, y2], o];
const circle = (x, y, d, o) => ['circle', [x, y, d], o];
const ellipse = (x, y, w, h, o) => ['ellipse', [x, y, w, h], o];
const curve = (pts, o) => ['curve', [pts], o];
const poly = (pts, o) => ['linearPath', [pts], o];
const path = (d, o) => ['path', [d], o];
const filled = { fill: PAPER, fillStyle: 'solid' }; // paper-coloured fill, hides what is behind

// A wavy, roughly vertical line: used for curtain folds.
function fold(x, y1, y2, sway, phase = 0) {
  const pts = [];
  const steps = 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    pts.push([x + Math.sin(t * Math.PI * 2 + phase) * sway, y1 + (y2 - y1) * t]);
  }
  return curve(pts);
}

// ---------------------------------------------------------------- scenes
// name -> { w, h, shapes }. Coordinates are in the drawing's own viewBox units.
const drawings = {
  // The whole booth exterior, minus the parts that move (curtain) or are tapped (enter box).
  'outside/booth': {
    w: 1000, h: 900,
    shapes: [
      // marquee sign: double frame on two posts
      rect(60, 30, 640, 130), rect(76, 46, 608, 98),
      line(130, 160, 130, 192), line(148, 160, 148, 192),
      line(612, 160, 612, 192), line(630, 160, 630, 192),
      // booth body with a top band and two dividers
      rect(60, 192, 880, 660),
      line(60, 242, 940, 242),
      line(520, 242, 520, 852), line(780, 242, 780, 852),
      // strip lightbox (the strips themselves are HTML, placed on top)
      rect(110, 290, 360, 220), rect(130, 308, 320, 184),
      // curly arrow pointing from the label up to the lightbox
      path('M 420 600 C 470 590, 480 545, 445 540 C 420 538, 420 565, 448 560 C 470 555, 462 528, 440 522'),
      poly([[452, 536], [438, 521], [458, 516]]),
      // coin slot
      rect(262, 610, 64, 58), circle(294, 632, 16), line(282, 654, 306, 654),
      // bill slot
      rect(262, 684, 64, 128), rect(278, 702, 32, 92), line(294, 712, 294, 784),
      // stool under the curtain
      ellipse(650, 672, 150, 44),
      curve([[578, 676], [600, 702], [650, 710], [700, 702], [722, 676]]),
      line(640, 710, 636, 808), line(662, 710, 666, 808),
      ellipse(651, 818, 112, 30),
      // mirror with glare marks
      rect(806, 292, 108, 240),
      line(826, 332, 850, 314), line(832, 346, 862, 324),
      line(866, 508, 896, 486), line(880, 512, 898, 499),
    ],
  },
  // Curtain: drawn separately so it can slide aside when you tap enter.
  'outside/curtain': {
    w: 260, h: 430,
    shapes: [
      line(8, 6, 252, 6),
      fold(22, 6, 392, 10, 0), fold(62, 6, 404, 12, 1.2), fold(98, 6, 388, 9, 2.4),
      fold(134, 6, 408, 13, 0.6), fold(170, 6, 394, 10, 3.1), fold(206, 6, 406, 12, 1.9),
      fold(240, 6, 390, 8, 4.0),
      // scalloped hem
      curve([[22, 392], [42, 416], [62, 404], [80, 384], [98, 388], [116, 420], [134, 408],
             [152, 382], [170, 394], [188, 418], [206, 406], [224, 380], [240, 390]]),
      // short inner creases
      fold(44, 60, 210, 5, 0.5), fold(118, 110, 300, 6, 2.0), fold(188, 40, 180, 5, 1.0),
    ],
  },
  // Box behind the "enter" label. Paper-filled so curtain lines do not show through.
  'outside/enter': {
    w: 240, h: 110,
    shapes: [
      rect(8, 8, 224, 94, filled),
      // little door-with-arrow icon
      line(150, 55, 190, 55), poly([[178, 43], [191, 55], [178, 67]]),
      poly([[196, 34], [210, 34], [210, 76], [196, 76]]),
    ],
  },
  // Tiny frame for the "gallery" doodle button.
  'outside/gallery': {
    w: 120, h: 100,
    shapes: [rect(14, 20, 70, 62, filled), rect(34, 10, 70, 62, filled), circle(56, 32, 12),
             poly([[40, 66], [60, 44], [74, 58], [84, 50], [98, 66]])],
  },
};

// ---------------------------------------------------------------- render
const gen = rough.generator();
let count = 0;
for (const [name, { w, h, shapes }] of Object.entries(drawings)) {
  for (let v = 1; v <= VARIANTS; v++) {
    const parts = shapes.map(([method, args, style], i) => {
      const drawable = gen[method](...args, {
        seed: v * 1000 + i + 1, // different per variant AND per shape
        roughness: 1.2,
        bowing: 1.5,
        strokeWidth: 2.8,
        stroke: INK,
        ...style,
      });
      return gen.toPaths(drawable)
        .map((p) => `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}"/>`)
        .join('');
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round">${parts.join('')}</svg>\n`;
    const file = join(OUT, `${name}${v}.svg`);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, svg);
    count++;
  }
}
console.log(`gen-drawings: wrote ${count} SVGs for ${Object.keys(drawings).length} drawings`);
