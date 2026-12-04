# @eleoptics/plots

Optical plots for the web, without a framework: lens layouts in 2D and 3D, spot diagrams, ray fans, PSF and wavefront maps, MTF, field curvature, distortion and chromatic focus shift, Seidel sums as signed bars, plus ELEO's optical icons. Geometry is exact and true to scale; colors come from [`@eleoptics/tokens`](https://www.npmjs.com/package/@eleoptics/tokens), so every plot follows the light or dark theme.

```bash
npm install @eleoptics/tokens @eleoptics/plots
```

```js
import '@eleoptics/tokens/tokens.css';
import '@eleoptics/plots/plots.css';
import { layout2D, spot, map2D, gradient } from '@eleoptics/plots';

layoutEl.innerHTML = layout2D({ data: layout, colorBy: 'field', rays: 'fan' });
spotEl.innerHTML = spot({ panels: [{ title: '0.0°', series: [{ points: [[0.1, -0.2], [0.3, 0.4]], index: 0 }] }], unit: 'µm' });
mapEl.innerHTML = map2D({ values, extent: [-0.02, 0.02, -0.02, 0.02], x: { label: 'x', unit: 'mm' }, y: { label: 'y', unit: 'mm' }, map: 'ember', el: mapEl });
colorbarEl.style.background = gradient('ember');
```

