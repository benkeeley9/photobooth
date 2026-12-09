// Camera access. getUserMedia is the browser API that asks for the camera and returns
// a live "stream"; we keep one stream for the whole visit so Safari only asks once.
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
    video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1440 } },
  });
  return stream;
}

export function stopCamera() {
  if (stream) stream.getTracks().forEach((t) => t.stop()); // turns the camera light off
  stream = null;
  clearInterval(fakeTimer); fakeTimer = null;
}

// Copies the current video picture onto a canvas at the camera's full resolution.
export function grabFrame(video) {
  const c = document.createElement('canvas');
  c.width = video.videoWidth; c.height = video.videoHeight;
  const ctx = c.getContext('2d');
  if (MIRROR) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(video, 0, 0, c.width, c.height);
  return c;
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
