// Where the Christmas lights hang. Shared by the drawing generator (which draws the
// wires and bulbs) and the booth screen (which puts a soft glow behind each bulb),
// so the two always line up. Units are the lights drawing's own 900-wide space.
export const LIGHT_COLORS = ['#d2453d', '#e6a817', '#2e8b57', '#4a86d9', '#e2792b', '#c858a8'];
export const BULB_SCALE = 1.25;

// Each wire is a chain of curves: [start, control 1, control 2, end].
const WIRE_A = [[[0, 16], [90, 120], [250, 110], [330, 30]], [[330, 30], [420, 110], [520, 120], [600, 28]], [[600, 28], [690, 116], [820, 110], [900, 18]]];
const WIRE_B = [[[0, 40], [60, 62], [130, 20], [190, 46]], [[190, 46], [300, 128], [400, 60], [470, 52]], [[470, 52], [560, 20], [640, 90], [730, 60]], [[730, 60], [800, 30], [860, 80], [900, 44]]];
export const STRANDS = [
  { segs: WIRE_A, at: [0.25, 0.5, 0.75], kind: 'globe' },
  { segs: WIRE_B, at: [0.3, 0.7], kind: 'drop' },
];
export const LOOSE_END = 'M 900 18 C 930 50 880 80 900 110 C 915 132 890 140 884 126';

// point on a curve at t (0..1), and the direction the wire is heading there (degrees)
const point = (p, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
const slope = (p, t) => { const a = point(p, Math.max(0, t - 0.02)), b = point(p, Math.min(1, t + 0.02)); return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; };

export const wirePath = (segs) => `M ${segs[0][0]} ` + segs.map((s) => `C ${s[1]} ${s[2]} ${s[3]}`).join(' ');

// Every bulb: where it joins the wire (x, y), its tilt, colour, and the centre of its glass (gx, gy).
export const BULBS = (() => {
  const list = [];
  const add = (x, y, rot, kind) => {
    const reach = (kind === 'globe' ? 22 : 24) * BULB_SCALE, r = rot * Math.PI / 180;
    list.push({ x, y, rot, kind, color: LIGHT_COLORS[list.length % LIGHT_COLORS.length], gx: x - Math.sin(r) * reach, gy: y + Math.cos(r) * reach });
  };
  for (const { segs, at, kind } of STRANDS) for (const seg of segs) for (const t of at) {
    const [x, y] = point(seg, t);
    add(x, y, slope(seg, t) * 0.55 + Math.sin(x) * 9, kind);
  }
  add(896, 108, 20, 'drop');
  return list;
})();
