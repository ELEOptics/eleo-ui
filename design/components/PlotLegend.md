# PlotLegend

Keys that say what each color, line style and marker in a plot means.

## Provide
- `.eleo-legend` holding `.eleo-key` items with `style="--c: var(--field-N)"`, or call `ELEO.legend(kind, n)` with `field`, `wavelength`, `ts` or `rays`.

## The index palette
- `field-1` … `field-8` mark field index or wavelength index. The plot's color key says which ("Color: field"). One palette serves both; never both on one plot.
- The 8 colors come from one warm-to-cool arc: blue, amber, raspberry, indigo, rust, orchid, violet, coral. No greens. Neighbors differ in hue and lightness, so they separate for red-green color vision deficiency too.
- Index 9 to 16 reuse colors 1 to 8 with a hollow marker (`eleo-key--hollow`, and a `marker-hollow` circle at each ray end or data point).

## Line styles (reserved meanings)
| Style | Meaning |
| --- | --- |
| Solid | Marginal rays; tangential (T) curves; measured data |
| Dashed `dash-chief` | Chief ray in layouts |
| Dashed `dash-sagittal` | Sagittal (S) curves |
| Dotted `dash-reference` | Reference: diffraction limit, ideal, nominal. Always `ink`. |

## Colorbars
- `.eleo-colorbar` (vertical, default beside a map) or `.eleo-colorbar--h` (under a map). Fill with `ELEO.gradient(map)`; label the ends and the midpoint with values and a unit.
