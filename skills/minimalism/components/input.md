---
title: Input
description: Text fields, textarea and select, with a label, help text and error state.
category: Forms
order: 4
---

## Usage

Wrap each control in a `.field`: label, control, then an optional hint or error.

```html preview
<form class="stack gap-lg" style="max-width: 22rem">
  <div class="field">
    <label class="label" for="name">Project name</label>
    <input class="input" id="name" placeholder="my-project" />
  </div>
  <div class="field">
    <label class="label" for="email">Email</label>
    <input class="input" id="email" type="email" value="ada@" aria-invalid="true" aria-describedby="email-error" />
    <p class="error" id="email-error">Enter a full email address.</p>
  </div>
  <div class="field">
    <label class="label" for="region">Region</label>
    <select class="input" id="region">
      <option>Singapore</option>
      <option>Frankfurt</option>
      <option>Virginia</option>
    </select>
    <p class="hint">Pick the region closest to your users.</p>
  </div>
  <div class="field">
    <label class="label" for="bio">Description</label>
    <textarea class="input" id="bio" placeholder="What is this project for?"></textarea>
  </div>
</form>
```

## Inline with a button

```html preview
<form class="row gap-xs" style="max-width: 26rem">
  <label class="sr-only" for="sub">Email</label>
  <input class="input" id="sub" type="email" placeholder="you@example.com" style="flex: 1; width: auto" />
  <button class="btn">Subscribe</button>
</form>
```

## Disabled and small

```html preview
<div class="stack gap-sm" style="max-width: 22rem">
  <input class="input" value="Read only workspace" disabled aria-label="Workspace" />
  <input class="input input-sm" placeholder="Search…" aria-label="Search" />
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.field` | Vertical group: label, control, hint or error. |
| `.label` | Field label, 14px medium. |
| `.input` | `<input>`, `<textarea>` and `<select>`. 40px tall, hairline border. |
| `.input-sm` | 32px tall, for filters and toolbars. |
| `.hint` | Help text under the control. |
| `.error` | Error message, in `--danger`. |

## Rules

- Labels sit above controls, never beside them (except checkboxes).
- Placeholders show an example, never the label.
- Show errors after the user leaves the field or submits, not while typing.
- One column for forms. Group related fields with spacing, not boxes.

## Accessibility

- Every control needs a `<label for>`; use `.sr-only` if it must be invisible.
- Mark errors with `aria-invalid="true"` and link the message with `aria-describedby`.
- Use the right `type` (`email`, `tel`, `url`, `number`) and `autocomplete` values.
