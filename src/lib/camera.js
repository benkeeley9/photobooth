// Camera access. getUserMedia is the browser API that asks for the camera and returns
// a live "stream"; we keep one stream for the whole visit so Safari only asks once.
import { getBooth } from '../state/booth.js';

export const MIRROR = true; // selfie-style: preview and photos are flipped like a mirror

let stream = null;
let fakeTimer = null;

// Testing aid: add ?fakecam to the address (once) to use a moving test pattern
// instead of a real camera. Handy on a PC without a webcam.
const wantsFake = () => {
  try {
    if (new URLSearchParams(location.search).has('fakecam')) sessionStorage.setItem('pb.fakecam', '1');
    return sessionStorage.getItem('pb.fakecam') === '1';
  } catch { return false; }
};

function fakeStream() {
  const c = document.createElement('canvas');
  c.width = 1280; c.height = 960;
  const ctx = c.getContext('2d');
  let t = 0;
  const draw = () => {
    t += 1;
    const g = ctx.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, `hsl(${(t * 3) % 360} 70% 55%)`);
    g.addColorStop(1, `hsl(${(t * 3 + 140) % 360} 70% 35%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.arc(640 + Math.sin(t / 9) * 300, 480, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#111'; ctx.font = '90px sans-serif';
    ctx.fillText(`TEST ${t}`, 60, 130); // text shows whether mirroring is right
  };
  draw();
  fakeTimer = setInterval(draw, 100);
  return c.captureStream(10);
}

export async function startCamera() {
  if (stream && stream.active) return stream;
  if (wantsFake()) { stream = fakeStream(); return stream; }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw Object.assign(new Error('no camera api'), { name: 'InsecureContext' });
  }
  stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    // "ideal" = ask for this, accept the closest the camera can do. facingMode user = front camera.
    // Ask for the sensor's full 12 MP picture so a zoomed-in crop still has plenty of pixels.
    video: { facingMode: 'user', width: { ideal: 4032 }, height: { ideal: 3024 } },
  });
  const zoom = getBooth().zoom;
  if (zoom) await setZoom(zoom);
  return stream;
}

// The camera's own zoom, if this browser lets a web page use it. On the newer iPads the
// front camera is a very wide lens; the Camera app shows a zoomed-in part of it by default
// (its arrows button zooms out), but web pages are handed the full wide view. Returns
// { min, max, step } or null when the browser does not offer zoom (then the crop does it).
export function zoomRange() {
  const track = stream?.getVideoTracks()[0];
  const z = track?.getCapabilities?.().zoom;
  return z && z.max > z.min ? z : null;
}
export async function setZoom(level) {
  const track = stream?.getVideoTracks()[0], range = zoomRange();
  if (!track || !range) return;
  const z = Math.min(range.max, Math.max(range.min, level));
  try { await track.applyConstraints({ advanced: [{ zoom: z }] }); } catch { /* not allowed: keep going without */ }
}

export function stopCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop()); // turns the camera light off
  stream = null;
  clearInterval(fakeTimer); fakeTimer = null;
}

// The part of the camera picture that ends up in a photo, in camera pixels (as seen in the
// mirrored preview). Starts from the saved crop (or the whole picture), then trims it to
// the photo shape `aspect` (width / height), keeping it centred.
export function visibleRect(vw, vh, crop, aspect) {
  const c = crop || { x: 0, y: 0, w: 1, h: 1 };
  let x = c.x * vw, y = c.y * vh, w = c.w * vw, h = c.h * vh;
  if (aspect) {
    if (w / h > aspect) { const nw = h * aspect; x += (w - nw) / 2; w = nw; }
    else { const nh = w / aspect; y += (h - nh) / 2; h = nh; }
  }
  return { x, y, w, h };
}

// CSS that zooms a <video> (inside a box of the photo's shape, with overflow hidden) so
// that only `rect` shows: the video is made bigger than the box and shifted, like a crop.
export function zoomStyle(vw, vh, rect) {
  return {
    position: 'absolute', maxWidth: 'none', objectFit: 'fill',
    width: `${(vw / rect.w) * 100}%`, height: `${(vh / rect.h) * 100}%`,
    left: `${(-rect.x / rect.w) * 100}%`, top: `${(-rect.y / rect.h) * 100}%`,
  };
}

// Copies part of the current video picture (`rect`, from visibleRect) onto a canvas at the
// camera's full resolution. With no rect it copies the whole picture.
export function grabFrame(video, rect) {
  const r = rect || { x: 0, y: 0, w: video.videoWidth, h: video.videoHeight };
  const c = document.createElement('canvas');
  // no wider than 1600 px: the strip's photos are about 1000 px, and four full 12 MP
  // pictures would use a lot of the iPad's memory
  const scale = Math.min(1, 1600 / r.w);
  c.width = Math.round(r.w * scale); c.height = Math.round(r.h * scale);
  drawVisible(c.getContext('2d'), video, r, c.width, c.height);
  return c;
}

// Draws the `rect` part of the video (measured in the mirrored picture) into a W x H canvas,
// mirrored like the preview. Used for photos and for the live toned previews.
export function drawVisible(ctx, video, r, W, H) {
  // in the camera's own (unmirrored) picture that area sits the same distance from the other side
  const sx = MIRROR ? video.videoWidth - r.x - r.w : r.x;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (MIRROR) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.drawImage(video, sx, r.y, r.w, r.h, 0, 0, W, H);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

// Turns a camera error into words for the booth's little screen.
export function cameraProblem(err) {
  switch (err?.name) {
    case 'NotAllowedError': case 'SecurityError':
      return { text: 'allow camera access', hint: 'Tap "aA" in the address bar → Website Settings → Camera → Allow, then retry.' };
    case 'NotFoundError': case 'OverconstrainedError':
      return { text: 'no camera found', hint: 'This device has no front camera the browser can use.' };
    case 'NotReadableError':
      return { text: 'camera is busy', hint: 'Another app is using the camera. Close it and retry.' };
    case 'InsecureContext':
      return { text: 'camera needs https', hint: 'Open the https:// address of this site.' };
    default:
      return { text: 'camera trouble', hint: 'Something went wrong starting the camera. Retry.' };
  }
}
