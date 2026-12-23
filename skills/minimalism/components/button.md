---
title: Button
description: Triggers an action. Solid for the one primary action, hairline or ghost for everything else.
category: Actions
order: 3
---

## Usage

```html preview
<div class="row">
  <button class="btn">Save changes</button>
  <button class="btn btn-secondary">Preview</button>
  <button class="btn btn-ghost">Cancel</button>
  <button class="btn btn-link">Learn more</button>
</div>
```

## Sizes

```html preview
<div class="row">
  <button class="btn btn-sm">Small</button>
  <button class="btn">Default</button>
  <button class="btn btn-lg">Large</button>
</div>
```

## With icon

Icons are 16px and inherit the text color. Icon-only buttons need an `aria-label`.

```html preview
<div class="row">
  <button class="btn btn-secondary">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>
    New file
  </button>
  <button class="btn btn-secondary btn-icon" aria-label="Settings">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M3 4h10M3 8h10M3 12h10"/></svg>
  </button>
</div>
```

## Destructive and disabled

```html preview
<div class="row">
  <button class="btn btn-danger">Delete project</button>
  <button class="btn" disabled>Saving…</button>
  <a class="btn btn-secondary" href="#" aria-disabled="true">Unavailable</a>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.btn` | Base button. Solid ink: the primary action. |
| `.btn-secondary` | Hairline outline. Most actions. |
| `.btn-ghost` | No border until hover. Toolbars, cancel. |
| `.btn-link` | Looks like a link, behaves like a button. |
| `.btn-danger` | Solid danger. Only for the final destructive step. |
| `.btn-sm` / `.btn-lg` | 32px / 48px tall (default 40px). |
| `.btn-icon` | Square, for icon-only buttons. Combine with a size. |
| `.btn-block` | Full width. Mobile forms, narrow cards. |

`.btn` works on `<button>`, `<a>` and `<input type="submit">`.

## Rules

- **One solid `.btn` per view or section.** Everything else is secondary, ghost or link.
- Put the primary action last in a right-aligned row, or first in a left-aligned form.
- Labels are verbs that name the outcome: "Create project", not "Submit".
- Use `<a class="btn">` only for navigation. Use `<button>` for actions.
- Keep `.btn-danger` for the confirmation step; the first "Delete" can be `.btn-secondary`.

## Accessibility

- Disable `<button>` with `disabled`; disable links with `aria-disabled="true"` and remove the `href` if possible.
- Icon-only buttons need `aria-label`; mark the `<svg>` `aria-hidden="true"`.
- The focus ring is a 2px `--ring` outline. Don't remove it.
