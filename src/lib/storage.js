// The on-device gallery. IndexedDB is the browser's built-in database: unlike
// localStorage it can hold big binary things like photos. idb-keyval is a tiny helper
// that gives it a simple get/set interface. Nothing here leaves the iPad.
import { createStore, get, set, del, entries } from 'idb-keyval';
import { composeStrip } from './compose.js';

const store = createStore('photobooth', 'strips');

export async function saveStrip({ blob, frameId, mode }) {
  const createdAt = Date.now();
  const id = createdAt.toString(36);
  await set(id, { id, createdAt, blob, frameId, mode }, store);
  // Ask the browser not to clear our photos when storage gets tight (best effort).
  navigator.storage?.persist?.().catch(() => {});
  return { id, createdAt, blob, frameId, mode };
}

export const getStrip = (id) => get(id, store);
export const deleteStrip = (id) => del(id, store);

// Replace parts of a saved strip (used when its frame is changed afterwards).
export async function updateStrip(id, patch) {
  const old = await get(id, store);
  if (!old) return null;
  const next = { ...old, ...patch };
  await set(id, next, store);
  return next;
}

// Newest first.
export async function listStrips() {
  const all = await entries(store);
  return all.map(([, v]) => v).sort((a, b) => b.createdAt - a.createdAt);
}

export async function storageEstimate() {
  try { return await navigator.storage.estimate(); } catch { return null; }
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
