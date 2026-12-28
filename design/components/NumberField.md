# NumberField

A labeled numeric input with its unit, right-aligned in the mono face so values line up.

## Provide
- `.eleo-field` with `.eleo-field__label`, a `.eleo-field__box` holding the `<input inputmode="decimal">` and a `.eleo-field__unit`, and an optional `.eleo-field__help`.

## Rules
- Always show the unit (mm, µm, nm, °). Values use `data` type with tabular figures and a true minus sign (−).
- Error: add `eleo-field--error`; the help line says what is wrong and how to fix it ("Radius must not be 0. Enter ∞ for a flat surface.").
- Do not put units inside the value. Do not use placeholder text as a label.
