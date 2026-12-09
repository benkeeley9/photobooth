# Sketch Photobooth — Build Plan

A hand-drawn, "boiling line" web photobooth for iPad, inspired by the look and flow of mysketchbooth.com.
It always takes 4 photos and prints a vertical strip in a custom frame. Every strip saves itself to an
on-device gallery, and one tap saves it to the iPad's Photos.

> **For the executor (Fable):** build this in phases. Each phase ends with something that runs on the iPad.
> **Use only original art.** Recreate the *style* (black ink lines on off-white, wobbling drawings,
> handwritten labels), but draw every SVG yourself. Never copy or hotlink their drawings, photos,
> name or credits.

---

## 1. What the reference site is (observed 2026-12-08)

**Stack:** Vite + React SPA, Tailwind CSS, React Router. Plain `<img>` tags show SVG drawings.

**The "shaking" effect:** Each drawing exists as **3 hand-drawn SVG variants** (`thing1.svg`,
`thing2.svg`, `thing3.svg`). The app swaps them every ~150–200 ms, so the lines look like they're
"boiling" (a classic hand-drawn animation look). Nothing is CSS-transformed; only the image changes.

**Palette and type:**
- Background: off-white `#f6f6f6`. Ink: near-black strokes, about 3 px, uneven, slightly overshooting at corners.
- Sign text is a thin geometric sans in caps ("PHOTOBOOTH"). Labels are handwritten ("featured strips",
  "eye level", "$0 = 4pics"). UI text is a small neutral sans (Inter).
- The only color in the UI is a **green** select button. Photos supply everything else.

**Routes / screens:**

| Route | What's on screen |
|---|---|
| `/` Outside | A sketched booth exterior with a "PHOTOBOOTH" marquee sign on two posts. On the left: a lightbox of 5 tilted sample strips with a curly arrow and "featured strips". Below it: a coin slot and a bill slot. In the middle: a wavy curtain with a stool showing beneath. A boxed **"enter →]"** button sits over the curtain. On the right: a mirror panel with glare marks. Footer links sit under the booth. |
| `/frameSelection` Inside | From top to bottom: a wide empty **screen** box (status/messages); a **lightbox** with the current frame previewed as a 4-cell strip, with ‹ › arrows to cycle frames; a handwritten **"eye level →"** arrow left of the lightbox; a round **"$0 = 4pics"** price sticker on the right; a **b&w ⟷ color** lever toggle; a rounded **instructions** panel with 3 columns (1 choose b&w/color, 2 choose frame with arrows then press green, 3 press green to shoot and wait for printing); and next to it a tall **coin panel** labeled "select" with a green round button, a coin slit and a slot box. |
| `/takePicture` | Live front camera with a 3:4 portrait request (`540×720`, `facingMode:"user"`). The page shows "Initializing camera…", runs a countdown, plays a white **flash** keyframe (opacity 0 → 0.9 → 0, ~300 ms), and takes 4 shots in a row. |
| `/pickup` | A wobbling **"PHOTOS DELIVERED HERE IN"** sign with a countdown timer, a drawn arrow, and a pickup slot. The strip then slides out of the slot. |
| `/printStrip` (final) | The finished strip with handwritten text, a **scissors** doodle, a "download" doodle you click, and a "back" doodle. |

Also on the site, and **not needed here**: social links, ads, analytics, upload-from-file, FAQ and legal pages.

---

## 2. Target product (what we're building)

Same flow and feel, with these changes for this project:

1. **iPad first.** Landscape and portrait, touch only, big hit targets, no hover.
2. **Always 4 photos.** The "$0 = 4pics" sticker stays as decoration.
3. **Pull lever** to start the shoot. You drag a drawn lever down (with a springy snap back) in place of
   just tapping. Keep the green button as the select / confirm control.
4. **b&w / color switch** (a drawn lever toggle). It applies to the live preview *and* the final output.
5. **Eye-level indicator.** A drawn arrow at camera height. On iPad the front camera is on the
   landscape long edge, so position the arrow by orientation (see §5).
6. **Custom frames.** You make your own frame artwork. The app cycles through them with ‹ › (format in §6).
7. **Auto-save locally.** Every strip goes into an on-device gallery right away, with no tap.
8. **Share / Save to Photos.** One button opens the iPad share sheet ("Save Image", AirDrop, Messages…).
9. **No social, no accounts, no backend.** Fully static site.

