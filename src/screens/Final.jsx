import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Wobble from '../components/Wobble.jsx';
import DoodleButton from '../components/DoodleButton.jsx';
import { getStrip, deleteStrip, updateStrip } from '../lib/storage.js';
import { composeStrip, photosFromStrip } from '../lib/compose.js';
import { useFrames } from '../lib/frames.js';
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
  const frames = useFrames();
  const [busy, setBusy] = useState(false);
  const photos = useRef(null);  // the 4 photos cut out of this strip (useRef: remembered, but changing it does not re-draw)
  const urlRef = useRef(null);
  const saving = useRef(Promise.resolve());
  // The picture's temporary address is thrown away when we leave this screen.
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  useEffect(() => {
    stopCamera();
    let alive = true;
    getStrip(id).then((rec) => {
      if (!alive) return;
      setStrip(rec || null);
      if (rec) { urlRef.current = URL.createObjectURL(rec.blob); setUrl(urlRef.current); }
    }).catch(() => alive && setStrip(null));
    return () => { alive = false; };
  }, [id]);

  useIdle(90_000, () => navigate('/'));

  const share = async () => {
    const result = await shareStrip(strip.blob, strip.createdAt);
    setNote(result === 'downloaded' ? 'downloaded to Files' : result === 'shared' ? 'sent!' : '');
  };
  // Put the same 4 photos into the next (or previous) frame and save over the old strip.
  const count = frames?.length || 0;
  const frameAt = count ? Math.max(0, frames.findIndex((f) => f.id === strip?.frameId)) : 0;
  const changeFrame = async (step) => {
    if (busy || count < 2 || !strip) return;
    setBusy(true);
    try {
      if (!photos.current) {
        // The first time, cut the photos out using the holes of the frame it was made with.
        const made = frames.find((f) => f.id === strip.frameId) || frames[0];
        photos.current = await photosFromStrip(strip.blob, made.photos, made.size);
      }
      const next = frames[(frameAt + step + count) % count];
      // 'color' here means "leave the photos as they are": a black and white strip stays black and white.
      const blob = await composeStrip(next, photos.current, 'color');
      // Show the new strip straight away, then save it in the background. Saves are
      // chained one after another so a quick double tap cannot store them out of order.
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = URL.createObjectURL(blob);
      setUrl(urlRef.current); setStrip({ ...strip, blob, frameId: next.id }); setNote('');
      saving.current = saving.current.then(() => updateStrip(id, { blob, frameId: next.id })).catch((err) => console.error(err));
    } catch (err) { console.error(err); setNote('could not change the frame'); }
    setBusy(false);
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
        {/* change the frame of this strip, any time */}
        {count > 1 && (
          <div className="flex items-center" style={{ gap: '0.6em', opacity: busy ? 0.5 : 1 }}>
            <button type="button" aria-label="Previous frame" onClick={() => changeFrame(-1)} disabled={busy} style={{ position: 'relative', width: '1.8em', height: '2.7em' }}>
              <Wobble name="ui/chevL" style={{ position: 'absolute', inset: 0 }} />
            </button>
            {/* Fixed width (fits the longest name, "red and green stripes") so the arrows never
                move between frames: otherwise a quick second tap misses the arrow. */}
            <span className="boil-text text-center" style={{ width: '13em', whiteSpace: 'nowrap' }}>frame: {frames[frameAt].name.toLowerCase()}</span>
            <button type="button" aria-label="Next frame" onClick={() => changeFrame(1)} disabled={busy} style={{ position: 'relative', width: '1.8em', height: '2.7em' }}>
              <Wobble name="ui/chevR" style={{ position: 'absolute', inset: 0 }} />
            </button>
          </div>
        )}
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
