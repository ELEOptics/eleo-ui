# CurvePlot

Line plots of a quantity against a variable: MTF, field curvature, distortion, chromatic focal shift and similar.

## Provide
- One or more series of [x, y] points with a unit on each axis. The same rules cover encircled energy, through-focus MTF and relative illumination. Calls: `curve` in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Kind | x | y | Series and styles |
| --- | --- | --- | --- |
| `mtf` | cycles/mm | modulus 0–1 | per field: T solid, S dashed (`dash-sagittal`) in the field color; diffraction limit `ink` dotted |
| `fieldCurvature` | focus shift, mm | field, ° | T solid, S dashed, one color (or per wavelength) |
| `distortion` | % | field, ° | one solid curve per wavelength |
| `chromaticFocus` | focus shift, µm | wavelength, nm | one solid curve |
| Other | by data | by data | index colors by series; reference in `ink` dotted |

## Rules
- Frame and grid in `plot-grid`; zero lines in `plot-axis`. Curves at `stroke-curve` with round caps.
- Ticks at round values; the axis title with its unit at the axis end (`data-sm`, `ink-muted`).
- When the independent variable is field, put field on the vertical axis (optics convention).