---

## 3. Hard platform facts (read before building)

- **Camera needs HTTPS.** `getUserMedia` only works on `https://` or `localhost`. The iPad isn't
  localhost, so dev needs a LAN HTTPS server (`@vitejs/plugin-basic-ssl` + `vite --host`), and prod needs
  an HTTPS host (Vercel, Netlify or GitHub Pages; any static host works).
- **No website can save silently to the iPad camera roll.** Safari doesn't allow it. The closest you can get:
  - **Share sheet:** `navigator.share({ files: [stripFile] })` → the user taps **"Save Image"** and it's in Photos.
    This needs a user tap (transient activation), so you can't fire it from a timer. **This is the main path.**
  - `<a download>` saves to the **Files** app, not Photos. Keep it only as a fallback.
  - Long-press on the final `<img>` → "Save to Photos" also works for free. Show the strip as a real `<img>` (blob URL).
  - **Truly automatic Photos saving** needs a native wrapper (Capacitor + a media plugin). That's an optional
    phase 6, not v1.
- **"Saves locally automatically"** means **IndexedDB**: store each finished strip as a Blob plus metadata the moment
  it's composed. Call `navigator.storage.persist()` so iOS is less likely to evict it.
  Add a gallery screen to view, share or delete past strips.
- **Camera permission UX:** Safari asks the first time. Turn on Settings → Safari → Camera → Allow (or the per-site
  "aA" menu → Website Settings → Camera → Allow) so it stops asking. Installed home-screen apps (PWA) on iOS may ask
  again on each launch. That's a known iOS behavior: document it, don't fight it.
- **Canvas `ctx.filter` support on iOS Safari is unreliable.** Do b&w with a manual pixel loop
  (luma = 0.299R + 0.587G + 0.114B, plus a small contrast boost) when compositing. The live preview can use CSS
  `filter: grayscale(1) contrast(1.1)` on the `<video>`.
- **Mirroring:** mirror the live preview (`transform: scaleX(-1)`) so it feels like a mirror. Draw the captured frames
  mirrored too so the strip matches what the person saw. Make it a single constant.
- **Kiosk feel:** add a web app manifest + `apple-mobile-web-app-capable` so "Add to Home Screen" runs full-screen.
  Use iPad **Guided Access** for kiosk lockdown (document it in the README).

---

## 4. Tech stack

- **Vite + React (JavaScript/JSX) + Tailwind CSS + React Router**, the same family as the reference.
  The owner is newer to frontend, so leave a short comment wherever a React/browser concept first appears
  (hooks, refs, blob URLs, IndexedDB).
- `idb-keyval` (tiny IndexedDB wrapper) for the gallery.
- `roughjs` **at build time only** to generate the sketchy SVG variants (see §5).
- `@vitejs/plugin-basic-ssl` for iPad testing on the LAN.
- No backend. No analytics.

Project layout:
```
photobooth/
  public/
    drawings/<scene>/<name>1.svg ...3.svg   # generated wobble variants
    frames/<frameId>/frame.png + frame.json # custom frames (see §6)
    sounds/ (optional: shutter, lever, printer whirr)
  scripts/gen-drawings.mjs                  # rough.js → 3 seeded SVG variants per drawing
  src/
    components/Wobble.jsx                   # cycles variants
    components/Lever.jsx, Toggle.jsx, GreenButton.jsx, EyeLevel.jsx
    screens/Outside.jsx, Inside.jsx, Shoot.jsx, Pickup.jsx, Final.jsx, Gallery.jsx
    lib/camera.js, compose.js, storage.js, share.js
    state/booth.js                          # mode (bw|color), frameId, shots[]
```

---

## 5. The look: how to make the wobble

**Main technique (matches the reference): 3 frames, cycled.**
- `scripts/gen-drawings.mjs` describes each drawing as simple geometry (rects, lines, paths, circles). It renders each
  one 3 times with **rough.js** using `seed: 1,2,3`, `roughness ≈ 1.2`, `bowing ≈ 1.5`, `strokeWidth ≈ 2.5`,
  `stroke: #111`, no fill. Output goes to `public/drawings/...`.
- `<Wobble name="inside/lightbox" />` renders 3 stacked `<img>`s and shows one at a time on a **shared global ticker**
  (one `setInterval` at **160 ms**, which changes a CSS variable or React context) so everything boils in sync.
  Stack-and-toggle-opacity is better than swapping `src`, because there's no flicker or decode stall on iPad.
