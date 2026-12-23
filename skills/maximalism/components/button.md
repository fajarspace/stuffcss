---
title: Button
description: Pill-shaped, ink-outlined, with a hard shadow that lifts on hover and presses on click.
category: Actions
order: 4
---

## Usage

```html preview
<div class="row gap-md">
  <button class="btn">Get started</button>
  <button class="btn btn-secondary">See pricing</button>
  <button class="btn btn-ghost">Maybe later</button>
  <button class="btn btn-link">Read the docs</button>
</div>
```

## Sizes and fills

Any `.bg-*` fill recolors a secondary button. Keep pink for the primary one.

```html preview
<div class="row gap-md">
  <button class="btn btn-sm">Small</button>
  <button class="btn">Default</button>
  <button class="btn btn-lg">Large</button>
  <button class="btn btn-secondary bg-yellow">Yellow</button>
  <button class="btn btn-secondary bg-blue">Blue</button>
</div>
```

## With icon

```html preview
<div class="row gap-md">
  <button class="btn">
    Ship it
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
  </button>
  <button class="btn btn-secondary btn-icon" aria-label="Add">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>
  </button>
</div>
```

## Destructive and disabled

```html preview
<div class="row gap-md">
  <button class="btn btn-danger">Delete forever</button>
  <button class="btn" disabled>Saving…</button>
  <a class="btn btn-secondary" href="#" aria-disabled="true">Sold out</a>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.btn` | Pink pill, ink outline, hard shadow. The primary action. |
| `.btn-secondary` | Paper fill. Most actions. Recolor with `.bg-*`. |
| `.btn-ghost` | No outline until hover, then a yellow pill. |
| `.btn-link` | Thick pink underline. |
| `.btn-danger` | Red fill for the final destructive step. |
| `.btn-sm` / `.btn-lg` | 36px / 56px tall (default 46px). |
| `.btn-icon` | Round, for icon-only buttons. Combine with a size. |
| `.btn-block` | Full width. |

## Rules

- **One pink `.btn` per section.** Secondary actions use `.btn-secondary`, optionally filled with yellow, blue, orange or green.
- Labels are short verbs: "Ship it", "Start free". Sentence case.
- Don't tilt buttons or put stickers on them.

## Accessibility

- The lift and press are motion only; the focus ring (3px `--ring`) is always shown on keyboard focus.
- Disabled buttons switch to a dashed outline as well as fading, so the state doesn't rely on opacity alone.
