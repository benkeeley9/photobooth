import Wobble from './Wobble.jsx';

// A hand-drawn box with a handwritten label. Sized by its text (em units), so it
// follows the font size of wherever it is placed.
export default function DoodleButton({ children, onClick, className = '', style, disabled }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled}
      className={`relative inline-flex items-center justify-center active:scale-95 transition-transform disabled:opacity-40 ${className}`}
      style={{ minWidth: '7.5em', minHeight: '2.9em', padding: '0.5em 1.1em', ...style }}>
      <Wobble name="ui/button" style={{ position: 'absolute', inset: 0 }} />
      <span className="boil-text relative">{children}</span>
    </button>
  );
}
