---
title: Checkbox
description: Checkboxes, radio groups and switches, built on native inputs.
category: Forms
order: 5
---

## Usage

Wrap the input and its text in a `<label class="check">`. Native inputs take their color from `--primary` through `accent-color`.

```html preview
<div class="stack gap-sm">
  <label class="check"><input type="checkbox" checked /> Email me about product updates</label>
  <label class="check"><input type="checkbox" /> Email me about security alerts</label>
  <label class="check"><input type="checkbox" disabled /> SMS (coming soon)</label>
</div>
```

## Radio group

Group radios in a `fieldset.choices` with a `<legend>`.

```html preview
<fieldset class="choices">
  <legend>Billing period</legend>
  <label class="check"><input type="radio" name="period" checked /> Monthly</label>
  <label class="check"><input type="radio" name="period" /> Yearly <span class="subtle">· save 20%</span></label>
</fieldset>
```

## Switch

Add `role="switch"` and `.switch` to a checkbox. A switch applies immediately; a checkbox waits for a submit.

```html preview
<div class="stack gap-md" style="max-width: 22rem">
  <label class="check row between"><span>Dark mode</span><input type="checkbox" role="switch" class="switch" checked /></label>
  <label class="check row between"><span>Auto-save drafts</span><input type="checkbox" role="switch" class="switch" /></label>
</div>
```

## Classes

| Class | Purpose |
| --- | --- |
| `.check` | Label wrapper for a checkbox, radio or switch and its text. |
| `.switch` | Toggle style for `<input type="checkbox" role="switch">`. |
| `fieldset.choices` | Groups radios or checkboxes with a `<legend>`. |

## Rules

- Use a switch only for settings that take effect at once. In a form, use a checkbox.
- Radios for 2–5 exclusive options; a select for more.
- Write labels as positive statements ("Send me updates"), never double negatives.

## Accessibility

- The whole label is clickable; keep it that way.
- Always give radio groups a `<legend>`.
