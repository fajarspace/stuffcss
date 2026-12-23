---
title: Breadcrumb
description: Shows where a page sits in the hierarchy, with slashes between levels.
category: Navigation
order: 14
---

## Usage

```html preview
<nav class="breadcrumb" aria-label="Breadcrumb">
  <ol>
    <li><a href="#">Workspace</a></li>
    <li><a href="#">Projects</a></li>
    <li><span aria-current="page">Website</span></li>
  </ol>
</nav>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.breadcrumb` | On the `<nav>`. Styles the `<ol>` inside, adds `/` separators. |

## Rules

- Start at the first meaningful level, not "Home" on every app page.
- The last item is the current page and isn't a link.
- Collapse long trails to the first and last two levels.

## Accessibility

- Use `<nav aria-label="Breadcrumb">` with an ordered list.
- Mark the last item with `aria-current="page"`.
