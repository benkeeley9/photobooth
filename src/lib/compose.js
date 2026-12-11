// Builds the finished strip: background -> 4 photos -> photo look (tones + grain) -> frame artwork.
// A <canvas> is a drawable bitmap; at the end we export it as a JPEG "Blob" (a file in memory).
import { lookOnCanvas } from './look.js';
import { getBooth } from '../state/booth.js';

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`could not load ${url}`));
    img.src = url;
  });
}

// Frame artwork is a detailed drawing. Turning it into pixels takes a moment, so each
// frame is done once and the finished bitmap is kept for next time. Bitmaps are big
// (about 17 MB each), so only the 2 most recent are kept: an iPad has limited memory.
const artCache = new Map();
function loadArt(url, W, H) {
  if (!artCache.has(url)) {
    if (artCache.size >= 2) artCache.delete(artCache.keys().next().value);
    artCache.set(url, loadImage(url).then((img) => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.getContext('2d').drawImage(img, 0, 0, W, H);
      return c;
    }).catch((err) => { artCache.delete(url); throw err; }));
  }
  return artCache.get(url);
}

// Draws `src` into the slot like CSS object-fit: cover (fill the slot, crop the overflow, centred).
function drawCover(ctx, src, slot) {
  const sw = src.width, sh = src.height;
  const scale = Math.max(slot.w / sw, slot.h / sh);
  const cw = slot.w / scale, ch = slot.h / scale;
  ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, slot.x, slot.y, slot.w, slot.h);
}

export async function composeStrip(frame, shots, mode) {
  const [W, H] = frame.size;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = frame.background || '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // The artwork is optional. If it fails to load we still print the photos.
  const art = frame.imageUrl ? await loadArt(frame.imageUrl, W, H).catch(() => null) : null;
  if (art && frame.layer === 'under') ctx.drawImage(art, 0, 0, W, H);

  frame.photos.slice(0, 4).forEach((raw, i) => {
    if (!shots[i]) return;
    const slot = { x: Math.round(raw.x), y: Math.round(raw.y), w: Math.round(raw.w), h: Math.round(raw.h) };
    drawCover(ctx, shots[i], slot);
    // tone the photo (black & white or colour look, plus grain). Pixel by pixel, because canvas
    // filters are unreliable on iPad Safari. A null mode means the photos are already toned.
    if (mode) lookOnCanvas(ctx, slot.x, slot.y, slot.w, slot.h, mode, getBooth().look);
  });

  if (art && frame.layer !== 'under') ctx.drawImage(art, 0, 0, W, H);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('could not export strip'))), 'image/jpeg', 0.92);
  });
}

// Cuts the 4 photos back out of a finished strip, so they can be put into a different
// frame later. `slots` are the photo holes of the frame the strip was made with.
// We trim a few pixels off each edge so none of the old frame's border comes along.
export async function photosFromStrip(blob, slots, size = [1200, 3600]) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await loadImage(url);
    const sx = img.naturalWidth / size[0], sy = img.naturalHeight / size[1], trim = 8;
    return slots.slice(0, 4).map((s) => {
      const c = document.createElement('canvas');
      c.width = Math.round(s.w - trim * 2); c.height = Math.round(s.h - trim * 2);
      c.getContext('2d').drawImage(img, (s.x + trim) * sx, (s.y + trim) * sy, c.width * sx, c.height * sy, 0, 0, c.width, c.height);
      return c;
    });
  } finally { URL.revokeObjectURL(url); }
}
