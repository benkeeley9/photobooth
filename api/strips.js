// The cloud gallery. Reads back the strips that api/backup.js saved to the private
// Vercel Blob store, so the gallery shows every strip ever taken, on any device.
//
//   GET /api/strips              → { strips: [{ id, createdAt, uploadedAt, size }] }, newest first
//   GET /api/strips?id=<id>&v=…  → that strip's JPEG
//
// No login yet: anyone with the site can see the gallery (logins and events come later).
// `v` is the upload time. A strip whose frame changes is uploaded again with a new time,
// so the image address changes too and the browser may cache each version forever.
import { list, get } from '@vercel/blob';

const ID = /^[a-z0-9]{6,12}$/;

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  return id === null ? listAll() : image(id, params.has('v'));
}

async function listAll() {
  const strips = [];
  let cursor;
  do {
    const page = await list({ prefix: 'strips/', cursor, limit: 1000 });
    for (const b of page.blobs) {
      const id = b.pathname.replace(/^strips\//, '').replace(/\.jpg$/, '');
      if (!ID.test(id)) continue;
      strips.push({ id, createdAt: parseInt(id, 36), uploadedAt: new Date(b.uploadedAt).getTime(), size: b.size });
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  strips.sort((a, b) => b.createdAt - a.createdAt);
  return Response.json({ strips }, { headers: { 'cache-control': 'no-store' } });
}

async function image(id, versioned) {
  if (!ID.test(id)) return Response.json({ error: 'bad id' }, { status: 400 });
  const res = await get(`strips/${id}.jpg`, { access: 'private', useCache: false }).catch(() => null);
  if (!res || res.statusCode !== 200) return Response.json({ error: 'not found' }, { status: 404 });
  return new Response(res.stream, {
    headers: {
      'content-type': 'image/jpeg',
      // s-maxage: Vercel's CDN keeps a copy too, so repeat views don't run this function.
      'cache-control': versioned ? 'public, max-age=31536000, s-maxage=31536000, immutable' : 'no-store',
    },
  });
}
