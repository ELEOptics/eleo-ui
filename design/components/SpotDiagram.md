# SpotDiagram

Ray intercepts on the image plane, one box per field, with the Airy circle and RMS and GEO radii.

## Provide
- Traced intercepts per field and wavelength relative to a reference, plus statistics. Calls: `spot` and `throughFocus` in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Option | Values | Default |
| --- | --- | --- |
| `colorBy` | `wavelength` (all λ, one box per field) · `field` (each box in its field color) | `wavelength` |
| `scale` | `common` (same box size for all fields) · `auto` (each box fits its spot) | `common` |
| Reference | centroid · chief ray | centroid |
| `airy` | Airy circle on · off | on |
| Layout | row (one box per field) · through-focus matrix (fields × focus shift) · field × wavelength matrix (spec only) | row |

## Rules
- Square boxes in `plot-grid` with a crosshair; state the box half-width (±40 µm).
- Dots `marker-spot` (1.1 px) at 85% opacity; the Airy circle in `ink` at 0.8 px.
- Under each box: field angle, then RMS and GEO radius in µm (`data-sm`, values in `ink`).
- Through-focus: the best-focus column has an `ink-subtle` box; columns labeled with signed focus shift.
