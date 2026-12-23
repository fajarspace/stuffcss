---
title: Avatar
description: Outlined circles with bold initials. Groups rotate through the pops automatically.
category: Data display
order: 9
---

## Usage

```html preview
<div class="row gap-lg">
  <span class="avatar avatar-sm">AL</span>
  <span class="avatar bg-pink">GH</span>
  <span class="avatar avatar-lg bg-green">KJ</span>
</div>
```

Use an `<img>` inside when there is a photo:

```html
<span class="avatar"><img src="/people/ada.jpg" alt="Ada Lovelace" /></span>
```

## Group

```html preview
<div class="row">
  <div class="avatar-group">
    <span class="avatar">AL</span>
    <span class="avatar">GH</span>
    <span class="avatar">KJ</span>
    <span class="avatar">MR</span>
    <span class="avatar">+4</span>
  </div>
  <span class="text-sm" style="font-weight: 600">8 people in the band</span>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.avatar` | 44px circle, ink outline, yellow fill. Recolor with `.bg-*`. |
| `.avatar-sm` / `.avatar-lg` | 32px / 64px. |
| `.avatar-group` | Overlapping row; members cycle yellow, pink, green, orange, blue. |

## Rules

- Initials: one or two letters, display face.
- Show at most five in a group, then "+N".

## Accessibility

- Photos need `alt` with the person's name. Initials next to a visible name can be `aria-hidden="true"`.
