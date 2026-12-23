---
title: Progress
description: A chunky outlined bar filled with pink and yellow candy stripes.
category: Feedback
order: 12
---

## Usage

```html preview
<div class="stack gap-lg" style="max-width: 26rem">
  <div class="stack gap-xs">
    <div class="row between text-sm" style="font-weight: 600"><span>Uploading mixtape.wav</span><span class="mono">62%</span></div>
    <progress class="progress" value="62" max="100">62%</progress>
  </div>
  <div class="stack gap-xs">
    <span class="text-sm" style="font-weight: 600">Mastering…</span>
    <progress class="progress" aria-label="Mastering"></progress>
  </div>
</div>
```

Leave out `value` for an indeterminate bar; its stripes march until done.

## Classes

| Class | Purpose |
| --- | --- |
| `.progress` | 18px outlined bar on `<progress>`, striped fill. |

## Rules

- Show a number or label with determinate progress.
- Use indeterminate only when you truly can't measure.

## Accessibility

- Give each bar an accessible name: a visible label nearby or `aria-label`.
- The marching stripes stop with `prefers-reduced-motion`.
