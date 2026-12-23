---
title: Typography
description: Huge condensed display type, italic serif accents, mono labels. The headline is the hero.
category: Foundations
order: 1
---

## Usage

Element styles apply with no class. Headings use the display face at weight 800; wrap one or two words in `<em>` to switch them to italic serif. Margins are reset to zero, so space things with [layout](./layout.md) helpers or `.prose`.

```html preview
<div class="stack gap-md">
  <span class="eyebrow">Season 04</span>
  <h1 class="display">Loud on <em>purpose</em></h1>
  <p class="lead">Big type, bold color and a little chaos, held together by a strict set of tokens.</p>
</div>
```

## Scale

```html preview
<div class="stack gap-md">
  <h1>Heading <em>one</em></h1>
  <h2>Heading two</h2>
  <h3>Heading three</h3>
  <h4>Heading four</h4>
  <p>Body text runs at 17px with a 1.55 line height, in Bricolage Grotesque.</p>
  <p class="text-sm muted">Small, muted text for secondary information.</p>
</div>
```

## Accents

```html preview
<div class="stack gap-md">
  <h2>Make it <span class="highlight">impossible</span> to miss</h2>
  <h2 class="outline-text uppercase">Outline</h2>
  <p>Read the <a href="#">launch notes</a>, then run <code>npm run party</code> and press <kbd>⌘</kbd> <kbd>K</kbd>.</p>
  <blockquote>More is more, as long as it is on purpose.</blockquote>
  <hr />
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.display` | Hero headline: fluid 52–136px, condensed, 0.88 line height. Once per page. |
| `<em>` in headings / `.serif` | Italic Instrument Serif accent. One or two words. |
| `.lead` | Intro paragraph, 22px, full ink. |
| `.eyebrow` | Yellow mono pill above a heading. |
| `.highlight` | Yellow marker behind a word or two. |
| `.outline-text` | Hollow letters with an ink stroke. Display sizes only. |
| `.uppercase` | All caps, for short display lines. |
| `.muted` / `.subtle` | Secondary / tertiary text color. |
| `.text-sm` / `.text-xs` / `.mono` | Size and family helpers. |
| `.prose` | Long-form wrapper with rhythm and a 60ch measure. |

`hr` (and `.divider`) draws a wavy ink line.

## Rules

- One `.display` per page. Every other headline is a plain `h1`–`h3`.
- Mix at most two accents in one headline (for example `<em>` plus `.highlight`).
- Body text stays sentence case, left aligned and untilted.
- Use `.outline-text` only above 48px; it is unreadable smaller.

## Accessibility

- `.outline-text` has low contrast by design. Never use it for the only copy of important text.
- Keep headings in order; screen reader users navigate by them.
