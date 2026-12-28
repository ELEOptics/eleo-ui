# Logos

These files are **not** under the repository's MIT license: see [LICENSE.md](LICENSE.md). An `<img>` cannot inherit color: pick the file for
the ground.

## Wordmark

- The mark is **εleo**: "eleo" in Fira Sans SemiBold with an amber ε for the first e. The ε is the Greek E, and the permittivity: the material property that tells light how to move. It shares the Phos φ's drawing: one stroke on the same 64-unit grid, round ends, leaning 12° forward.
- Geometry: the ε's ink, stroke included, is as tall as the e it replaces; its stroke is 15% heavier than the letters' 88-unit stem (about 101 font units), so the amber holds its weight against the ink; it sits 10 units tight to the "l" to close the wedge its lean opens at the baseline.
- Color: on light grounds the ε is burnt amber **#c8610c**, a mark-only value: bright `accent` drops to about 3:1 on stone and the ε floats away from "leo". On dark grounds it is `accent` (#f29a45). The letters are `ink`. The Phos φ takes the same two ambers, so the two symbols always match side by side.
- Site headers show the full lockup, "εleoptics".
- Files in this folder; never re-set the mark in live type:
  - `eleo-wordmark.svg` (light grounds), `eleo-wordmark-reverse.svg` (dark grounds), `eleo-wordmark-mono.svg` (all ink; one-color print and engraving only).
  - `eleoptics-lockup*.svg`: the full name, "εleo" SemiBold + "ptics" Light.
  - `eleo-app-icon.svg` (48 px and up) and `eleo-favicon.svg` (16 to 32 px, stroke 6.5, enlarged): an ink ε on an amber tile. The inverse of Phos's amber φ on dark, so the two never look alike in a row of tabs.
- Clear space: the x-height on every side. Minimum width: 64 px.
- Do not stretch, re-track or recolor the mark, straighten the ε's lean, set it upright in a font, or put a period after it.
- The earlier mark (a point in the "o" with three waves) is retired: the point disappeared at tab size.

## Product marks

- **Phos**, the design suite you download, is the one product with a symbol: a curly φ beside "Phos" in Fira Sans SemiBold, capital P. **Phos Core**, its physics engine, is a library with no app icon, so it has no symbol: its mark is its lettering. The φ always means the app; never put it beside Phos Core.
- **The symbol** is a curly φ (phi, for φῶς, light), drawn as one amber stroke: it starts at the upper left, sweeps round the bowl like a wavefront, curls over the top and leaves straight down as a ray. The whole mark is light, so it is the one exception to one amber accent per view. No blue, no point, no shadow.
- Geometry (64-unit grid, scaled 24 font units per grid unit beside the word): a 15 × 12 elliptical bowl centered at (32, 34), open from 225° round to 290°, turning into a stem at x 32 that runs to y 53; the whole stroke leans 12° forward (skewX −12° about the bowl center), the way light travels in every ELEO drawing. Stroke 4.5 with round ends and joins.
- Lockup: 300 font units from the symbol's ink to the text origin (the P's side bearing adds about 73 more), and the symbol raised so the top of its bowl sits on the P's cap height; the stem drops below the baseline, as a φ does.
- **Phos Core's lettering**: "Phos" in Fira Sans SemiBold, then "core" one word space later in **Fira Code** Regular at 0.9 em in `ink-muted`. The code face marks the developer product (its Python package is `phos.core`); the muted ink keeps it secondary. It is set on the Phos wordmark's frame and scale, so the two line up side by side.
- Where Phos Core needs a square mark (a docs.rs logo and favicon, a docs site, the GitHub organization), use the ELEO app icon or favicon: the maker's mark. Its README header and social card use the lettering.
- Navigation names both products as lettering only, without the φ, so a view keeps one amber accent.
- Files in this folder: `phos-wordmark.svg` (curl burnt amber #c8610c) and `phos-core-wordmark.svg` (light grounds), `*-wordmark-reverse.svg` (dark grounds), `phos-app-icon.svg` (the curl on a #201e1b tile, 48 px and up), `phos-favicon.svg` (the curl heavier, stroke 6.5, on a #1f1d1a tile, 16 to 32 px). The app icon and favicon are Phos's only.
- The Phos and ELEO files are built by `scripts/outline-marks.py` in the eleoptics.com repo from pinned fonts; change the mark there.
- The φ is drawn on the ELEO ε's grid and lean, in the same two ambers: #c8610c on light grounds, #f29a45 on dark.
- Do not put the symbol inside the word, recolor it, add a point or shadow, straighten the lean, give Phos Core a symbol of its own, or set the names in live type.
