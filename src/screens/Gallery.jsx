import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoodleButton from '../components/DoodleButton.jsx';
import { listStrips, storageEstimate } from '../lib/storage.js';
import { stopCamera } from '../lib/camera.js';

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(bytes > 50 * 1024 * 1024 ? 0 : 1)} MB`;

export default function Gallery() {
  const navigate = useNavigate();
  const [strips, setStrips] = useState(null); // null = loading
  const [space, setSpace] = useState(null);

  useEffect(() => {
    stopCamera();
    let alive = true, urls = [];
    listStrips().then((list) => {
      if (!alive) return;
      const withUrls = list.map((s) => ({ ...s, url: URL.createObjectURL(s.blob) }));
      urls = withUrls.map((s) => s.url);
      setStrips(withUrls);
    }).catch(() => alive && setStrips([]));
    storageEstimate().then((e) => alive && setSpace(e));
    // free the temporary image addresses when leaving the screen
    return () => { alive = false; urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);

  return (
    <main className="page h-full overflow-auto" style={{ padding: '3vmin 4vmin 6vmin' }}>
      <div className="flex items-center justify-between flex-wrap" style={{ gap: '2vmin', marginBottom: '3vmin' }}>
        <DoodleButton onClick={() => navigate('/')}>← booth</DoodleButton>
        <span className="font-sign font-light" style={{ fontSize: '2em', letterSpacing: '0.12em' }}>GALLERY</span>
        <span className="boil-text opacity-70" style={{ fontSize: '0.85em', textAlign: 'right' }}>
          {strips ? `${strips.length} strip${strips.length === 1 ? '' : 's'} on this device` : ''}
          {space?.usage != null && <><br />using {mb(space.usage)}{space.quota ? ` of ${mb(space.quota)}` : ''}</>}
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
