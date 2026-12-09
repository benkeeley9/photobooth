import Wobble from './Wobble.jsx';
import { useBooth, setBooth } from '../state/booth.js';

// An arrow at the edge of the screen pointing at the front camera, so people look there.
// Newer iPads have the camera on the long edge (top in landscape); older ones on a short
// edge. Tap the arrow to move it to the edge where your iPad's camera is.
const EDGES = ['top', 'left', 'right'];
const POS = {
  top:   { box: { top: 0, left: '50%', transform: 'translateX(-50%)', flexDirection: 'row' }, rot: -90 },
  left:  { box: { left: '0.6vmin', top: '50%', transform: 'translateY(-50%)', flexDirection: 'row' }, rot: 180 },
  right: { box: { right: '0.6vmin', top: '50%', transform: 'translateY(-50%)', flexDirection: 'row-reverse' }, rot: 0 },
};

export default function EyeLevel() {
  const { eyeEdge } = useBooth();
  const edge = POS[eyeEdge] ? eyeEdge : 'top';
  const next = EDGES[(EDGES.indexOf(edge) + 1) % EDGES.length];
  return (
    <button type="button" onClick={() => setBooth({ eyeEdge: next })}
      aria-label={`Look-here arrow is on the ${edge} edge. Tap to move it to the ${next} edge.`}
      className="fixed z-20 flex items-center"
      style={{ ...POS[edge].box, gap: '0.4vmin', padding: '0.5vmin 0.8vmin' }}>
      <Wobble name="inside/eyeArrow" style={{ width: '4.8vmin', height: '1.6vmin', transform: `rotate(${POS[edge].rot}deg)`, margin: edge === 'top' ? '1.6vmin -0.8vmin' : 0 }} />
      <span className="boil-text" style={{ fontSize: '2.6vmin', whiteSpace: 'nowrap' }}>look here</span>
    </button>
  );
}
