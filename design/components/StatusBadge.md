# StatusBadge

A small label with a colored dot and a word that states the status of a run or a result.

## Provide
- `<span class="eleo-badge eleo-badge--success">Converged</span>`. The word is required; the dot is only a second cue.

## Variants
`--success` (Converged, Passed), `--warning` (Near limit), `--danger` (Failed, Vignetted), `--info` (Out of date), none (Queued).

## Rules
- Status colors are for status only. They never color plot data, and warning is darker than the amber accent so it never looks like a button.
