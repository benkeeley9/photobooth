// The Christmas strip frames. Each one is a full sheet of "wrapping paper" (1200 x 3600)
// drawn UNDER the photos, with a white mat where each photo goes.
import rough from 'roughjs';

const gen = rough.generator();
const W = 1200, H = 3600;
const RED = '#c8372f', GREEN = '#2e8b57', DKGREEN = '#1f5c3d', GOLD = '#e0a526', CREAM = '#fbf3e4', NAVY = '#1d3557', BLUE = '#4a86d9', PINK = '#c858a8', INK = '#161616';

// Photo holes: a little narrower than the plain frames so more of the paper shows.
export const XMAS_SLOTS = [100, 935, 1770, 2605].map((y) => ({ x: 110, y, w: 980, h: 735 }));
const MAT = 16;

let seed = 1, rs = 42;
const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;   // repeatable "random"
const out = (d) => gen.toPaths(d).map((p) => `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}"/>`).join('');
const base = (o) => ({ seed: seed++, roughness: 1.2, bowing: 1, strokeWidth: 5, stroke: INK, ...o });
const solid = (c, o = {}) => ({ fill: c, fillStyle: 'solid', ...o });
const hatch = (c, gap = 9, o = {}) => ({ fill: c, fillStyle: 'hachure', hachureGap: gap, fillWeight: 4, hachureAngle: -41, ...o });
const P = (d, o) => out(gen.path(d, base(o)));
const C = (x, y, d, o) => out(gen.circle(x, y, d, base(o)));
const L = (a, b, c, d, o) => out(gen.line(a, b, c, d, base(o)));
const R = (x, y, w, h, o) => out(gen.rectangle(x, y, w, h, base(o)));
const POLY = (pts, o) => out(gen.polygon(pts, base(o)));
const g = (tf, s) => `<g transform="${tf}">${s}</g>`;
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const mats = (line = INK) => XMAS_SLOTS.map(({ x, y, w, h }) => R(x - MAT, y - MAT, w + 2 * MAT, h + 2 * MAT, { ...solid('#fffdf8'), stroke: line, strokeWidth: 5, roughness: 0.8 })).join('');

// true when something of radius r at (x, y) would sit entirely behind a photo (no point drawing it)
const hidden = (x, y, r) => XMAS_SLOTS.some((s) => x - r > s.x - MAT && x + r < s.x + s.w + MAT && y - r > s.y - MAT && y + r < s.y + s.h + MAT);
// lay a motif out like wallpaper: staggered rows with a little wobble in position
function scatter(stepX, stepY, r, fn) {
  let o = '', row = 0;
  for (let y = 40; y < H + stepY; y += stepY, row++) for (let x = (row % 2 ? stepX / 2 : 0) + 30; x < W + stepX; x += stepX) {
    const px = x + (rnd() - 0.5) * stepX * 0.18, py = y + (rnd() - 0.5) * stepY * 0.18, extra = rnd(), pick = rnd();
    if (!hidden(px, py, r)) o += fn(px, py, row, extra, pick);
  }
  return o;
}