- Handwritten labels ("eye level", "$0 = 4pics", instructions, "PHOTOS DELIVERED HERE IN") use a handwriting web font
  (e.g. **Gaegu** or **Caveat**). The text gets its own 3-step jitter: tiny `translate`/`rotate` keyframes stepped at the
  same 160 ms, so it boils with the lines.
- Sign title: thin geometric caps (e.g. **Montserrat 300** or **Josefin Sans**), wide letter-spacing.
- Respect `prefers-reduced-motion`: freeze on variant 1.

**Fallback / extra:** an SVG `feTurbulence` + `feDisplacementMap` filter whose `seed` attribute steps 1→3 on the same
ticker. It can wobble anything (photos excluded) without pre-rendering. Use it only if a rough.js drawing is impractical.

**Drawings to author** (all original):

| Scene | Drawings |
|---|---|
| Outside | booth body, marquee sign + posts, featured-strip lightbox, curly arrow, coin slot, bill slot, curtain (wavy vertical lines), stool, mirror panel w/ glare, "enter" box |
| Inside | screen box, lightbox, eye-level arrow, price sticker circle, b&w/color toggle (2 states × 3), instructions panel (3 columns), coin/select panel, **pull lever (up / mid / down states × 3)** |
| Shoot | camera window frame, big countdown numerals (3,2,1 hand-lettered), "smile!" doodle |
| Pickup | "PHOTOS DELIVERED HERE IN" sign, timer bubble, arrow, pickup slot |
| Final | scissors, "save" doodle, "share" doodle, "again" doodle, "gallery" doodle |

**Eye-level placement:** read `screen.orientation` / `matchMedia('(orientation: landscape)')`. iPads from the 10th gen
and M4 Pro onward have the front camera centered on the landscape long edge (top in landscape). Older iPads have it on
the short edge (top in portrait). Default: arrow at the **top-center edge pointing at the camera**, with a small
setting to flip which edge. The classic "eye level →" next to the preview stays as decoration.

---

## 6. Custom frames (the owner will design these)

**Strip canvas: 600 × 1800 px** (2"×6" at 300 dpi, the classic photobooth strip). Export at **1200 × 3600** for crispness;
the compositor works in strip units, so either size works.

Each frame is a folder in `public/frames/<id>/`:
- `frame.png`: full-strip artwork with **transparent holes** where photos show through. Draw it in Procreate,
  Figma or Canva at 1200×3600.
- `frame.json`:
```json
{
  "id": "hearts",
  "name": "Hearts",
  "size": [1200, 3600],
  "photos": [
    { "x": 75, "y": 75,   "w": 1050, "h": 788 },
    { "x": 75, "y": 913,  "w": 1050, "h": 788 },
    { "x": 75, "y": 1751, "w": 1050, "h": 788 },
    { "x": 75, "y": 2589, "w": 1050, "h": 788 }
  ],
  "background": "#ffffff",
  "layer": "over"
}
```
- `layer: "over"` draws the photos first and frame.png on top (holes show photos). `"under"` draws frame.png as a
  background and the photos on top. That supports both styles.
- Photo slots are **4:3 landscape or 3:4 portrait, whatever the JSON says**. The compositor **center-crops
  (object-fit: cover)** each capture into its slot.
- `public/frames/index.json` lists the frame ids in ‹ › order. Ship 3 starter frames: **plain white**, **plain black**,
  and one doodle frame, so the app works before custom art exists.
- Add a `FRAMES.md` explaining how to make one (template PNG with the holes outlined, plus the JSON).

---

## 7. Flow and behavior spec

1. **Outside (`/`)**: wobbling booth. Tap **enter** → the curtain draws aside (a quick 300 ms wobble swap plus
   translate) → Inside. Also add a small "gallery" doodle (where the reference had "featured strips", show *your own* last
   5 strips from IndexedDB in that lightbox, with sample art when empty).
