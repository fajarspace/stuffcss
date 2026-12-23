---
title: Accordion
description: Stacked outlined panels on details and summary. The open one turns yellow.
category: Disclosure
order: 17
---

## Usage

Give the `<details>` elements the same `name` to allow only one open at a time.

```html preview
<div class="accordion">
  <details name="faq" open>
    <summary>Can I swap my ticket?</summary>
    <p>Yes, up to 48 hours before doors. It's free the first time.</p>
  </details>
  <details name="faq">
    <summary>Is there an age limit?</summary>
    <p>All ages before 9pm. 18+ after that.</p>
  </details>
  <details name="faq">
    <summary>Can I bring a camera?</summary>
    <p>Phones yes, pro cameras with a press pass only.</p>
  </details>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.accordion` | Stack of outlined panels with shadows. The open summary fills yellow; the round `+` spins into `×`. |

## Rules

- Summaries are short questions or nouns.
- Don't fill closed panels with pops; the yellow open state is the accent.

## Accessibility

- `<details>` and `<summary>` are keyboard and screen reader accessible by default. Don't put links or buttons inside `<summary>`.
