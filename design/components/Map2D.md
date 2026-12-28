# Map2D

A 2D color map with a colorbar: PSF, irradiance, wavefront (OPD) and any other value over a plane.

## Provide
- A square grid of values (null outside an aperture), drawn with a colorbar and labeled ends. Calls: `map2D` in the [`@eleoptics/plots` README](../../packages/plots/README.md).

## Variants
| Option | Values | Default |
| --- | --- | --- |
| Data | PSF / irradiance (0 to max) · wavefront, OPD (signed) | — |
| `map` | `ember` (sequential brand map, tokens `map-ember-0…8`) · `wave` (diverging, `map-wave-0…8`) · `viridis` · `gray` | `ember` for 0-to-max, `wave` for signed |
| `scale` | `linear` · `log` (4 decades) | `linear` |
| Colorbar | vertical beside the map · horizontal under it | vertical |
| Aperture | square (PSF) · circular clip with `plot-axis` rim (pupil maps) | by data |

## Rules
- Ember stop 0 and wave stop 4 (zero) equal the plot ground in each theme, so zero disappears into the card and only signal carries color.
- Viridis and grayscale are for users who expect them and for export; export never uses the theme-dependent brand maps unless asked.
- State the physical size (µm or pupil), the scale (linear/log), and the key values (Strehl, PV, RMS) in the footer.
- Never use a rainbow (jet) map.
