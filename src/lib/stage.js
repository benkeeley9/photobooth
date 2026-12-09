// Scenes are drawn on a fixed "stage" measured in drawing units (e.g. 1000 x 1000).
// place(W, H) returns a helper that turns unit coordinates into CSS percentages, so
// HTML overlays line up with the drawings at any screen size.
export const place = (W, H) => (x, y, w, h) => ({
  position: 'absolute',
  left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%`,
  width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%`,
});

// Sizes the stage to fit inside the screen in either orientation, keeping its shape.
// `reserve` leaves room at the top of the screen (used for the "look here" arrow).
export const stageStyle = (W, H, reserve = '0px') => ({
  width: `min(96vw, calc((94dvh - ${reserve}) * ${W} / ${H}))`,
  aspectRatio: `${W} / ${H}`,
});
