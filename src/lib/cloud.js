// Reads strips back from the cloud (api/strips.js), so the gallery is the same on every
// device and survives the iPad's storage being cleared.
//
// Kept fast on purpose:
// - the list is remembered for the session, so the gallery opens instantly and refreshes
//   it in the background (stale-while-revalidate);
// - each image address includes its upload time and is cached forever by the browser and
//   Vercel's CDN, so a strip downloads at most once per version.

let cachedList = null; // last cloud list seen this session

export const lastCloudList = () => cachedList;

// Every strip in the cloud, newest first: [{ id, createdAt, uploadedAt, size }].
// Throws when offline or the server can't be reached (the local dev server has no /api).
export async function listCloudStrips() {
  const res = await fetch('/api/strips', { cache: 'no-store' });
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error(`cloud list failed: ${res.status}`);
  cachedList = (await res.json()).strips;
  return cachedList;
}

// Image address for a strip in the list. The upload time makes each version its own address.
export const cloudImageUrl = (s) => `/api/strips?id=${encodeURIComponent(s.id)}&v=${s.uploadedAt}`;

// The latest image of one strip, for opening a strip that isn't on this iPad.
export async function fetchCloudStrip(id) {
  const known = cachedList?.find((s) => s.id === id);
  const res = await fetch(known ? cloudImageUrl(known) : `/api/strips?id=${encodeURIComponent(id)}`, known ? {} : { cache: 'no-store' });
  if (!res.ok || !res.headers.get('content-type')?.includes('image')) return null;
  return { id, createdAt: parseInt(id, 36), blob: await res.blob(), cloudOnly: true };
}
