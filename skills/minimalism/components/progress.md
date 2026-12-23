---
title: Progress
description: A 4px bar for task progress, built on the native progress element.
category: Feedback
order: 11
---

## Usage

```html preview
<div class="stack gap-lg" style="max-width: 24rem">
  <div class="stack gap-xs">
    <div class="row between text-sm"><span>Uploading report.pdf</span><span class="subtle">62%</span></div>
    <progress class="progress" value="62" max="100">62%</progress>
  </div>
  <div class="stack gap-xs">
    <span class="text-sm muted">Preparing export…</span>
    <progress class="progress" aria-label="Preparing export"></progress>
  </div>
</div>
```

Leave out `value` for an indeterminate bar.

## Classes

| Class | Purpose |
| --- | --- |
| `.progress` | Thin bar on `<progress>`. Ink on muted track. |

## Rules

- Show a number or label with determinate progress.
- Use indeterminate only when you truly can't measure.

## Accessibility

- Give each bar an accessible name: a visible label nearby or `aria-label`.
