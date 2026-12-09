// The doodled winter-wonderland drawings (cat, lights, tree, snowman, snow...).
// Unlike the plain booth lines these use colour. Colour is scribbled in with a FIXED
// random seed so it stays still, while the black outlines get a new seed per variant
// and boil like everything else.
import rough from 'roughjs';
import { STRANDS, LOOSE_END, BULBS, BULB_SCALE, wirePath } from '../src/lib/lightsGeometry.js';

const gen = rough.generator();
const INK = '#3f3f4b', PAPER = '#f6f6f6', SNOW = '#ffffff';
const RED = '#d2453d', GREEN = '#2e8b57', GOLD = '#e6a817', BLUE = '#4a86d9', PINK = '#f29bb0', BROWN = '#8a5a3b', ICE = '#8fb0d2';
const out = (d) => gen.toPaths(d).map((p) => `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}"/>`).join('');
const solid = (c) => ({ fill: c, fillStyle: 'solid' });
const g = (tf, inner) => `<g transform="${tf}">${inner}</g>`;

// ---- the painted look, shared by every drawing in the booth
// Lines are a soft dark grey-blue, a bit fatter than pen lines, drawn once each.
export const PAINT_INK = INK;
export const BRUSH = 1.4;   // how much fatter than the old pen lines
// Wraps a drawing in a filter that nudges every edge by a gentle, slowly-varying amount
// and softens it a touch, which is what makes a line look brushed instead of ruled.
// `box` is the drawing's coordinate window; `k` is how much it is enlarged on screen
// (so a drawing shown at double size gets half the wobble and looks the same as the rest).
export function painted(inner, box, k = 1) {
  const [x, y, w, h] = box, m = 14 / k;
  return `<defs><filter id="paint" filterUnits="userSpaceOnUse" x="${x - m}" y="${y - m}" width="${w + 2 * m}" height="${h + 2 * m}">`
    + `<feTurbulence type="fractalNoise" baseFrequency="${(0.018 * k).toFixed(4)}" numOctaves="2" seed="5" result="w"/>`
    + `<feDisplacementMap in="SourceGraphic" in2="w" scale="${(6 / k).toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="d"/>`
    + `<feGaussianBlur in="d" stdDeviation="${(0.55 / k).toFixed(2)}"/></filter></defs><g filter="url(#paint)">${inner}</g>`;
}

// A "pen" for one variant: P/C/E/L draw outlines (they boil), F/FC scribble colour (still).
function pen(v, width = 2.6) {
  let seed = v * 1000;
  const strokeWidth = width * BRUSH;
  // one soft brush stroke per line (rough.js normally draws every line twice, like a pen)
  const base = () => ({ seed: seed++, roughness: 0.6, bowing: 0.9, strokeWidth, stroke: INK, disableMultiStroke: true });
  const mix = (o) => ({ ...base(), ...o, ...(o.strokeWidth ? { strokeWidth: o.strokeWidth * BRUSH } : {}) });
  // colour is a flat, slightly see-through wash, like watercolour
  const wash = (c, gap, o) => ({ seed: 7, roughness: 0.5, stroke: 'none', fill: c, fillStyle: 'solid', hachureGap: gap, fillWeight: 1.7, hachureAngle: -41, ...o });
  const thin = (s) => `<g opacity="0.78">${s}</g>`;
  return {
    w: strokeWidth,
    P: (d, o = {}) => out(gen.path(d, mix(o))),
    C: (x, y, d, o = {}) => out(gen.circle(x, y, d, mix(o))),
    E: (x, y, w, h, o = {}) => out(gen.ellipse(x, y, w, h, mix(o))),
    L: (a, b, c, d, o = {}) => out(gen.line(a, b, c, d, mix(o))),
    F: (d, c, gap = 3.5, o = {}) => thin(out(gen.path(d, wash(c, gap, o)))),
    FC: (x, y, d, c, gap = 3, o = {}) => thin(out(gen.circle(x, y, d, wash(c, gap, o)))),
  };
}

