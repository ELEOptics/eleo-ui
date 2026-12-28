# ELEO design guide

How ELEO's tools look, read and behave. This folder is the source of the guide: change it here, by pull request.

| File | What it holds |
| -- | -- |
| This page | Voice, color, type, space, plots, motion and icons |
| [`components/`](components) | The rules for each component |
| [`icons/`](icons) | The icons as SVG files, for design tools |
| [`logos/`](logos) | The marks and how to use them; **not** under the MIT license |
| [`tokens.json`](../packages/tokens/src/tokens.json) | Every value named here in `code`; where the two differ, the tokens win |

ELEO™ makes optical design software for engineers: Phos™, the optical design suite, and Phos Core™, its source-available physics engine. Phos replaces the earlier Ember, Spark and ARC; the name Aurora is retired. The language is **a calm frame with a luminous signal**. About 90% of every screen is calm, warm stone structure; the other 10% is light: one amber accent, blue glass and the user's own rays and data. Every use of light carries meaning.

The brand attributes, in order: precise, measured, trustworthy; then warm, energetic and free to explore, shown with restraint. The motif is luminous phenomena. The audience is engineers, who trust exact numbers, consistent structure and nothing decorative.

## Content fundamentals

- Write short, direct sentences in active voice. Speak to the engineer as "you" and for the company as "we".
- Lead with the result, then the mechanism: "Trace 1,234 rays in 0.4 s" before "a new GPU engine".
- Title Case for product and page names (AC-100 Achromat, Ray Fan). Sentence case for buttons, labels and messages ("Add surface", "Color by wavelength").
- Every number has a unit: 100.13 mm, 3.47 µm, 587.6 nm, 2.0°. Use a true minus sign (−45.700), a comma for thousands (1,234; 12,500 rays), a point for decimals, "∞" for infinity and "—" for empty.
- Use correct optics terms: chief ray, marginal ray, tangential, sagittal, EFL, BFL, f-number, Strehl ratio, RMS spot radius, OPD.
- Errors say what failed, where, and how to fix it: "Ray failed at surface 3: total internal reflection. Reduce the field or the aperture."
- No emoji, no exclamation marks, no hype words.
- The company name is ELEOptics™; the short mark is **eleo** (lowercase in the wordmark, ELEO in running text).

## Visual foundations

### Color

- Ground and structure: `ground` behind everything, `surface` for panels, cards and plots, `surface-alt` for hover and selection, `line` for hairlines, `line-strong` for control borders.
- Text: `ink` for values, headings and the current item; `ink-muted` for labels, units and meta. `ink-subtle` is for disabled text and non-text marks only.
- The one warm light: `accent` (amber) fills the single primary action in a view, marks the current nav item and tab, draws the ε in the eleo wordmark and the Phos φ; on light grounds both symbols are burnt amber #c8610c. Put `on-accent` text on it. Use `accent-ink` for amber text such as links. Amber never appears in plots.
- Glass: `glass-crown` and `glass-flint` fill lens elements, `glass-edge` draws every surface and rim. The blue glass balances the amber. Mechanical parts use `mech` and `mech-edge`.
- Status: `success`, `warning`, `danger`, `info`, always with an icon or dot and a word. Status colors never color data.
- Both themes get equal care. Every text token holds 4.5:1 or more on `surface` in light and dark; every data mark holds 3:1 or more.

### The index palette (fields and wavelengths)

- `field-1` … `field-8`: blue, amber, raspberry, indigo, rust, orchid, violet, coral. They are picked from one warm-to-cool arc through red and violet, with no greens, at two or three lightness steps. Neighbors differ in hue and lightness, so they separate for red-green color vision deficiency too.
- One palette serves fields and wavelengths. Each plot states its key in the header: "Color: field" or "Color: wavelength". Never both on one plot.
- The colors mark an index, not a real wavelength, so they work for UV, visible and IR systems alike.
- Index 9 to 16 reuse colors 1 to 8 with a hollow marker at ray ends and data points.

### Colormaps

- `map-ember-0…8`: the brand sequential map (ground → pale gold → amber → ember → deep red). Default for PSF, irradiance and every 0-to-max map. Stop 0 equals the plot ground in each theme.
- `map-wave-0…8`: the diverging map (glass blue → ground → ember). Default for wavefront and every signed map. Stop 4 is zero.
- Viridis and grayscale are always available and are the default for export. Never use a rainbow (jet) map.

### Type

- One family pair: **Fira Sans** for interface text and **Fira Code** for every number, unit and code (Google Fonts, `font-sans` and `font-mono`). The humanist sans is warm and very legible; the mono carries precision.
- Scale: `display` 40, `h1` 28, `h2` 20, `h3` 16, `body` 15, `body-sm` 13 (default UI), `label` 12, `caption` 11; data: `metric` 20, `data` 13, `data-sm` 11. Use tabular figures wherever numbers stack.
- Weights: 400 and 600 for text, 500 for labels and metrics. No light weights under 20 px.

