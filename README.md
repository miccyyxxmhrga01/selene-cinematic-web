# Selene — Lunar Atlas

A cinematic, scroll-driven atlas of the Moon. Turn a three-dimensional globe, follow the phases of a lunar month and fly down to the six Apollo landing sites.

![Selene — Lunar Atlas preview](standalone/preview.png)

## Quick start

No install needed: open [`standalone/Selene.html`](standalone/Selene.html) in a browser. Its maps, renderer, fonts and ambient sound are all embedded in that single file.

## Chapters

| Chapter | What you see |
| --- | --- |
| **Overview** | The full Moon drifting in a star field. |
| **Surface** | The near side facing Earth and the cratered far side. |
| **Phases** | An idealized lunar cycle, from new moon to waning crescent. |
| **Landings** | Apollo 11, 12, 14, 15, 16 and 17, with dates (UTC) and site notes. |

## Controls

- **Scroll / swipe vertically** to rotate the Moon and move the camera along its path. Reverse the scroll to retrace it.
- **Header links, footer arrows or ↑ / ↓** jump between chapters.
- **← / →** change the hemisphere, lunar phase or Apollo landing site.
- **Drag horizontally** to turn the globe in the first three chapters.
- **Corner icon** enters browser fullscreen where supported.
- **Sound** is optional and off by default.
- **Reduced motion** settings switch directly between views instead of animating.

## Development

Requires Node.js 22.12 or newer.

```bash
npm ci
npm run dev
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server with a local preview URL. |
| `npm run build` | Build a static site into `dist/` with relative asset paths. |
| `npm run preview` | Serve the production build locally. |
| `npm run standalone` | Embed all assets into `standalone/Selene.html` for offline use. |

## Project structure

```
index.html            Page markup
src/
  main.js             App entry, chapter navigation and UI
  atlas.js            Scene state and transitions
  camera.js           Camera path between poses
  moon.js, moon.frag  WebGL 2 globe renderer and shader
  canvas-moon.js      Canvas 2D fallback renderer
  sky.js              Star field
  scroll.js           Scroll and swipe input
  sound.js            Optional ambient sound
  chapters.js         Scene coordinates and text
  style.css           Styles
  assets/             Lunar maps and brand mark
scripts/standalone.mjs  Single-file build script
standalone/           Prebuilt offline atlas and preview image
public/credits.txt    Data sources and typeface licenses
```

## Map and lighting

The renderer projects NASA's [LROC color and LOLA elevation maps](https://svs.gsfc.nasa.gov/4720/) onto a sphere. The fragment shader uses the elevation gradient to shade craters. A Canvas 2D implementation handles browsers without WebGL 2.

The phases show an idealized lunar cycle with north up. Site positions are from [NASA's lunar landing coordinates](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html). The relief, light, orbital path and star field are illustrative.

## Credits

Lunar imagery and elevation data courtesy of NASA / GSFC / Arizona State University. Typefaces: Libre Caslon Display and DM Sans. See [credits](public/credits.txt) for full sources and licenses.
