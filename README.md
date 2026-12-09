# Photobooth

A hand-drawn, "boiling line" web photobooth for iPad. It takes 4 photos, prints them as a strip in a
frame, saves every strip on the device, and one tap sends a strip to Photos.

Live: https://photobooth.benkeeley.dev · Build plan: [PLAN.md](PLAN.md) · Custom frames: [FRAMES.md](FRAMES.md)

## Run it

```
npm install
npm run dev        # http://localhost:5173 on this PC
npm run dev:ipad   # HTTPS on home Wi-Fi, for the iPad camera: https://<pc-ip>:5173
npm run build      # production build into dist/
```

No webcam? Open `http://localhost:5173/booth?fakecam` once to use a moving test pattern as the camera.

## How it is put together

| Path | What it does |
|---|---|
| `scripts/gen-drawings.mjs` | Describes every drawing as plain shapes and renders each 3 times with rough.js into `public/drawings/`. Also writes the starter frames. `ROUGHNESS` / `BOWING` at the top control how shaky the lines are. |
| `src/lib/ticker.js` | One shared clock. `BOIL_MS` is the wobble speed. |
| `src/components/Wobble.jsx` | Stacks a drawing's 3 versions; CSS shows one per tick. |
| `src/screens/` | One file per screen: Outside → Inside → Shoot → Pickup → Final, plus Gallery and Help. |
| `src/lib/camera.js` | Camera start/stop and grabbing a photo. `MIRROR` flips preview and photos. |
| `src/lib/compose.js` | Builds the strip image (photos, b&w, frame artwork). |
| `src/lib/storage.js` | The on-device gallery (IndexedDB). |
| `src/lib/share.js` | The share sheet / download fallback. |
| `public/frames/` | Frames. See [FRAMES.md](FRAMES.md). |

## iPad notes

- **Camera needs HTTPS.** The live site has it. On home Wi-Fi use `npm run dev:ipad` and accept the certificate warning once.
- **Camera permission:** Safari asks the first time. To stop it asking: tap "aA" in the address bar → Website Settings → Camera → Allow.
- **Saving to Photos:** websites cannot save to Photos silently. Tap the printed strip (the save menu opens) → "Save Image", or use "share" on the strip screen, or press and hold the strip → "Save to Photos". Every strip is also kept in the in-app Gallery automatically.
- **Full screen:** Share → Add to Home Screen, then open it from the icon. A home-screen app may ask for the camera again each launch; that is iPad behaviour.
- **Kiosk mode:** Settings → Accessibility → Guided Access, then triple-click the top button while the booth is open.
- **"Look here" arrow:** tap it to move it to the edge where your iPad's front camera sits.
- Strips live in this browser's storage on this iPad. Clearing Safari's website data deletes them, so save the ones you want to Photos.

## Publishing

The GitHub repo is connected to Vercel. Every push to `main` goes live at
https://photobooth.benkeeley.dev within about a minute. Every other branch gets its own preview link
(behind your Vercel login). Work on a branch, test the preview on the iPad, then merge to `main`.
