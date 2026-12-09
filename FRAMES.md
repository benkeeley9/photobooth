# Making your own frames

A frame is a folder in `public/frames/` with two files:

```
public/frames/my-frame/
  frame.png    your artwork, 1200 x 3600 pixels (a 2" x 6" strip)
  frame.json   says where the 4 photos go
```

## 1. Draw the artwork

- Canvas size: **1200 x 3600 px**. Use Procreate, Figma, Canva, Photoshop, anything.
- Start from `public/frames/template.svg`: it shows the 4 photo areas used by the starter frames.
- Where a photo should show, make the area **transparent** (erase it / cut a hole).
- Export as **PNG with transparency** and name it `frame.png`.

## 2. Write frame.json

```json
{
  "name": "My frame",
  "size": [1200, 3600],
  "photos": [
    { "x": 80, "y": 80,   "w": 1040, "h": 780 },
    { "x": 80, "y": 920,  "w": 1040, "h": 780 },
    { "x": 80, "y": 1760, "w": 1040, "h": 780 },
    { "x": 80, "y": 2600, "w": 1040, "h": 780 }
  ],
  "background": "#ffffff",
  "image": "frame.png",
  "layer": "over"
}
```

| Field | Meaning |
|---|---|
| `name` | Shown under the frame picker. |
| `size` | Width and height of your artwork in pixels. |
| `photos` | Exactly 4 boxes, top photo first. `x`,`y` is the top-left corner; `w`,`h` the size. Any shape works; each photo is cropped from the centre to fill its box. |
| `background` | Colour painted first (shows wherever nothing else covers it). |
| `image` | Your artwork file, or `null` for a plain coloured strip. |
| `layer` | `"over"`: photos first, artwork on top (holes show the photos). `"under"`: artwork first, photos on top. |

Tip: make each photo box a few pixels **bigger** than the hole in your artwork, so no gap shows at the edges.

## 3. Add it to the list

Add the folder name to `public/frames/index.json`. The order there is the order of the ‹ › arrows:

```json
["white", "black", "doodle", "candy-cane", "stripes", "ornaments", "trees", "gift-wrap", "snowy-night", "plaid", "string-lights", "my-frame"]
```

Note: `npm run gen` rewrites `index.json`, the three starter frames and `template.svg`. To keep your
frame in the list, also add its folder name to the `frames/index.json` line near the bottom of
`scripts/gen-drawings.mjs`.

## 4. Check it

Run `npm run dev`, open `http://localhost:5173/booth?fakecam` (a test-pattern camera, no webcam
needed), pick your frame and pull the lever.
