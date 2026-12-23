# Working on Stuff

Stuff is a library of UI themes, each packaged as an Agent Skill in `skills/<theme>/`. The Next.js site in `src/` has no content of its own: it renders whatever is in `skills/`. Adding a theme means adding a folder; no site code changes.

## Commands

```bash
npm run dev        # docs site on :3000
npm run build      # must pass: every page is prerendered
npm run lint
npm run typecheck
npm run cli -- init --cwd <dir> --dry-run   # the stuffcss CLI, run from the repo.
```

## Theme contract

Themes share one API so a page can switch themes by swapping the stylesheet:

- **Base classes, same names in every theme:** typography (`.display` `.lead` `.eyebrow` `.muted` `.subtle` `.text-sm` `.text-xs` `.mono` `.prose`), layout (`.container` `.container-narrow` `.section` `.stack` `.row` `.between` `.end` `.grid` `.gap-*`), `.btn` (+ `-secondary` `-ghost` `-link` `-danger` `-sm` `-lg` `-icon` `-block`), `.field` `.label` `.input` `.input-sm` `.hint` `.error`, `.check` `.switch` `fieldset.choices`, `.card` (+ `-header` `-title` `-description` `-footer` `-muted` `-link`), `.badge` (+ `-solid` `-muted` `-success` `-warning` `-danger` `-info`), `.avatar` (+ `-sm` `-lg` `-group`), `.table-wrap` `.table` `.num`, `.alert` (+ `-title` and status variants), `.progress`, `.navbar` (+ `-contained` `-brand` `-links` `-actions`), `.tabs` `.tab` `.tab-panel`, `.breadcrumb`, `.pagination`, `.accordion`, `.modal` (+ `-title` `-actions`), `.sr-only`.
- **Base tokens, same names in every theme:** `--bg` `--bg-subtle` `--bg-muted` `--fg` `--fg-muted` `--fg-subtle` `--border` `--border-strong` `--ring` `--primary` `--primary-fg` `--primary-hover` `--danger` `--success` `--warning` `--info`, `--font-sans` `--font-mono`, `--text-xs`…`--text-5xl`, `--space-1`…`--space-24`, `--radius-sm` `--radius` `--radius-lg` `--radius-full`, `--control-h` `--container` `--measure` `--duration` `--ease`.
- A theme may add its own classes and tokens (maximalism adds `.bg-*`, `.sticker`, `.marquee`, `--pink`…). Document each in a component doc.

A theme is `skills/<slug>/` (`slug` is lowercase, digits and hyphens) with:

### `SKILL.md`

```yaml
---
name: <slug> # must equal the folder name
description: <what it builds>. <its look in one sentence>. Use when <the words a user would say>.
license: MIT
metadata:
  title: <Display name>
  tagline: <one short line for humans>
  version: 1.0.0
  swatches: bg pink yellow fg # optional: tokens for the color strip on theme cards
---
```

Body, in this order: an ASCII sketch of a typical screen, `## How to use this skill`, `## Principles` (the overview page renders this section by name), `## Tokens`, `## Components` (table linking `components/<x>.md`), `## Page recipes`, `## Tailwind`, `## Copy`, `## Don't`, `## Checklist`. Write for an agent: short, imperative, concrete.

### `<slug>.css`

- One file, plain CSS, no build step. Declare the layer order first (only a web-font `@import` may come before it): `@layer stuff.tokens, stuff.base, stuff.layout, stuff.components, stuff.utilities;`
- Split it into blocks with a comment on its own line: `/* @block <name> */`. Each block wraps its rules in its own `@layer …{}`, so any block can be copied alone. Required blocks: `tokens` and `base`.
- The component page for `components/<name>.md` shows the block with the same `<name>`.
- Colors are `--name: light-dark(<light>, <dark>);` (or a plain hex for fixed colors) in `:root`, plus `[data-theme="light"|"dark"] { color-scheme: … }`. The overview page builds its swatches, fonts (`--font-*`), type scale (`--text-*`), spacing (`--space-*`) and radius (`--radius*`) from these, so keep those prefixes.
- Web fonts: put the `@import` first in the `tokens` block, before the `@layer` order statement, and write commas in its URL as `%2C`. Next.js (Turbopack) silently drops a remote `@import` that comes later or has a literal comma. Give every `--font-*` stack system fallbacks.

