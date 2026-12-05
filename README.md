# TSEC Hacks: Don't go to the village

Two separate experiences in one React + Vite project:

1. **The website** (`Home.jsx`): a normal scrolling site. Loud, terrifying hero, a playable old-Mac "note on the road" that explains the warning, "To survive the night, you must" steps, photographs, a film-style credit block.
2. **The village** (`Village.jsx`): the 2D haunted-house experience (doors, foyer, corridor, four rooms, attic). Entered only through an "Enter the village" button, after a "Last chance" screen.

## Run
```bash
npm install
npm run dev        # local
npm run build      # outputs dist/, host anywhere (base is "./")
```

## Edit content (search for TODO)
`src/data.js` holds everything: `EVENT` (dates, place, email), `FORM` (registration link), `ROAD` (the text-adventure lines and packing list), `STEPS`, `STILLS`, and the village rooms (`SC`).

## Files
| File | What it is |
|---|---|
| `App.jsx` | switches between site and village under a black curtain, remembers scroll position |
| `Hero.jsx`, `creature.js` | the antlered figure, moon and pines, drawn in code (seeded, identical every load) |
| `Retro.jsx`, `retro.css` | the 1-bit Mac window. Pictures are Atkinson-dithered copies: `public/img/mac-*.png` |
| `Village.jsx`, `village.css` | the haunted house |
| `usePointerLight.js` | pointer (or self-drifting, on phones) drives the creature's eyes, parallax and lantern |

## What changed in the village
- **Overlap fixed**: text lives in one scrollable block between the top bar and bottom bar. Arrows, pips and Back have their own bottom bar and never sit on the text. Labels use a grid so long words wrap instead of colliding.
- **Brighter**: scenes are lifted with a lamp level (Dim / Bright / Brightest). Default is Bright on laptops and Brightest on phones, and the lantern drifts by itself on touch screens so the light is always on. Change it under Settings.
- **Settings menu**: Sound, Scares, Lamp. **Leave the village** returns to the website.
- Fonts are bundled locally (Metal Mania, IM Fell English, Pixelify Sans), so they work offline.

## Tested
Built, and walked through in headless Chromium at 1440x900 and 390x844: hero, retro window, all home sections, last-chance screen, gate, doors, foyer, corridor, all four rooms, attic, settings. No console errors. Not tested on a real iPhone or Android device, and sound was not audible-tested.