2. **Inside (`/booth`)**:
   - ‹ › cycle frames. The lightbox shows the selected frame filled with grey placeholder cells (or a live mini-preview).
   - The toggle flips `mode` between `bw` and `color` (lever-flip animation, optional click sound).
   - Start the camera here (when the screen mounts) so permission is settled before shooting. The top **screen box**
     shows status in handwriting: "pick a frame", "camera ready", or "allow camera access" with a retry if it's denied.
   - **Pull the lever** (drag down past 70 % of travel → release triggers; it springs back with an overshoot) → Shoot.
     The green button confirms the frame (as in the reference) and also starts the shoot, for accessibility.
3. **Shoot (`/shoot`)**:
   - Large mirrored live preview inside a drawn window, with the b&w CSS filter if needed.
   - For each of 4 shots: hand-lettered **3 → 2 → 1** (1 s each), **flash** overlay (white, opacity 0→0.9→0 over 300 ms),
     optional shutter sound, grab a frame from the `<video>` onto an offscreen canvas at full camera resolution
     (`ideal: 1440×1920`, 3:4). Show a "1/4…4/4" counter as tally marks. Pause ~1.5 s between shots.
   - After the 4th shot, stop camera tracks → Pickup.
4. **Pickup (`/pickup`)**: "PHOTOS DELIVERED HERE IN" plus a 5→0 timer. While it runs, compose the strip
   (`compose.js`: draw slots → b&w pixel pass if needed → frame overlay → `canvas.toBlob('image/jpeg', 0.92)`) and
   **save to IndexedDB right away** (auto-save). At 0, the strip **slides out of the slot** (CSS translateY, slight wobble,
   ~2 s, optional printer whirr). Tapping the strip → Final.
5. **Final (`/strip/:id`)**: the strip as a real `<img>` (blob URL, so long-press "Save to Photos" works too).
   Doodle buttons:
   - **share / save to photos** → `navigator.share({ files: [new File([blob], 'photobooth-YYYYMMDD-HHMMSS.jpg', {type:'image/jpeg'})] })`.
     Check `navigator.canShare({files})` first, and fall back to an `<a download>`.
   - **again** → back to Inside (keeps mode and frame).
   - **gallery** → Gallery.
   - "saved ✓" handwritten note confirming the local auto-save.
6. **Gallery (`/gallery`)**: grid of saved strips (newest first), tap → Final for that strip, with delete (confirm first).
   Show the storage estimate (`navigator.storage.estimate()`).

**Idle reset (kiosk nicety):** after 90 s of no touches on Final or Inside, go back to Outside.

---

## 8. Hosting and auto-publish (GitHub → Vercel)

**Access checked 2026-12-08:**
- **git**: works. ⚠ `C:\Users\bengu\Projects\photobooth` currently sits *inside* the parent repo
  `C:\Users\bengu\Projects` (remote `benguy1000/Projects`), with no repo of its own.
- **GitHub CLI**: logged in as `benkeeley9` (scopes `repo`, `read:org`, `gist`). The repo `benkeeley9/photobooth`
  doesn't exist yet.
- **Vercel**: the Vercel connector reaches team **"Ben Keeley's projects"** (`team_Abl71T7UY49eNfwcSFxH9o9r`). The Vercel
  GitHub app is **installed for `benkeeley9`**, and the existing Vite project `portfolio` already auto-deploys from git
  the same way. The Vercel CLI isn't installed. It's optional (`npm i -g vercel`), because the git integration plus the
  Vercel connector cover everything.
- **Node 24 / npm 11** installed.

**Setup (do this in phase 1, before the first feature commit):**
1. Give photobooth its own repo: `git init -b main` inside `photobooth/`, and add `photobooth/` to the parent
   `Projects/.gitignore` so the parent repo stops tracking it. *(Changes the parent repo, so confirm with the owner first.)*
2. Add a `.gitignore` (node_modules, dist, .env*, .vercel), commit the scaffold + `PLAN.md`.
3. `gh repo create benkeeley9/photobooth --private --source . --push`. Ask the owner whether it should be public or private.
4. Create the Vercel project under the team, linked to `benkeeley9/photobooth`, framework **Vite**
   (build `npm run build`, output `dist`, Node 24.x). Use the Vercel connector (`create_project` with the git repo) or the
   dashboard "Import Git Repository".
5. Result: **every push to `main` auto-deploys to production**, and every other branch/PR gets its own HTTPS preview URL.
   That's also the easiest way to test on the iPad (real HTTPS, no LAN certificate warnings).