// ------------------------------------------------------------ cat (sits on y = 172)
const HEAD = 'M 52 80 C 47 60 49 40 55 20 C 66 28 75 37 81 44 C 93 40 107 40 119 44 C 125 37 134 28 145 20 C 151 40 153 60 148 80 C 146 104 124 117 100 117 C 76 117 54 104 52 80 Z';
function cat(v, festive) {
  const k = pen(v, 3.6), thin = { strokeWidth: 2.4 };
  let s = k.P('M 138 162 C 178 168 190 130 168 116 C 152 108 144 124 157 131');             // tail
  s += k.P('M 60 172 C 46 132 68 104 100 104 C 132 104 154 132 140 172 Z', solid(PAPER));   // body
  s += k.P('M 82 172 C 82 157 98 157 98 172') + k.P('M 102 172 C 102 157 118 157 118 172'); // paws
  s += k.P(HEAD, solid(PAPER));
  s += `<path d="M 59 30 C 63 34 68 40 71 45 L 60 48 Z" fill="${PINK}"/><path d="M 141 30 C 137 34 132 40 129 45 L 140 48 Z" fill="${PINK}"/>`;
  // big shiny eyes
  s += k.C(80, 78, 18, { ...solid(INK), roughness: 0.4 }) + k.C(120, 78, 18, { ...solid(INK), roughness: 0.4 });
  s += '<circle cx="83" cy="74" r="3.4" fill="#fff"/><circle cx="123" cy="74" r="3.4" fill="#fff"/><circle cx="77" cy="82" r="1.6" fill="#fff"/><circle cx="117" cy="82" r="1.6" fill="#fff"/>';
  s += k.P('M 96 88 L 104 88 L 100 93 Z', { ...solid(PINK), roughness: 0.4, strokeWidth: 2.4 });
  s += k.P('M 100 93 C 97 101 89 101 86 96', thin) + k.P('M 100 93 C 103 101 111 101 114 96', thin);
  // three whiskers a side
  s += k.L(66, 89, 38, 81, thin) + k.L(66, 94, 36, 94, thin) + k.L(66, 99, 38, 107, thin);
  s += k.L(134, 89, 162, 81, thin) + k.L(134, 94, 164, 94, thin) + k.L(134, 99, 162, 107, thin);
  if (festive) {
    // plaid bow tie: red, with green lines crossing both ways (drawn, then shrunk a little)
    let tie = '';
    for (const wing of ['M 100 121 C 90 112 78 105 69 107 C 65 115 65 129 69 137 C 78 139 90 130 100 121 Z',
                        'M 100 121 C 110 112 122 105 131 107 C 135 115 135 129 131 137 C 122 139 110 130 100 121 Z']) {
      tie += `<path d="${wing}" fill="${RED}"/>` + k.F(wing, '#1f6b43', 7, { fillStyle: 'cross-hatch', hachureAngle: 0, fillWeight: 1.8, roughness: 0.5 })
        + k.F(wing, GOLD, 14, { hachureAngle: 90, fillWeight: 1, roughness: 0.5 }) + k.P(wing, { strokeWidth: 3 });
    }
    tie += k.C(100, 121, 14, { ...solid(RED), strokeWidth: 3, roughness: 0.5 });
    s += g('translate(100 121) scale(0.78) translate(-100 -121)', tie);
    // santa hat: red cone flopping to the right, white fur brim and pom-pom
    const cone = 'M 62 36 C 66 0 92 -34 122 -30 C 146 -26 162 -8 167 14 C 156 4 146 2 138 32 Z';
    s += `<path d="${cone}" fill="${RED}"/>` + k.F(cone, '#b5302a', 6) + k.P(cone);
    s += k.P('M 55 30 C 82 43 118 43 145 26 L 148 41 C 120 57 82 57 54 45 Z', solid(SNOW));
    s += k.C(168, 18, 22, solid(SNOW));
  }
  return s;
}

