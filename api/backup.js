// Cloud backup: the iPad sends each finished strip here, and this saves it to the
// project's private Vercel Blob store as strips/<id>.jpg. Only you can see the files
// (Vercel dashboard → Storage → photobooth-strips). The same id overwrites the old copy,
// so a strip whose frame was changed is backed up again under the same name.
import { put } from '@vercel/blob';

const MAX_BYTES = 4 * 1024 * 1024;          // a strip is ~1-1.5 MB; Vercel caps bodies at 4.5 MB
const ID = /^[a-z0-9]{6,12}$/;              // strip ids are Date.now() in base 36

export async function POST(request) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return Response.json({ error: 'bad id' }, { status: 400 });
  if (request.headers.get('content-type') !== 'image/jpeg') return Response.json({ error: 'jpeg only' }, { status: 415 });

  const body = await request.arrayBuffer();
  if (!body.byteLength || body.byteLength > MAX_BYTES) return Response.json({ error: 'bad size' }, { status: 413 });
  // Cheap check that it really is a JPEG (they start with the bytes FF D8 FF).
  const head = new Uint8Array(body, 0, 3);
  if (head[0] !== 0xff || head[1] !== 0xd8 || head[2] !== 0xff) return Response.json({ error: 'not a jpeg' }, { status: 415 });

  const blob = await put(`strips/${id}.jpg`, body, {
    access: 'private', contentType: 'image/jpeg', addRandomSuffix: false, allowOverwrite: true,
  });
  return Response.json({ ok: true, pathname: blob.pathname });
}
