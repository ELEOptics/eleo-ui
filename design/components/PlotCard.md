# PlotCard

The frame every analysis sits in: title, meta, color key and actions on top, the plot in the middle, legend and statistics below.

## Provide
- `<section class="eleo-plot">` with `.eleo-plot__hd` (`h3.eleo-plot__title`, `.eleo-plot__meta`, `.eleo-plot__key`, `.eleo-plot__actions`), `.eleo-plot__body` (the SVG or canvas from a plot component) and `.eleo-plot__ft` (a `PlotLegend` and statistics).
- The color key text is required whenever the plot uses index colors: "Color: field" or "Color: wavelength".

## Variants
| Variant | How | Use |
| --- | --- | --- |
| Native | default | The plot uses the current theme's `surface`. |
| Paper | add `data-theme="light"` to the card | A light "printed figure" inside the dark theme. Use for every plot in a view or for none; never mix. |
| Compact | `eleo-plot--compact` | Dashboard tiles: tighter header and footer, no actions. |
| Expanded | span the full grid width | One analysis under study; the Layout2D default. |
| Selected | `eleo-plot--selected` | The card that the inspector or a cross-highlight refers to. |

## States (`data-state`)
| State | Body | Copy |
| --- | --- | --- |
| `loading` | `.eleo-plot__msg` with a thin trace bar | "Tracing 1,234 rays…" |
| `empty` | message | "No fields defined. Add a field to trace." + action |
| `error` | message, title in `danger` | "Ray failed at surface 3: total internal reflection. Reduce the field or the aperture." |
| `stale` | the last result at 55% opacity, `info` badge "Out of date" | "Update" action |

## Rules
- Border `plot-frame`, `radius-lg`, no shadow. Header title `plot-title`; meta and footer `data-sm` in `ink-muted`.
- Gridlines `plot-grid`; zero lines and the optical axis `plot-axis`; data in index colors; reference curves in `ink` dotted.
- Export always uses standard colormaps and a white ground unless the user picks otherwise.
