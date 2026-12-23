---
title: Tabs
description: Switch between views in the same place. An underline marks the active tab.
category: Navigation
order: 13
---

## Usage

In-page tabs follow the ARIA tabs pattern and need a few lines of JavaScript.

```html preview height=200
<div>
  <div class="tabs" role="tablist" aria-label="Project">
    <button class="tab" role="tab" id="t-1" aria-selected="true" aria-controls="p-1">Overview</button>
    <button class="tab" role="tab" id="t-2" aria-selected="false" aria-controls="p-2" tabindex="-1">Deployments</button>
    <button class="tab" role="tab" id="t-3" aria-selected="false" aria-controls="p-3" tabindex="-1">Settings</button>
  </div>
  <div class="tab-panel" role="tabpanel" id="p-1" aria-labelledby="t-1"><p class="muted">Three services, all healthy.</p></div>
  <div class="tab-panel" role="tabpanel" id="p-2" aria-labelledby="t-2" hidden><p class="muted">Last deploy 4 minutes ago.</p></div>
  <div class="tab-panel" role="tabpanel" id="p-3" aria-labelledby="t-3" hidden><p class="muted">Rename, transfer or delete.</p></div>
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

When each tab is its own page, use links and `aria-current="page"`. No script needed.

```html preview
<nav class="tabs" aria-label="Settings">
  <a class="tab" href="#" aria-current="page">General</a>
  <a class="tab" href="#">Members</a>
  <a class="tab" href="#">Billing</a>
</nav>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.tabs` | Row of tabs on a bottom hairline. Scrolls sideways if it overflows. |
| `.tab` | One tab. Active with `aria-selected="true"` or `aria-current="page"`. |
| `.tab-panel` | Panel under the tabs, 24px top padding. Hide inactive ones with `hidden`. |

## Rules

- Two to six tabs, labelled with one or two words.
- Tabs switch views of the same thing. For steps, use a progress or a list.
- Don't nest tabs.

## Accessibility

- Arrow keys move between tabs; only the active tab is in the tab order (`tabindex="-1"` on the rest).
- Each panel has `role="tabpanel"` and `aria-labelledby` pointing at its tab.
