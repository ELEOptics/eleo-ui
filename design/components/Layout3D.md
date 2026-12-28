# Layout3D

The 3D model view in a technical style: opaque flat-shaded glass, crisp rims and outlines, rays hidden where glass covers them.

## Provide
- A recorded layout, drawn in a `PlotCard`. Calls: "3D view" in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Option | Values | Default |
| --- | --- | --- |
| Projection | orthographic · perspective (camera tools only, labeled) | orthographic |
| Shading | flat (12–18% light range) | flat |
| `rays` | on (4 marginal + chief per field) · off (glass and mechanics only) | on |
| Color key | field · wavelength | field |
| View | `yaw`, `pitch` in degrees; presets Iso (−38°, 16°), Side (−90°, 0°), Front (0°, 0°) | Iso |
| Section | none · half section (cut at the YZ plane, cut faces in `surface-alt`) | none |

## Rules
- Glass is opaque `glass-crown` / `glass-flint`; mechanical parts `mech` with `mech-edge`; sensor `mech` with an `ink` edge.
- Every rim and the barrel outline is drawn in `glass-edge` at 1.25 px. No facet lines, no specular highlights, no glow.
- Rays at 1.1 px; the chief ray dashed. Ray segments behind glass are hidden.
- Always show an axis triad (X, Y, Z) in `ink-muted`.
