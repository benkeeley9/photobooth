// Generates the hand-drawn SVGs. Every drawing is described once as plain geometry,
// then rendered 3 times with rough.js using different random seeds. The app cycles the
// 3 variants (see src/components/Wobble.jsx) so the lines appear to "boil".
// Run with: npm run gen   (also runs automatically before dev and build)
import rough from 'roughjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const OUT = join(PUBLIC, 'drawings');
const INK = '#111';
const PAPER = '#f6f6f6';
const VARIANTS = 3;

// How lively the lines are. Higher = shakier. (0.6 / 0.8 is a gentle boil.)
const ROUGHNESS = 0.6;
const BOWING = 0.8;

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
// rectangle with rounded corners
const round = (x, y, w, h, r, o) => path(
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`, o);
const heart = (cx, cy, s, o) => path(
  `M ${cx} ${cy + s * 0.9} C ${cx - s * 1.4} ${cy - s * 0.2}, ${cx - s * 0.6} ${cy - s * 1.1}, ${cx} ${cy - s * 0.3} C ${cx + s * 0.6} ${cy - s * 1.1}, ${cx + s * 1.4} ${cy - s * 0.2}, ${cx} ${cy + s * 0.9}`, o);
const star = (cx, cy, r, o) => {
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.45;
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return poly(pts, o);
};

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
// name -> { w, h, shapes, stretch? }. Coordinates are in the drawing's own viewBox units.
// stretch: true lets the drawing be squashed to any box shape (used for buttons).
const drawings = {
  // ---- outside
  'outside/booth': {
    w: 1000, h: 900,
    shapes: [
      rect(60, 30, 640, 130), rect(76, 46, 608, 98),
      line(130, 160, 130, 192), line(148, 160, 148, 192),
      line(612, 160, 612, 192), line(630, 160, 630, 192),
      rect(60, 192, 880, 660),
      line(60, 242, 940, 242),
      line(520, 242, 520, 852), line(780, 242, 780, 852),
      rect(110, 290, 360, 220), rect(130, 308, 320, 184),
      path('M 420 600 C 470 590, 480 545, 445 540 C 420 538, 420 565, 448 560 C 470 555, 462 528, 440 522'),
      poly([[452, 536], [438, 521], [458, 516]]),
      rect(262, 610, 64, 58), circle(294, 632, 16), line(282, 654, 306, 654),
      rect(262, 684, 64, 128), rect(278, 702, 32, 92), line(294, 712, 294, 784),
      ellipse(650, 672, 150, 44),
      curve([[578, 676], [600, 702], [650, 710], [700, 702], [722, 676]]),
      line(640, 710, 636, 808), line(662, 710, 666, 808),
      ellipse(651, 818, 112, 30),
      rect(806, 292, 108, 240),
      line(826, 332, 850, 314), line(832, 346, 862, 324),
      line(866, 508, 896, 486), line(880, 512, 898, 499),
    ],
  },
  'outside/curtain': {
    w: 260, h: 430,
    shapes: [
      line(8, 6, 252, 6),
      fold(22, 6, 392, 10, 0), fold(62, 6, 404, 12, 1.2), fold(98, 6, 388, 9, 2.4),
      fold(134, 6, 408, 13, 0.6), fold(170, 6, 394, 10, 3.1), fold(206, 6, 406, 12, 1.9),
      fold(240, 6, 390, 8, 4.0),
      curve([[22, 392], [42, 416], [62, 404], [80, 384], [98, 388], [116, 420], [134, 408],
             [152, 382], [170, 394], [188, 418], [206, 406], [224, 380], [240, 390]]),
      fold(44, 60, 210, 5, 0.5), fold(118, 110, 300, 6, 2.0), fold(188, 40, 180, 5, 1.0),
    ],
  },
  'outside/enter': {
    w: 240, h: 110,
    shapes: [
      rect(8, 8, 224, 94, filled),
      line(150, 55, 190, 55), poly([[178, 43], [191, 55], [178, 67]]),
      poly([[196, 34], [210, 34], [210, 76], [196, 76]]),
    ],
  },

  // ---- inside the booth
  'inside/screen': { w: 700, h: 110, shapes: [rect(4, 4, 692, 102), rect(16, 16, 668, 78)] },
  'inside/lightbox': { w: 340, h: 440, shapes: [rect(4, 4, 332, 432), rect(22, 22, 296, 396)] },
  'inside/eyeArrow': { w: 150, h: 50, shapes: [line(6, 25, 138, 25), poly([[118, 8], [141, 25], [118, 42]])] },
  'inside/sticker': { w: 140, h: 140, shapes: [circle(70, 70, 126)] },
  'inside/toggleBw': {
    w: 130, h: 60,
    shapes: [round(5, 8, 120, 44, 22), circle(34, 30, 40, filled), line(34, 30, 84, 30), circle(34, 30, 10)],
  },
  'inside/toggleColor': {
    w: 130, h: 60,
    shapes: [round(5, 8, 120, 44, 22), circle(96, 30, 40, filled), line(96, 30, 46, 30), circle(96, 30, 10)],
  },
  'inside/instructions': {
    w: 640, h: 220,
    shapes: [round(4, 4, 632, 212, 34), line(215, 22, 215, 198), line(425, 22, 425, 198)],
  },
  'inside/selectPanel': {
    w: 110, h: 220,
    shapes: [rect(4, 4, 102, 212), circle(55, 48, 58), rect(48, 100, 14, 40), rect(30, 156, 50, 44)],
  },
  'inside/leverTrack': {
    w: 100, h: 370,
    shapes: [round(30, 8, 40, 354, 18), line(50, 40, 50, 330), line(40, 345, 60, 345)],
  },
  'inside/leverKnob': {
    w: 100, h: 100,
    shapes: [circle(50, 50, 76, filled), curve([[32, 44], [38, 32], [50, 27]])],
  },

  // ---- shooting
  'shoot/window': { w: 800, h: 620, shapes: [rect(5, 5, 790, 610), rect(21, 21, 758, 578)] },

  // ---- pickup
  'pickup/sign': { w: 520, h: 280, shapes: [rect(5, 5, 510, 270), rect(20, 20, 480, 240)] },
  'pickup/timer': { w: 150, h: 150, shapes: [circle(75, 75, 134)] },
  'pickup/arrow': { w: 60, h: 100, shapes: [line(30, 6, 30, 88), poly([[12, 66], [30, 92], [48, 66]])] },
  'pickup/slot': { w: 420, h: 70, shapes: [rect(5, 5, 410, 60, filled), line(40, 46, 380, 46), line(40, 52, 380, 52)] },

  // ---- final strip
  'final/scissors': {
    w: 130, h: 90,
    shapes: [circle(26, 24, 30), circle(26, 66, 30), line(40, 32, 122, 70), line(40, 58, 122, 20)],
  },

  // ---- the booth cat (sits on the roof in every theme)
  'outside/cat': {
    w: 150, h: 125,
    shapes: [
      curve([[104, 108], [126, 114], [138, 98], [130, 80]]),                      // tail
      path('M 50 118 C 30 118 28 72 55 60 C 80 50 108 62 108 90 C 110 108 104 118 92 118 Z', filled), // body
      line(64, 94, 64, 117), line(84, 94, 84, 117),                               // front legs
      circle(75, 42, 50, filled),                                                 // head
      poly([[56, 28], [57, 5], [72, 19]]), poly([[78, 19], [93, 5], [94, 28]]),   // ears
      circle(66, 40, 5), circle(84, 40, 5),                                       // eyes
      poly([[72, 48], [78, 48], [75, 52], [72, 48]]),                             // nose
      line(60, 48, 40, 44), line(60, 52, 40, 55), line(90, 48, 110, 44), line(90, 52, 110, 55), // whiskers
    ],
  },

  // ---- christmas theme
  'xmas/wire': {
    w: 880, h: 60,
    shapes: [curve(Array.from({ length: 23 }, (_, i) => [i * 40, i % 2 === 0 ? 8 : 26]))],
  },
  'xmas/bulb': { w: 30, h: 46, shapes: [rect(10, 2, 10, 9, filled), ellipse(15, 28, 22, 30)] },
  'xmas/string': { w: 190, h: 20, shapes: [curve([[4, 5], [50, 12], [95, 14], [140, 12], [186, 5]])] },
  'xmas/stocking': {
    w: 60, h: 92,
    shapes: [
      line(29, 0, 29, 8),
      path('M 14 22 V 56 Q 12 76 22 84 Q 40 92 54 82 Q 62 74 54 66 Q 46 62 44 52 V 22'),
      rect(10, 8, 38, 15, filled),
      line(20, 70, 30, 80),
    ],
  },
  'xmas/tree': {
    w: 160, h: 310,
    shapes: [
      rect(66, 262, 28, 36, filled),
      poly([[80, 140], [8, 262], [152, 262], [80, 140]], filled),
      poly([[80, 86], [24, 184], [136, 184], [80, 86]], filled),
      poly([[80, 40], [40, 114], [120, 114], [80, 40]], filled),
      star(80, 24, 20, filled),
      curve([[52, 100], [78, 110], [108, 98]]), curve([[38, 166], [80, 180], [124, 162]]),
      curve([[26, 238], [80, 254], [136, 234]]),
    ],
  },
  'xmas/flake': {
    w: 60, h: 60,
    shapes: [
      line(30, 4, 30, 56), line(7, 17, 53, 43), line(7, 43, 53, 17),
      poly([[24, 10], [30, 16], [36, 10]]), poly([[24, 50], [30, 44], [36, 50]]),
      poly([[9, 27], [16, 22], [10, 13]]), poly([[51, 33], [44, 38], [50, 47]]),
      poly([[9, 33], [16, 38], [10, 47]]), poly([[51, 27], [44, 22], [50, 13]]),
    ],
  },
  'xmas/hat': {
    w: 70, h: 56,
    shapes: [
      path('M 10 44 C 14 20 30 6 48 10 C 58 14 62 26 60 36', filled),
      round(4, 40, 50, 13, 6, filled),
      circle(60, 40, 13, filled),
    ],
  },

  // ---- shared UI bits
  'ui/button': { w: 260, h: 90, stretch: true, shapes: [rect(6, 6, 248, 78, filled)] },
  'ui/round': { w: 90, h: 90, shapes: [circle(45, 45, 78, filled)] },
  'ui/chevL': { w: 60, h: 90, shapes: [poly([[42, 12], [16, 45], [42, 78]])] },
  'ui/chevR': { w: 60, h: 90, shapes: [poly([[18, 12], [44, 45], [18, 78]])] },
};

// ---------------------------------------------------------------- render
const gen = rough.generator();

function renderShapes(shapes, seedBase, base) {
  return shapes.map(([method, args, style], i) => {
    const drawable = gen[method](...args, {
      seed: seedBase + i + 1, // different per variant AND per shape
      roughness: ROUGHNESS, bowing: BOWING, strokeWidth: 2.8, stroke: INK,
      ...base, ...style,
    });
    return gen.toPaths(drawable)
      .map((p) => `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}"/>`)
      .join('');
  }).join('');
}

