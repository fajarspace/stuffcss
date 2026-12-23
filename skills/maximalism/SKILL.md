---
name: maximalism
description: Builds web interfaces in a maximalist style - five loud colors on warm paper, thick ink outlines, hard offset shadows, huge condensed headlines mixed with italic serif, stickers, starbursts, marquees and patterns. Ships design tokens, a drop-in stylesheet and a doc for every component. Use when the user asks for a maximalist, bold, loud, playful, colorful, vibrant, funky, Y2K, zine, poster-like or "more is more" UI, or names the Stuff maximalism theme.
license: MIT
metadata:
  title: Maximalism
  tagline: Saturated color, oversized type and thick outlines.
  version: 1.0.0
  swatches: bg pink yellow blue orange green fg
---

# Maximalism

```
┌────────────────────────────────────────────────┐
│ ACME!   (Projects) Usage  Team        [ Sign in ]│  thick 3px rule under the bar
├════════════════════════════════════════════════┤
│ ✦ NEW DROP ✦ FREE SHIPPING ✦ NEW DROP ✦ FREE … │  marquee band, pink
├════════════════════════════════════════════════┤
│  ╭──────────╮                        ✸✸✸✸      │
│  │ BILLING  │  sticker, tilted     ✸ 40%  ✸    │  starburst
│  ╰──────────╯                        ✸✸✸✸      │
│  PLANS THAT                                     │  display: 800, condensed, huge
│  grow with you          ← italic serif <em>     │
│                                                 │
│  ┏━━━━━━━━━┓▌ ┏━━━━━━━━━┓▌ ┏━━━━━━━━━┓▌          │  ink outlines + hard shadows
│  ┃ yellow  ┃▌ ┃  pink   ┃▌ ┃  blue   ┃▌          │  color-blocked cards
│  ┗━━━━━━━━━┛▌ ┗━━━━━━━━━┛▌ ┗━━━━━━━━━┛▌          │
└────────────────────────────────────────────────┘
```

## How to use this skill

