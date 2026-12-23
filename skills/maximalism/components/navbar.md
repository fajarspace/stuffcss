---
title: Navbar
description: A bold bar on a thick ink rule. The current page sits in a yellow pill.
category: Navigation
order: 13
---

## Usage

```html preview
<header class="navbar">
  <a class="navbar-brand" href="#">loud<em class="serif">co</em></a>
  <nav aria-label="Main">
    <ul class="navbar-links">
      <li><a href="#" aria-current="page">Shows</a></li>
      <li><a href="#">Merch</a></li>
      <li><a href="#">Music</a></li>
      <li><a href="#">About</a></li>
    </ul>
  </nav>
  <div class="navbar-actions">
    <a class="btn btn-ghost btn-sm" href="#">Sign in</a>
    <a class="btn btn-sm" href="#">Get tickets</a>
  </div>
</header>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.navbar` | Bar with a 3px ink rule underneath, min 72px tall. |
| `.navbar-contained` | Aligns the content with a `.container` while the rule stays full width. |
| `.navbar-brand` | Condensed display wordmark, 28px. An `<em>` or `.serif` accent works well. |
| `.navbar-links` | `<ul>` of pill links; mark the current one with `aria-current="page"`. |
| `.navbar-actions` | Pushed to the right. |

## Rules

- Five links at most. One pink button at most ("Get tickets").
- Put a `.marquee` directly under the navbar for announcements, not inside it.

## Accessibility

- Wrap links in `<nav aria-label="Main">` and mark the current page with `aria-current="page"`.
