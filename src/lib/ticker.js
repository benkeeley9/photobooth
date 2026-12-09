// One shared clock for the whole app. Every 160 ms it bumps <html data-boil> through
// 0 -> 1 -> 2 -> 0. CSS (see index.css) reacts to that attribute, so React never has
// to re-render for the wobble, and every drawing changes on the same beat.
export const BOIL_MS = 190; // a touch slower than the plan's 160 ms, for a calmer boil

export function startTicker() {
  const root = document.documentElement;
  root.dataset.boil = '0';
  // People who turn on "Reduce Motion" in iPad settings get a still drawing.
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let n = 0;
  let id = null;
  const apply = () => {
    clearInterval(id);
    id = null;
    if (calm.matches) { root.dataset.boil = '0'; return; }
    id = setInterval(() => { n = (n + 1) % 3; root.dataset.boil = String(n); }, BOIL_MS);
  };
  calm.addEventListener('change', apply);
  apply();
  return () => { clearInterval(id); calm.removeEventListener('change', apply); };
}
