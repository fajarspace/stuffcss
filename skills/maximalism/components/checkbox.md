---
title: Checkbox
description: Outlined boxes that fill pink with an ink tick, round radios, and a chunky green switch.
category: Forms
order: 6
---

## Usage

Wrap the input and its text in a `<label class="check">`.

```html preview
<div class="stack gap-sm">
  <label class="check"><input type="checkbox" checked /> Send me the zine</label>
  <label class="check"><input type="checkbox" /> Tell me about secret shows</label>
  <label class="check"><input type="checkbox" disabled /> Vinyl club (waitlist)</label>
</div>
```

## Radio group

```html preview
<fieldset class="choices">
  <legend>Ticket type</legend>
  <label class="check"><input type="radio" name="ticket" checked /> General admission</label>
  <label class="check"><input type="radio" name="ticket" /> Front row <span class="sticker" style="--tilt: 3deg">Hot</span></label>
</fieldset>
```

## Switch

```html preview
<div class="stack gap-md" style="max-width: 22rem">
  <label class="check row between"><span>Party mode</span><input type="checkbox" role="switch" class="switch" checked /></label>
  <label class="check row between"><span>Confetti on save</span><input type="checkbox" role="switch" class="switch" /></label>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.check` | Label wrapper for a checkbox, radio or switch and its text. |
| `.switch` | Toggle style for `<input type="checkbox" role="switch">`. Green when on. |
| `fieldset.choices` | Groups radios or checkboxes with a `<legend>`. |

## Rules

- A switch applies at once; a checkbox waits for a submit.
- Radios for 2–5 options; a select for more.
- A small `.sticker` next to an option is fine. Don't decorate every option.

## Accessibility

- Checked state shows a tick or dot as well as the pink fill, so it doesn't rely on color.
- Always give radio groups a `<legend>`.
