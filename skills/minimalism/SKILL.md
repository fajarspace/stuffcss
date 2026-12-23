---
name: minimalism
description: Builds web interfaces in a minimalist style - monochrome ink on white, hairline borders, generous whitespace, typographic hierarchy and one solid action per view. Ships design tokens, a drop-in stylesheet and a doc for every component. Use when the user asks for a minimal, minimalist, clean, simple, monochrome, black-and-white or Swiss-style UI, or names the Stuff minimalism theme.
license: MIT
metadata:
  title: Minimalism
  tagline: Monochrome palette, hairline borders and generous whitespace.
  version: 1.0.0
---

# Minimalism

```
┌────────────────────────────────────────────┐
│ stuff        Product  Pricing  Docs   [ Sign in ]
├────────────────────────────────────────────┤
│                                            │
│  BILLING                                   │  eyebrow: tiny, uppercase, subtle
│  Plans that grow with you                  │  one big heading, tight tracking
│  Simple pricing. No hidden fees.           │  lead: muted, one line
│                                            │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐ │  hairline cards, no shadows
│  │ Free      │ │ Pro       │ │ Team      │ │
│  │ $0        │ │ $12       │ │ $40       │ │
│  │ [Start]   │ │ [■ Buy ■] │ │ [Contact] │ │  one solid button, the rest outline
│  └───────────┘ └───────────┘ └───────────┘ │
└────────────────────────────────────────────┘
```

## How to use this skill

