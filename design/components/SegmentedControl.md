# SegmentedControl

A row of mutually exclusive options for view settings such as color key, scale or projection.

## Provide
- A `.eleo-seg` wrapper holding `<label><input type="radio" name="…"><span>Option</span></label>` pairs. Give the group an accessible name (a visible label or `aria-label`).

## Rules
- Use it for 2 to 4 short options that change a view at once: Color by field / wavelength, Linear / Log, Ortho / Perspective.
- The selected option gets `surface-alt`, `ink` text and a 2 px `glass-edge` underline, so the view keeps one amber accent.
- More than 4 options, or options that need a submit: use a select field.
