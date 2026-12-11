import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import { listStrips } from '../lib/storage.js';
import { needsBackup } from '../lib/backup.js';
import { stopCamera } from '../lib/camera.js';
import { listCloudStrips, lastCloudList, cloudImageUrl } from '../lib/cloud.js';

// Every strip: the cloud ones plus this iPad's. A strip that is on this iPad uses its local
// copy (no download, and it shows a frame change before the backup catches up).
function merge(local, cloud) {
  const mine = new Set(local.map((s) => s.id));
  const others = (cloud || []).filter((s) => !mine.has(s.id)).map((s) => ({ ...s, url: cloudImageUrl(s) }));
  return [...local, ...others].sort((a, b) => b.createdAt - a.createdAt);
}

export default function Gallery() {
  const navigate = useNavigate();
  const [strips, setStrips] = useState(null); // null = loading
  const [waiting, setWaiting] = useState(0);    // strips not yet backed up to the cloud

  // Keep the backup count fresh while the gallery is open.
  useEffect(() => {
    const count = () => listStrips().then((l) => setWaiting(l.filter(needsBackup).length)).catch(() => {});
    count();
    window.addEventListener('pb:backup-progress', count);
    window.addEventListener('pb:strips-changed', count);
    return () => { window.removeEventListener('pb:backup-progress', count); window.removeEventListener('pb:strips-changed', count); };
  }, []);

  const [offline, setOffline] = useState(false); // couldn't reach the cloud: showing this iPad's strips only

  useEffect(() => {
    stopCamera();
    let alive = true, urls = [];
    (async () => {
      const local = await listStrips().catch(() => []);
      if (!alive) return;
      const withUrls = local.map((s) => ({ ...s, url: URL.createObjectURL(s.blob) }));
      urls = withUrls.map((s) => s.url);
      // Show straight away with what we have (the list from earlier this session, if any)...
      const cached = lastCloudList();
      if (cached) setStrips(merge(withUrls, cached));
      // ...then fetch the latest list in the background and add anything new.
      try {
        const cloud = await listCloudStrips();
        if (alive) { setStrips(merge(withUrls, cloud)); setOffline(false); }
      } catch {
        if (alive) { setStrips((cur) => cur ?? merge(withUrls, null)); setOffline(!cached); }
      }
    })();
    // free the temporary image addresses when leaving the screen
    return () => { alive = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 4vmin 6vmin' }}>
      <div className="flex items-center justify-between flex-wrap" style={{ gap: '2vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')}>← booth</DoodleButton>
        <span className="font-sign font-light" style={{ fontSize: '2em', letterSpacing: '0.12em' }}>GALLERY</span>
        <span className="boil-text opacity-70" style={{ fontSize: '0.85em', textAlign: 'right' }}>
          {strips ? `${strips.length} strip${strips.length === 1 ? '' : 's'}` : ''}
          {strips?.length > 0 && <><br />{waiting ? `${waiting} waiting to back up` : <>all backed up <span style={{ position: 'relative', top: '0.18em' }}>☁</span></>}</>}
          {offline && <><br />offline: only this iPad's strips</>}
        </span>
      </div>

      {strips === null && <p className="boil-text text-center">looking through the drawer…</p>}
      {strips?.length === 0 && (
        <div className="flex flex-col items-center" style={{ gap: '3vmin', marginTop: '14vmin' }}>
          <span className="boil-text" style={{ fontSize: '1.5em' }}>no strips yet</span>
          <DoodleButton onClick={() => navigate('/booth')}>take some photos</DoodleButton>
        </div>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(22vmin, 150px), 1fr))', gap: '4vmin 3vmin', justifyItems: 'center' }}>
        {strips?.map((s, i) => (
          <button key={s.id} type="button" onClick={() => navigate(`/strip/${s.id}`)}
            aria-label={`Open strip from ${new Date(s.createdAt).toLocaleString()}`}
            className="active:scale-95 transition-transform" style={{ transform: `rotate(${[-2, 1.5, -1, 2][i % 4]}deg)` }}>
            <img src={s.url} alt="" loading="lazy" draggable={false}
              style={{ width: 'min(20vmin, 140px)', boxShadow: '0 0 0 1px rgba(17,17,17,.5), 0.4vmin 0.5vmin 0 rgba(17,17,17,.12)' }} />
            <span className="boil-text opacity-70" style={{ display: 'block', fontSize: '0.7em', marginTop: '0.5em' }}>
              {new Date(s.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </button>
        ))}
      </div>
    </main>
  );
}
