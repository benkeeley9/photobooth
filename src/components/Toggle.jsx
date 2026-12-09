import Wobble from './Wobble.jsx';
import { useBooth, setBooth } from '../state/booth.js';
import { play, unlockSound } from '../lib/sound.js';

// The b&w / color switch. Both drawings stay loaded; we show the one for the current mode.
export default function Toggle({ style }) {
  const { mode } = useBooth();
  const flip = () => { unlockSound(); play('click'); setBooth({ mode: mode === 'bw' ? 'color' : 'bw' }); };
  return (
    <button type="button" onClick={flip} style={style} role="switch" aria-checked={mode === 'color'}
      aria-label={`Photo style: ${mode === 'bw' ? 'black and white' : 'color'}. Tap to switch.`}>
      <Wobble name="inside/toggleBw" style={{ position: 'absolute', inset: 0, visibility: mode === 'bw' ? 'visible' : 'hidden' }} />
      <Wobble name="inside/toggleColor" style={{ position: 'absolute', inset: 0, visibility: mode === 'color' ? 'visible' : 'hidden' }} />
    </button>
  );
}
