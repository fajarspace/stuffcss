---
title: Card
description: A thick-outlined panel with a hard shadow. Fill it with a pop to color-block a layout.
category: Data display
order: 7
---

## Usage

```html preview
<div class="card" style="max-width: 24rem">
  <div class="card-header">
    <h3 class="card-title">Streams this <em>month</em></h3>
    <p class="card-description">Resets on 1 January.</p>
  </div>
  <p style="font-family: var(--font-display); font-size: var(--text-3xl); font-weight: 800; letter-spacing: -0.04em; line-height: 1">1.2M</p>
  <progress class="progress" value="62" max="100">62%</progress>
  <div class="card-footer">
    <a class="btn btn-secondary btn-sm" href="#">See stats</a>
  </div>
</div>
```

## Color-blocked

```html preview
<div class="grid" style="--min: 13rem">
  <div class="card bg-yellow">
    <h3 class="card-title">Free</h3>
    <p class="card-description">For bedroom producers.</p>
    <p style="font-family: var(--font-display); font-size: var(--text-3xl); font-weight: 800">$0</p>
    <button class="btn btn-secondary btn-block">Start free</button>
  </div>
  <div class="card bg-pink" style="position: relative">
    <span class="burst" style="--size: 5.5rem; position: absolute; top: -1.75rem; right: -1rem; font-size: 0.75rem">Best value</span>
    <h3 class="card-title">Pro</h3>
    <p class="card-description">For touring acts.</p>
    <p style="font-family: var(--font-display); font-size: var(--text-3xl); font-weight: 800">$12</p>
    <button class="btn btn-secondary btn-block">Go pro</button>
  </div>
  <div class="card bg-blue">
    <h3 class="card-title">Label</h3>
    <p class="card-description">For the whole roster.</p>
    <p style="font-family: var(--font-display); font-size: var(--text-3xl); font-weight: 800">$40</p>
    <button class="btn btn-secondary btn-block">Talk to us</button>
  </div>
</div>
```

## Link card and muted

```html preview
<div class="grid" style="--min: 13rem">
  <a class="card bg-green" href="#">
    <h3 class="card-title">Documentation →</h3>
    <p class="card-description">Lifts and tilts on hover.</p>
  </a>
  <div class="card card-muted">
    <h3 class="card-title">Muted</h3>
    <p class="card-description">No shadow, subtle fill. For secondary groups.</p>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.card` | 2px ink outline, 24px radius, 7px hard shadow. |
| `.card-header` | Title and description. |
| `.card-title` | 28px display, 800. Allows an `<em>` accent. |
| `.card-description` | 17px, muted. |
| `.card-footer` | Actions under a dashed divider, pushed to the bottom. |
| `.card-muted` | No shadow, `--bg-subtle` fill. |
| `a.card` / `.card-link` | Whole card is a link; lifts and tilts on hover. |

Fill with any `.bg-*`; change the shadow with `.shadow-*`.

## Rules

- In a row of cards, give each a different fill, or keep all plain and fill just the featured one.
- A `.burst` or `.sticker` may overlap a card's corner. One per card at most.
- Don't nest cards. Use a dashed `.card-footer` or spacing inside.

## Accessibility

- For link cards, keep the text short; the whole card becomes the accessible name.