### `components/<name>.md`

```yaml
---
title: Button
description: One sentence, shown under the title and on cards.
category: Actions # sidebar group; groups appear in order of their first member
order: 3 # position across the whole theme
---
```

Sections: `## Usage`, then variant sections, `## Classes` (table), `## Rules`, `## Accessibility`. Don't add an H1.

A code fence with the info string `html preview` renders live in an iframe that loads only the theme's stylesheet; add `height=320` when the content is taller than its layout (open dialogs, popovers). Other fences render as highlighted code. Link other docs as `./other.md`; the site rewrites the links.

### `examples/` (optional)

Full HTML pages that link `../<slug>.css`. Served at `/raw/<slug>/examples/<file>`. Pictures they use sit next to them as `.webp`; keep them small, the CLI package ships them.

## The CLI (`packages/cli`)

`npx stuffcss init` adds a theme to a React or vanilla project: it writes the stylesheet (`stuff.css`), imports it before the project's other CSS, and copies the skill to `.claude/skills/<theme>/` (Claude Code) and `.agents/skills/<theme>/` (the folder other agents share; `--agent` picks, the `AGENTS` map in `src/cli.js` lists the names) with a note on where the stylesheet lives. `npx stuffcss create <folder>` starts a new project first (React or vanilla JS, through the official create-vite), then runs the same steps. Plain Node ESM, no dependencies, no build step.

- It reads themes from `skills/`, so a new theme needs no CLI change. The published package carries a copy: `prepack` bundles `skills/` into `packages/cli/skills/` and `postpack` removes it (that folder is gitignored).
- `src/project.js` detects the setup (Next.js App/Pages Router, Vite, CRA, React Router, vanilla Vite, plain HTML) and edits the entry file or `index.html`. `src/ui.js` holds the prompts; every prompt has a flag, so `--yes` with `--theme` runs without a terminal.
- `src/create.js` runs create-vite without prompts (`--no-interactive --no-immediate`) and swaps its demo page for a starter built from the shared classes: Vite's `index.css` (`style.css` in vanilla) defines `--bg` and `--border`, which would override the theme's tokens. Keep the starter (`src/starter.js`) to base classes so it works in every theme; the site serves the same markup at `/starter/<theme>` for the hero's terminal demo.
- `src/art.js` prints a picture after `init` or `create` changed something, on a terminal only (never in dry runs, pipes or CI): `▀` cells in true color or 256 colors, characters under `NO_COLOR`. `src/art-data.js` is generated: change the picture with `node scripts/make-art.js <image.png> [--width 36]`.
- Try it on a scratch folder, never on this repo: `npm run cli -- init --cwd /tmp/app --theme minimalism --yes`, or `npm run cli -- create demo --cwd /tmp --theme minimalism --no-install --yes`. `--dry-run` changes nothing.
- `./publish minor|mayor|x.y.z [--dry-run]` is the one-run release: checks, npm publish, commit of every change, tag, push. Its names are the project's own: `minor` is npm's patch (2.0.1 → 2.0.2), `mayor` is npm's minor (2.0.1 → 2.1.0). The same rule applies: only with `--dry-run` unless the user asked to publish.
- It wraps `scripts/publish.sh [patch|minor|major|x.y.z] [--tag next] [--git] [--dry-run]` (npm's names; or `npm run release:cli -- …`). Never use a bare `npm publish`: the script packs once, tries that tarball outside the repo, publishes the same file, and won't move `latest` to a new major without asking. Never run it without `--dry-run` unless the user asked to publish. The version is independent of the themes' `metadata.version`.

## Checks before you finish

- `npm run build` passes and lists the new pages.
- Every preview renders in light and dark (toggle in the header).
- Class names in the docs exist in the stylesheet, and the stylesheet has no undocumented components.
- Every base class and token from the shared API above exists, and `examples/landing.html` and `examples/app.html` (if any) use the same markup as the other themes' examples. The landing page's live preview shows `examples/landing.html`.
- `npm run cli -- list` shows the new theme.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
