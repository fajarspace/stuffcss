---
title: Input
description: Chunky fields with ink outlines. Focus casts a hard blue shadow; errors cast a red one.
category: Forms
order: 5
---

## Usage

Wrap each control in a `.field`: label, control, then an optional hint or error.

```html preview
<form class="stack gap-lg" style="max-width: 24rem">
  <div class="field">
    <label class="label" for="name">Band name</label>
    <input class="input" id="name" placeholder="The Loud Ones" />
  </div>
  <div class="field">
    <label class="label" for="email">Email</label>
    <input class="input" id="email" type="email" value="hi@" aria-invalid="true" aria-describedby="email-error" />
    <p class="error" id="email-error">That email is missing its domain.</p>
  </div>
  <div class="field">
    <label class="label" for="genre">Genre</label>
    <select class="input" id="genre">
      <option>Hyperpop</option>
      <option>Disco punk</option>
      <option>Synth soul</option>
    </select>
    <p class="hint">Pick the closest. You can change it later.</p>
  </div>
  <div class="field">
    <label class="label" for="pitch">Pitch</label>
    <textarea class="input" id="pitch" placeholder="Tell us why it slaps"></textarea>
  </div>
</form>
```

## Inline with a button

```html preview
<form class="row gap-sm" style="max-width: 30rem">
  <label class="sr-only" for="sub">Email</label>
  <input class="input" id="sub" type="email" placeholder="you@example.com" style="flex: 1; width: auto" />
  <button class="btn">Join the list</button>
</form>
```

## Disabled and small

```html preview
<div class="stack gap-sm" style="max-width: 24rem">
  <input class="input" value="Locked until Friday" disabled aria-label="Release date" />
  <input class="input input-sm" placeholder="Search…" aria-label="Search" />
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.field` | Vertical group: label, control, hint or error. |
| `.label` | Display face, bold. |
| `.input` | `<input>`, `<textarea>` and `<select>`. 46px tall, 2px ink outline. |
| `.input-sm` | 36px tall, for filters and toolbars. |
| `.hint` | Help text under the control. |
| `.error` | Bold error message in `--danger`. |

## Rules

- Inputs stay on paper (`--bg`). Don't fill them with pops; put the form in a filled `.card` instead.
- Labels sit above controls. Placeholders show an example, never the label.
- Never tilt form controls.

## Accessibility

- Every control needs a `<label for>`; use `.sr-only` if it must be invisible.
- Mark errors with `aria-invalid="true"` and link the message with `aria-describedby`.
- Focus shows as a hard `--ring` shadow (blue in light mode, yellow in dark).
