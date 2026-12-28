# Button

A text button for every action; the amber primary button marks the one main action in a view.

## Provide
- A `<button class="eleo-btn">` with a short verb label in sentence case: "Optimize", "Add surface", "Export".
- A modifier for the variant and, in toolbars and plot headers, `eleo-btn--sm`.

## Variants
| Class | Use |
| --- | --- |
| `eleo-btn--primary` | The one main action in a view (Optimize, Run analysis). Amber `accent` fill, `on-accent` label. Never two side by side. |
| `eleo-btn` (default) | All other actions. `line-strong` border, `ink` label. |
| `eleo-btn--ghost` | Low-weight actions inside plot cards and tables (Settings, Export). |
| `eleo-btn--danger` | Destructive actions (Delete surface). `danger` text and border; always a clear word. |
| `eleo-btn--sm` | 26 px high, for plot headers, table rows and toolbars. |

## Rules
- Height 32 px (26 px small), `radius-md`, `body-sm` type. Focus: 2 px `ink` ring, 2 px offset.
- Disabled: `ink-subtle` label and `line` border; keep the label readable in context.
- Do not use amber for anything that is not the main action. Do not use an icon without a word.
