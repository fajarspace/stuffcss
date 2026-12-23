---
title: Accordion
description: Collapsible sections divided by hairlines, built on details and summary. No JavaScript.
category: Disclosure
order: 16
---

## Usage

Give the `<details>` elements the same `name` to allow only one open at a time.

```html preview
<div class="accordion">
  <details name="faq" open>
    <summary>Can I change plans later?</summary>
    <p>Yes. Upgrades apply immediately; downgrades apply at the end of the billing period.</p>
  </details>
  <details name="faq">
    <summary>Do you offer refunds?</summary>
    <p>Within 14 days of purchase, no questions asked.</p>
  </details>
  <details name="faq">
    <summary>Where is my data stored?</summary>
    <p>In the region you choose when creating a project.</p>
  </details>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.accordion` | Wrapper. Hairlines between items, a `+` that turns into `×` when open. |

## Rules

- Summaries are short questions or nouns. Put the detail inside.
- Don't hide information everyone needs. Accordions are for the optional.
- Open height animates in browsers that support it; elsewhere it opens instantly.

## Accessibility

- `<details>` and `<summary>` are keyboard and screen reader accessible by default. Don't put links or buttons inside `<summary>`.