1. **Read this file first.** Then read only the component docs you need from `components/` (index below). Each one lists its classes, variants, rules and accessibility notes.
2. **Bring in the styles.**
   - **A React or vanilla project you can run commands in:** `npx stuffcss@latest init --theme minimalism --yes`. It writes the stylesheet, imports it before the project's own CSS and adds this skill to `.claude/skills/` and `.agents/skills/`. Skip this if the project already has it (see the note at the top, if any).
   - **Plain HTML or any framework (React, Vue, Svelte, Astro…):** copy `minimalism.css` into the project and load it once, globally. It is plain CSS in cascade layers (`@layer stuff.*`), so the project's own CSS always wins without `!important`.
   - **Tailwind CSS v4:** add the `@theme` block from [Tailwind](#tailwind) below, then follow the same rules with utilities. You may still load `minimalism.css` for the component classes.
   - **Anything else (CSS-in-JS, native, design tools):** copy the token values and follow the rules.
3. **Build with the documented classes only.** Do not invent class names. When something is missing, compose it from tokens and the principles below.
4. **Run the checklist** at the end before you hand the work over.

If `minimalism.css` is not next to this file, fetch it from `https://stuffcss.com/raw/minimalism/minimalism.css`.

## Principles

1. **Content first.** Every element must earn its place. If removing it loses nothing, remove it. Prefer fewer, larger elements over many small ones.
2. **Monochrome by default.** Ink (`--fg`) on paper (`--bg`), with two greys for secondary text. Status colors (`--danger`, `--success`, `--warning`, `--info`) only mark state: a dot, an icon, a title. Never fill large areas with color, never use gradients.
3. **Hairlines, not shadows.** Separate things with 1px `--border` lines or whitespace. Shadows are reserved for floating layers (modals, popovers) and stay soft.
4. **Whitespace is the layout.** Use the 4px spacing scale. Be generous between sections (`--space-16` to `--space-24`) and tight inside components. Align everything to one left edge.
5. **Type carries the hierarchy.** Size and weight, not color or boxes, tell the reader what matters. Weights 400, 500 and 600 only. Headings use tight tracking. Keep body text to a 65ch measure.
6. **One primary action per view.** Only one solid `.btn` per screen or section. Everything else is `.btn-secondary`, `.btn-ghost` or a link.
7. **Quiet motion.** 150ms, color and opacity only. Nothing bounces, slides in from afar or loops (except loading).
8. **Honest controls.** Native elements first (`<button>`, `<dialog>`, `<details>`, `<input>`), always with a visible focus ring.

## Tokens

All tokens live in `:root` in `minimalism.css`. Colors use `light-dark()`, so dark mode works with no extra code: it follows the OS, and `data-theme="light"` or `data-theme="dark"` on `<html>` (or any element) forces one.

| Group | Tokens |
| --- | --- |
| Surface | `--bg` `--bg-subtle` `--bg-muted` |
| Text | `--fg` (primary) `--fg-muted` (secondary) `--fg-subtle` (hints, meta) |
| Lines | `--border` (dividers, cards) `--border-strong` (inputs, outline buttons) `--ring` (focus) |
| Action | `--primary` `--primary-fg` `--primary-hover` |
| Status | `--danger` `--success` `--warning` `--info` |
| Type | `--text-xs` 12 · `--text-sm` 14 · `--text-base` 16 · `--text-lg` 18 · `--text-xl` 20 · `--text-2xl` 24 · `--text-3xl` 30 · `--text-4xl` 36 · `--text-5xl` 48 |
| Space | `--space-1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 20 · `6` 24 · `8` 32 · `10` 40 · `12` 48 · `16` 64 · `24` 96 |
| Shape | `--radius-sm` 4 · `--radius` 6 · `--radius-lg` 10 · `--radius-full` |
| Motion | `--duration` 150ms · `--ease` |

To brand it, override `--primary`, `--primary-fg` and `--primary-hover` with one color. Change nothing else.

## Components

| Component | File | Use for |
| --- | --- | --- |
| Typography | `components/typography.md` | Headings, lead, eyebrow, links, code, prose |
| Layout | `components/layout.md` | Container, section, stack, row, grid |
| Button | `components/button.md` | Actions and links that look like actions |
| Input | `components/input.md` | Text fields, textarea, select, labels, errors |
| Checkbox | `components/checkbox.md` | Checkbox, radio group, switch |
| Card | `components/card.md` | Grouping related content |
| Badge | `components/badge.md` | Status and short labels |
| Avatar | `components/avatar.md` | People and teams |
| Table | `components/table.md` | Comparable rows of data |
| Alert | `components/alert.md` | Inline messages |
| Progress | `components/progress.md` | Task progress, loading |
| Navbar | `components/navbar.md` | Top site navigation |
| Tabs | `components/tabs.md` | Switching views in place |
| Breadcrumb | `components/breadcrumb.md` | Location in a hierarchy |
| Pagination | `components/pagination.md` | Paged lists |
| Accordion | `components/accordion.md` | FAQs, collapsible sections |
| Modal | `components/modal.md` | Focused tasks and confirmations |

Two full pages built with the theme are in `examples/`: `landing.html` (a product landing page; its hero sits on a monochrome photo, `hero-light.webp` and `hero-dark.webp`) and `app.html` (a dashboard).

## Page recipes

- **Marketing page:** `.navbar` → hero (`.eyebrow`, `h1.display`, `.lead`, one `.btn` + one `.btn-secondary`) in a `.section` → feature `.grid` of plain text blocks (no cards needed) → pricing cards → footer as one `.row.between` of `.subtle .text-sm` text.
- **App screen:** `.navbar` → `.container` → page header (`h1` + `.muted` line, actions on the right in a `.row.between`) → content in `.card`s or a `.table`.
- **Form:** `.container-narrow`, one column, `.stack.gap-lg` of `.field`s, submit button at the bottom left aligned with the fields.
- **Settings:** sections divided by `hr` or `.divider`, each a two-column `.grid` (`--min: 14rem`) with the label and help text on the left and controls on the right.

## Tailwind

```css
@import "tailwindcss";

@theme {
  --color-bg: light-dark(#ffffff, #0a0a0a);
  --color-bg-subtle: light-dark(#fafafa, #111111);
  --color-bg-muted: light-dark(#f4f4f4, #1c1c1c);
  --color-fg: light-dark(#0a0a0a, #fafafa);
  --color-fg-muted: light-dark(#525252, #a3a3a3);
  --color-fg-subtle: light-dark(#737373, #8a8a8a);
  --color-border: light-dark(#e8e8e8, #232323);
  --color-border-strong: light-dark(#d4d4d4, #3a3a3a);
  --color-primary: light-dark(#0a0a0a, #fafafa);
  --color-primary-fg: light-dark(#fafafa, #0a0a0a);
  --color-danger: light-dark(#b42318, #f97066);
  --color-success: light-dark(#067647, #47cd89);
  --color-warning: light-dark(#b54708, #fdb022);
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 10px;
}

:root { color-scheme: light dark; }
[data-theme="dark"] { color-scheme: dark; }
[data-theme="light"] { color-scheme: light; }
```

Then, for example: primary button `h-10 px-4 rounded-md bg-primary text-primary-fg text-sm font-medium`; card `p-6 rounded-lg border border-border`; muted text `text-fg-muted`. Never use Tailwind's default palette (`blue-500`, `gray-200`…) or `shadow-*` outside overlays.

## Copy

- Sentence case everywhere: "Create project", not "Create Project".
- Short labels that name the outcome: "Save changes", "Delete project". Not "Submit", "OK" or "Click here".
- No exclamation marks, no emoji, no all-caps except `.eyebrow`.

## Don't

- Don't add drop shadows to cards, buttons or inputs.
- Don't use more than one solid button in a view, or color a button that isn't primary or destructive.
- Don't use colored backgrounds for sections. Use `--bg-subtle` at most, and rarely.
- Don't center long text. Center only short hero lines, if anything.
- Don't use icons as decoration. An icon must help someone scan or act.
- Don't nest cards inside cards. Use a divider or spacing instead.
- Don't use font weights above 600 or more than three text sizes in one component.

## Checklist

- [ ] Only documented classes and tokens are used, no hardcoded hex colors.
- [ ] At most one solid primary button per view or section.
- [ ] No shadows except on modals and popovers.
- [ ] Spacing comes from the scale; sections breathe (64–96px apart).
- [ ] Text contrast is at least 4.5:1; every interactive element shows a focus ring.
- [ ] Every input has a `<label>`; errors use `aria-invalid` and `aria-describedby`.
- [ ] It looks right in dark mode (toggle `data-theme="dark"` on `<html>`).
- [ ] It works at 360px wide: nothing overflows, tables scroll inside `.table-wrap`.
