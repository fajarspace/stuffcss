---
title: Table
description: Rows of comparable data, separated by hairlines. Edges align with the surrounding text.
category: Data display
order: 9
---

## Usage

Wrap tables in `.table-wrap` so they scroll sideways on small screens instead of breaking the page.

```html preview
<div class="table-wrap">
  <table class="table">
    <thead>
      <tr><th>Invoice</th><th>Status</th><th>Date</th><th class="num">Amount</th></tr>
    </thead>
    <tbody>
      <tr><td>INV-1042</td><td><span class="badge badge-success">Paid</span></td><td>12 Dec 2026</td><td class="num">$1,200.00</td></tr>
      <tr><td>INV-1041</td><td><span class="badge badge-warning">Pending</span></td><td>2 Dec 2026</td><td class="num">$640.00</td></tr>
      <tr><td>INV-1040</td><td><span class="badge badge-danger">Overdue</span></td><td>18 Nov 2026</td><td class="num">$80.50</td></tr>
    </tbody>
    <caption>Showing 3 of 24 invoices.</caption>
  </table>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.table-wrap` | Horizontal scroll container. |
| `.table` | Full width, hairline rows, tabular numbers, no outer padding. |
| `.num` | Right-align a numeric `th` or `td`. |

## Rules

- Right-align numbers and their headers; left-align everything else.
- No zebra stripes, no vertical lines, no header fill.
- Keep cells to one line where possible; move detail to a row link or a drawer.
- Put actions at the far right as `.btn-ghost .btn-sm`.

## Accessibility

- Use `<th>` in `<thead>` and a `<caption>` (it can sit visually below).
- For row headers, use `<th scope="row">`.
