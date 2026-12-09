// Opens the iPad share sheet with the strip ("Save Image" puts it in Photos).
// Browsers only allow this straight after a tap, so call it from a button's onClick.
const pad = (n) => String(n).padStart(2, '0');

export function stripFileName(createdAt) {
  const d = new Date(createdAt);
  return `photobooth-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.jpg`;
}

// Returns 'shared', 'cancelled', 'downloaded', or 'unsupported' (only when fallback is off).
export async function shareStrip(blob, createdAt, { fallback = true } = {}) {
  const file = new File([blob], stripFileName(createdAt), { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return 'shared';
    } catch (err) {
      if (err?.name === 'AbortError') return 'cancelled'; // user closed the sheet
      // anything else: fall through to a plain download
    }
  }
  if (!fallback) return 'unsupported';
  // Fallback for browsers without a share sheet: download the file (goes to Files on iPad).
  const url = URL.createObjectURL(blob); // a temporary address that points at the in-memory file
  const a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
