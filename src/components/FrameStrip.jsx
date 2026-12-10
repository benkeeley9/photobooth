// A miniature of a strip, built from the same frame.json the real compositor uses:
// background colour, 4 photo holes (grey for b&w, pastel colours for color, until there are photos) and the frame artwork.
const PASTELS = ['#f4a3a3', '#9fc3ee', '#f5dc84', '#a6d8ae']; // pastel red, blue, yellow, green
export default function FrameStrip({ frame, photos = [], bw = false, style, className = '' }) {
  const [W, H] = frame.size;
  const art = frame.imageUrl && (
    <img src={frame.imageUrl} alt="" draggable={false}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
  );
  return (
    <div className={className}
      style={{ position: 'relative', aspectRatio: `${W} / ${H}`, background: frame.background || '#fff',
               boxShadow: '0 0 0 1px rgba(17,17,17,.55)', overflow: 'hidden', ...style }}>
      {frame.layer === 'under' && art}
      {frame.photos.slice(0, 4).map((s, i) => (
        <div key={i} style={{ position: 'absolute', left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%`,
                              width: `${(s.w / W) * 100}%`, height: `${(s.h / H) * 100}%`,
                              background: bw ? '#8a8a8a' : PASTELS[i], overflow: 'hidden' }}>
          {photos[i] && <img src={photos[i]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>
      ))}
      {frame.layer !== 'under' && art}
    </div>
  );
}
