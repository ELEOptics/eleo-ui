# Icon

ELEO's own icon set: 24 optical icons and 19 interface icons drawn on one geometry, rendered as inline SVG so they take the text color.

## Provide
- `ELEO.icon(name, { style, size, label })` returns an inline `<svg class="eleo-icon">`. Put it before the label inside a button, nav item or chip.
- Names: `ELEO.icons.optical` and `ELEO.icons.interface` list every icon with its title.
- Decorative icons (next to a word) need no label. An icon-only button needs `aria-label` on the button and a tooltip; pass `label` only when the icon itself is the content.

## Styles
| Style | Use | Colors |
| --- | --- | --- |
| `line` (default) | Every interface icon: nav, toolbars, buttons, plot-card actions, chips. 16 px in controls, 20 px in nav, 24 px in headers. | `currentColor` only |
| `glass` | Optical objects shown at 24 px and up: empty states, the surface-type picker, the component library, marketing. | ink, `glass-crown`, `glass-flint`, and `accent` on sources and beams only |
| `blueprint` | Documentation diagrams only; never in the product UI. | `currentColor`, optical axis dashed |

## Geometry
- 24 px grid, 2 px margin (live area 20 × 20). `line` and `glass`: 1.5 px stroke, round caps and joins. `blueprint`: 1.25 px, butt caps, miter joins.
- Light travels left to right; the optical axis is horizontal; sources on the left, images on the right.
- Conventions: glass is a closed shape; a stop is two blades with end ticks; references are dotted; data points are filled dots.

## Rules
- Color: `ink-muted` at rest, `ink` on hover and when current. Disabled: `ink-subtle`. Never color an interface icon with a status or field color; a status badge carries its own dot.
- Keep amber scarce: only `glass` icons use it, and only for sources and beams.
- Files for design tools are in [`../icons/`](../icons/README.md), drawn in the light-theme colors.
- Gaps: for a generic interface icon not in the set, use Heroicons outline (Tailwind, MIT license): same 24 grid and 1.5 stroke. Record each borrowed icon here; redraw it in this geometry when the set next grows. Do not mix other sets.

## Drawing notes
- Lenses have a flat edge at the top and bottom, so the two spherical surfaces never meet in a point (lens, doublet, layout, tolerancing). The negative lens and the flint element of the doublet are thick: wide edges and a clear center thickness, so they read as glass and not as a line.
- Mirror: a flat line with hatching on the back (right) side, the drawing convention for a reflecting surface.
- Spot diagram: a comatic spot, no frame. The dots are real third-order coma intercepts from a hexapolar pupil (5 rings): dense at the tip of the cone, sparse at the open end, like an ice cream cone. PSF: the Airy profile with one large side lobe on each side, so it reads as an Airy disk. The real first ring is 1.75 % of the peak; the icon makes it larger on purpose.
- Plot icons (ray fan, MTF): axes in a thinner 1 px line so the data curve reads first. The ray fan is a third-order curve that crosses zero at both pupil edges and the center, changing sign. The MTF falls, touches zero, comes back up in one smaller bump (spurious resolution) and ends on the axis.
- Tolerancing: the ± sign is centered on the lens center line.
