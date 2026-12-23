---
title: Layout
description: Container, section, stack, row and grid. The same five helpers as every Stuff theme.
category: Foundations
order: 3
---

## Usage

Use these helpers instead of margins: they set `gap`, which you tune with `.gap-*` modifiers or `--gap`. Leave room for shadows: cards cast 7px, so keep gaps at 16px or more.

```html preview
<div class="stack gap-lg">
  <div class="row between">
    <h3>Projects</h3>
    <button class="btn btn-sm">New project</button>
  </div>
  <div class="grid" style="--min: 10rem">
    <div class="card bg-yellow">Alpha</div>
    <div class="card bg-pink">Beta</div>
    <div class="card bg-green">Gamma</div>
  </div>
</div>
```

## Color-blocked sections

```html preview
<section class="section bg-blue pattern-dots" style="padding-block: var(--space-12)">
  <div class="container stack gap-md">
    <h2>Ready when <em>you</em> are</h2>
    <div class="row"><button class="btn">Start free</button></div>
  </div>
</section>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.container` | Centered, max 80rem, 24px side padding (16px on mobile). |
| `.container-narrow` | Add to `.container` for 44rem: forms, articles. |
| `.section` | 96px vertical padding (64px on mobile). Combine with a `.bg-*` fill. |
| `.stack` | Vertical flow, default gap 16px. |
| `.row` | Horizontal flow that wraps. Add `.between` or `.end`. |
| `.grid` | Responsive auto-fit grid. Set `--min` for the smallest column (default 16rem). |
| `.gap-xs` `.gap-sm` `.gap-md` `.gap-lg` `.gap-xl` `.gap-2xl` | 8 · 12 · 16 · 24 · 40 · 64px gaps. |

## Rules

- Alternate plain and filled sections down a page; never two fills of the same color in a row.
- Break the grid on purpose and rarely: a tilted sticker overlapping a card edge, not a messy layout.
