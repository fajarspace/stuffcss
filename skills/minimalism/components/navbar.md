---
title: Navbar
description: A single row with the brand, a few text links and the actions. On small screens the links move to their own scrolling row.
category: Navigation
order: 12
---

## Usage

```html preview
<header class="navbar">
  <a class="navbar-brand" href="#">stuff</a>
  <nav aria-label="Main">
    <ul class="navbar-links">
      <li><a href="#" aria-current="page">Product</a></li>
      <li><a href="#">Pricing</a></li>
      <li><a href="#">Docs</a></li>
      <li><a href="#">Blog</a></li>
    </ul>
  </nav>
  <div class="navbar-actions">
    <a class="btn btn-ghost btn-sm" href="#">Sign in</a>
    <a class="btn btn-sm" href="#">Get started</a>
  </div>
</header>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.navbar` | Bar with a bottom hairline, min 56px tall. |
| `.navbar-brand` | Wordmark or logo link. |
| `.navbar-links` | `<ul>` of text links; mark the current one with `aria-current="page"`. |
| `.navbar-actions` | Pushed to the right. |
| `.navbar-contained` | Keeps the hairline full width but aligns the content with a `.container`. |

## Rules

- Five links at most. Move the rest to the footer.
- The brand is a word or a small mark, not a big logo.
- One solid button at most ("Get started"); "Sign in" is ghost.
- On pages that use `.container`, add `.navbar-contained` so the brand lines up with the content below.

## Accessibility

- Wrap links in `<nav aria-label="Main">`.
- Mark the current page with `aria-current="page"`, not just a style.
