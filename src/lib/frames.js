// Loads the frame list from /frames/index.json and each frame's frame.json.
// The result is cached, so every screen shares one download.
import { useEffect, useState } from 'react';

let cache = null;

export function loadFrames() {
  if (!cache) {
    cache = (async () => {
      const ids = await (await fetch('/frames/index.json')).json();
      const frames = await Promise.all(ids.map(async (id) => {
        const f = await (await fetch(`/frames/${id}/frame.json`)).json();
        return { ...f, id, imageUrl: f.image ? `/frames/${id}/${f.image}` : null };
      }));
      return frames;
    })().catch((err) => { cache = null; throw err; });
  }
  return cache;
}

// Hook: returns null while loading, then the array of frames.
export function useFrames() {
  const [frames, setFrames] = useState(null);
  // useEffect runs after the component appears on screen: the place for loading data.
  useEffect(() => {
    let alive = true;
    loadFrames().then((f) => alive && setFrames(f)).catch(() => alive && setFrames([]));
    return () => { alive = false; };
  }, []);
  return frames;
}
