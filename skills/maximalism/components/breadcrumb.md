---
title: Breadcrumb
description: Bold links joined by pink arrows; the current page sits in a yellow pill.
category: Navigation
order: 15
---

## Usage

```html preview
<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="#">Tour</a></li>
    <li><a href="#">Asia</a></li>
    <li><span aria-current="page">Jakarta</span></li>
  </ol>
</nav>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.breadcrumb` | On the `<nav>`. Styles the `<ol>` inside, adds `→` separators. |

## Rules

- The last item is the current page and isn't a link.
- Collapse long trails to the first and last two levels.

## Accessibility

- Use `<nav aria-label="Breadcrumb">` with an ordered list and `aria-current="page"` on the last item.
