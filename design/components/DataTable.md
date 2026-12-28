# DataTable

A dense table for lens data and results: sans headers, mono values, numbers right-aligned.

## Provide
- `.eleo-table-wrap` > `table.eleo-table`. Add `class="num"` to numeric `th` and `td`. Mark a selected row with `aria-selected="true"`.

## Rules
- Header: `label` type in `ink-muted`. Cells: `data` type with tabular figures, true minus sign, fixed decimals per column (3 for mm).
- Row rules in `line`; hover and selection in `surface-alt`; the selected row adds a 2 px amber edge.
- Units go in the header ("Radius, mm"), not in the cells. Infinity is "∞"; empty is "—".