### Space, shape and depth

- Space on a 4 px base: `space-1` 4 … `space-8` 64. Put space between groups, not inside them: rows of data stay tight and aligned.
- Radii: `radius-sm` 4 (tags, boxes), `radius-md` 6 (controls), `radius-lg` 8 (cards, plots), `radius-xl` 10 (frames, dialogs).
- Flat by default: separate areas with `line` rules and `surface` steps. `shadow-float` is only for menus, floating panels and dialogs.

### Plots and drawings

- Every analysis sits in a **PlotCard**: title, meta, color key and actions above; legend and statistics below.
- Exact geometry: 2D layouts are true scale with exact arc surfaces; strokes do not scale.
- No bundle fills, no glow and no additive blending. Soft light is allowed only where it carries no data.
- Line weights: `stroke-hair` 0.75 (grid, axis), `stroke-ray` 1.1 (rays), `stroke-edge` 1.25 (glass, scale bars), `stroke-curve` 1.5 (data curves, image plane).
- Reserved line styles: solid = marginal rays, T curves, data; `dash-chief` = chief ray; `dash-sagittal` = S curves; `dash-reference` dotted = diffraction limit and other references, always in `ink`; `dash-axis` = optical axis in `plot-axis`.
- **Paper plots**: in the dark theme, a view may show its plots as light "printed figures" by setting `data-theme="light"` on each PlotCard. Use paper for all plots in a view or for none.
- The 3D view is technical: orthographic, opaque flat-shaded glass, crisp rims and outline, rays hidden behind glass, an axis triad.

### Motion and states

- Motion is functional only: 120 ms color transitions on controls; a thin trace bar while a plot computes. Respect reduced motion.
- Hover: `surface-alt`. Focus: 2 px `ink` ring with 2 px offset on every control. Disabled: `ink-subtle`.
- A result that no longer matches the system shows at 55% opacity with an `info` "Out of date" badge and an Update action.

## Logos

The marks, their geometry and their rules are in [`logos/README.md`](logos/README.md). Never re-set a mark in live type.

## Iconography

- ELEO draws its own icons: 24 optical icons (lens, doublet, mirror, stop, prism, grating, splitter, fiber, source, laser, detector, spot, ray fan, PSF, MTF, wavefront and more) and 19 interface icons, all on one 24 px geometry. See [Icon](components/Icon.md); render them with `ELEO.icon(name, { style })`. SVG files for design tools are in [`icons/`](icons/README.md).
- `line` is the system set for every interface icon: nav, toolbars, buttons and plot-card actions. 1.5 px stroke, round caps, `currentColor`, `ink-muted` at rest and `ink` on hover.
- `glass` is only for optical objects shown at 24 px and up (empty states, the surface-type picker, the component library, marketing): crown and flint glass fills, amber only on sources and beams.
- `blueprint` is a documentation style for diagrams, never the product UI.
- Gaps: use Heroicons outline (Tailwind, MIT), which shares the grid and weight; record it in the Icon guidelines and redraw it later. Do not mix other sets.
- An icon never stands alone on a button or a status: it always has a word, or a tooltip and an accessible name. No emoji.

## Components

| Group | Components | In code |
| -- | -- | -- |
| Plots | [PlotCard](components/PlotCard.md), [PlotLegend](components/PlotLegend.md), [Layout2D](components/Layout2D.md), [Layout3D](components/Layout3D.md), [SpotDiagram](components/SpotDiagram.md), [RayFan](components/RayFan.md), [Map2D](components/Map2D.md), [CurvePlot](components/CurvePlot.md), [Icon](components/Icon.md) | [`@eleoptics/plots`](../packages/plots) and [`@eleoptics/plots-svelte`](../packages/plots-svelte); a ray fan is a `curve` with panels |
| Interface | [Button](components/Button.md), [SegmentedControl](components/SegmentedControl.md), [NumberField](components/NumberField.md), [StatusBadge](components/StatusBadge.md), [NavList](components/NavList.md), [MetricStrip](components/MetricStrip.md), [DataTable](components/DataTable.md) | CSS classes only, in `@eleoptics/plots/plots.css`; no Svelte components |

The component pages hold design rules. The package READMEs own the calls and their options.

## Code

- The tokens and the plot renderers are the packages in this repo: `@eleoptics/tokens`, `@eleoptics/plots` and `@eleoptics/plots-svelte`.
- Apps consume the packages, never copies of this guide: Phos through `@eleoptics/plots-svelte`, eleoptics.com by vendoring the builds.
