---
title: Typography
description: Headings, body text, lead, eyebrow, links and code. Size and weight carry the hierarchy, not color.
category: Foundations
order: 1
---

## Usage

Element styles apply with no class: `h1`–`h6`, `p`, `a`, `small`, `code`, `kbd`, `blockquote`, `hr`, lists. Margins are reset to zero, so space things with [layout](./layout.md) helpers (`.stack`, `.row`) or wrap long-form text in `.prose`.

```html preview
<div class="stack gap-sm">
  <p class="eyebrow">Changelog</p>
  <h1>Quiet tools for focused teams</h1>
  <p class="lead">Fewer features, chosen carefully. Everything you need and nothing that gets in the way.</p>
  <p class="subtle text-sm">Updated 12 December 2026</p>
</div>
```

## Scale

```html preview
<div class="stack gap-md">
  <h1 class="display">Display</h1>
  <h1>Heading 1</h1>
  <h2>Heading 2</h2>
  <h3>Heading 3</h3>
  <h4>Heading 4</h4>
  <p>Body text runs at 16px with a 1.6 line height. Keep it under 65 characters per line.</p>
  <p class="text-sm muted">Small, muted text for secondary information.</p>
</div>
```

## Inline elements

```html preview
<p>Read the <a href="#">setup guide</a>, then run <code>npm run dev</code> and press <kbd>⌘</kbd> <kbd>K</kbd> to open the command menu. <strong>Strong</strong> is weight 600, never heavier.</p>
```

## Prose

`.prose` caps the width at 65ch and adds vertical rhythm between children. Use it for articles, docs and long descriptions.

```html preview
<article class="prose">
  <h2>Why less</h2>
  <p>A minimal interface is not an empty one. It is one where every element has a reason to exist.</p>
  <blockquote>Perfection is achieved when there is nothing left to take away.</blockquote>
  <ul>
    <li>Remove what doesn't serve the content</li>
    <li>Let whitespace group related things</li>
  </ul>
</article>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.display` | Hero heading, fluid 40–64px. Use once per page. |
| `.lead` | Intro paragraph under a heading, 18px, muted. |
| `.eyebrow` | Tiny uppercase label above a heading. |
| `.muted` / `.subtle` | Secondary / tertiary text color. |
| `.text-sm` / `.text-xs` | Smaller text without changing the element. |
| `.mono` | Monospace font. |
| `.prose` | Long-form wrapper with rhythm and a 65ch measure. |

## Rules

- One `h1` per page. Don't skip levels for size; pick the level, then adjust with a class if you must.
- Use at most three text sizes inside a single component.
- Weights are 400, 500 and 600. Never 700+.
- Links in running text stay underlined. Navigation links may drop the underline.
- Don't use color to emphasise words. Use `<strong>` sparingly.

## Accessibility

- `--fg-subtle` passes 4.5:1 on `--bg` in both modes; don't go lighter for text.
- Headings must describe the section that follows; screen reader users navigate by them.