1. **Read this file first.** Then read only the component docs you need from `components/` (index below). Each one lists its classes, variants, rules and accessibility notes.
2. **Bring in the styles.**
   - **A React or vanilla project you can run commands in:** `npx stuffcss@latest init --theme maximalism --yes`. It writes the stylesheet, imports it before the project's own CSS and adds this skill to `.claude/skills/` and `.agents/skills/`. Skip this if the project already has it (see the note at the top, if any).
   - **Plain HTML or any framework (React, Vue, Svelte, Astro…):** copy `maximalism.css` into the project and load it once, globally. It is plain CSS in cascade layers (`@layer stuff.*`), so the project's own CSS always wins without `!important`.
   - **Fonts:** the first rule of the stylesheet imports Bricolage Grotesque, Instrument Serif and Space Mono from Google Fonts; keep it first. To self-host them (for example with `next/font/google`), load the same three families and delete that `@import`.
   - **Tailwind CSS v4:** add the `@theme` block from [Tailwind](#tailwind) below, then follow the same rules with utilities. You may still load `maximalism.css` for the component and decoration classes.
3. **Build with the documented classes only.** Do not invent class names. The base classes (`.btn`, `.card`, `.input`, `.navbar`…) are the same in every Stuff theme; maximalism adds color fills, patterns and decorations.
4. **Run the checklist** at the end before you hand the work over.

If `maximalism.css` is not next to this file, fetch it from `https://stuffcss.com/raw/maximalism/maximalism.css`.

## Principles

1. **More is more, with a system.** Every loud thing comes from the tokens: five pops (`--pink`, `--yellow`, `--blue`, `--orange`, `--green`), ink, paper, two typefaces and a mono. Loud, never random.
2. **Color-block what matters.** Give sections, cards and stats full fills with `.bg-pink`, `.bg-yellow` and friends. Neighbours never share a color. A fill sets its own readable text color, so don't override it.
3. **Thick ink, hard shadows.** 2px ink outlines on everything interactive, offset shadows with zero blur. Things should look like stickers you could peel off.
4. **Type is the hero.** Huge condensed display headlines (800 weight, tight), one or two words set in italic serif with `<em>`, mono for labels. Make the jumps dramatic: an 8rem headline above 17px body text.
5. **Break the grid a little.** Tilt a sticker, put a starburst on a price, run one marquee band between sections. One or two breaks per screen, never on every element.
6. **Pattern as texture.** Dots, stripes, grid and checker fill large surfaces behind headings and cards, never behind running text.
7. **Playful motion.** Bouncy easing, lift on hover, press on click. Marquees pause on hover and stop for reduced motion.
8. **Loud, not confusing.** Text contrast of 4.5:1 or better, visible focus rings, native elements, and one clear primary action (pink) per section.

## Tokens

All tokens live in `:root` in `maximalism.css`. Colors use `light-dark()`: light mode is warm paper, dark mode is deep aubergine with brighter pops. It follows the OS, and `data-theme="light"` or `data-theme="dark"` on `<html>` forces one. Token names match every Stuff theme, so components port across themes.

| Group | Tokens |
| --- | --- |
| Surface | `--bg` (paper) `--bg-subtle` `--bg-muted` |
| Text | `--fg` (ink) `--fg-muted` `--fg-subtle` |
| Lines | `--line` (outlines) `--border` (inner dividers) `--ring` (focus) `--shadow-color` |
| Pops | `--pink` `--yellow` `--blue` `--orange` `--green`, plus fixed `--ink` and `--paper` |
| Action | `--primary` (pink) `--primary-fg` `--primary-hover` |
| Status | `--danger` `--success` `--warning` `--info` |
| Type | `--font-display` `--font-sans` (Bricolage Grotesque) · `--font-serif` (Instrument Serif) · `--font-mono` (Space Mono) |
| Size | `--text-xs` 13 · `--text-sm` 15 · `--text-base` 17 · `--text-lg` 22 · `--text-xl` 28 · `--text-2xl` 36 · `--text-3xl` 48 · `--text-4xl` 64 · `--text-5xl` 88 |
| Space | `--space-1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 20 · `6` 24 · `8` 32 · `10` 40 · `12` 48 · `16` 64 · `24` 96 |
| Shape | `--radius-sm` 8 · `--radius` 14 · `--radius-lg` 24 · `--radius-full` · `--border-width` 2 · `--shadow-offset` 4 · `--shadow-offset-lg` 7 |
| Motion | `--duration` 180ms · `--ease` (bouncy) · `--ease-out` |

To rebrand, change the five pops and keep them saturated. Change `--primary` only to another pop.

## Components

| Component | File | Use for |
| --- | --- | --- |
| Typography | `components/typography.md` | Display, serif accents, highlight, outline text, prose |
| Color | `components/color.md` | `.bg-*` fills and `.shadow-*` colored shadows |
| Layout | `components/layout.md` | Container, section, stack, row, grid |
| Button | `components/button.md` | Actions and links that look like actions |
| Input | `components/input.md` | Text fields, textarea, select, labels, errors |
| Checkbox | `components/checkbox.md` | Checkbox, radio group, switch |
| Card | `components/card.md` | Grouping content, color-blocked panels |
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
| Decoration | `components/decoration.md` | Sticker, starburst, marquee, patterns, tilt |

Two full pages built with the theme are in `examples/`: `landing.html` (a product landing page with a hero) and `app.html` (a dashboard). They use the same markup as the minimalism examples, plus fills and decorations.

## Page recipes

- **Marketing page:** `.navbar` → hero in a `.section`: a tilted `.sticker`, `h1.display` with one `<em>` word, `.lead`, one `.btn` + one `.btn-secondary`, a `.burst` near the offer → one `.marquee` band → features as a `.grid` of `.card`s, each a different `.bg-*` → pricing `.card`s with the featured one `.bg-pink` and a `.burst` → closing call to action in a `.section.bg-blue.pattern-dots` → footer on `.bg-ink`.
- **App screen:** `.navbar` → `.container` → page header (`h1` with an `<em>` word, actions on the right in a `.row.between`) → stat `.card`s in three different fills → a `.table-wrap` → settings in plain `.card`s.
- **Form:** one `.card` in a `.container-narrow`, `.stack.gap-lg` of `.field`s, a full-width primary `.btn` at the end. Put a `.sticker` on the card's top edge, if anything.
- **Empty or success state:** a `.burst` or big `h2.display`, one sentence, one button, on a `.pattern-dots` surface.

## Tailwind

```css
@import "tailwindcss";

@theme {
  --color-bg: light-dark(#fff4e0, #170f22);
  --color-bg-subtle: light-dark(#ffecc9, #211633);
  --color-bg-muted: light-dark(#ffe0a8, #2e2045);
  --color-fg: light-dark(#1a1423, #fff4e0);
  --color-fg-muted: light-dark(#4b3d5c, #e6d6f5);
  --color-line: light-dark(#1a1423, #fff4e0);
  --color-ink: #1a1423;
  --color-paper: #fff4e0;
  --color-pink: light-dark(#ff4fa3, #ff6bb5);
  --color-yellow: light-dark(#ffd400, #ffdf3d);
  --color-blue: light-dark(#2f5bff, #6b87ff);
  --color-orange: light-dark(#ff6a2b, #ff8650);
  --color-green: light-dark(#14c47c, #39dc97);
  --color-danger: light-dark(#d4002a, #ff5c7a);
  --font-display: "Bricolage Grotesque", "Arial Black", sans-serif;
  --font-serif: "Instrument Serif", Georgia, serif;
  --font-mono: "Space Mono", ui-monospace, monospace;
  --radius-md: 14px;
  --radius-xl: 24px;
  --shadow-hard: 4px 4px 0 var(--color-line);
  --shadow-hard-lg: 7px 7px 0 var(--color-line);
}

:root { color-scheme: light dark; }
[data-theme="dark"] { color-scheme: dark; }
[data-theme="light"] { color-scheme: light; }
```

Then, for example: primary button `h-12 px-6 rounded-full border-2 border-line bg-pink text-ink font-display font-bold shadow-hard hover:-translate-0.5`; card `p-6 rounded-xl border-2 border-line bg-yellow text-ink shadow-hard-lg`; headline `font-display font-extrabold tracking-tighter` with an `<em class="font-serif italic font-normal">`. Never use Tailwind's default palette or blurred `shadow-*` utilities.

## Copy

- Punchy and confident. Short headlines, verbs first: "Ship it", "Start free".
- Sentence case for body and buttons; ALL CAPS only in stickers, badges, bursts and marquees.
- One exclamation mark per screen at most. No emoji: use stickers, bursts and glyphs like ✦ instead.

## Don't

- Don't use colors outside the tokens, pastel tints or gradients between pops.
- Don't use soft blurred shadows or thin grey borders. Outlines are ink, shadows are hard.
- Don't put two identical fills next to each other.
- Don't tilt body text, inputs or tables. Tilt only stickers, bursts and the odd card.
- Don't put patterns behind paragraphs, or run more than one marquee per page.
- Don't override the text color inside a `.bg-*` fill.
- Don't use more than one `.btn` (pink) per section.

## Checklist

- [ ] Only documented classes and tokens are used, no hardcoded hex colors.
- [ ] At least three of the five pops appear on a full page, and no two neighbours share one.
- [ ] Headlines use the display face; at least one has an italic serif `<em>`.
- [ ] One solid primary button per section.
- [ ] Text contrast is at least 4.5:1, including text on fills; every interactive element shows a focus ring.
- [ ] Every input has a `<label>`; errors use `aria-invalid` and `aria-describedby`.
- [ ] It looks right in dark mode (toggle `data-theme="dark"` on `<html>`).
- [ ] Marquees and bounces stop with `prefers-reduced-motion`.
- [ ] It works at 360px wide: nothing overflows, tables scroll inside `.table-wrap`.
