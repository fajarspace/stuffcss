---
title: Card
description: A hairline box that groups related content. No shadow, ever.
category: Data display
order: 6
---

## Usage

```html preview
<div class="card" style="max-width: 22rem">
  <div class="card-header">
    <h3 class="card-title">Usage this month</h3>
    <p class="card-description">Resets on 1 January.</p>
  </div>
  <p style="font-size: var(--text-3xl); font-weight: 600; letter-spacing: -0.03em">12,480 <span class="subtle text-sm" style="font-weight: 400; letter-spacing: 0">requests</span></p>
  <progress class="progress" value="62" max="100">62%</progress>
  <div class="card-footer">
    <a class="btn btn-secondary btn-sm" href="#">View usage</a>
  </div>
</div>
```

## Pricing

```html preview
<div class="grid" style="--min: 13rem">
  <div class="card">
    <div class="card-header">
      <h3 class="card-title">Free</h3>
      <p class="card-description">For side projects.</p>
    </div>
    <p style="font-size: var(--text-3xl); font-weight: 600">$0</p>
    <button class="btn btn-secondary btn-block">Start free</button>
  </div>
  <div class="card" style="border-color: var(--fg)">
    <div class="card-header">
      <div class="row between"><h3 class="card-title">Pro</h3><span class="badge badge-solid">Popular</span></div>
      <p class="card-description">For growing teams.</p>
    </div>
    <p style="font-size: var(--text-3xl); font-weight: 600">$12</p>
    <button class="btn btn-block">Upgrade</button>
  </div>
</div>
```

## Link card and muted

```html preview
<div class="grid" style="--min: 13rem">
  <a class="card" href="#">
    <h3 class="card-title">Documentation →</h3>
    <p class="card-description">Guides and API reference.</p>
  </a>
  <div class="card card-muted">
    <h3 class="card-title">Muted</h3>
    <p class="card-description">No border, subtle fill. For secondary groups.</p>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.card` | Hairline box, 24px padding, 16px gap between children. |
| `.card-header` | Title and description, tightly grouped. |
| `.card-title` | 16px semibold. Use the right heading level. |
| `.card-description` | 14px muted. |
| `.card-footer` | Actions, separated by a hairline and pushed to the bottom. |
| `.card-muted` | No border, `--bg-subtle` fill. |
| `a.card` / `.card-link` | Whole card is a link; border darkens on hover. |

## Rules

- No shadows. Emphasise one card with `border-color: var(--fg)`, not a shadow or color.
- Never nest cards. Use a divider or spacing inside.
- If every item is a card, maybe none should be: plain text in a `.grid` often reads better.

## Accessibility

- For link cards, keep the text inside short; the whole card becomes the accessible name.