function bauble(x, y, r, c) {
  return L(x, y - r - 70, x, y - r - 14, { strokeWidth: 3 }) + R(x - r * 0.22, y - r - 16, r * 0.44, r * 0.3, { ...solid('#888'), strokeWidth: 3 })
    + C(x, y, r * 2, { ...solid(c), strokeWidth: 4.5 }) + P(`M ${x - r * 0.95} ${y - r * 0.1} Q ${x} ${y + r * 0.35} ${x + r * 0.95} ${y - r * 0.1}`, { stroke: '#fff', strokeWidth: 6 })
    + `<path d="M ${x - r * 0.5} ${y - r * 0.5} Q ${x - r * 0.2} ${y - r * 0.8} ${x + r * 0.1} ${y - r * 0.7}" stroke="#fff" stroke-width="7" fill="none" opacity="0.9"/>`;
}
function tree(x, y, s) {   // (x, y) = top
  let o = R(x - 9 * s, y + 118 * s, 18 * s, 26 * s, { ...solid('#8a5a3b'), strokeWidth: 3.5 });
  for (const [t, b, w] of [[52, 120, 96], [24, 82, 70], [0, 46, 46]])
    o += POLY([[x, y + t * s], [x - w * s / 2, y + b * s], [x + w * s / 2, y + b * s]], { ...hatch(GREEN, 12, { fillWeight: 6 }), strokeWidth: 4 });
  return o + C(x, y - 2 * s, 14 * s, { ...solid(GOLD), strokeWidth: 3 });
}
function flake(x, y, r) {
  let o = '';
  for (let i = 0; i < 3; i++) {
    const a = (i * 60 + 90) * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, w = { stroke: '#fff', strokeWidth: 5 };
    o += L(x - dx * r, y - dy * r, x + dx * r, y + dy * r, w);
    for (const sd of [-1, 1]) {
      const bx = x + dx * r * 0.62 * sd, by = y + dy * r * 0.62 * sd, tx = x + dx * r * 0.92 * sd, ty = y + dy * r * 0.92 * sd;
      o += L(bx, by, tx + nx * r * 0.24, ty + ny * r * 0.24, w) + L(bx, by, tx - nx * r * 0.24, ty - ny * r * 0.24, w);
    }
  }
  return o;
}
const LIGHTS = [RED, GOLD, BLUE, PINK, '#e2792b', '#7fd1a0'];
let lightN = 0;
function bulb(x, y, rot, scale) {
  const c = LIGHTS[lightN++ % LIGHTS.length];
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${scale})`, `<circle cx="0" cy="42" r="50" fill="${c}" opacity="0.3"/>`
    + P('M 0 12 C -20 26 -22 58 0 72 C 22 58 20 26 0 12 Z', { ...solid(c), strokeWidth: 3.5 }) + R(-8, -2, 16, 16, { ...solid('#aaa'), strokeWidth: 3 }));
}

const designs = [
  ['candy-cane', 'Candy cane', () => {
    let o = bg('#fffdf8');
    for (let x = -H - 200; x < W + 200; x += 260) {
      o += POLY([[x, 0], [x + 120, 0], [x + 120 + H, H], [x + H, H]], { ...solid(RED), stroke: 'none', roughness: 2 });
      o += POLY([[x + 170, 0], [x + 192, 0], [x + 192 + H, H], [x + 170 + H, H]], { ...solid(RED), stroke: 'none', roughness: 2 });
    }
    return o + mats();
  }],
  ['stripes', 'Red and green stripes', () => {
    let o = bg('#fffdf8');
    for (let x = -20; x < W; x += 172) o += R(x, -20, 64, H + 40, { ...solid(GREEN), stroke: 'none', roughness: 2.2 }) + R(x + 86, -20, 44, H + 40, { ...solid(RED), stroke: 'none', roughness: 2.2 })
      + L(x + 150, -20, x + 150, H + 20, { stroke: GOLD, strokeWidth: 9, roughness: 2 });
    return o + mats();
  }],
  ['ornaments', 'Ornaments', () => {
    const cols = [RED, GREEN, GOLD, BLUE];
    return bg(CREAM) + scatter(215, 250, 150, (x, y, row, extra, pick) => bauble(x, y, 62 + extra * 16, cols[Math.floor(pick * 4 + row) % 4])) + mats();
  }],
  ['trees', 'Christmas trees', () => bg('#e6f0e2') + scatter(210, 270, 190, (x, y) => tree(x, y - 60, 1.45) + C(x + 105, y + 110, 20, { ...solid(RED), strokeWidth: 3 })) + mats()],
  ['gift-wrap', 'Gift wrap', () => {
    let o = bg(RED) + scatter(120, 120, 18, (x, y) => C(x, y, 30, { ...solid('#fff'), stroke: 'none', roughness: 1.6 })) + mats();
    o += R(-20, 3414, W + 40, 92, solid(GOLD));
    const loop = (sx) => P(`M 600 3460 C ${600 + sx * 90} 3340 ${600 + sx * 300} 3340 ${600 + sx * 270} 3460 C ${600 + sx * 300} 3570 ${600 + sx * 90} 3570 600 3460 Z`, solid(GOLD));
    o += P('M 580 3470 L 500 3600 L 590 3600 L 610 3480 Z', solid(GOLD)) + P('M 620 3470 L 700 3600 L 610 3600 L 590 3480 Z', solid(GOLD));
    return o + loop(-1) + loop(1) + C(600, 3460, 84, solid(GOLD));
  }],
  ['snowy-night', 'Snowy night', () => bg(NAVY) + scatter(190, 200, 80, (x, y, row, extra) => flake(x, y, 34 + extra * 44))
    + scatter(190, 200, 8, (x, y) => C(x + 95, y + 100, 12, { ...solid('#fff'), stroke: 'none' })) + mats('#fff')],
  ['plaid', 'Plaid', () => {
    let o = bg(RED);
    for (let x = 30; x < W; x += 260) o += `<g opacity="0.72">${R(x, -20, 110, H + 40, { ...solid(DKGREEN), stroke: 'none', roughness: 2 })}</g>` + L(x + 185, -20, x + 185, H + 20, { stroke: GOLD, strokeWidth: 7, roughness: 2 });
    for (let y = 30; y < H; y += 260) o += `<g opacity="0.72">${R(-20, y, W + 40, 110, { ...solid(DKGREEN), stroke: 'none', roughness: 2 })}</g>` + L(-20, y + 185, W + 20, y + 185, { stroke: GOLD, strokeWidth: 7, roughness: 2 });
    return o + mats();
  }],
  ['string-lights', 'String lights', () => {
    // strands run where the paper shows: above each photo, down both edges, and across the bottom
    const wire = { stroke: '#0b2318', strokeWidth: 6, roughness: 1.6 };
    let o = bg('#173f2c'); lightN = 0;
    for (const y of [16, 852, 1687, 2522]) {
      o += P(`M -10 ${y} ` + Array.from({ length: 8 }, (_, i) => `Q ${i * 150 + 75} ${y + 14} ${i * 150 + 150} ${y}`).join(' '), wire);
      for (let x = 75; x < W; x += 150) o += bulb(x, y + 6, (rnd() - 0.5) * 30, 0.78);
    }
    for (const [x, rot] of [[14, -90], [1186, 90]]) {
      o += L(x, 0, x, 3380, wire);
      for (let y = 190; y < 3340; y += 167) if (!XMAS_SLOTS.some((s) => Math.abs(y - (s.y - 60)) < 70)) o += bulb(x, y, rot + (rnd() - 0.5) * 24, 0.82);
    }
    for (const [y, dip, n] of [[3372, 70, 7], [3440, 110, 6]]) {
      o += P(`M -10 ${y} ` + Array.from({ length: 4 }, (_, i) => `Q ${i * 300 + 150} ${y + dip} ${i * 300 + 300} ${y}`).join(' '), wire);
      for (let i = 0; i < n; i++) { const x = (i + 0.5) * (W / n); o += bulb(x, y + dip * 0.5 * Math.sin(((x % 300) / 300) * Math.PI), (rnd() - 0.5) * 34, 1.25); }
    }
    return o + mats('#fff');
  }],
];

// id, display name, and the finished SVG text for each frame
export const xmasFrames = designs.map(([id, name, draw]) => {
  seed = 1; rs = 42;
  const body = draw().replace(/(\d+\.\d)\d+/g, '$1');   // 1 decimal is plenty; keeps the files small
  return { id, name, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>\n` };
});
