# Plan #1320: Keyed plots parse as XML; the gate's flaky browser tests hold under load

Status: done 2026-12-04
Branch: `plan/1320-key-xml-webgl-load` PR: #1325 Depends on: none Roadmap: `agent_docs/roadmap.md`, row U
Course check: M1 — it tests the riskiest assumption, that cutting each 3D test's own drawing is what keeps it inside its budget on a loaded Mac. Switch signals: the M1 spike counts 0 `@webgl` failures on `main` under O2's load (the load does not reproduce [#1309], so O2 proves nothing), or O2's run after the cut has any `@webgl` failure; either switches to a pass of the `@webgl` tests after the rest (`check.sh` and `ci.yml`), re-planned through a CR.

## Problem

K's leftovers. A `curve`, `spot` or `layout2D` drawn with a key returns a string that no XML reader accepts
(`key.js:31` writes a bare ` data-key`), so a consumer that saves it as `.svg` (phos-core's demo drawings) gets
an error page; it is in plots 0.10.0 and the open Version Packages PR [#1143] would ship it again in 0.11.0, so
[#1143] waits for this plan. And the gate's browser tests flake under load: the three.js tests time out ([#1309]: 7
failures across 5 heads in K's run, with other repos' gates at load average 130-150), and Firefox once embedded a
mislabelled font as `data:text/html` ([#1215]).

## Outcomes

| ID | Outcome | Acceptance test (given / when / then) | Oracle | Test |
| -- | -- | -- | -- | -- |
| O1 | Every renderer that draws a key returns well-formed XML. | Given `/gallery/` and `window.ELEO`'s `curve`, `spot`, `layout2D` (with `key: 'glass'` too) and `bars`, each called with a key below and, where it has one, a corner key (`keyAt`); when each returned string is parsed by `DOMParser` as `image/svg+xml`; then `getElementsByTagName('parsererror')` is empty and the root's `localName` is `svg`. | `spec XML 1.0 (5th ed.) §3.1, production [41] Attribute ::= Name Eq AttValue (an attribute has a value)` | `tests/export.spec.js::keyed renderers parse as XML` |
| O2 | The gate runs the three.js tests in a pass of their own after the rest, no budget raised (CR #1327). | Given every gate test that draws a 3D canvas tagged `@webgl`; when `scripts/check.sh` and `ci.yml` run Playwright; then each runs `--grep-invert @webgl` first and `--grep @webgl` after it, for every project it runs, and `playwright.config.js` keeps `timeout: 60_000` and `expect.timeout: 15_000`. Tag half: every `test(` in a gate spec whose body calls `draw3D(`, `drawn3D(`, `render3dPage(`, `ELEO.layout3D(` or loads `layout3d-spike` carries `@webgl`, and no other does. Measured: the full gate green, each pass's wall time on the PR. | `property: the sources of scripts/check.sh, ci.yml and the gate specs`; `measurement: the full gate, on the PR` | `tests/unit/gate.test.js::every 3D test is tagged @webgl`, `tests/unit/gate.test.js::the 3D tests run in a pass after the rest` |
| O3 | A font served under a non-font type embeds with its font type whatever type the browser's Blob keeps. | Given a page whose `Blob.prototype.slice` returns the Blob unchanged (so it keeps the response's `text/html`, what [#1215] saw) and a `.woff2` route answering `text/html`; when `standalone` embeds the faces; then every `@font-face` url starts `data:font/woff2;base64,`. | `spec RFC 8081 (font/woff2 for a .woff2 resource)` | `tests/export.spec.js::font MIME ignores the Blob's type` |

## Non-goals

- Raising any timeout (the row's exit forbids a third raise).
- A Node-side XML check (`xmllint` or a parser dependency): the browser's `DOMParser` is the row's oracle, no new dependency.
- An `xmlns` on the renderers' root `<svg>` (`common.js:12` writes none; the row asks only for no `parsererror`): a user-visible change of every renderer, next plan if a consumer needs it.
- Separate `-webgl` Playwright projects (round 1's pick, withdrawn in round 2: `gallery.spec.js` already runs one test at a time per browser).
- Tagging the opt-in specs (`perf.spec.js` with `PERF=1`, `gallery-shots.spec.js` with `SHOTS=1`): the gate does not run them.
- Finding why Firefox kept `text/html` ([#1215]): O3 removes the dependence on the Blob's type instead.

## Existing issues

| Issue | Bucket (absorb / supersede / related) | Where or why |
| -- | -- | -- |
| [#1309] | absorb | M1 (O2), reused as the serial-pass item (CR #1327) |
| [#1319] | absorb | M2 (O1), reused as the fix item |
| [#1215] | absorb | M2 (O3), reused as the fix item |
| [#1279] | related | the plots-svelte peer raise waits on [#1143]'s publish |
| [#281] | related | the perf harness; U touches no perf spec |

## Constraints and assumptions

- Every gallery tile's Playwright screenshot is unchanged at each milestone demo (roadmap kill criterion "D on"): baseline captured on `main` (b794d57) with `SHOTS=1`, then `SHOTS=1 SHOTS_BASE=<dir> npx playwright test gallery-shots` prints `0 differing`.
- `data-key=""` is still read by `text[data-key]` (`tests/gallery.spec.js`, `tests/glass-fills.spec.js`), `key.test.js`, `spot.test.js` and `layout2d.test.js` (critic, ran); `curve.test.js:787,822` match ` data-key` followed by a space or ` x=` and must change with the fix.
- Playwright runs a file's tests in one worker (no `fullyParallel` in `playwright.config.js`), so `gallery.spec.js`'s 3D tests already run one at a time per browser.
- Playwright 1.65 has test tags (`{ tag: '@webgl' }`), reported by `--list`.
- [#1143] (Version Packages) is not merged before this plan's PR (user, round 1).

## Decisions

No new ADR. Core: none (no change to `index.d.ts` or any `exports`).

## Milestones

### M1: The three.js tests hold under load GitHub: `P1320 M1: Three.js tests hold under load`

Demo: the full gate green in its two passes, each pass's wall time and count (log folded on the PR); `npm run test:unit`
green; screenshots `0 differing` against the spike's baseline. Proves: O2. Course check here.

| Issue | Work item | Approach | Files | Test | After |
| -- | -- | -- | -- | -- | -- |
| #1321 | Spike: O2's load on `main`, 3 repeats; count the `@webgl`-to-be failures and each 3D test's median time; capture the screenshot baseline | A spike because the cut's target (which tests run long) is unknown and a count on `main` is the switch signal's baseline; considered planning the cut from [#1309]'s comments, ruled out: they name 3 of 14 tests and no times. Output: a comment on this issue (the table of tests, times, failures) | none (issue comment) | n/a (spike) |  |
| #1322 | O2 tag property, skipped | forced (`workflow.md`, TDD: the first item writes them skipped); in `gate.test.js` because it already reads the spec sources (`:56-60`); considered a shared-fixture check (`draw3D` asserting its tag), ruled out: it misses the two tests that call `ELEO.layout3D` directly (`gallery.spec.js:1054,1089`) | `tests/unit/gate.test.js` | `tests/unit/gate.test.js::every 3D test is tagged @webgl` |  |
| #1323 | Tag the 14 gate tests that draw a 3D canvas `@webgl`; unskip the tag property | `{ tag: '@webgl' }` because a tag survives a rename and `--grep` selects by it; considered a title suffix, ruled out: it renames tests that issues and logs cite. Sites: `gallery.spec.js` 25, 44 (loop), 130, 640, 834, 880, 892, 915, 938, 967, 996, 1032, 1054, 1089; `pixel-ratio.spec.js` 7 | `tests/gallery.spec.js`, `tests/pixel-ratio.spec.js` | `tests/unit/gate.test.js::every 3D test is tagged @webgl` | #1322 |
| [#1309] reuse | `check.sh` and `ci.yml` run the `@webgl` tests in a pass after the rest; the pass-order property, skipped then unskipped | forced (CR #1327, user: the course check's named switch after spike #1321 saw 0 failures on `main` under O2's load). `scripts/check.sh`: `npx playwright test --grep-invert @webgl` then `npx playwright test --grep @webgl`; `ci.yml`: each of its two Playwright steps split the same way; both header comments say why. Considered cutting each test's drawing (the plan's first shape), dropped by CR #1327 | `scripts/check.sh`, `.github/workflows/ci.yml`, `tests/unit/gate.test.js` | `tests/unit/gate.test.js::the 3D tests run in a pass after the rest` | #1323, #1321 |
| #1328 | `npm test` runs the `@webgl` tests in a pass after the rest (review M1, finding 1) | `package.json`'s `test` script splits like `check.sh` because README.md:54 sends people to it as the gallery check; considered a README note, ruled out: the note would leave the timeout in place | `package.json`, `tests/unit/gate.test.js` | `tests/unit/gate.test.js::the 3D tests run in a pass after the rest` | #1309 |

Done 2026-12-04: review round 2 (Review M1: 0 blocking, nothing pulled in; blocking + pulled in by round: 1, 0); full gate green on 7e680ab (503 passed in 5.2 min, then 73 `@webgl` in 1.5 min); CI pending on 7e680ab at the tick. Demo: `SHOTS_BASE` (spike #1321's 112 base shots on main) 0 differing. CR #1327 accepted by the user (the course check's switch). Backlog #1328 pulled in and done; #1329 and #1330 to the backlog. Course check: continue (user); demo accepted 2026-12-04.

### M2: Keyed plots parse as XML; fonts keep their type GitHub: `P1320 M2: Keyed plots parse as XML`

Demo: `npx playwright test export.spec -g "parse as XML|Blob's type"` green in three browsers; `node -e` on the built
`curve` with a labelled series, piped to `xmllint --noout`, prints nothing; screenshots `0 differing`. Proves: O1, O3

| Issue | Work item | Approach | Files | Test | After |
| -- | -- | -- | -- | -- | -- |
| #1324 | O1 and O3 acceptance tests, skipped | forced (`workflow.md`, TDD: the first item writes them skipped); through `window.ELEO` on `/gallery/` because every `export.spec.js` test does and it tests the dist that ships; considered importing `/packages/plots/src`, ruled out: not the file's pattern and not what consumers load. Red-first: 3 of 4 renderers fail O1 (`bars` passes no `mark`, kept as a guard) | `tests/export.spec.js` | `tests/export.spec.js::keyed renderers parse as XML`, `tests/export.spec.js::font MIME ignores the Blob's type` |  |
| #1333 | Baseline comparisons ignore `data-key` in either form (CR #1332) | Both `bare()` helpers drop ` data-key` with or without a value because the baseline predates the plan's data attributes and the others are already ignored on both sides; considered re-recording the fixture, ruled out: it is recorded from main at a plan base, and re-recording was the user's call before (CR #381) | `tests/unit/split.test.js`, `tests/unit/sample-adapters.test.js` | `tests/unit/split.test.js::SVG renderers draw the base markup`, `tests/unit/sample-adapters.test.js::rayFan with a key draws the baseline OPD fans` | #1324 |
| [#1319] reuse | `keyMarkup` writes `data-key=""`; patch changeset; unskip O1 | `data-key=""` because the selectors and four of five unit files read it unchanged; considered dropping the attribute for a class, ruled out: three specs and five unit files select on it. `curve.test.js`'s two regexes become `( data-key="")?`. Changeset: `"@eleoptics/plots": patch`, "A plot with a key is well-formed XML" | `packages/plots/src/key.js`, `tests/unit/curve.test.js`, `.changeset/key-xml.md`, `tests/export.spec.js` (unskip) | `tests/export.spec.js::keyed renderers parse as XML` | #1324, #1333 |
| [#1215] reuse | `toDataUrl` names the font type itself; patch changeset; unskip O3 | Keep `FileReader` and rewrite the prefix, `'data:' + type + result.slice(result.indexOf(';base64,'))`, when the URL names a font extension, because then neither the Blob's slice nor its type reaches the URL (critic's alternative, smaller than building base64 from `arrayBuffer()`); considered re-slicing with a type check, ruled out: it still trusts the Blob. Changeset: `"@eleoptics/plots": patch`, "An embedded font keeps its font type in Firefox" | `packages/plots/src/export.js`, `.changeset/font-type.md`, `tests/export.spec.js` (unskip) | `tests/export.spec.js::font MIME ignores the Blob's type` | #1324 |
| #1335 | The plots README shows `data-key=""` (CR #1334, review M2 finding 1) | Edit the two README lines and pin them with a unit test against `keyMarkup`'s output, because the README is what consumers read as the returned string; considered the README edit alone, ruled out: nothing would catch the next drift | `packages/plots/README.md`, `tests/unit/key.test.js` | `tests/unit/key.test.js::the README shows the key label markup keyMarkup writes` | #1319 |

Done 2026-12-04: review round 2 (Review M2: 0 blocking, nothing pulled in; blocking + pulled in by round: 1, 0); full gate green on 32b89a3 (509 passed in 4.5 min, then 73 `@webgl` in 1.4 min); CI pending on 32b89a3 at the tick. Demo: `keyed renderers parse as XML` and `font MIME ignores the Blob's type` green in three browsers; the built `curve` with a labelled series through `xmllint --noout` is well-formed (`data-key=""`); `SHOTS_BASE` 0 differing. CRs: #1331 rejected and #1332, #1334 accepted by the orchestrator. Demo: go (user, 2026-12-04).

## Risks and spikes

| Risk | Impact | Spike or mitigation |
| -- | -- | -- |
| O2's load does not reproduce [#1309] on `main` | O2 proves nothing | M1's spike counts it first; 0 failures is a switch signal |

## Change log

- 2026-12-04 round 1 (user): buckets: also absorb [#1215]; [#1143] holds until U merges; load cut: `@webgl` tag, one worker per browser; named load: `--grep @webgl --repeat-each 3` beside `--grep-invert @webgl`.
- 2026-12-04 critic (fable): applied findings 1 (no namespace clause), 4 (`curve.test.js` in Files), 5 (the stub keeps the type; the 20-of-20 run dropped, it cannot fail), 6 (course check at the load milestone, with a baseline), 7 (server started first, the load loops, tag completeness property), 8 (the tag item unskips its own test), 9 (`window.ELEO`), 10 (screenshot baseline), the `toDataUrl` prefix rewrite. Findings 2 and 3 (`gate.test.js` project asserts, `ci.yml` project flags) are moot: no new projects.
- 2026-12-04 round 2 (user): the `-webgl` projects withdrawn (critic finding 6: one worker per browser already); baseline spike, then cut each 3D test's drawing; [#1309] moves to M1.

[#1143]: https://github.com/ELEOptics/eleo-ui/issues/1143
[#1215]: https://github.com/ELEOptics/eleo-ui/issues/1215
[#1279]: https://github.com/ELEOptics/eleo-ui/issues/1279
[#1309]: https://github.com/ELEOptics/eleo-ui/issues/1309
[#1319]: https://github.com/ELEOptics/eleo-ui/issues/1319
[#281]: https://github.com/ELEOptics/eleo-ui/issues/281
[#632]: https://github.com/ELEOptics/eleo-ui/issues/632
- 2026-12-04 approved (user); issues #1321-#1324 created, #1309, #1319 and #1215 reused.
- 2026-12-04 CR #1327 (user): switch to the serial pass. Spike #1321 saw 0 `@webgl` failures in 219 runs on `main` under O2's load (peak load average 39), the course check's first switch signal; `check.sh` and `ci.yml` run the `@webgl` tests after the rest, the cut item is dropped, and O2 is restated (both files are `merge.sh` security triggers: the PR merges by hand).
- 2026-12-04 review M1 round 1: 0 blocking, 3 backlog. Finding 1 pulled into M1 as #1328; finding 2 (Demo and Risks still described the dropped cut) fixed in this commit; finding 3 filed as #1329 (O2's wording, the user's).
- 2026-12-04 review M1 round 2 (code-reviewer, claude-fable-5-1): 0 blocking, 1 backlog (#1330), nothing pulled in; CR #1327 resolved. M1 ticked; course check and demo pending.
- 2026-12-04 course check M1 planned (user): continue. M1 accepted as built; row U's exit wording (a named load) is reconciled with CR #1327 at plan close.
- 2026-12-04 CR #1331 (orchestrator): rejected; #1324 registers its tests behind `P1320=1`, not `test.skip` (gate.test.js refuses a skip beside `browserName`; precedent #1176). #1319 and #1215 remove the guards.
- 2026-12-04 CR #1332 (orchestrator): accepted; #1333 makes the baseline comparisons ignore `data-key` in either form, before #1319.
- 2026-12-04 review M2 round 1 (code-reviewer, claude-fable-5-1): 1 blocking (the plots README's bare `data-key`), filed as CR #1334, accepted by the orchestrator (a non-Core doc): #1335 in M2.
- 2026-12-04 review M2 round 2 (code-reviewer, claude-fable-5-1): 0 blocking, 0 backlog, nothing pulled in; CR #1332 and #1334 resolved, #1331 holds. M2 ticked; demo pending.
- 2026-12-04 M2 demo: go (user).
- 2026-12-04 plan end: `CLAUDE.md` commands re-verified: `npm ci && npm run build` and both `scripts/check.sh` forms (green on 32b89a3), `npm run test:unit` (362 pass, 0 fail), `npx playwright test --list` (582 tests), `npm run gallery` (serves `/gallery/`, 200), `npx changeset` (status lists the two plots patches), `core.hooksPath` is `.githooks`. Roadmap row U done; its exit wording names the gate's own `@webgl` pass (CR #1327, user).
