---
title: Avatar
description: A circle for a person or team, showing a photo or initials.
category: Data display
order: 8
---

## Usage

```html preview
<div class="row gap-lg">
  <span class="avatar avatar-sm">AL</span>
  <span class="avatar">GH</span>
  <span class="avatar avatar-lg">KJ</span>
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
    <span class="avatar">+4</span>
  </div>
  <span class="muted text-sm">7 people have access</span>
</div>
```

## With name

```html preview
<div class="row gap-sm">
  <span class="avatar">AL</span>
  <div>
    <p class="text-sm" style="font-weight: 500">Ada Lovelace</p>
    <p class="text-sm subtle">ada@example.com</p>
  </div>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.avatar` | 36px circle with a hairline border. Initials or an `<img>`. |
| `.avatar-sm` / `.avatar-lg` | 28px / 48px. |
| `.avatar-group` | Overlapping row of avatars. |

## Rules

- Initials: one or two letters, never colored backgrounds per person.
- Show at most four in a group, then "+N".

## Accessibility

- Photos need `alt` with the person's name. Initials next to a visible name can be `aria-hidden="true"`.
