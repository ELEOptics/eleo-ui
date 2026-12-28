# NavList

The workspace side navigation: grouped links with an amber point on the current page.

## Provide
- `<nav class="eleo-nav" aria-label="Workspace">` with `.eleo-nav__group` labels and `<a>` items. Mark the current item with `aria-current="page"`.

## Rules
- Width 150 to 200 px on `surface`, separated from the workspace by a `line` rule.
- Group labels: `caption` in mono uppercase, `ink-muted`. Items: `body-sm`, `ink-muted`; hover and current: `surface-alt` and `ink`.
- The amber point marks the current page only.
