<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.png">
    <img src="brand/logo.png" alt="stuffcss" width="295">
  </picture>
</h1>

**UI themes packaged as agent skills.** Each theme gives an AI coding agent (Claude Code, Codex, Cursor and others) the principles, design tokens, a drop-in stylesheet and a doc for every component, so the interfaces it builds look designed, not generated.

Docs and live previews: **[stuffcss.com](https://stuffcss.com)**

| Theme | Look | Components |
| --- | --- | --- |
| [`minimalism`](skills/minimalism/SKILL.md) | Monochrome palette, hairline borders and generous whitespace. | 17 |
| [`maximalism`](skills/maximalism/SKILL.md) | Saturated color, oversized type and thick outlines. | 19 |

Every theme uses the same base class names (`.btn`, `.card`, `.input`, `.navbar`…) and token names (`--bg`, `--fg`, `--primary`…), so a page built with one theme switches to another by swapping the stylesheet. Themes add their own extras on top, like maximalism's color fills and stickers.

More themes are on the way.

## Install

**Into a project** (React or vanilla). Pick a theme; the CLI writes the stylesheet, imports it before your own CSS and adds the agent skill to `.claude/skills/` (Claude Code) and `.agents/skills/` (Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, Windsurf). Use `--agent` to add only one:

```bash
npx stuffcss@latest init
```

It detects Next.js, Vite, Create React App and React Router, or links the stylesheet from `index.html` in a plain HTML project. See [packages/cli](packages/cli/README.md) for every option.

**No project yet?** `create` starts one with the theme already in: a React app through Vite (or a plain HTML page), with a starter page, the dependencies and the skill.

```bash
npx stuffcss@latest create my-app
```

**Copy one theme by hand** into the skills folder your agent reads: `.claude/skills/` for Claude Code, `.agents/skills/` for the others. In a project it works there only; in your home folder, everywhere:

```bash
git clone --depth 1 https://github.com/fajarspace/stuff-css
mkdir -p ~/.claude/skills ~/.agents/skills
cp -r stuff-css/skills/minimalism ~/.claude/skills/   # Claude Code
cp -r stuff-css/skills/minimalism ~/.agents/skills/   # Codex, Cursor, Copilot, Gemini CLI…
```

**No install:** point any agent at the raw file.

```
Follow https://stuffcss.com/raw/minimalism/SKILL.md and build a pricing page with three plans.
```

Then ask in plain words: *"Build a settings page, minimalism theme."* or *"Make the landing page maximalist."*

## What's in a theme

```
skills/minimalism/
├── SKILL.md            when to use it, principles, tokens, rules, checklist
├── minimalism.css      tokens + every component, in cascade layers, no build step
├── components/         one doc per component: usage, variants, classes, rules, a11y
│   ├── button.md
│   └── …
└── examples/          full pages built with the theme: landing.html, app.html
```

- **`SKILL.md`** is what the agent reads first. Its `description` tells the agent when to use the theme.
- **`minimalism.css`** works in any stack. It uses `@layer stuff.*`, so your own CSS always wins, and `light-dark()` tokens, so dark mode works with no extra code (`data-theme="dark"` forces it).
- **`components/*.md`** are loaded only when needed. Each ```` ```html preview ```` block is rendered live on the docs site.

The docs site reads these files directly, so the docs and the agent never disagree.

## Develop

Next.js 16 (App Router, Turbopack), React 19, TypeScript.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static build of every page
npm run lint
npm run typecheck
npm run cli -- init --cwd ../my-app   # the CLI, straight from the repo
./publish minor --dry-run   # release the CLI to npm (see below)
```

| Path | What |
| --- | --- |
| `skills/` | The themes. The only content in the repo. |
| `src/lib/skills.ts` | Reads themes, components, the stylesheet and its tokens. |
| `src/lib/markdown.ts` | Markdown to HTML, code blocks and live previews. |
| `src/app/themes/[theme]/…` | Theme overview, `SKILL.md` page, component pages. |
| `src/app/raw/[...path]` | Serves skill files as-is at `/raw/<theme>/<file>`. |
| `src/styles/` | Styles for the site itself (not the themes). |
| `packages/cli/` | The `stuffcss` CLI on npm. It bundles `skills/` when packed. |
| `brand/` | Logo: the mark as SVG (ink, white, color) and wordmark lockups as PNG. |
| `publish` | Releases the CLI in one run: npm, commit, tag, push. Wraps `scripts/publish.sh`. |

To add a theme, see [AGENTS.md](AGENTS.md).

### Publish the CLI

```bash
./publish minor              # 2.0.1 → 2.0.2
./publish mayor              # 2.0.1 → 2.1.0
./publish 3.0.0              # an exact version
./publish minor --dry-run    # every step, nothing published or changed
```

One run does the whole release: it bumps the version, checks the code, packs the package and tries that tarball on its own, asks once, publishes it to npm, then commits **every** change in the repo, tags `stuffcss@<version>` and pushes. If it fails or you stop it before npm has the package, the version goes back and git is untouched. Log in first with `npm login`.

The names are one step below npm's: `minor` here is npm's `patch`, and `mayor` is npm's `minor`. To publish without touching git, or with npm's own names, use `scripts/publish.sh` (see `--help`).

## License

MIT © fajarspace
