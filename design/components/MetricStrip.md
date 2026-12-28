# MetricStrip

A single row of key values with their units, at the top of a workspace or report.

## Provide
- `.eleo-metrics` holding `.eleo-metric` cells, each with `.eleo-metric__k` (name), `.eleo-metric__v` (value and `<small>` unit) and an optional `.eleo-metric__d` (change or target).

## Rules
- 3 to 6 values. Values use `metric` type (mono, tabular). Units in `ink-muted`.
- Values are never amber. A change note may use a status color with a word ("+0.4 µm vs Rev 6").
