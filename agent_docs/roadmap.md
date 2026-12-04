# Roadmap: Shared plot types for ELEO

Status: active
Goal: Make `@eleoptics/plots` the one plot layer for eleoptics.com and the phos GUI: first the plots the website
draws today (the lens layout first), then every renderer as a generic plot type on typed data with a role per
series, covering every phos-core result shape; callers build their analyses from those types on the design system.
ADRs: `agent_docs/adr/` (0001 plot boundary, accepted at D; 0002 LayerChart weighed, not adopted; 0003 plot scale, accepted at O).
Constraints: group "Plots the website can share" releases when the website pulls (one minor carried rows A and B; L ships the next);
every gallery tile keeps working through every row; after K the gallery draws the sample through its own adapters. Group "Plot types for phos": each row adds its typed API alongside the old one; a release ships when a
consumer pulls (after C for phos, then whenever phos adopts the next converted renderer), and K removes
`kind` and the sample-shaped `data` in one breaking minor; 1.0 waits until a consumer has used the API (user, plan #1193). Recorded phos-core fixtures cover public lenses
only (the sample achromat, the Cooke triplet, the Wandersleb triplet). From row D on, each row keeps U14's redraw budget for the
renderers it touches.

The one living roadmap of this repo: the only agent_docs artifact edited and appended as work lands. The
planner scopes the next plan from it; the orchestrator ticks the plan's row at plan end. A goal that needs
several plans is a set of rows in Plans that share a Topic cell. Done rows, done outcomes and old log entries move to `roadmap-history.md` (`director/roadmap-archive.sh`).

## Outcomes

What the roadmap delivers, each with the oracle its acceptance test will cite (`<kind> <source>`, kinds in
workflow.md TDD > Oracles). Agents propose the oracles; the user approves the column in one batch.

| ID | Outcome | Oracle | Plan |
| -- | -- | -- | -- |
| U6 | `curve` draws any set of typed series (points, role, axis labels and units, optional panels) with no analysis `kind`. MTF, field curvature, distortion, the ray and OPD fans (in panels) and a cumulative probability curve are each built by the caller from it, in the gallery from recorded phos-core results; chromatic focus stays on sample data until phos-core computes it; the ray fans are recorded TransverseRayError measured from each field's chief ray at the reference wavelength (row P; the chief ray chosen by the user at plan #603), the OPD fans stay on sample data. | `fixture: phos-core results recorded by scripts/record-phos-core.py for the sample achromat and the Cooke triplet (ModulationTransfer2d, FieldCurvature, Distortion; MonteCarloTolerance in row tolerance-curve): inverting each SVG's transform recovers every point within 0.5 px`; `fixture: phos-core TransverseRayError recorded by scripts/record-phos-core.py --only fans, minus each field's chief ray at referenceWavelengthNm` for the ray fans (row P, plan #603); `fixture: sample.json opdFans` for the OPD fans | D, E, P, tolerance-curve |
| U11 | Cut (review 2026-10-05, finding 2): adapters from phos-core types stay in phos, which already imports `@eleo/aurora-types`, until a second consumer needs them. | n/a | - |

## Plans

Order: the rows run in file order; a row becomes a plan (`agent_docs/plans/<n>-<slug>.md`) only when it is next.
U is done (plan #1320); tolerance-curve waits on ELEOptics/phos-core#372.
Row letters and the Plan column: `agent_docs/agents/workflow.md`, Artifacts (Roadmap).

| Row | Plan | Topic | After | Scope | Exit criterion | Status |
| -- | -- | -- | -- | -- | -- | -- |
| U | #1320 | Plot types for phos |  | K's leftovers: `keyMarkup`'s bare `data-key` makes a keyed `curve`, `spot` or `layout2D` string malformed XML (#1319: write `data-key=""`); the three.js gallery tests time out under full-gate load (#1309: cut the load, as a Playwright `workers` cap or a serial project, not a third budget raise). | Every keyed renderer's output parses as `image/svg+xml` with no `parsererror` (the DOMParser pattern of `tests/export.spec.js`, no new dependency); the three.js gallery tests run in a Playwright pass of their own after the rest (plan #1320, CR #1327, user: the named load did not reproduce #1309), no budget raised; every tile's Playwright screenshot unchanged. | done 2026-12-04 |
| tolerance-curve |  | Plot types for phos |  | The cumulative probability curve (MonteCarloTolerance) through `curve`, recorded by `scripts/record-phos-core.py`, once ELEOptics/phos-core#372 puts MonteCarloTolerance in phos-core's Python client. | U6 passes for the cumulative curve. | later |

## Decision rights

Who decides what. The default below; change a row only with the user. Anything not listed goes one level up.

| Decision | Owner |
| -- | -- |
| How to implement an item inside its Files | worker |
| Split, CR triage, commit order, wave dispatch | orchestrator |
| Choose, add or reorder rows (`/roadmap next`), milestone acceptance within the plan | director |
| Merge a plan PR that `director/merge.sh` accepts | director |
| Security triggers, superseding an ADR, deviating from this roadmap, changing an oracle or acceptance test, adding a dependency, disputes after two rounds | user |

## Design references

What the UI must look like: screenshots, Figma or Design-canvas links, tokens, apps to match. Each UI
outcome names the baseline the user approves; that baseline is its oracle (`user <artifact>`).

| Outcome | Reference | Baseline |
| -- | -- | -- |
| U1, U2 | The gallery in both themes and palettes before row A | approved 2026-10-05 (plan #4 M1 demo) |
| U3 | The gallery's layout tiles in both themes after row L's defaults (#126) | approved 2026-10-07 (plan #144 M1 demo; B's of 2026-10-06 replaced) |
| U2 | ELEO design system, claude.ai/artifact/JRXsjqrJmdRspmiPEtvEMt | approved (brand book) |
| U12 | The gallery's Cooke-glasses tile, both themes | approved 2026-10-06 (plan #90 M1 demo) |
| U5–U10, U13, U15, U18 | The gallery's Playwright screenshots at each row's start (both themes and palettes); the ELEO design system | the diff approved at each row's M1 demo |

## Kill criteria

Per row, the signal that makes the agent stop and ask the user whether to pivot. Measurable where possible.

| Row | Signal | Ask |
| -- | -- | -- |
| D on | A converted tile's Playwright screenshot differs from the baseline captured at the row's start in anything but data (look, labels, layout) | pivot, cut, or continue? |
| D on / U14 | A renderer's recorded median misses 16 ms at the reference sizes and the fix needs a new dependency or a WebGL path | pivot, cut, or continue? |

## Shared tables

Anything several plans draw from and that changes as they land (a hook list, a unit order, a catalog
coverage table). Each row names the plan that delivers it.

## Change log

One bullet per entry (bare lines render as one paragraph).

- 2026-12-04 done (orchestrator): U (#1320) done. Keyed `curve`, `spot` and `layout2D` strings are well-formed XML (`data-key=""`, #1319) and an embedded font keeps its font type whatever the Blob keeps (#1215): two `@eleoptics/plots` patch changesets that ship with the held Version Packages #1143. #1309: the spike on main counted 0 failures in 219 runs under the named load (peak load average 39, not #1309's 130-150), the course check's switch fired, and the gate, CI and `npm test` now run the 3D tests (`@webgl`) in a pass after the rest (CR #1327, user); the exit wording above says so. 0 of 112 shots changed. Backlog: #1329, #1330. The PR touches `check.sh`, `ci.yml` and `package.json`, so it merges by hand.
- 2026-12-04 next (director): U (K's leftovers: the `data-key` XML bug and the three.js gate timeouts) added and next. K (#1258) is done (PR #1259 merged 2026-11-26); no open plan and no row pin, so the independence rule binds nothing. The backlog holds one verified bug, #1319: `key.js:31` writes a bare ` data-key`, so a keyed `curve`, `spot` or `layout2D` string fails `xmllint` (the HTML parser hides it in the gallery and the specs); it is in plots 0.10.0 on npm, and the open Version Packages PR #1143 would ship it in 0.11.0, so it goes first. Whether #1143 waits for U or publishes first, with the fix as a patch, is the user's. With it, #1309: the three.js gallery tests time out under full-gate load (7 failures across 5 heads in K's run logs, with other repos' gates on the same Mac), and U's own gates run there too. Letter U: the key-response draft of 2026-11-18 was dropped before it got one. Runner-up: none; tolerance-curve still waits on ELEOptics/phos-core#372 (open, last touched 2026-10-20), and #1279 (the plots-svelte peer raise) waits on #1143. No kill criterion fired: K changed 0 of 112 shots; J's layout3D redraws in 14.25-15.80 ms on the GPU. In this commit: U14 moves to Done outcomes (T and J are done; the Constraints line keeps its budget for every row), and the Deferred rows of #125, #139, #639, #132, #133, #158 and #424 are dropped (closed by PRs #1214 and #1259); #86 now waits for the next plan editing `release.yml`. 19 issues deferred: the 13 kept, plus #1215, #1221, #1232, #1279, #1298 and #1316.
- 2026-12-04: review (roadmap-reviewer, claude-opus-5-5)
  - 1: accepted in part: #1221 and #1215 leave U; #1309 stays (it reddened K's gate on 5 heads and U's own gates run on the same Mac), and holding #1143 is left to the user
  - 2: accepted: #1221 deferred to the next tile with a fractional height
  - 3: accepted: #1215 deferred to a second failure
  - 4: accepted: the exit is a load the tests cannot dodge, not three green gates
  - 5: accepted: the archive and the Deferred rewrite are in this commit
  - 6: accepted: the parse check reuses `tests/export.spec.js`'s DOMParser pattern
  - 7: accepted: U cuts the load and raises no budget
- 2026-11-25 done (orchestrator): K (#1258) done: the sample-free breaking minor (plots and plots-svelte minors) removes `kind`, the sample-shaped `data`, `./sample` and `eleo-plots-sample.js`; the gallery draws the sample through its own adapters with 0 of 112 shots changed. The plots-svelte peer raise waits for plots 0.11.0 on npm (CR #1310, user; #1279).
