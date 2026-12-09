import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import DoodleButton from '../components/DoodleButton.jsx';
import { getStrip, deleteStrip } from '../lib/storage.js';
import { shareStrip } from '../lib/share.js';
import { stopCamera } from '../lib/camera.js';
import { useIdle } from '../lib/useIdle.js';

export default function Final() {
  const { id } = useParams();           // the :id part of the address /strip/:id
  const navigate = useNavigate();
  // Only the person who just took this strip may delete it. Strips opened from the gallery
  // (which may be someone else's) do not get a delete link.
  const fresh = useLocation().state?.fresh === true;
  const [strip, setStrip] = useState(undefined); // undefined = loading, null = not found
  const [url, setUrl] = useState(null);
  const [note, setNote] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    stopCamera();
    let alive = true, made = null;
    getStrip(id).then((rec) => {
      if (!alive) return;
      setStrip(rec || null);
      if (rec) { made = URL.createObjectURL(rec.blob); setUrl(made); }
    }).catch(() => alive && setStrip(null));
    return () => { alive = false; if (made) URL.revokeObjectURL(made); };
  }, [id]);

  useIdle(90_000, () => navigate('/'));

  const share = async () => {
    const result = await shareStrip(strip.blob, strip.createdAt);
    setNote(result === 'downloaded' ? 'downloaded to Files' : result === 'shared' ? 'sent!' : '');
  };
  const remove = async () => {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    await deleteStrip(id);
    navigate('/', { replace: true });
  };

  if (strip === undefined) return <main className="page h-full flex items-center justify-center"><span className="boil-text">developing…</span></main>;
  if (strip === null) {
    return (
      <main className="page h-full flex flex-col items-center justify-center gap-6">
        <span className="boil-text" style={{ fontSize: '1.6em' }}>that strip isn't here anymore</span>
        <DoodleButton onClick={() => navigate('/')}>back to the booth</DoodleButton>
      </main>
    );
  }

  return (
    <main className="page h-full flex flex-wrap items-center justify-center overflow-auto" style={{ gap: '5vmin', padding: '3vmin' }}>
      {/* A real <img>: long-pressing it on iPad also offers "Save to Photos". */}
      <img src={url} alt="Your photo strip"
        style={{ maxHeight: '90dvh', maxWidth: '44vw', boxShadow: '0 0 0 1px rgba(17,17,17,.5), 0.6vmin 0.8vmin 0 rgba(17,17,17,.12)',
                 transform: 'rotate(-1.5deg)', WebkitTouchCallout: 'default', userSelect: 'auto', WebkitUserSelect: 'auto' }} />

      <div className="flex flex-col items-center" style={{ gap: '2.2vmin' }}>
        <Wobble name="final/scissors" style={{ width: '6em', height: '4.15em' }} />
        <span className="boil-text" style={{ fontSize: '1.7em' }}>here's your strip!</span>
        <span className="boil-text opacity-70">saved to the gallery ✓</span>
        <DoodleButton onClick={() => navigate('/')} style={{ fontSize: '1.25em' }}>exit booth</DoodleButton>
        <DoodleButton onClick={share}>share</DoodleButton>
        <span className="boil-text opacity-70" style={{ fontSize: '0.85em', minHeight: '1em' }}>{note}</span>
        {fresh && (
          <button type="button" onClick={remove} className="boil-text underline opacity-70" style={{ padding: '0.6em' }}>
            {confirmDelete ? 'tap again to delete forever' : 'delete this strip'}
          </button>
        )}
      </div>
    </main>
  );
}
