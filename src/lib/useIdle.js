// Kiosk helper: runs `onIdle` after `ms` with no touches or key presses.
import { useEffect, useRef } from 'react';

export function useIdle(ms, onIdle) {
  // useRef holds a value that survives re-renders without causing one.
  const cb = useRef(onIdle);
  cb.current = onIdle;
  useEffect(() => {
    let timer = setTimeout(() => cb.current(), ms);
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => cb.current(), ms); };
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [ms]);
}