// ------------------------------------------------------------ lights
function lights(v) {
  const k = pen(v), thin = { strokeWidth: 1.8 };
  let s = STRANDS.map(({ segs }) => k.P(wirePath(segs), { roughness: 1.3, bowing: 1.6 })).join('') + k.P(LOOSE_END, { roughness: 1.3 });
  for (const b of BULBS) {
    const cap = b.kind === 'globe' ? 'M -4 4 L 4 4 L 4 11 L -4 11 Z' : 'M -4 2 L 4 2 L 4 10 L -4 10 Z';
    const glass = b.kind === 'globe'
      ? `<circle cx="0" cy="22" r="11.5" fill="${b.color}"/>` + k.C(0, 22, 24, { strokeWidth: 2 })
        + '<path d="M -5 16 Q -2 12 3 13" stroke="#fff" stroke-width="2.4" fill="none"/>'
      : `<path d="M 0 9 C -11 16 -12 33 0 40 C 12 33 11 16 0 9 Z" fill="${b.color}"/>` + k.P('M 0 9 C -11 16 -12 33 0 40 C 12 33 11 16 0 9 Z', { strokeWidth: 2 })
        + '<path d="M -4 18 Q -5 24 -3 29" stroke="#fff" stroke-width="2" fill="none" opacity="0.85"/>';
    s += g(`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.rot.toFixed(1)}) scale(${BULB_SCALE})`,
      glass + k.P(cap, { ...solid('#555'), roughness: 0.5, strokeWidth: 1.6 }) + k.L(0, -3, 0, 3, thin));
  }
  return s;
}

// ------------------------------------------------------------ tree (200 x 330)
function tier(cx, y0, y1, w, n) {
  let d = `M ${cx} ${y0} C ${cx - w * 0.16} ${y0 + (y1 - y0) * 0.5} ${cx - w * 0.34} ${y1 - 18} ${cx - w / 2} ${y1}`;
  const step = w / n;
  for (let i = 0; i < n; i++) { const x = cx - w / 2 + i * step; d += ` Q ${x + step / 2} ${y1 + 16 + (i % 2) * 6} ${x + step} ${y1 - (i === n - 1 ? 0 : 3)}`; }
  return d + ` C ${cx + w * 0.34} ${y1 - 18} ${cx + w * 0.16} ${y0 + (y1 - y0) * 0.5} ${cx} ${y0} Z`;
}
function tree(v) {
  const k = pen(v, 1.7);
  const trunk = 'M 88 290 L 86 322 L 114 322 L 112 290 Z';
  let s = k.F(trunk, BROWN, 4) + k.P(trunk);
  for (const d of [tier(100, 150, 286, 180, 6), tier(100, 92, 214, 140, 5), tier(100, 40, 140, 96, 4)])
    s += `<path d="${d}" fill="${PAPER}"/>` + k.F(d, GREEN, 4.5) + k.P(d);
  for (const d of ['M 70 118 C 90 134 112 134 132 112', 'M 50 190 C 84 212 120 210 152 182', 'M 34 262 C 80 286 126 284 168 254'])
    s += k.P(d, { stroke: GOLD, strokeWidth: 3 });
  for (const [x, y, c] of [[84, 104, RED], [118, 156, BLUE], [72, 176, GOLD], [128, 226, RED], [60, 244, BLUE], [100, 256, '#c858a8']])
    s += k.C(x, y, 15, { ...solid(c), roughness: 0.6, strokeWidth: 1.4 });
  return s + g('translate(100 26)', k.P('M 0 -18 L 5 -6 L 18 -5 L 8 4 L 11 17 L 0 10 L -11 17 L -8 4 L -18 -5 L -5 -6 Z', solid(GOLD)));
}

// ------------------------------------------------------------ snow, stockings, snowman
function snowCap(k, x0, x1, y, n, lift) {
  let d = `M ${x0 - 8} ${y + 4} C ${x0 + 10} ${y - lift} ${x1 - 10} ${y - lift - 4} ${x1 + 8} ${y + 4}`;
  const step = (x1 - x0 + 16) / n;
  for (let i = 0; i < n; i++) { const x = x1 + 8 - i * step; d += ` Q ${x - step / 2} ${y + 12 + ((i * 7) % 3) * 9} ${x - step} ${y + 4}`; }
  return k.P(d + ' Z', solid(SNOW));
}
const snowcaps = (v) => { const k = pen(v); return snowCap(k, 60, 700, 30, 9, 24) + snowCap(k, 702, 940, 192, 4, 16); };
const ground = (v) => pen(v).P('M -260 880 C -160 842 -60 872 40 852 C 130 836 170 878 250 856 C 380 832 470 884 610 858 C 740 836 860 880 960 852 C 1040 836 1140 870 1260 846 L 1260 960 L -260 960 Z', solid(SNOW));

