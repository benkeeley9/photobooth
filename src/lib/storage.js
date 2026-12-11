// The on-device gallery. IndexedDB is the browser's built-in database: unlike
// localStorage it can hold big binary things like photos. idb-keyval is a tiny helper
// that gives it a simple get/set interface. Nothing here leaves the iPad.
import { createStore, get, set, del, entries, update } from 'idb-keyval';
import { composeStrip } from './compose.js';

const store = createStore('photobooth', 'strips');

export async function saveStrip({ blob, frameId, mode }) {
  const createdAt = Date.now();
  const id = createdAt.toString(36);
  // `rev` counts versions of the image; the cloud backup remembers which rev it uploaded.
  const record = { id, createdAt, blob, frameId, mode, rev: 1 };
  await set(id, record, store);
  // Ask the browser not to clear our photos when storage gets tight (best effort).
  navigator.storage?.persist?.().catch(() => {});
  changed();
  return record;
}

export const getStrip = (id) => get(id, store);
export const deleteStrip = (id) => del(id, store);

// Replace parts of a saved strip (used when its frame is changed afterwards, and by the
// backup to note what it uploaded). One database transaction, so two updates can't
// overwrite each other. A new image bumps `rev`, so the backup uploads it again.
export async function updateStrip(id, patch) {
  if (!(await get(id, store))) return null;
  let next = null;
  await update(id, (old) => {
    next = { ...old, ...patch };
    if (patch.blob) next.rev = (old.rev ?? 0) + 1;
    return next;
  }, store);
  if (next && patch.blob) changed();
  return next;
}

// Tells the cloud backup (src/lib/backup.js) there is something new to upload.
const changed = () => window.dispatchEvent(new Event('pb:strips-changed'));

// Newest first.
export async function listStrips() {
  const all = await entries(store);
  return all.map(([, v]) => v).sort((a, b) => b.createdAt - a.createdAt);
}

// Compose + save, exactly once per set of shots, even if the Pickup screen is
// rendered twice (React does that on purpose in development).
const jobs = new WeakMap();
export function finishStrip(shots, frame, mode) {
  if (!jobs.has(shots)) {
    jobs.set(shots, composeStrip(frame, shots, mode).then((blob) => saveStrip({ blob, frameId: frame.id, mode })));
  }
  return jobs.get(shots);
}
