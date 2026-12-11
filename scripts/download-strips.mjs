// Downloads every backed-up strip from the private Vercel Blob store into
// strips-download/ on this computer. Run it with:  npm run download-strips
//
// It needs the store's read-write key in .env.local (never committed):
//   BLOB_READ_WRITE_TOKEN=vercel_blob_rw_...
// Copy it from Vercel: Storage → photobooth-blob → the ".env.local" tab.
//
// Files are named by when the strip was taken (the strip id is that time in base 36),
// so they sort in party order. Re-running only fetches strips you don't have yet.
import { list, get } from '@vercel/blob';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { buffer } from 'node:stream/consumers';

const OUT = 'strips-download';
if (!process.env.BLOB_READ_WRITE_TOKEN) {
  console.error('Missing BLOB_READ_WRITE_TOKEN. Add it to .env.local (see the top of this file).');
  process.exit(1);
}

const pad = (n) => String(n).padStart(2, '0');
function fileName(pathname) {
  const id = pathname.replace(/^strips\//, '').replace(/\.jpg$/, '');
  const ms = parseInt(id, 36);
  const d = new Date(ms);
  if (!Number.isFinite(ms) || d.getFullYear() < 2020 || d.getFullYear() > 2100) return `${id}.jpg`;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}_${pad(d.getHours())}-${pad(d.getMinutes())}-${pad(d.getSeconds())}_${id}.jpg`;
}

await mkdir(OUT, { recursive: true });
let cursor, total = 0, fetched = 0, skipped = 0, failed = 0;
do {
  const page = await list({ prefix: 'strips/', cursor, limit: 1000 });
  for (const b of page.blobs) {
    total++;
    const dest = join(OUT, fileName(b.pathname));
    const have = await stat(dest).catch(() => null);
    if (have && have.size === b.size) { skipped++; continue; }
    try {
      const res = await get(b.pathname, { access: 'private', useCache: false });
      if (!res || res.statusCode !== 200) throw new Error('not found');
      await writeFile(dest, await buffer(Readable.fromWeb(res.stream)));
      fetched++;
      process.stdout.write(`\r${fetched} downloaded…`);
    } catch (err) {
      failed++;
      console.error(`\ncould not download ${b.pathname}: ${err.message}`);
    }
  }
  cursor = page.hasMore ? page.cursor : undefined;
} while (cursor);

console.log(`\n${total} strips in the cloud: ${fetched} downloaded, ${skipped} already here${failed ? `, ${failed} failed (run again)` : ''}.`);
console.log(`Folder: ${join(process.cwd(), OUT)}`);
