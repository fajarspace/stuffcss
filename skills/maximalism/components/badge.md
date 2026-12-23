---
title: Badge
description: An outlined mono pill. Status badges are fully filled with a pop.
category: Data display
order: 8
---

## Usage

```html preview
<div class="row gap-xs">
  <span class="badge">Draft</span>
  <span class="badge badge-solid">New</span>
  <span class="badge badge-muted">v2.1</span>
  <span class="badge bg-orange">Hot</span>
</div>
```

## Status

```html preview
<div class="row gap-xs">
  <span class="badge badge-success">Live</span>
  <span class="badge badge-warning">Soundcheck</span>
  <span class="badge badge-danger">Cancelled</span>
  <span class="badge badge-info">Announced</span>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.badge` | 2px outline pill, uppercase mono, 12px. |
| `.badge-solid` | Pink fill. One highlight per view. |
| `.badge-muted` | Muted paper fill. Versions, counts. |
| `.badge-success` `.badge-warning` `.badge-danger` `.badge-info` | Green, yellow, red and blue fills. |

Any `.bg-*` fill also works for non-status labels.

## Rules

- One or two words. Uppercase is automatic.
- Not clickable. If it does something, use a `.btn-sm`.
- For a big promotional label, use a `.sticker` or `.burst` instead.

## Accessibility

- The word carries the meaning; the fill only reinforces it.
