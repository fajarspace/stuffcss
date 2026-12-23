---
title: Table
description: A boxed table with a yellow mono header, dashed rows and zebra stripes.
category: Data display
order: 10
---

## Usage

`.table-wrap` draws the box and shadow and scrolls sideways on small screens.

```html preview
<div class="table-wrap">
  <table class="table">
    <thead>
      <tr><th>Show</th><th>Status</th><th>City</th><th class="num">Tickets</th></tr>
    </thead>
    <tbody>
      <tr><td>Night one</td><td><span class="badge badge-success">Sold out</span></td><td>Jakarta</td><td class="num">4,200</td></tr>
      <tr><td>Night two</td><td><span class="badge badge-warning">Selling fast</span></td><td>Bandung</td><td class="num">2,980</td></tr>
      <tr><td>Matinee</td><td><span class="badge badge-info">Announced</span></td><td>Surabaya</td><td class="num">640</td></tr>
      <tr><td>Afterparty</td><td><span class="badge badge-danger">Cancelled</span></td><td>Bali</td><td class="num">0</td></tr>
    </tbody>
    <caption>4 of 12 shows</caption>
  </table>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.table-wrap` | Outlined, rounded box with a hard shadow; scrolls horizontally. |
| `.table` | Yellow uppercase mono header, dashed row lines, zebra stripes, tabular numbers. |
| `.num` | Right-align a numeric `th` or `td`. |

## Rules

- Right-align numbers and their headers; left-align everything else.
- Status goes in a filled `.badge`, not colored text.
- Never tilt or color-fill a table. The header is the only yellow.

## Accessibility

- Use `<th>` in `<thead>` and a `<caption>`. For row headers, use `<th scope="row">`.
