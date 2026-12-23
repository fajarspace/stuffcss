---
title: Decoration
description: Stickers, starbursts, marquee bands, patterns and tilt. The fun parts, used on purpose.
category: Decoration
order: 19
---

## Sticker

A small tilted pill for labels like "New" or "Limited". Set `--tilt` to change the angle and any `.bg-*` to recolor.

```html preview
<div class="row gap-lg">
  <span class="sticker">New drop</span>
  <span class="sticker bg-pink" style="--tilt: 5deg">Limited</span>
  <span class="sticker bg-green" style="--tilt: -8deg">✦ Free shipping</span>
</div>
```

## Starburst

For prices and offers. Size it with `--size`.

```html preview
<div class="row gap-xl">
  <span class="burst">40% off</span>
  <span class="burst bg-pink" style="--size: 6rem; --tilt: -10deg">New</span>
  <span class="burst bg-blue" style="--size: 9rem; font-size: var(--text-lg)">Only $12</span>
</div>
```

## Marquee

One scrolling band per page, usually under the navbar or between sections. Repeat the items in two identical groups; hide the second from screen readers.

```html preview
<div class="marquee">
  <div class="marquee-track">
    <div class="marquee-group"><span>New album out now</span><span>✦</span><span>World tour 2027</span><span>✦</span><span>Free shipping over $50</span><span>✦</span></div>
    <div class="marquee-group" aria-hidden="true"><span>New album out now</span><span>✦</span><span>World tour 2027</span><span>✦</span><span>Free shipping over $50</span><span>✦</span></div>
  </div>
</div>
```

## Patterns

Texture for big surfaces. Patterns draw in the current text color at low opacity, so they adapt to any fill.

```html preview
<div class="grid" style="--min: 9rem; --gap: var(--space-4)">
  <div class="card bg-yellow pattern-dots" style="min-height: 7rem">Dots</div>
  <div class="card bg-pink pattern-stripes" style="min-height: 7rem">Stripes</div>
  <div class="card bg-green pattern-grid" style="min-height: 7rem">Grid</div>
  <div class="card bg-blue pattern-checker" style="min-height: 7rem">Checker</div>
</div>
```

## Tilt

```html preview
<div class="row gap-xl" style="padding-block: var(--space-4)">
  <div class="card bg-orange tilt-l" style="width: 11rem">Tilted left</div>
  <div class="card bg-yellow tilt-r" style="width: 11rem">Tilted right</div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.sticker` | Tilted mono pill with an outline and shadow. `--tilt` sets the angle (default −4°). |
| `.burst` | 16-point starburst. `--size` (default 7.5rem), `--tilt` (default 8°). |
| `.marquee` | Full-width pink band. Contains `.marquee-track` → two `.marquee-group`s. `--speed` sets the loop time (default 24s). |
| `.pattern-dots` `.pattern-stripes` `.pattern-grid` `.pattern-checker` | Background texture in the current text color. |
| `.tilt-l` / `.tilt-r` | Rotate an element 2° left or right. |

Tilts use the `rotate` property, so they combine with hover lifts.

## Rules

- One or two decorations per screen: a sticker on the hero and a burst on the price, not both on every card.
- One marquee per page. Keep its items short and repeat them.
- Patterns go behind headings and cards, never behind paragraphs.
- Tilt stickers, bursts and the occasional card. Never tilt text blocks, inputs or tables.

## Accessibility

- Marquees pause on hover and stop for `prefers-reduced-motion`; the duplicate group is `aria-hidden="true"`.
- Decorations repeat information that is also in the page, or are purely decorative.
