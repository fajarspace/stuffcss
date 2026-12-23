---
title: Alert
description: An inline message that explains a state. Color marks only the icon and title.
category: Feedback
order: 10
---

## Usage

```html preview
<div class="stack gap-sm">
  <div class="alert" role="status">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 7.5v3.5M8 5v.01"/></svg>
    <div>
      <strong class="alert-title">Scheduled maintenance</strong>
      The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.
    </div>
  </div>
  <div class="alert alert-danger" role="alert">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M8 4.5V9M8 11.5v.01"/></svg>
    <div>
      <strong class="alert-title">Payment failed</strong>
      Your card was declined. Update your billing details to keep your plan.
    </div>
  </div>
  <div class="alert alert-success" role="status">
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="m5.5 8 2 2 3-3.5"/></svg>
    <div>
      <strong class="alert-title">Domain verified</strong>
      example.com now points to your project.
    </div>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.alert` | Hairline box: optional 16px icon, then the content. |
| `.alert-title` | First line, semibold. |
| `.alert-danger` `.alert-success` `.alert-warning` `.alert-info` | Colors the icon and title only. |

## Rules

- Title says what happened; body says what to do next.
- Don't stack more than two alerts. Combine them or fix the cause.
- No colored backgrounds or thick left borders.

## Accessibility

- `role="alert"` for errors that need attention now; `role="status"` for everything else.
