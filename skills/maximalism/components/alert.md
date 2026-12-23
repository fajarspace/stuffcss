---
title: Alert
description: A loud, outlined message box. Status alerts are fully filled with their color.
category: Feedback
order: 11
---

## Usage

```html preview
<div class="stack gap-md">
  <div class="alert" role="status">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5v.01"/></svg>
    <div>
      <strong class="alert-title">Doors at 7</strong>
      Bring your ticket QR. Bags bigger than A4 stay at the cloakroom.
    </div>
  </div>
  <div class="alert alert-success" role="status">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/></svg>
    <div>
      <strong class="alert-title">You're on the list</strong>
      We sent the details to your inbox.
    </div>
  </div>
  <div class="alert alert-danger" role="alert">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7v6.5M12 16.5v.01"/></svg>
    <div>
      <strong class="alert-title">Payment failed</strong>
      Your card was declined. Update it to keep your seat.
    </div>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.alert` | Outlined box with a hard shadow: a 24px icon, then the content. |
| `.alert-title` | Display face, 22px, 800. |
| `.alert-success` `.alert-warning` `.alert-danger` `.alert-info` | Green, yellow, red and blue fills. |

## Rules

- Title says what happened, body says what to do. Keep both short.
- One filled alert per screen. A second message uses the plain `.alert`.

## Accessibility

- `role="alert"` for errors that need attention now; `role="status"` for everything else.