**⚠ Deployment protection.** This team's projects default to Vercel Authentication on everything except custom domains
(`ssoProtection: all_except_custom_domains`). So `photobooth-….vercel.app` would show a Vercel login on the iPad.
**✅ Decided (2026-12-08): production lives at `https://photobooth.benkeeley.dev`.**
- `benkeeley.dev` was bought through Vercel, lives in this team, and uses Vercel DNS (`ns1/ns2.vercel-dns.com`, verified),
  so adding the subdomain needs **no DNS records**. Just add it to the project: `add_project_domain`
  (`photobooth.benkeeley.dev`, production) via the Vercel connector, or Project → Settings → Domains. Vercel issues the
  HTTPS certificate automatically.
- Production on the custom domain is public. Preview URLs (`*.vercel.app`) stay behind Vercel login, which is fine
  because the owner is signed in to Vercel. To test a preview on the iPad without signing in, sign in to Vercel once in
  iPad Safari.
- Keep the project's default Deployment Protection. Don't turn it off.

**`vercel.json` (or `vercel.ts`)**:
- SPA rewrite: everything that isn't a file → `/index.html`, so `/booth`, `/strip/:id` survive a refresh.
- Header `Permissions-Policy: camera=(self)`.
- Long cache for `/assets/*` and `/drawings/*`, no-cache for `index.html`, so new deploys show up on the iPad right away.
- If the PWA gets a service worker, version it so a deploy replaces the old cache.

**Workflow during the build:** feature branches → preview URL tested on the iPad → merge to `main` → live. Commit per
feature, staging files by name. **Never push without the owner's OK.** Once they say "publish when done", merging to
`main` *is* the publish step.

---

## 9. Phases (each one ends runnable on the iPad)

1. **Scaffold + wobble system + hosting.** Vite/React/Tailwind/Router, basic-ssl LAN dev, `gen-drawings.mjs`, `<Wobble>`
   with the global ticker, fonts, the Outside screen fully drawn, **plus the §8 setup (own repo → GitHub → Vercel project
   → `photobooth.benkeeley.dev`)**. ✅ when the booth boils on the iPad at https://photobooth.benkeeley.dev.
2. **Inside screen.** All inside drawings, frame carousel from `frames/index.json`, b&w/color toggle, instructions panel,
   price sticker, eye-level arrow, green button. Camera permission + status screen. ✅ when the controls work and the
   camera indicator turns on.
3. **Shoot.** Mirrored preview, countdown, flash, 4 captures, b&w preview filter, pull-lever component. ✅ when 4 frames
   are captured.
4. **Compose + auto-save + pickup + final.** Compositor with frame.json/frame.png, b&w pixel pass, IndexedDB save,
   pickup slide-out, Final screen with share sheet + download fallback. ✅ when tapping Save Image on the iPad puts the
   strip in Photos, and it's also in the gallery after a reload.
5. **Gallery + polish.** Gallery screen, idle reset, sounds (muted by default, with a toggle), reduced motion, PWA
   manifest + icons, README (HTTPS, permissions, Guided Access, live URL + how publishing works), FAQ-style help, `FRAMES.md`.
6. *(Optional)* **Native wrapper** with Capacitor for true zero-tap saving to Photos, if the one-tap share sheet isn't enough.

Then we start the owner's feature list (custom frames, more modes, etc.).

---

## 10. Testing checklist (iPad Safari, real device)

- [ ] Camera prompt appears once; a denied state shows a friendly retry plus instructions.
- [ ] Preview is mirrored; the strip matches the preview orientation.
- [ ] b&w applies to the preview **and** the saved strip; color is unchanged.
- [ ] Exactly 4 shots; countdown and flash timing feel right; no frame drops.
- [ ] Strip is saved to IndexedDB **before** any user action (kill the tab during pickup → it's still in the gallery).
- [ ] Share sheet opens with the image; "Save Image" lands in Photos at full resolution.
- [ ] Long-press on the final image also offers "Save to Photos".
- [ ] Works in landscape and portrait; eye-level arrow points at the camera.
- [ ] Wobble runs smoothly (no flicker), and stops with Reduce Motion on.
- [ ] Works as a home-screen app (full-screen).
- [ ] https://photobooth.benkeeley.dev loads on the iPad with no Vercel login; a push to `main` shows up after a refresh.

---

## 11. Out of scope

Social links, Instagram/TikTok embeds, ads, analytics, uploading from the photo library, accounts, cloud storage, printing.
