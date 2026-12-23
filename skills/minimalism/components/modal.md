---
title: Modal
description: A focused dialog on the native dialog element. The only component allowed a shadow.
category: Overlay
order: 17
---

## Usage

Open it with `commandfor` and `command="show-modal"`, close it with a `<form method="dialog">`. No JavaScript.

```html preview height=320
<button class="btn btn-secondary" commandfor="delete-dialog" command="show-modal">Delete project</button>

<dialog class="modal" id="delete-dialog" aria-labelledby="delete-title">
  <h2 class="modal-title" id="delete-title">Delete this project?</h2>
  <p class="muted text-sm">All deployments and domains for "website" will be removed. This can't be undone.</p>
  <form method="dialog" class="modal-actions">
    <button class="btn btn-ghost" value="cancel">Cancel</button>
    <button class="btn btn-danger" value="confirm">Delete project</button>
  </form>
</dialog>
```

For browsers without `commandfor` (before 2025), open it with a line of script:

```html
<button class="btn" onclick="document.getElementById('delete-dialog').showModal()">Delete project</button>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.modal` | On `<dialog>`. Max 28rem wide, hairline border, soft shadow, fades in. |
| `.modal-title` | 18px semibold heading. |
| `.modal-actions` | Right-aligned button row, usually a `<form method="dialog">`. |

## Rules

- Use a modal only when the user must decide before going on. Everything else belongs on the page.
- Title asks or states one thing. Buttons repeat the verb: "Delete project", not "Yes".
- Destructive confirmation: `.btn-ghost` cancel, then `.btn-danger`.

## Accessibility

- `showModal()` traps focus, closes on <kbd>Esc</kbd> and makes the page inert. Don't build your own overlay.
- Link the title with `aria-labelledby`.
- Focus returns to the opening button when it closes; keep that button in the page.