function write(file, text) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
}

let count = 0;
for (const [name, { w, h, shapes, stretch }] of Object.entries(drawings)) {
  for (let v = 1; v <= VARIANTS; v++) {
    const attrs = stretch ? ' preserveAspectRatio="none"' : '';
    write(join(OUT, `${name}${v}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${attrs} stroke-linecap="round" stroke-linejoin="round">${renderShapes(shapes, v * 1000)}</svg>\n`);
    count++;
  }
}

// ---------------------------------------------------------------- starter frames
// Strip artwork is 1200 x 3600 (a 2"x6" strip). The 4 photo holes below are shared by
// the starter frames; your own frames can put holes anywhere (see FRAMES.md).
const SLOTS = [80, 920, 1760, 2600].map((y) => ({ x: 80, y, w: 1040, h: 780 }));
const frameJson = (id, name, extra) => JSON.stringify(
  { id, name, size: [1200, 3600], photos: SLOTS, background: '#ffffff', image: null, layer: 'over', ...extra }, null, 2) + '\n';

write(join(PUBLIC, 'frames/index.json'), JSON.stringify(['white', 'black', 'doodle', 'christmas'], null, 2) + '\n');
write(join(PUBLIC, 'frames/white/frame.json'), frameJson('white', 'Plain white'));
write(join(PUBLIC, 'frames/black/frame.json'), frameJson('black', 'Plain black', { background: '#111111' }));
write(join(PUBLIC, 'frames/doodle/frame.json'), frameJson('doodle', 'Doodles', { image: 'frame.svg' }));

// Doodle frame: transparent artwork drawn over the photos (sketchy borders, stars, hearts).
const thick = { strokeWidth: 8, roughness: 1.4, bowing: 1.2 };
const doodles = [
  ...SLOTS.map((s) => rect(s.x - 6, s.y - 6, s.w + 12, s.h + 12)),
  star(150, 3490, 58), star(1050, 3490, 58), heart(600, 3470, 60),
  heart(330, 3500, 36), heart(870, 3500, 36), star(470, 3540, 26), star(730, 3540, 26),
  ...[890, 1730, 2570].flatMap((y) => [circle(300, y, 22), star(600, y, 22), circle(900, y, 22)]),
  heart(40, 1300, 20), heart(1160, 2200, 20), star(40, 2990, 22), star(1160, 470, 22),
];
write(join(PUBLIC, 'frames/doodle/frame.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="3600" viewBox="0 0 1200 3600" stroke-linecap="round" stroke-linejoin="round">${renderShapes(doodles, 7000, thick)}</svg>\n`);

// Christmas frame: red and green doodles drawn over the photos.
const RED = { stroke: '#b3261e' }, GREEN = { stroke: '#1f7a3d' }, GOLD = { stroke: '#c9971a' };
const miniTree = (cx, cy, s, o) => poly([[cx, cy - s], [cx - s * 0.7, cy + s * 0.5], [cx + s * 0.7, cy + s * 0.5], [cx, cy - s]], o);
const flake = (cx, cy, r, o) => [line(cx, cy - r, cx, cy + r, o), line(cx - r * 0.87, cy - r / 2, cx + r * 0.87, cy + r / 2, o), line(cx - r * 0.87, cy + r / 2, cx + r * 0.87, cy - r / 2, o)];
const xmasDoodles = [
  ...SLOTS.map((s, i) => rect(s.x - 6, s.y - 6, s.w + 12, s.h + 12, i % 2 ? GREEN : RED)),
  miniTree(160, 3490, 70, GREEN), miniTree(1040, 3490, 70, GREEN), star(600, 3480, 62, GOLD),
  ...flake(360, 3490, 40, RED), ...flake(840, 3490, 40, RED),
  ...[890, 1730, 2570].flatMap((y, i) => [star(300, y, 22, GOLD), miniTree(600, y + 4, 24, GREEN), star(900, y, 22, GOLD), circle(450, y, 20, i % 2 ? GREEN : RED), circle(750, y, 20, i % 2 ? RED : GREEN)]),
  ...flake(40, 1300, 22, GREEN), ...flake(1160, 2200, 22, GREEN), ...flake(40, 2990, 22, RED), ...flake(1160, 470, 22, RED),
];
write(join(PUBLIC, 'frames/christmas/frame.json'), frameJson('christmas', 'Christmas', { image: 'frame.svg' }));
write(join(PUBLIC, 'frames/christmas/frame.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="3600" viewBox="0 0 1200 3600" stroke-linecap="round" stroke-linejoin="round">${renderShapes(xmasDoodles, 9000, thick)}</svg>\n`);

// Template you can trace over when drawing your own frame.
write(join(PUBLIC, 'frames/template.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="3600" viewBox="0 0 1200 3600"><rect width="1200" height="3600" fill="#fff" stroke="#999" stroke-width="4"/>${
    SLOTS.map((s, i) => `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" fill="#e5e5e5" stroke="#e11" stroke-width="4" stroke-dasharray="24 16"/><text x="600" y="${s.y + s.h / 2}" font-family="sans-serif" font-size="80" text-anchor="middle" fill="#888">photo ${i + 1} (make this area transparent)</text>`).join('')
  }</svg>\n`);

console.log(`gen-drawings: wrote ${count} SVGs for ${Object.keys(drawings).length} drawings, plus starter frames`);
