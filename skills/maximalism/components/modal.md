---
title: Modal
description: A dialog that pops in with a bounce, a pink hard shadow and a dotted backdrop.
category: Overlay
order: 18
---

## Usage

Open it with `commandfor` and `command="show-modal"`, close it with a `<form method="dialog">`. No JavaScript.

```html preview height=380
<button class="btn btn-secondary" commandfor="cancel-dialog" command="show-modal">Cancel booking</button>

<dialog class="modal" id="cancel-dialog" aria-labelledby="cancel-title">
  <h2 class="modal-title" id="cancel-title">Cancel your <em>booking</em>?</h2>
  <p>You'll lose your front-row spot and the free poster. Refunds take 3–5 days.</p>
  <form method="dialog" class="modal-actions">
    <button class="btn btn-ghost" value="keep">Keep it</button>
    <button class="btn btn-danger" value="cancel">Cancel booking</button>
  </form>
</dialog>
```

For browsers without `commandfor` (before 2025), open it with a line of script:

```html
<button class="btn" onclick="document.getElementById('cancel-dialog').showModal()">Cancel booking</button>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.modal` | On `<dialog>`. 3px outline, pink 10px shadow, pops in tilted and settles. |
| `.modal-title` | 28px display heading. Allows an `<em>` accent. |
| `.modal-actions` | Right-aligned button row, usually a `<form method="dialog">`. |

## Rules

- Use a modal only when the user must decide before going on.
- Buttons repeat the verb: "Cancel booking", not "Yes".
- Destructive confirmation: `.btn-ghost` to back out, then `.btn-danger`.

## Accessibility

- `showModal()` traps focus, closes on <kbd>Esc</kbd> and makes the page inert.
- Link the title with `aria-labelledby`. The entry bounce is skipped with `prefers-reduced-motion`.