- **SVG renderers** (`layout2D`, `spot`, `throughFocus`, `curve`, `bars`, `legend`, and `icon`) return markup whose colors are CSS variables: one drawing works in both themes. `legend` never reads a sample: `field`/`wavelength` draw `n` index keys without values (`F1`.., `λ1`..), and none when `n` and `values` are omitted; `ts` and `rays` are unchanged. `legend(kind, n?, values?)`: for `field` and `wavelength`, `values` (degrees or nm) labels the keys, one key per value with `n` defaulting to its length, so a recording draws its own keys; a non-finite entry draws the index key alone.
- **`map2D` on a typed grid** takes `values` (rows, row 0 at the top; with `polar: { radii, angles }`, `values[ring][spoke]` are polar samples about the extent's origin, radii in extent units, angles in radians from +x counter-clockwise, sorted ascending with equal neighbours allowed, within one turn (last − first ≤ 2π, up to float rounding); angles unsorted or spanning more than a turn throw a `map2D: polar` TypeError), `extent: [x0, x1, y0, y1]`, `x`/`y` axes, `map`, `scale` ("log" spans `decades` below the max, default 4, or exactly `range` when 0 < lo < hi, and `decades` is then ignored), `decades`, `range`, `aperture: { x, y, r }`, `grid: true | { x: { major, minor }, y: { ... } }` (no grid by default, as a continuous color wants none; `true` draws the default majors and no minors over the image, and so does an axis left out of an object; lines in the map's `--map-grid-<map>` token, minors in `-minor`: about `major` labelled nice ticks (the 1-2-5 rule picks the step), `minor` evenly spaced lines in each interval (a count of at most 20, else a `map2D: grid` TypeError; `minor: false` draws no minors), `false` for an axis draws no lines on that axis, `grid: false`, `null` or no `grid` draws none at all, and the tick labels stay; `null` for an axis is as left out), `value` (the colorbar's axis), `el`, `width`, `height` and `label`, and returns SVG: curve's frame and ticks (text size and margins by [ADR-0003](../../agent_docs/adr/0003-plot-scale.md) from `width`, default height `round(width * 360 / 460)`, the aperture ring's stroke by `frameWeight`) with the grid baked into one pixelated `<image>`, colored from `el`'s tokens at draw time (call it again after a theme or palette change). Masked cells (not finite numbers) show the page's `--surface`.
- **Canvas renderers** (`layout3D` from `@eleoptics/plots/layout3d`) read the variables when they draw: call them again after a theme or palette change.
- **Data:** pass what you drew as `data` (a recorded layout) or typed props; there is no default data.
- **Fonts:** Fira Sans and Fira Code. Load them yourself.

## Lens layouts

`layout2D` draws any sequential system recorded in this format (eleoptics.com's `scripts/layout.py` writes it). Every length is in mm, in the YZ section:

```js
{
  surfaces: [{ z, sd, stop, image, glass, profile, mirror?, hole?, obscuration? }],  // glass: null | 'crown' | 'flint' | { name, nd, vd }, the material after the surface
  rays: [[[[z, y], ...], ...], ...],                    // rays[fan][ray] is a polyline
  chief: [3, 3, 2],                                     // optional: one ray index per fan
  alive: [[41, 40, 12], ...],                           // optional: alive[fan][ray], the leading points of the ray that are alive
  dead: [[false, true, false], ...],                    // optional, with alive: dead[fan][ray], true where the ray was blocked
  status: [[['Alive', 'Virtual', 'Dead', ...], ...], ...],  // optional: status[fan][ray][point], one of the three names per point
}
```

`profile` is the surface's section as `[z, y]` points. `data` is a recorded layout (required; a system carrying one in `layout` or `layoutWl` throws `layout2D: LayoutSystem was removed`); `colorBy` only words the drawing's aria-label.

- **`mirror`, `hole`, `obscuration`:** optional on a surface. `mirror: true` draws a body: the `profile` plus a flat back at D/8 (D = 2·`sd`) behind it, on the side away from the light (the direction a ray alive past the mirror travels from its point at this surface to its point at the next, else any ray). It is filled `--mech`, outlined `--mech-edge` (`--stroke-edge`) and hatched at 45° every 32 px (along z, at render scale) with hairline `--mech-edge` lines clipped to the body. `hole` leaves `|y| < hole` open, as two bodies (a Cassegrain primary); it must be a number from 0 up to but not including `sd`, or `layout2D` throws an error naming `surfaces[i].hole`. `obscuration: true` draws an opaque `--ink` bar at `z` from `-sd` to `+sd`, left out when it lies within a mirror body (not within a mirror's hole, where it is drawn). Obscurations sit under the rays, with the glass polygons; mirror bodies are drawn over them. Each body's clip-path id is derived from its points, so a drawing is the same every time. Without any of them the drawing is unchanged.
- **`glass`:** `'crown'` and `'flint'` fill with `--glass-crown` and `--glass-flint`. A `{ name, nd, vd }` glass (a name with leading or trailing whitespace throws the unknown-glass error) gets its own fill inside the glass-blue band (`--glass-band-hi` to `--glass-band-lo`): lower `vd` sits toward flint, the same name gets the same fill within a drawing, and up to 8 distinct glasses stay distinct. A fill depends on the drawing's whole glass set, so one glass can fill differently in designs with different glasses. The fill is a CSS color function on `style`, resolved per theme with no redraw.
- **`status`:** `status[k][i][j]` is the status of point j of `rays[k][i]`: `'Alive'`, `'Virtual'` or `'Dead'`; it must give one status per point of every ray, or `layout2D` throws an error naming `status`. When present, `alive` and `dead` are ignored. Without it, the status of each point derives from them: `Alive` below `alive[k][i]`, `Virtual` from it, and with `dead` `Dead` at the blocking point. Without `status` a ray runs through its first `Dead` point and no further; with it, a ray is drawn to its last point. Each segment (point j - 1 to j) takes the status of its end point j without `status`, and of its start point j - 1 with it (a ray recorded `Alive, Dead` draws its one segment as `Alive`). `Alive` and `Dead` are solid (`6 4` dashed for the chief), `Virtual` is dotted (`stroke-dasharray="1 3"`). With `status`, `Virtual` and `Dead` runs are drawn faded (opacity .35, one group before the `Alive` runs, so live light sits on top and crossings do not darken); each run of one status is a polyline carrying `data-status`; without it, adjacent solid runs join into one polyline and none carries `data-status`. A layout with no `status` draws its rays as before, including a lone alive point before the dots.
- **`show`:** an array of `'Alive'`, `'Virtual'` and `'Dead'`, default all three: the segments whose status is not in it are not drawn (a legacy ray with `dead` and `Dead` left out draws points 0 to `alive[k][i]` - 1, the segment to the blocking point hidden). Anything else throws a `layout2D: show` error. It only hides: the box, the transform and the mirror bodies read every point, so the drawing does not reflow.
- **`dead`:** `dead[k][i]` is true for a ray blocked at its point `alive[k][i]` (an obscuration, a vignetting edge); it is drawn as one polyline through points 0 to `alive[k][i]` and nothing after it, not dotted: solid, or `6 4` dashed when it is the chief, as a live chief's alive part. It must match `rays`' shape, hold only booleans, come only with `alive`, and be true only where `alive[k][i]` is below the ray's length; otherwise `layout2D` throws an error naming `dead`. Rays without `dead` draw as `alive` says.
- **`alive`:** `alive[k][i]` is the number of leading alive points of `rays[k][i]`, an integer from 0 to its length; without `alive`, every point is alive. A ray with fewer alive points than points is drawn as two polylines sharing its last alive point: the alive part as before, the rest dotted (`stroke-dasharray="1 3"`), both at the ray weight (1 px up to a width of 910) in the same group at .85. With none alive the whole ray is dotted. A chief's dotted part replaces its `6 4` dash. `layoutBounds` still covers every point. A shape that does not match `rays`, or a count outside 0 to the ray's length, throws an error naming `alive`.
- **Ray starts:** a collimated fan (every ray's first segment parallel to the first ray's within 1e-3 rad) is drawn starting on a line normal to its direction, with every such fan's line the same distance R from the entrance pupil's centre, so the starts arc around it. The centre is the mean axis crossing of the off-axis chiefs' first-segment lines (the first surface's vertex when every field is on axis). R clears every non-image profile and mirror body by 0.5 × the largest non-image `sd`. Each start moves along its first segment's line; every later point is drawn as recorded. A fan whose first segments are not parallel (a finite object) keeps its recorded starts; a one-ray fan moves only when some fan of two or more rays is collimated, and nothing moves in a layout with no non-image surface. Mirror bodies are drawn after the rays, so they cover them.
- **Chief ray:** `chief[k]` for fan k; without `chief`, the fan's middle ray, `floor(n / 2)`. That is eleoptics.com's rule, and it can be wrong for a vignetted fan, so record `chief` when you know it. An index outside the fan throws an error naming the fan.
- **`box`:** the `{zmin, zmax, ylo, yhi}` the drawing shows, in mm. It defaults to `layoutBounds([layout])`. Drawings with the same `box`, `width` and labels share one scale, so they compare true to size.
- **`view`:** `{ x: [zlo, zhi], y: [ylo, yhi] }` in mm, the window the geometry band shows, fitted at the largest one scale and centred in it (the same on both axes, so the drawing is never stretched). The band is the view-less geometry's room: inside the pads, below the label room and above the scale bar, so the labels, scale bar and key stay clear; it rides on the data group as `data-band`, with or without a `view`. An axis that is not a finite `lo < hi` pair keeps the `box` range; with no valid axis there is no view. The band clips the geometry; the height is the view-less one. A zoomed drawing is cut to its window plus 32 px (the band widened by 32 px, past the hover reach; a ray run, polygon, line and hatch line wholly outside is not drawn); without a `view` nothing is cut. A ray piece that begins past its run's first segment carries `data-from` (CR #984, CR #992): the index in its run of the point starting the segment it begins on (a ray is drawn as one polyline per run of one status, and a run's indices count from its own first point; written only when non-zero). `interact`'s `onview` sends this view: see [Interaction](#interaction).
- **`layoutBounds(layouts)`:** the box that frames every layout given: z covers every ray point (as drawn, with the moved starts), every non-image profile and every mirror body, y covers 0, the rays and every surface edge but the image's, padded 4%.
- **`glassLegend(data)`:** legend keys for a layout's `{ name, nd, vd }` glasses: one `eleo-key eleo-key--swatch` span per distinct glass the drawing fills, by name, in order of first use, its swatch in that glass's polygon fill. `data` is a recorded layout (a system throws `glassLegend: LayoutSystem was removed`). Shorthand `'crown'`/`'flint'` and a glass on the last surface (which draws nothing) get no key; with no named glass it returns `''`.
- **`labels`:** one text per fan, drawn 0.6 em past the image plane, beside the end of that fan's chief ray and kept at least 1 em below the top of the drawing (labels keep the drawing's top-to-bottom order, and one moved down by that limit pushes the ones under it to 1 em apart), with room kept for them (0.6 em and 0.6 em a character of the longest, on the right; an East Asian wide character counts as two). The text size is ADR-0003's rule for the drawing width (`width / 70` px from 630 to 910, then growing); below a width of 630 the labels, the STO and IMA marks and the scale bar are not drawn and no room is kept. Ray strokes are 1 px up to a width of 910, then `sqrt(width / 910)`. A fan with no rays gets none. A `null` entry skips that fan; more labels than fans throws. A `width` that the 4 px pad and the label room fill throws.
- **`marks`:** `false` drops the STO and IMA labels. Default `true`.
- **`key`:** a key row under the scale bar, in the SVG at the layout's text size: entries `{ label, index }` (a line swatch in the palette slot `index`, then the label) and `"glass"` (one swatch per distinct drawn glass, as `glassLegend` gives, in first-use order), in one row in the order given, wrapping at the drawing's width. The SVG grows by the key's lines, to a whole px. Not drawn below a width of 630, with no room kept. `key: [{ label: 'F1 0.0°', index: 0 }, 'glass']` keys a field and the glasses together. A `key` that is neither `"glass"` nor an array, an entry that is neither `"glass"` nor an object, an object without a string `label`, or an `index` that is not a non-negative integer throws a `TypeError`. Default none.

```js
import { layout2D, layoutBounds } from '@eleoptics/plots';

const box = layoutBounds([before, after]);
const labels = ['0°', '12°', '24°'];
beforeEl.innerHTML = layout2D({ data: before, box, labels, marks: false });
afterEl.innerHTML = layout2D({ data: after, box, labels, marks: false });
```

### Migration: removed in the sample-free minor (the CHANGELOG names its version)

The sample-free minor is breaking: the built-in sample and every call that drew it are gone, so each renderer draws only the data you pass. Each removed call throws an error that says `see the README migration table`, or is no longer exported. The `layout`, `rayFan` and `useSample` rows below are the ones that need real work.

| Removed | Use instead | Now |
| -- | -- | -- |
| `throughFocus({})`, the sample call | `throughFocus({ defocus, rows })` | throws |
| `curve({ kind })`, `CurveKindProps`, CurvePlot's `kind` | `curve({ series })` or `curve({ panels })` | throws |
| `rayFan`, `RayFanProps`, `RayFan.svelte` (plots-svelte) | `curve({ panels })` | not exported |
| `spot({})` without `panels`, `SpotSampleProps`, SpotDiagram's sample unit | `spot({ panels })` | throws |
| `map2D(canvas, { kind })`, Map2D's canvas branch | `map2D({ values, extent })` | throws |
| `layout2D` or `glassLegend` with a `LayoutSystem` (`layout`, `layoutWl`) | `{ data: RecordedLayout }` | throws |
| `layout2D({})` or `glassLegend({})` drawing the sample | `{ data: RecordedLayout }` | throws |
| `legend(kind)` reading the sample's values | `legend(kind, n, values)` | returns `""` without `n` or `values` |
| padded glass names (`" N-BK7"`) | trimmed names | throws the unknown-glass error |
| `useSample`, `sample`, `ELEO.sample`, `./sample`, `eleo-plots-sample.js`, `minWidth`'s sample reads | pass your data | not exported; no `dist` file carries the sample |
| `data.layout` as a bare rays array (`layout[field][ray]` of `[z, y]` points) | `data.layout` as a recorded layout, `{surfaces, rays, chief?}` | `layout2D` throws on the old shape |

`data.layout`: it was drawn against `data.profiles` and `data.zimg`, and `data.layoutWl` was `{field, rays}`. Record your system in the format above: each lens surface becomes a `surfaces` entry with its `profile` and the `glass` after it, the stop and the image become surfaces with `stop` or `image` set, and the old rays array moves to `rays`. `layout3D` reads the same recorded layout, `layout3D(canvas, { data: layout })`, and is imported from `@eleoptics/plots/layout3d`, no longer from the main entry; it no longer reads `profiles` or `rays3d`. The repository's `gallery/sample-adapters.js` shows how to turn a sample-shaped system into these typed calls.

### 3D view

`layout3D(canvas, { data: layout })` draws the same recorded layout on a canvas as a three.js-shaded 3D mesh (opaque glass, Lambert shading, an orthographic camera), with its rays in the air gaps. It is not in the main entry: import it from `@eleoptics/plots/layout3d` (a classic page loads `eleo-layout3d.js`, an IIFE that bundles three.js and adds `ELEO.layout3D`). The module entry needs `three`, an optional peer dependency: `npm i three`; the main entry works without it. Options: `data` (required, a `RecordedLayout`), `rays` (`"marginal-chief"`, the default, `"fan"`, `"chief"` or `false`), `view` (omitted, the default: from the object side, looking mainly along +z with the incoming light, turned 20° in yaw and 15° in pitch off the optical axis, yaw 70, pitch -15; `"iso"`, true isometric at yaw -45, pitch 35.264; `"front"`, a side view with the optical axis to the right, as `layout2D` draws it; or `"top"`), `yaw`, `pitch` (degrees; they override `view`, and a missing one takes the default view's value, yaw 70 or pitch -15), `scale` (in px/mm; default: the scale that frames the faces and rays), `width` and `height`. Geometry is cached per `data` object, so pass changed data as a new object; mutating the old one redraws the stale mesh. It throws `layout3D: pass { data: RecordedLayout }` when `data` is missing.

```js
import { layout3D } from '@eleoptics/plots/layout3d';

layout3D(canvas, { data: layout, rays: "fan", view: "front" });
```

## Curves

`curve` draws line series against two axes. Pass data, labels and a role per series; there is no color, font or stroke-width option. Restyle by setting the CSS custom properties (`--series-1..8`, `--ink`, `--plot-axis`) on an ancestor.

```js
import { curve } from '@eleoptics/plots';

el.innerHTML = curve({
  series: [
    { points: [[0, 1], [100, 0.62], [200, 0.3]], index: 0, role: 'tangential' },
    { points: [[0, 1], [100, 0.7], [200, 0.4]], index: 0, role: 'sagittal' },
  ],
  x: { label: 'Spatial frequency', unit: 'cycles/mm', range: [0, 400] },
  y: { label: 'Modulus', range: [0, 1] },
  width: 460, height: 260,
});
```

- **`series`:** `{ points: [[x, y], ...], index?, role? }` each, drawn in order. `index` k takes the k-th series color. `role`: `tangential` (solid, the default), `sagittal` (dash `4 2.5` times the stroke weight, so it reads as a dash at every width; the key's swatch the same times its own stroke), `reference` (`--ink`, dash `1 3`; ignores `index`), or `limit` (`--ink`, dash `6 3 1 3`; ignores `index`). Every role draws the same stroke, 1 px up to a 234 px frame and `sqrt(F / 234)` px above it (F is the plot frame's width, [ADR-0003](../../agent_docs/adr/0003-plot-scale.md)). An unknown `role`, or an `index` that is not a non-negative integer, throws a `TypeError`. A single plot's frame starts 2.6 text units from the top, under the y-axis title.
- **`x`, `y`:** `{ label, unit?, range?, ticks? }`, drawn as `label, unit`. `range` defaults to the nice range of the data and of the `limits`, and `ticks` to nice ticks over the range. A range that is not two finite numbers (empty, or with a NaN or infinite end) is dropped and the axis uses the data's nice range; a reversed or zero-width range is widened to a unit either side of its start. Every point is drawn and the plot area clips what lies outside the range.
- **Scale (ADR-0003):** `width` (default 460; `height` defaults to 260/460 of it, rounded to whole px, plus a below key's rows, see `keyAt`) is the drawing width in px. The plot frame's width F solves `F + m * t(F) = width`, where `t` is the text size (9 px below F = 162, `F / 18` to F = 234, then `13 * (F / 234)^(1/3)`) and `m` the horizontal margins in text units: 4.6 on the left, and on the right 1.2 or 0.3 a character of the widest x label. The bottom margin is 3.6 and the top 2.6 text units. Every text is drawn with an inline `font-size` of `t`; the frame height is at least 1 px. Without a `width` the drawing is the default 460 wide and the page stretches it.
- **`fit(el, draw)` and the scale exports ([ADR-0003](../../agent_docs/adr/0003-plot-scale.md)):** `fit` calls `draw(width)` with the element's content width (its box minus padding and borders; a CSS transform on an ancestor scales the measured box, since `getBoundingClientRect` includes transforms) now, and again whenever that width changes, at most once a frame; a width of 0 or less is skipped, so a hidden container waits for its first width. It returns `stop()`. The module also exports `frameText`, `frameWeight`, `frameOf`, `layoutText` and `layoutWeight` (the text size and stroke weight for a plot frame or a layout width, and the frame width for a drawing width) and the constants `TEXT_MIN`, `TEXT_MAX`, `F_LO`, `F_HI`, `W_LO` and `W_HI`. The classic `eleo-plots.js` carries all of them on `window.ELEO`.
- **`PLOT_SIZES` (the size table, [ADR-0003](../../agent_docs/adr/0003-plot-scale.md)):** per renderer (`curve`, `rayFan`, `bars`, `map2D`, `spot`, `throughFocus`, `layout2D`), `{ width, aspect, minWidth, panelStep }` in px. `width` is the default drawing width of one panel and `aspect` its height over width (`null` where the height follows the content). `minWidth` is the narrowest one-panel figure, one plot frame at the 9 px floor (`F_LO`) plus its margins; a figure of n panels needs `minWidth + (n - 1) * panelStep` (a 3-panel `spot` about 595 px, `rayFan`'s entry, a curve of three columns, about 640, a five-column `throughFocus` about 919, `layout2D` 630 for its labels). It is computed from the scale rule and the renderers' margins, so it cannot drift; a container narrower than the minimum gets a clipped or overflowing tile. The curve family (`curve`, `bars`, `map2D`; `rayFan` keeps its row for the fans drawn as `curve` panels) is tabulated with the shortest right margin (1.2 text units): wider x tick labels, or `map2D`'s colorbar, widen it: `minWidth(name, props)` gives the floor for a call's own labels, colorbar and panel count (`F_LO + 9 * (left + right margins) + (panels - 1) * panelStep`; it throws a `TypeError` for an unknown name). On the module, in the typed `PlotSize`, and on the classic `window.ELEO`; `minWidth` is exported the same way.
- **Zero line:** an axis range that straddles 0 draws a line at 0 in `--plot-axis`.
- **Drawing:** the series sit in a nested `<svg>` that clips them, inside one `<g transform="matrix(...)">` in data coordinates under a non-scaling stroke. Inverting that matrix recovers the data.
- **`panels`:** `curve({ panels: [{ title?, series }], columns?, x, y, width?, height? })` draws a grid of plots (`columns` defaults to one row) on one x and one y range: the given `range`, else the nice range over every panel's data and the `limits`. Each panel has its own nested `<svg>` and `<g transform="matrix(...)">` in data coordinates, its `title` above it, and the axis labels are drawn once. A series is a `<path>`: a `null` entry, or a point with a `null`, NaN or infinite coordinate, breaks it and doesn't count toward the range, and the next point starts a new subpath (`M`); a run of one point is a dot. Without `panels`, a series is a `<polyline>` as before, except that a series holding a NaN or infinite coordinate is a `<path>` that breaks at the bad point as a panel's does (a `null` coordinate is still drawn as 0).
- **`grid`:** `grid: false` on `curve` (a single plot or `panels`) and `bars` draws no grid lines (the tick text, the frame, the zero axes and `bars`' category dividers stay); without it, or with `true`, the SVG is as before.
- **`limits`:** `[{ x | y: number | [lo, hi], label? }]` on a single plot or on `panels` (every panel gets them). A number draws a line across the plot and a pair a band, in the `limit` style (a line `--ink`, dash `6 3 1 3`; a band filled `--ink` at 6 % with no stroke), in the data group: bands under the series as `<rect class="eleo-limit">`, lines over them as `<line class="eleo-limit">`, both in data units. A `label` is `eleo-tick` text at the line's right end (an `x` limit's at the top, end-anchored left of its line when that is past the plot's midpoint); a band's is at its upper edge (an `x` band's at its left, but once its left edge is past the midpoint it ends inside the band at its right edge, clamped to the range), moved to the range edge when the band runs past it, and left out when the limit is outside the range. An auto range contains every limit; a given `range` clips them. A bad limit throws a `TypeError`, a zero-width band (`[a, a]`) among them (`a band needs two distinct ends`; use a number for a line), and so do `limits` without `series` or `panels`: `TypeError('curve: limits need series or panels')`.
- **`view`:** `{ x?: [lo, hi], y?: [lo, hi] }` in data units, on a single plot or on `panels` (every panel shares it), overrides the range of its axis (and its ticks, which become the nice ticks of the view); `x.range` and `y.range` stay the caller's own, so a reset is a redraw without it. An axis that is not two finite increasing numbers keeps its range. A zoomed drawing is cut to its plot area plus 32 px: each series, and each run of a panel's path, is drawn only where it is within 32 px of the frame (the cut is in px, so the two axes may scale differently), a series that leaves and returns is several marks with the same `data-*`, and a mark that begins past its run's first segment carries `data-from` (CR #984, CR #992), the piece's start index among the series' finite points (the data point's index when the series has no break; written only when non-zero). A single plot's series holding a NaN or infinite coordinate is a path, cut run by run as a panel's is (a single plot draws a `null` coordinate as 0, so it is cut like any point). Without a `view` nothing is cut and no mark carries `data-from`. `interact`'s `onview` sends this view: see [Interaction](#interaction).
- **`label`, `key` and `keyAt`:** a series with a `label` is keyed: one entry per distinct label (the first use's `role` and `index`), a line swatch in the role's colour (`idx(index)`, or `--ink` for `reference` and `limit`) and dash, then the label at the plot's text size `t(F)`; `key: [{ label, role?, index? }]` replaces those entries (`[]` none). `keyAt` is `"below"` (default: under the x label with a 0.2 t gap, wrapping at the frame's right edge; with no `height` the SVG's height becomes `round(H + 1.4 t * lines + 0.2 t)`, with one the frame gives up the lines and the gap) or a corner (`"top-left"`, `"top-right"`, `"bottom-left"`, `"bottom-right"`: a `--surface` box with no stroke over the plot, in every panel of a `panels` call; the frame keeps its size. The key wraps at the plot's width and its box sits 0.4 t in from its corner, its start clamped inside the plot on both axes: a box that fits lies wholly inside the plot, a larger one overruns only the right and bottom edges). Each key label is `<text class="eleo-tick" data-key="">`. Without a `label` or `key` the SVG is unchanged.
- **`interact(el, opts)` and `readout(event, axes)`:** hover, click, zoom, pan and keys on a drawn plot, and the text of a hover event: see [Interaction](#interaction).
- **`kind`:** removed. `curve({ kind })` throws `curve: kind was removed; see the README migration table`; draw the analysis with `curve({ series })` or `curve({ panels })`.

## Bars

`bars` draws signed, grouped bars in `curve`'s frame: a group per category, a bar per series. Pass data, labels and an `index` per series; there is no color, font or stroke option. `width` (default 460) is the drawing width and `height` defaults to 260/460 of it, rounded to whole px; the frame's width F, the text size and the margins follow `curve`'s rule ([ADR-0003](../../agent_docs/adr/0003-plot-scale.md), in the `curve` section): 4.6 text units on the left, 3.6 at the bottom, 2.6 at the top (the y-axis title sits above the frame), 1.2 on the right, and every text is drawn at the text size `t(F)`.

```js
import { bars } from '@eleoptics/plots';
el.innerHTML = bars({
  categories: ['1', '2', '3'],
  series: [{ values: [0.012, -0.004, 0.001], index: 0, label: 'SI' }],
  total: 'Σ',
  y: { label: 'Seidel sum', unit: 'mm' },
});
```

- **Bars:** each is a `<rect>` in the data-space `<g transform="matrix(...)">`, in category order then series order, with `y = min(0, v)` and `height = |v|` in data units, so inverting the transform recovers `v`. Category k occupies x from k to k + 1; bars fill 80 % of it.
- **`total`:** a string appends a group of per-series sums after a half-band gap, labelled with that string.
- **Limits:** `limits: [{ y: number | [lo, hi], label? }]` draws as in `curve` (the `limit` style: lines `--ink` dash `6 3 1 3`, bands `--ink` at 6 % with no stroke; bands under the bars as `<rect class="eleo-limit">`, lines over them as `<line class="eleo-limit">`, in data units; a `label` at the right end). An auto `y` range contains every limit. An `x` limit throws `TypeError('bars: x limits are not supported')`; so does any bad limit, as in `curve`, a zero-width band included.
- **Dividers:** a thin solid line (`--plot-grid`, 1 px, no dash) at each boundary between category groups (every k-th boundary, following the labels' "every k-th category" thinning, #314) and midway in the gap before the `total` group, the frame's full height, drawn outside the data-space group, which holds the bars and the limit marks (`class="eleo-limit"`); limit bands are the rects told apart from bars by that class. The dividers come before the plot cell, with the gridlines, so the bars, limit lines and zero line paint over them and the limit labels stay above them.
- **Range:** `y.range`, else the nice range of the values, the `total` sums, the `limits` and 0; a zero line is drawn only when the range straddles 0. When a band is under 1.4 text units, only every k-th category label is drawn, at its band centre, 1.3 text units under the frame.
- **Key:** one entry for each series with a `label`. The row starts a new line when an entry would pass the frame's right edge, and each key line is 1.4 text units, a swatch is 0.8 text units square and an entry is 1.2 text units plus 0.6 per character of its label, and each extra line takes one line from the plot area's height, down to a frame 1 px taller than its margins (a very small drawing stops wrapping and the row runs past the right edge), so every series stays named. An `index` that is not a non-negative integer, or a `null` or non-object entry in `series`, throws a `TypeError`.
- **Skipped values:** a value that is not a finite number (`NaN`, a string, `undefined`, `true`) draws no rect and is left out of the `total` sum and the range. A series with no finite value still draws a zero-height Σ bar, which keeps the Σ group's order fixed per series.

### Other groupings and subsets

`bars` takes any `categories` and `series`, so grouping and subsetting are your call. Group by Seidel coefficient instead of surface by making the terms the categories and a surface each series. `total` sums per series, so it would add a surface's terms; a total per coefficient is a series you build yourself, here phos-core's recorded totals:

```js
const surfaces = ['S1', 'S2', 'S3'];  // one name per surface
const range = [-0.05, 0.05];          // a y range that holds every value of every call
const terms = ['SI', 'SII', 'SIII', 'SIV', 'SV', 'CL', 'CT'];
// v[t][s]: term t at surface s (phos-core's values); sums[t]: its recorded total
bars({
  categories: terms,
  series: [
    ...surfaces.map((name, s) => ({ label: name, index: s, values: v.map((row) => row[s]) })),
    { label: 'Σ', index: surfaces.length, values: sums },
  ],
  y: { label: 'Seidel sum', unit: 'mm', range },
});
```

A subset is the same call with fewer categories or series (`categories: terms.slice(0, 3)`, `series` filtered to two surfaces). Pass the same `y.range` to every call you want to compare: a value then has the same height in each. A value keeps its height across calls while every call's key takes the same number of lines; each extra line takes 1.4 text units from the plot, even at the same `width` and `height`. Compare at a width where both keys fit on one line.

## Spot diagrams

`spot({ panels })` draws points you give it, one square panel each; `spot({})` without `panels` throws. RMS and GEO are computed from each panel's drawn points about the reference:

```js
el.innerHTML = spot({
  panels: [{ title: '1.0°', series: [{ points: [[0.4, -1.2], [1.1, 0.3], [-0.8, 0.5]], index: 0 }], airy: 2.87 }],
  unit: 'µm', reference: 'centroid',
});
```

The panel's notes read `RMS 1.09 µm` and `GEO 1.21 µm`, and the caption under the panels has one line per active setting:

```
Reference: centroid
Airy radius 2.87 µm
RMS, GEO
```

- **`panels`:** `{ title?, series: [{ points: [[x, y], ...], index? }], airy?, circle?, notes? }` each. `index` k takes the k-th series color. `airy` is the diffraction-limit radius in data units, drawn as a circle centred on the origin; `circle: { radius, label }` draws a second circle in the same style, for a boundary of your own such as a stop's semi-diameter, and adds a caption line `<label> <radius> <unit>` when every panel has a circle and their radii (as printed) and labels all agree, else the first circle's `<label>` alone, and no line when that label is empty, blank or missing; `showAiry` does not hide it, and its radius counts toward the box size like `airy`; `notes` are your own text lines under the panel, after the computed RMS and GEO. A point that is not two finite numbers is skipped.
- **`label` on a series:** `series: [{ points, index, label: 'F1 0.0°' }]` keys the series: a dot in its color and the label, once per distinct label (the first use's index), in rows below the caption lines at the text size, each text on its own `<text data-key="">`. The key's rows count in the foot, so `height` fits them too. `keyAt` is `'below'` (default) or `'top-left'`, `'top-right'`, `'bottom-left'`, `'bottom-right'`: a corner key is an unstroked `--surface` box inside each panel (`rect.eleo-key`) with that panel's own labels, started inside the frame, and reserves no rows.
- **`origin`, `reference`:** `reference` is `'chief'` (the default: points as given, about the origin) or `'centroid'` (each panel re-centred on the centroid of all its points). Case and surrounding spaces are ignored; anything else means chief. `origin` is the label for the `'chief'` reference (default `chief ray`), e.g. `'paraxial chief ray'`; the caption reads `Reference: <origin>`.
- **`showStats`, `showAiry`:** both default on. `showStats: false` drops the RMS and GEO notes and their caption part. `showAiry: false` hides the Airy circles and their caption part, which names the radius when every panel has the same one and says `Airy circle` otherwise.
- **`scale`, `half`, `unit`:** `common` (the default) gives every panel one half-width, `half` if given, else the next nice step above the largest coordinate, `airy` or `circle.radius` of any panel; `auto` fits each panel's points and circle (`half` is ignored). `half`, `airy` and `circle.radius` each count only when finite and above 0. Each panel labels its grid ticks (the ticks strictly inside ±half, also with `grid: false`): x centred under the bottom edge, y right-aligned left of the left edge, at the panel's text size, thinned where neighbours would touch; there is no `±half` label, and with a `unit` the caption gains `x, y in <unit>`. `unit` also follows the RMS and GEO values and the Airy and circle radii in the caption. `width` is the drawing width in px (default: panels 150 px square); a panel's side F solves `F + 2.4 * text(F) = (width - 22 * (panels - 1)) / panels` (2.4 text units left of each panel for the y labels, more when the labels are longer than three characters), and that side is the frame F of [ADR-0003](../../agent_docs/adr/0003-plot-scale.md). `height` caps the figure: a side that would not leave room for the notes and caption shrinks, and a height still too small grows to fit. With no `width` the figure is at least as wide as its longest caption line (0.6 text size a character).
- **`textScale`:** a positive number (default 1) that multiplies the text size the rule gives (ADR-0003: 9 px below a 162 px panel, `F / 18` to 234, then `13 * (F / 234)^(1/3)`; every text is an inline `font-size`, so it wins over the class) and the layout in text units around it: 1.5 under each panel for the x labels and 1.8 more to the title, 1.5 a line, a foot of 4.3 plus 1.5 a line, the 2.4 left margin for the y labels, and the caption width estimate. Absent, 1, not finite or not above 0 draws the rule's size. Dots are 2.2 px across, times `sqrt(F / 234)` above F = 234.
- **`grid`:** lines at the nice ticks strictly inside (-half, half) (about 5 per side; the frame draws the edges) in `--plot-grid`, inside each frame and under the dots and circles. `grid: false` draws none; the frame and centre cross stay.
- **`label`:** the SVG's `aria-label` (default `Spot diagrams`).
- **Drawing:** each panel is a nested `<svg>` holding one `<g transform="matrix(...)">` in data coordinates, with the same scale on both axes and a non-scaling stroke; inverting the matrix recovers the points. A series is one `<path>` of dots, each `M x,y h<d>` under a round cap, `d` a segment 0.01 px long in data units (2.2 px across, times `sqrt(F / 234)` above F = 234).
- **`throughFocus({ defocus, rows, unit?, half?, width?, view?, grid? })`:** through-focus spots, fields by rows and focus shifts by columns. `defocus` is the focus shift of each column in `unit` (the header "+30 µm" and, with a `unit`, the caption "x, y in <unit>"; the column at 0 has the `--ink-subtle` frame); `rows[i]` is `{ title, series }`, and `series[j]` is the row's `SpotSeries[]` at `defocus[j]`. Each cell's RMS is computed from its points about the origin, to one decimal. `half` is 40 by default. Called without `defocus` and `rows` it throws (the sample call was removed; `gallery/sample-adapters.js` shows how to adapt the sample). A row that is not an object, a `series` that is not an array, a cell that is not an array, an entry that is not a series (an array is not) or a series whose `points` is not an array throws a `TypeError` naming it, before anything is drawn; a missing `series`, cell or points list draws empty. Each cell is drawn by `spot`'s panel function: frame, grid under the dots (`grid: false` draws none), centre cross and round-cap dots, so a cell looks like a `spot` panel. Only the outer edges are labelled: x tick labels under the bottom row, y tick labels left of the left column (also with `grid: false`), and, with a `unit`, a caption "x, y in <unit>" under the figure. `width` is the drawing width in px; a panel's side F solves `F + (4.2 + 2.4) * t(F) / columns = (width - 10 * columns) / columns` (4.2 text units of row label and 2.4 for the y tick labels, more when the labels are longer than three characters; a 10 px gap per column), with `t` the same text size as `spot`'s, and dots are `spot`'s, 2.2 * frameWeight(F) wide (growing by `sqrt(F / 234)` above F = 234). Without a `width` a panel is 92 px.

## Interaction

`interact(el, opts)` adds hover, click selection, zoom, pan and keys to a plot you have drawn into the host `el`. It never changes the plot's markup and keeps no view: it reports each gesture to your callbacks, and you redraw. The listeners sit on the host, so a redraw that replaces its markup keeps them. It returns `stop()`, which removes the overlay and detaches the listeners.

```js
import { curve, interact } from '@eleoptics/plots';

const props = {
  series: [{ points: [[0, 1], [100, 0.62], [200, 0.3]], label: 'Tangential' }],
  x: { label: 'Spatial frequency', unit: 'cycles/mm' },
  y: { label: 'Modulus' },
};
let view; // undefined: the caller's own ranges
const draw = () => { el.innerHTML = curve({ ...props, view }); };
draw();

const stop = interact(el, {
  axes: { x: props.x, y: props.y },                 // units for the tooltip
  onhover: (event) => console.log(event),           // a HoverEvent, null when the pointer leaves
  onselect: (event) => console.log(event.series),   // a SelectEvent, once per click on a mark
  onview: (v) => { view = v ?? undefined; draw(); } // wheel, drag, double-click; null is a reset
});
```

- **Options:** `onhover`, `onselect`, `onview` (turns on zoom and pan; nothing is attached without it), `values` (a typed `map2D`'s values), `axes` (`readout`'s `{ x, y, value }`), `marks: false` (no dot or drop lines) and `tooltip: false` (no tooltip). `axes` and `values` are read when each event fires, so you may replace them on your options object; the callbacks, `marks`, `tooltip` and `onview` are read once, at the call. `onhover` is not re-sent a repeat of the same point.
- **The host:** gets the class `eleo-hover-host` (`position: relative`) while `marks` or `tooltip` is on; it is reference-counted, so it stays until the last `interact` call on that host has stopped. The `tabindex="0"` that `interact` adds is counted the same way: the last call to stop removes it, unless the host's `tabindex` has changed since, and a `tabindex` the host had before stays. The overlay is added to the host by `interact()` and lives until `stop()`; it is hidden, not removed, when nothing is hovered, and re-added if a redraw replaced the host's markup. Which kind of plot a host holds is read from its markup; `bars` do not zoom.

### Hover

While the pointer is within 6 px of a drawn point, `onhover` gets that point's event and the overlay shows a dot on the point. Otherwise, within 24 px of a drawn line segment, it gets the pointer projected onto the nearest segment (clamped to it) with its `x`, `y` linearly interpolated, `interpolated: true` and `segment: [i, i + 1]`, and the overlay shows no dot. In both cases the overlay shows 1 px drop lines from the spot to the frame's bottom and left edges, and a tooltip near the pointer with `readout(event, axes)` as its text. The tooltip is `aria-hidden`; screen readers get a visually hidden sibling, the overlay's last child, a polite live region (`role="status"`, `aria-live="polite"`) created empty and kept for the life of the call. Its text is set only for a snapped point (an event with no `interpolated`, which includes every key step), so a sweep along a line is not read out reading by reading; the visible tooltip still follows interpolated readings. The tooltip sits 14 px right of and below the pointer, flipped or clamped to stay inside the host. Leaving the point or the host hides the overlay (the tooltip and the live region empty) and calls `onhover(null)`.

A segment joins two consecutive points of one run: a polyline's points as the browser parsed them (`mark.points`), or an `M`...`L` run of a path. A point dropped for a non-finite coordinate, or a new `M`, breaks a path's run. A single plot's series holding a NaN or infinite coordinate is a path, so the bad point breaks its run and each finite run hovers. Dots-only marks (`h<d>` paths) have no segments. `i` is a data index: the drawn index (counting the mark's finite points in order, after dropping the non-finite ones) plus the mark's `data-from` (0 when absent, see `view` under [layout2D](#lens-layouts) and [curve](#curves)), plus 1 for each index in the mark's `data-skip` (the data indices of dropped points, comma or space separated; only non-negative integers count, each once, and any other entry is ignored; absent on a mark that dropped none) at or below it, so a point after a dropped one keeps the index it has in the caller's array; the snapped point's index is the same; on a `layout2D` ray it indexes the ray's status run, which counts from its own first point.

What the event holds depends on the plot:

- **Curve and spot:** `{ x, y, series: { index, label?, role? }, panel? }`. `series.index` is the series' position in the `series` array (in its panel, with `panels`), not its palette `index`; a spot always sends `panel`.
- **`bars`:** the bar (`<rect>`) under the pointer, or within 6 client px of a bar's value end inside its x span (a zero-height bar too; the nearest end wins), and nothing else between bars. The event is `{ x: <category index>, y: <value>, series: { index, label? }, category: <category index>, categoryLabel: <the category's text as drawn, the total's label for the total group> }`, with `y` the bar's signed value read back through the data group's transform, the dot at the bar's value end (top for a positive value, bottom for a negative one) and the drop lines from there.
- **A typed `map2D`:** the sample under the pointer, from the extent and shape its `<image>` carries (`data-extent`, `data-rows` and `data-columns`, or `data-radii` and `data-angles`). A grid map's event is `{ x, y, row, column }` (rows top-down; `x`, `y` the cell centre), a polar map's `{ x, y, ring, spoke }` (indices into `radii` and `angles`; `x`, `y` the sample's position). `value` is `opts.values[row][column]` (`[ring][spoke]`) only when `opts.values` is given, and `null` for a masked sample (one that is not a finite number). Nothing outside the image (or past a polar map's outer ring) is hovered, and a map draws no dot or drop lines, only the tooltip.
- **`layout2D` rays:** the ray runs (the polylines carrying `data-field` and `data-ray`) hover as a curve does. Within 6 px of a ray point the event is `{ x: z, y, field, ray, status }` in mm (`status` of the run hovered, as a ray is several runs, one per status), otherwise within 24 px of a run's segment it is the interpolated spot with `interpolated: true` and `segment`. It has no `series`, and the dot and tooltip are as for curves, but a layout has no axes frame, so its hover draws no drop lines. A layout with a `view` hovers a ray run only inside its geometry band (the hover frame); one without a `view` has no hover frame and hovers its ray runs wherever they are drawn, outside the band too.
- **`layout2D` glass:** a glass polygon hovers only where no ray run is within 24 px (rays are drawn over the glass). The event is `{ x, y, element, glass, nd?, vd?, r1, r2, ct, diameter, f? }` (`element` 1-based over glass polygons, `x`, `y` the pointer in mm, radii `Infinity` where flat), with no `field`, `ray` or `series`, no dot or drop lines, and the tooltip reads the five lines of `readout`.

Other surfaces (mirror bodies, stop bars, image lines) are not hovered. A pointer outside a curve's or spot's frame (the clipped window of a zoomed plot) hovers nothing, whatever data is clipped out there, and so does one outside a map's drawn window.

### Select

`onselect(SelectEvent)` is called once per click on a mark, named by the mark's own `data-*` (the click target's nearest ancestor that carries one):

- a curve or spot path: `{ series: { index, label?, role? }, panel? }`;
- a bar: `{ series: { index, label? }, category }`;
- a layout2D surface (glass polygon, mirror body, bar or image line): `{ surface }`, so a click on a glass polygon still selects its surface;
- a layout2D ray run: `{ field }` only (not `ray`).

A click on no mark sends nothing, and nothing in the plot changes: eleo-ui does nothing else with it.

### View: zoom, pan and reset

`onview(view)` turns on zoom and pan:

- a wheel over a plot zooms about the pointer (default prevented, so the page does not scroll; a notch of 100 px zooms by the same factor on every axis and panel, and the reverse notch by its inverse);
- a drag pans (the data point grabbed stays under the pointer; a drag is not also a click, so it sends no `onselect`);
- a double-click resets and selects once, for its first click (with `onview`, a click with `detail > 1` sends no `onselect`; a host without `onview` has no reset, so each click selects).

Each gesture calls `onview` and draws nothing. The round trip is yours: keep the view, and redraw with it as the renderer's `view` prop (see `view` under [layout2D](#lens-layouts) and [curve](#curves)). `onview(null)` (a reset, also `stop.reset()`) means redraw with no `view`, at the caller's own ranges. `interact` keeps no view: it reads the current ranges off the drawn markup at every gesture, so a data redraw that passes the caller's view keeps the axes.

The view is `{ x: [lo, hi], y: [lo, hi] }` in data units for a curve, ray fan, layout2D or typed `map2D` (a map's in extent units, from its image's `data-range`; a layout's window in mm, the geometry band), and `{ center: [cx, cy], half }` for a spot or through-focus, one square window shared by every panel. A layout2D zooms as a ray fan does.

### Keyboard

`interact` makes the host focusable (`tabindex="0"` unless the host has a `tabindex` attribute, which stays; a primary press on the host focuses it, as the zoom's mousedown default-prevent would otherwise stop). Keys act on the focused host, and a key it acts on is default-prevented; any other key (Tab included) and any key with ctrl, meta or alt is the browser's.

The arrows, `Enter` and `Escape` work on the curve, spot, bar and layout2D ray marks. The keyboard has a current point (a panel, a series and a data index; a bar's is its category, a ray's is its field and ray number), none until the pointer hovers a curve, spot, bar or ray mark (hovering a ray sets it) or the first arrow, and it survives a redraw. It is found again on the markup at each use, so a zoom that cuts a series into several marks (each with a `data-from`) keeps it on its series.

- `→` / `←` step to the next / previous point of the current series (across its pieces), `↓` / `↑` to the next / previous series (each panel and series once) at the same data index (else the nearest point). Only points inside the drawn frame are stepped to, as the pointer hovers only those (on a zoomed plot the points clipped out are skipped, and a series with none in the frame is skipped). With no current point the first arrow lands on the first such point (series 0, point 0 unzoomed); at an end nothing moves and nothing is sent (no wrap).
- The pointer sets the current point: the hovered point becomes current, and an interpolated hover (between two points) makes the segment's nearer end current, so the next arrow steps from there. A pointer leave keeps it, so the arrows continue from where the pointer was.
- On bars, `→` / `←` step the categories of the current series and `↓` / `↑` its neighbouring series at the same category (else the nearest), clamped at the ends; each rect is a point of its `data-series`, found by `data-category`.
- On a layout2D, `→` / `←` step the rays of the current field (a ray's runs are one point, shown at its earliest point inside the frame, the lowest z across its runs) and `↓` / `↑` the neighbouring field at the same ray number (else the nearest); a hovered ray becomes current.
- Each step sends `onhover` with the event the pointer sends on that point (never `interpolated`), with the dot and tooltip as for the pointer.
- `Enter` sends `onselect` with what a click on the current point's mark sends (nothing with no current point or without `onselect`).
- `Escape` clears the current point: `onhover(null)`, the overlay hidden, and the next arrow starts again at series 0, point 0.
- With `onview`: `+` (or `=`) zooms in and `-` out by one wheel notch about the current point (else the centre of the first frame, or of a map's image) and, once the caller has redrawn, shows the dot and tooltip again on the current point (hidden if the redraw put it outside the frame). The redraw may come right away or later (a Svelte wrapper redraws a microtask after `onview`): the dot follows the markup swap. `0` resets (`onview(null)`) and does the same.

### `readout`

`readout(event, { x, y, value })` turns a hover event into text, `<label> · <x> <unit>, <y> <unit>` (`Tangential · 120 cycles/mm, 0.62`), plus ` = <value> <unit>` when the event's `value` is not null (a map's sample). `x`, `y` and `value` are the caller's axis specs, the same `{ unit? }` objects passed to `curve`, plus an optional `digits`: the decimals `fmt` prints (without it, at most 2, trailing zeros dropped). A series without a `label` gives `<x>, <y>`; a `null` event (the pointer left) gives `""`.

- A bar reads `<label> · <categoryLabel>, <y> <unit>`, as `SI · 2, −0.07 mm`: the category label as drawn and `x`'s unit not applied. An empty label reads the category index, formatted by `x`'s spec.
- A layout ray event (`field` and `ray`, no `series`) reads `field <f> · ray <r> · <x> <unit>, <y> <unit>` (`field 0 · ray 3 · 5.33 mm, 2.28 mm`).
- A lens element event (`element` set) reads on five lines, `element 2 · N-BK7`, `nd 1.5168 · vd 64.17`, `R1 51.7 · R2 −51.7 mm` (`∞` for a flat surface), `CT 5.00 · ⌀ 25.40 mm`, `f ≈ 50.0 mm`, the nd/vd and f lines left out where absent; the tooltip breaks them on `\n` (`white-space: pre`).

`interact` and `readout` are exported, and on the classic `window.ELEO`.

## Palettes

Plots color index 1 to 8 in the standard order. For readers with color vision deficiency, set a palette on the page:

```html
<html data-palette="red-green">
```

The values are `standard` (the default), `red-green` (protanopia and deuteranopia) and `blue-yellow` (tritanopia). Use one palette per page, on `<html>`. SVG plots recolor at once; canvas plots (`layout3D`) redraw as on a theme change.

`--series-1` to `--series-8` are the index colors for any chart on the page. They follow the palette and theme. The token number is not the index.

## Export

`standalone` and `png` turn a plot's SVG into a file. Client-only; the caller owns the button.

```js
import { standalone, png } from '@eleoptics/plots';

const svg = host.querySelector('svg');
const text = await standalone(svg);                // a self-contained SVG string
const blob = await png(svg, { scale: 2 });         // a PNG Blob, twice the plot's size
```

- `standalone(svg)` resolves an SVG string of what the plot draws now: computed styles inlined for the current theme and palette, the current view, a background rect of the tile's `--surface`, and the Fira faces its text uses embedded as `@font-face` data URLs. A browser draws it with no ELEO CSS, in the embedded Fira. Inkscape, PowerPoint and rsvg get the resolved colours and sizes, but they do not load `@font-face`: they draw the text in an installed Fira or a fallback font. Other apps use installed fonts. Pass `{ fonts: false }` to skip the fonts.
- `png(svg, { scale = 1 })` resolves an `image/png` `Blob` of the plot's size times `scale`.

A font response that is not typed `font/*` (Google Fonts sometimes answers a woff2 with `text/html`) is embedded with the font type of its URL's extension (`.woff2`, `.woff`, `.ttf`, `.otf`, query string ignored); an unknown extension keeps the response's type.

Fonts are read from the page's stylesheets. A cross-origin stylesheet, such as Google Fonts, is readable only with `crossorigin="anonymous"` on its `<link>` (and on its `preconnect`); without it the faces are skipped, a `console.warn` names their families, and the export falls back to the viewer's fonts.

There is no theme option. For a light export (a paper or a slide), redraw the plot in a light container, either under `data-theme="light"` or in `PlotCard`'s `paper`, then export that SVG. A typed `map2D` bakes its cells at draw time, so switching the theme only on export would draw dark cells in a light frame.

## Physics helpers

```js
import { airy, airyRadius, j1, slabMode, colormap, mtfDiffraction } from '@eleoptics/plots/physics';

airy(r, 0.5876, 4);      // Airy intensity at r µm for f/4 at 587.6 nm, peak 1
airyRadius(0.5876, 4);   // 2.87 µm: first dark ring, 1.22 λN
slabMode(y, 5);          // TE0 mode of a slab waveguide with a 5-unit core half-width
colormap('ember');       // 256 [r, g, b] entries in the current theme
mtfDiffraction(nu, 0.0005876, 4); // nu in cycles/mm, lambda in mm; 0 past cutoff
```

## Without a bundler

```html
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="plots.css">
<script src="eleo-plots.js"></script>         <!-- window.ELEO -->
```

`eleo-physics.js` is the physics helpers alone (1 KB). `eleo-layout.js` is `layout2D`, `layoutBounds`, `glassLegend` and `fit` alone, for drawing recorded layouts. It styles its own texts, so `tokens.css` is all it needs.

For Svelte, see [`@eleoptics/plots-svelte`](https://www.npmjs.com/package/@eleoptics/plots-svelte). MIT licensed. Part of [eleo-ui](https://github.com/ELEOptics/eleo-ui).
