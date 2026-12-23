---
title: Pagination
description: Move between pages of a list. The current page gets a hairline box.
category: Navigation
order: 15
---

## Usage

```html preview
<nav class="pagination" aria-label="Pagination">
  <ul>
    <li><a href="#" aria-disabled="true">← Prev</a></li>
    <li><a href="#" aria-current="page">1</a></li>
    <li><a href="#">2</a></li>
    <li><a href="#">3</a></li>
    <li><span>…</span></li>
    <li><a href="#">12</a></li>
    <li><a href="#">Next →</a></li>
  </ul>
</nav>
```

## Simple

```html preview
<div class="row between">
  <p class="text-sm subtle">Showing 21–40 of 240</p>
  <div class="row gap-xs">
    <a class="btn btn-secondary btn-sm" href="#">Previous</a>
    <a class="btn btn-secondary btn-sm" href="#">Next</a>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.pagination` | On the `<nav>`. Styles links and spans in its `<ul>`. |

## Rules

- Show the first, last and two pages around the current one; use "…" for gaps.
- For feeds, prefer the simple previous/next pattern or a "Load more" button.

## Accessibility

- Mark the current page with `aria-current="page"` and disabled ends with `aria-disabled="true"`.