function stockings(v) {
  const k = pen(v), thin = { strokeWidth: 1.8 };
  const sock = (x, y, c, rot, scale) => {
    const leg = 'M 10 16 C 8 40 10 58 8 66 C 8 84 30 90 46 82 C 58 76 56 62 46 60 C 40 58 40 40 42 16 Z';
    return g(`translate(${x} ${y}) rotate(${rot}) scale(${scale})`, k.L(26, -8 / scale, 26, 6, thin)
      + `<path d="${leg}" fill="${PAPER}"/>` + k.F(leg, c, 3.4) + k.P(leg)
      + k.P('M 6 4 C 20 0 34 0 46 4 L 46 18 C 32 22 20 22 6 18 Z', solid(SNOW)));
  };
  return k.P('M 86 548 C 136 566 196 566 248 548', thin)
    + sock(90, 556, RED, -5, 1) + sock(149, 564, GREEN, 3, 0.68) + sock(196, 556, RED, 6, 1);   // the little green one is the cat's
}

function snowman(v) {
  const k = pen(v), scarf = 'M -30 34 C -10 46 12 46 30 34 L 32 46 C 10 58 -12 58 -32 46 Z', tail = 'M 14 50 L 24 84 L 10 88 L 4 54 Z';
  return k.L(-40, 66, -84, 34) + k.L(40, 66, 82, 30) + k.L(-70, 44, -82, 52) + k.L(68, 40, 80, 46)
    + k.C(0, 150, 120, solid(SNOW)) + k.C(0, 70, 86, solid(SNOW)) + k.C(0, 8, 60, solid(SNOW))
    + '<circle cx="-10" cy="2" r="3.5" fill="#111"/><circle cx="10" cy="2" r="3.5" fill="#111"/>'
    + k.P('M 0 10 L 26 16 L 0 20 Z', { ...solid('#e2792b'), strokeWidth: 2 })
    + k.P('M -12 24 Q 0 32 12 24', { strokeWidth: 1.8 })
    + `<path d="${tail}" fill="${PAPER}"/>` + k.F(tail, RED, 3.4) + k.P(tail) + `<path d="${scarf}" fill="${PAPER}"/>` + k.F(scarf, RED, 3.4) + k.P(scarf)
    + k.P('M -22 -18 L 22 -18 L 18 -58 L -18 -58 Z', solid(INK)) + k.L(-34, -18, 34, -18, { strokeWidth: 4 })
    + '<circle cx="0" cy="66" r="3.5" fill="#111"/><circle cx="0" cy="88" r="3.5" fill="#111"/><circle cx="0" cy="140" r="3.5" fill="#111"/>';
}

// A sketched six-armed snowflake in icy blue. Only one still copy is used: flakes drift, they do not boil.
function flake(v) {
  const k = pen(v, 3.4), o = { stroke: ICE, roughness: 0.7 };
  let s = '';
  for (let i = 0; i < 3; i++) {
    const a = (i * 60 + 90) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    s += k.L(30 - dx * 25, 30 - dy * 25, 30 + dx * 25, 30 + dy * 25, o);
    for (const side of [-1, 1]) {                       // a little "v" near each tip
      const bx = 30 + dx * 16 * side, by = 30 + dy * 16 * side, tx = 30 + dx * 23 * side, ty = 30 + dy * 23 * side;
      s += k.L(bx, by, tx + nx * 6, ty + ny * 6, o) + k.L(bx, by, tx - nx * 6, ty - ny * 6, o);
    }
  }
  return s;
}

// name -> { box: [x, y, width, height] of the drawing's coordinate window, k: on-screen enlargement, draw(variant) }
export const xmasDrawings = {
  'outside/cat': { box: [0, -50, 200, 224], k: 0.7, draw: (v) => cat(v, false) },
  'xmas/cat': { box: [0, -50, 200, 224], k: 0.7, draw: (v) => cat(v, true) },
  'xmas/lights': { box: [-10, -10, 940, 180], draw: lights },
  'xmas/tree': { box: [-10, 0, 220, 335], k: 1.6, draw: tree },
  'xmas/snowcaps': { box: [40, -10, 920, 240], draw: snowcaps },
  'xmas/ground': { box: [-260, 830, 1520, 130], draw: ground },
  'xmas/stockings': { box: [76, 536, 190, 120], draw: stockings },
  'xmas/snowman': { box: [-95, -70, 190, 290], draw: snowman },
  'xmas/flake': { box: [0, 0, 60, 60], draw: flake },
};
