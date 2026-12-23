---
title: Pagination
description: Round outlined buttons with hard shadows. The current page is solid ink.
category: Navigation
order: 16
---

## Usage

```html preview
<nav class="pagination" aria-label="Pagination">
  <ul>
    <li><a href="#" aria-disabled="true">←</a></li>
    <li><a href="#" aria-current="page">1</a></li>
    <li><a href="#">2</a></li>
    <li><a href="#">3</a></li>
    <li><span>…</span></li>
    <li><a href="#">12</a></li>
    <li><a href="#" aria-label="Next page">→</a></li>
  </ul>
</nav>
```

## Simple

```html preview
<div class="row between">
  <p class="text-sm" style="font-weight: 600">21–40 of 240</p>
  <div class="row gap-sm">
    <a class="btn btn-secondary btn-sm" href="#">Previous</a>
    <a class="btn btn-secondary btn-sm" href="#">Next</a>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.pagination` | On the `<nav>`. Links become 44px round buttons; spans stay plain. |

## Rules

- Show the first, last and two pages around the current one; use "…" for gaps.
- For feeds, prefer previous/next buttons or a "Load more" `.btn-secondary`.

## Accessibility

- Mark the current page with `aria-current="page"` and disabled ends with `aria-disabled="true"`.
- Arrow-only links need an `aria-label`.
