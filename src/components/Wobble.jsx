// <Wobble name="outside/booth" /> shows a generated drawing that "boils".
// It stacks the 3 variants (booth1.svg, booth2.svg, booth3.svg) on top of each other;
// CSS shows one at a time, driven by the shared ticker. Stacking (instead of swapping
// the image's src) avoids flicker on iPad because all 3 are already decoded.
//
// `className` / `style` size and place it; anything passed as children is drawn on top.
export default function Wobble({ name, className = '', style, children }) {
  return (
    <span className={`wobble ${className}`} style={style}>
      {[1, 2, 3].map((v) => (
        <img key={v} src={`/drawings/${name}${v}.svg`} alt="" draggable={false} />
      ))}
      {children}
    </span>
  );
}
