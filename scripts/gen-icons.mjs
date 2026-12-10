// Draws the home-screen icons (a tiny booth) as PNG files, with no image library:
// we fill a pixel grid by hand and wrap it in the PNG format using Node's built-in zlib.
// Run with: node scripts/gen-icons.mjs  (only needed if you change the icon)
import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
const PAPER = [244, 239, 228], INK = [17, 17, 17], GREEN = [34, 197, 94];

function crc32(buf) {
  let c, crc = ~0;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return ~crc >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function icon(size) {
  const px = new Uint8Array(size * size * 3);
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < size && y < size) px.set(c, (y * size + x) * 3); };
  const u = size / 100; // design on a 100 x 100 grid
  const fill = (x, y, w, h, c) => {
    for (let j = Math.round(y * u); j < Math.round((y + h) * u); j++)
      for (let i = Math.round(x * u); i < Math.round((x + w) * u); i++) set(i, j, c);
  };
  const box = (x, y, w, h, t = 3) => { fill(x, y, w, t, INK); fill(x, y + h - t, w, t, INK); fill(x, y, t, h, INK); fill(x + w - t, y, t, h, INK); };
  fill(0, 0, 100, 100, PAPER);
  box(18, 10, 50, 16);                     // sign
  fill(26, 26, 3, 6, INK); fill(58, 26, 3, 6, INK); // posts
  box(12, 32, 76, 58);                     // booth
  fill(50, 32, 3, 58, INK);                // divider
  box(20, 42, 9, 30, 2); fill(21, 49, 7, 2, INK); fill(21, 56, 7, 2, INK); fill(21, 63, 7, 2, INK); // a strip
  box(34, 46, 9, 30, 2); fill(35, 53, 7, 2, INK); fill(35, 60, 7, 2, INK); fill(35, 67, 7, 2, INK);
  for (const x of [59, 66, 73, 80]) fill(x, 36, 2, 34, INK); // curtain folds
  fill(64, 78, 14, 7, GREEN);              // green button
  // PNG wants each row prefixed with a filter byte (0 = none)
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) Buffer.from(px.buffer, y * size * 3, size * 3).copy(raw, y * (size * 3 + 1) + 1);
  const head = Buffer.alloc(13);
  head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 2; // 8-bit RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0)),
  ]);
}

mkdirSync(OUT, { recursive: true });
for (const size of [180, 192, 512]) writeFileSync(join(OUT, `icon-${size}.png`), icon(size));
console.log('gen-icons: wrote 3 icons');
