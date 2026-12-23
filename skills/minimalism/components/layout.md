---
title: Layout
description: Container, section, stack, row and grid. Five helpers that cover almost every page.
category: Foundations
order: 2
---

## Usage

Whitespace is the layout. Use these helpers instead of margins: they set `gap`, which you tune with `.gap-*` modifiers or the `--gap` custom property.

```html preview
<div class="stack">
  <div class="row between">
    <h3>Projects</h3>
    <button class="btn btn-sm">New project</button>
  </div>
  <div class="grid" style="--min: 10rem">
    <div class="card card-muted">Alpha</div>
    <div class="card card-muted">Beta</div>
    <div class="card card-muted">Gamma</div>
  </div>
</div>
```

## Stack and row

`.stack` is a vertical flex column. `.row` is a horizontal, wrapping flex row with centered items. Add `.between` or `.end` to a row to push items apart or to the right.

```html preview
<div class="stack gap-lg">
  <div class="stack gap-xs">
    <span class="label">Stack, gap-xs</span>
    <span class="muted text-sm">One</span>
    <span class="muted text-sm">Two</span>
  </div>
  <div class="row">
    <span class="badge">Row</span>
    <span class="badge">wraps</span>
    <span class="badge">and centers</span>
  </div>
  <div class="row end">
    <button class="btn btn-ghost">Cancel</button>
    <button class="btn">Save</button>
  </div>
</div>
```

## Page structure

```html
<header class="navbar">…</header>
<main>
  <section class="section">
    <div class="container stack gap-xl">…</div>
  </section>
</main>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.container` | Centered, max 72rem, 24px side padding (16px on mobile). |
| `.container-narrow` | Add to `.container` for 42rem: forms, articles. |
| `.section` | 96px vertical padding (64px on mobile) between page sections. |
| `.stack` | Vertical flow, default gap 16px. |
| `.row` | Horizontal flow that wraps, default gap 12px. Add `.between` or `.end`. |
| `.grid` | Responsive auto-fit grid. Set `--min` for the smallest column width (default 16rem). |
| `.gap-xs` `.gap-sm` `.gap-md` `.gap-lg` `.gap-xl` `.gap-2xl` | 8 · 12 · 16 · 24 · 40 · 64px gaps. |

## Rules

- Tight inside, loose outside: small gaps within a component, large gaps between sections.
- Align everything to one left edge. Center only a short hero, if anything.
- Prefer `.grid` with `--min` over fixed column counts; it reflows without breakpoints.
