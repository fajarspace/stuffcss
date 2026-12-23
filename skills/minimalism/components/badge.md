---
title: Badge
description: A small pill for status and short labels. Status is a colored dot, never a colored fill.
category: Data display
order: 7
---

## Usage

```html preview
<div class="row gap-xs">
  <span class="badge">Draft</span>
  <span class="badge badge-solid">New</span>
  <span class="badge badge-muted">v2.1</span>
</div>
```

## Status

```html preview
<div class="row gap-xs">
  <span class="badge badge-success">Operational</span>
  <span class="badge badge-warning">Degraded</span>
  <span class="badge badge-danger">Outage</span>
  <span class="badge badge-info">Scheduled</span>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.badge` | Hairline pill, 12px medium text. |
| `.badge-solid` | Ink fill. Use for one highlight, like "New" or "Popular". |
| `.badge-muted` | Grey fill, no border. Versions, counts, metadata. |
| `.badge-success` `.badge-warning` `.badge-danger` `.badge-info` | Adds a colored status dot. |

## Rules

- One or two words. Sentence case.
- Not clickable. If it does something, use a `.btn-sm`.
- At most one `.badge-solid` in view.

## Accessibility

- The dot is decorative; the word carries the meaning. Never rely on color alone.
