// The word "color", each letter in a muted primary colour (deeper versions of the
// pastels the frame preview uses, so the text stays readable on the beige paper).
const INKS = ['#d26d69', '#5a8cc9', '#cfa236', '#62a26f'];

export default function ColorWord({ word = 'color' }) {
  return (
    <span aria-label={word}>
      {[...word].map((ch, i) => <span key={i} aria-hidden="true" style={{ color: INKS[i % INKS.length] }}>{ch}</span>)}
    </span>
  );
}
