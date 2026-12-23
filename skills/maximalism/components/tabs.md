---
title: Tabs
description: A pill track with the active tab popped out in pink.
category: Navigation
order: 14
---

## Usage

In-page tabs follow the ARIA tabs pattern and need a few lines of JavaScript.

```html preview height=220
<div>
  <div class="tabs" role="tablist" aria-label="Release">
    <button class="tab" role="tab" id="t-1" aria-selected="true" aria-controls="p-1">Tracks</button>
    <button class="tab" role="tab" id="t-2" aria-selected="false" aria-controls="p-2" tabindex="-1">Credits</button>
    <button class="tab" role="tab" id="t-3" aria-selected="false" aria-controls="p-3" tabindex="-1">Lyrics</button>
  </div>
  <div class="tab-panel" role="tabpanel" id="p-1" aria-labelledby="t-1"><p>Twelve tracks, forty-one minutes.</p></div>
  <div class="tab-panel" role="tabpanel" id="p-2" aria-labelledby="t-2" hidden><p>Produced in a garage in Bandung.</p></div>
  <div class="tab-panel" role="tabpanel" id="p-3" aria-labelledby="t-3" hidden><p>Printed in the zine.</p></div>
</div>
<script>
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      tab.focus();
    };
    list.addEventListener("click", (e) => { const t = e.target.closest('[role="tab"]'); if (t) select(t); });
    list.addEventListener("keydown", (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });
</script>
```

## As navigation

```html preview
<nav class="tabs" aria-label="Account">
  <a class="tab" href="#" aria-current="page">Profile</a>
  <a class="tab" href="#">Tickets</a>
  <a class="tab" href="#">Billing</a>
</nav>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.tabs` | Outlined pill track. Scrolls sideways if it overflows. |
| `.tab` | One tab. Active with `aria-selected="true"` or `aria-current="page"`: pink, outlined, with a shadow. |
| `.tab-panel` | Panel under the tabs. Hide inactive ones with `hidden`. |

## Rules

- Two to five tabs, one or two words each.
- Don't put badges or stickers inside tabs.

## Accessibility

- Arrow keys move between tabs; only the active tab is in the tab order.
- Each panel has `role="tabpanel"` and `aria-labelledby` pointing at its tab.
