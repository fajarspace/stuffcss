---
title: Color
description: Five pops, ink and paper. Fill any element with a pop and its text color follows.
category: Foundations
order: 2
---

## Fills

`.bg-*` sets the background and switches everything inside to readable ink-on-color. Outlines and shadows keep the page's ink, so fills still pop in dark mode.

```html preview
<div class="grid" style="--min: 9rem; --gap: var(--space-4)">
  <div class="card bg-pink"><strong>Pink</strong><span class="text-sm">Primary, the one action</span></div>
  <div class="card bg-yellow"><strong>Yellow</strong><span class="text-sm">Highlights, current state</span></div>
  <div class="card bg-blue"><strong>Blue</strong><span class="text-sm">Calm blocks, info</span></div>
  <div class="card bg-orange"><strong>Orange</strong><span class="text-sm">Heat, offers</span></div>
  <div class="card bg-green"><strong>Green</strong><span class="text-sm">Go, success</span></div>
  <div class="card bg-ink"><strong>Ink</strong><span class="text-sm">Footers, contrast</span></div>
</div>
```

## Colored shadows

Swap the ink shadow for a pop with `.shadow-*`. Use it on a plain card to tie it to a neighbouring fill.

```html preview
<div class="row gap-lg">
  <div class="card shadow-pink" style="width: 12rem">Pink shadow</div>
  <div class="card shadow-blue" style="width: 12rem">Blue shadow</div>
  <button class="btn btn-secondary shadow-green">Green shadow</button>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.bg-pink` `.bg-yellow` `.bg-orange` `.bg-green` | Pop fill with ink text. |
| `.bg-blue` | Blue fill with paper text. |
| `.bg-ink` / `.bg-paper` | Fixed dark or light surface, in either mode. |
| `.shadow-pink` `.shadow-yellow` `.shadow-blue` `.shadow-orange` `.shadow-green` | Colored hard shadow. |

Fills work on any element: `.section`, `.card`, `.btn`, `.badge`, `.sticker`, `.marquee`, `.avatar`, `.highlight`.

## Rules

- Neighbours never share a fill. In a row of cards, rotate through at least three pops.
- Pink is the primary action color. Don't use `.bg-pink` on a secondary button.
- Never set your own text color inside a fill; the fill picks the readable one.
- Big fills (whole sections) look best with a pattern: `.section.bg-blue.pattern-dots`.

## Accessibility

- Every fill is paired with a text color that passes 4.5:1 in both modes.
- Color is never the only signal: say "Paid", don't just make it green.
