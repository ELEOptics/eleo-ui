# RayFan

Transverse ray aberration (or OPD) against normalized pupil, tangential and sagittal, for each field.

## Provide
- Aberration values per field, wavelength and pupil coordinate. Draw it as `curve({ panels })`; see "Curves" in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Option | Values | Default |
| --- | --- | --- |
| `kind` | `tra` (µm, ey vs Py and ex vs Px) · `opd` (waves) | `tra` |
| `fields` | all · a subset (one column per field) | all |
| Full scale | common to all panels (auto: the next of 5, 10, 20, 25, 50… µm; 0.1, 0.2, 0.25, 0.5, 1… waves) · fixed | auto, common |
| Arrangement | T row over S row (default) · T and S side by side per field (single field) | T over S |

## Rules
- Color is always wavelength here. Curves at `stroke-curve`; the zero line in `plot-axis`; the pupil-center line and frame in `plot-grid`.
- T and S sit in separate panels, both solid. (Dashed S is only for plots where T and S share axes.)
- Label full scale on the first column (+max, 0, −max) and state it with the unit in the footer.
