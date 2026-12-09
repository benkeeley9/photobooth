# Photobooth

A hand-drawn, "boiling line" web photobooth for iPad. Build plan: [PLAN.md](PLAN.md).

Live: https://photobooth.benkeeley.dev (updates on every merge to `main`)

## Run it

```
npm install
npm run dev        # http://localhost:5173 on this PC
npm run dev:ipad   # HTTPS on home Wi-Fi, for the iPad camera: https://<pc-ip>:5173
npm run build      # production build into dist/
```

## How the wobble works

`scripts/gen-drawings.mjs` describes each drawing as plain shapes and renders it 3 times with
rough.js (different random seeds) into `public/drawings/`. `<Wobble name="...">` stacks the 3
versions and a shared 160 ms ticker (`src/lib/ticker.js`) shows one at a time.
To change a drawing, edit the shapes in the script and run `npm run gen`.
