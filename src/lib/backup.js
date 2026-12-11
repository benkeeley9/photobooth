// Automatic cloud backup. Every strip saved on the iPad is also uploaded to /api/backup
// (see api/backup.js). Nobody has to tap anything. If the upload fails (no Wi-Fi, the
// server is down), the strip stays marked "not backed up" and is tried again: when the
// app opens, when a strip is saved or changed, when the iPad comes back online, and
// every minute. The strips on the iPad are never touched by this; it only reads them.
import { listStrips, updateStrip } from './storage.js';

const RETRY_MS = 60 * 1000;
let running = null;     // the upload pass in progress, so two passes never overlap
let again = false;      // something changed during a pass: run once more afterwards

// Not yet uploaded, or changed (new frame) since the last upload.
export const needsBackup = (s) => (s.backedUpRev ?? -1) !== (s.rev ?? 0);

async function pass() {
  const pending = (await listStrips()).filter(needsBackup).reverse(); // oldest first
  for (const s of pending) {
    try {
      const res = await fetch(`/api/backup?id=${encodeURIComponent(s.id)}`, {
        method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: s.blob,
      });
      if (!res.ok) throw new Error(`backup failed: ${res.status}`);
      await updateStrip(s.id, { backedUpRev: s.rev ?? 0, backedUpAt: Date.now() });
      window.dispatchEvent(new Event('pb:backup-progress'));
    } catch (err) {
      console.warn(err);
      return; // offline or server trouble: stop here, the next trigger tries again
    }
  }
}

export function backupNow() {
  if (running) { again = true; return running; }
  running = pass().catch((err) => console.warn(err)).finally(() => {
    running = null;
    if (again) { again = false; backupNow(); }
  });
  return running;
}

export function startBackup() {
  backupNow();
  window.addEventListener('pb:strips-changed', backupNow);
  window.addEventListener('online', backupNow);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) backupNow(); });
  setInterval(backupNow, RETRY_MS);
}
