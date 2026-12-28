# Layout2D

The 2D lens layout: an exact, true-scale section with glass, rays, stop and image plane.

## Provide
- Data: surface profiles (vertex z, radius, semi-diameter), traced ray paths per field or wavelength, image z. Place the SVG in a `PlotCard` (expanded width). Calls: `layout2D` in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Option | Values | Default |
| --- | --- | --- |
| `colorBy` | `field` (all fields, primary λ) · `wavelength` (one field, all λ) | `field` |
| `rays` | `marginal-chief` (3 per group) · `fan` (7 per group) · `chief` | `marginal-chief` |
| Section | YZ (default) · XZ | YZ |
| Ground | native · paper (card `data-theme="light"`) | native |

## Rules
- True scale always: the same mm-per-pixel on both axes. Show a 10 mm scale bar.
- Lens surfaces are exact circular arcs (SVG `A`), never polylines. Crown elements `glass-crown`, flint `glass-flint`, all edges `glass-edge` at `stroke-edge`.
- No bundle fills and no glow. Rays at `stroke-ray`; the chief ray dashed (`dash-chief`); an image-point dot (`marker-focus`) per group.
- Optical axis dashed in `plot-axis`; image plane in `ink` at `stroke-curve`; surface labels (STO, IMA) in `data-sm`.
- Strokes do not scale with the drawing (`vector-effect: non-scaling-stroke`).
