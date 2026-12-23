# stuffcss

Add a [Stuff](https://stuffcss.com) UI theme to a React or vanilla project in one command: the stylesheet, its import, and the agent skill that teaches your AI coding agent to use it.

```bash
npx stuffcss@latest init
```

```
◇ Select a project type  React
◇ Select a theme  Minimalism
◇ Stylesheet path  src/stuff.css
◇ Add the agent skill for  All agents

✔ Wrote src/stuff.css · Minimalism 1.0.0
✔ Imported it in src/main.tsx
✔ Added the agent skill to .claude/skills/minimalism/
✔ Added the agent skill to .agents/skills/minimalism/
```

Then ask your agent: *"Build a settings page with the minimalism skill."*

## No project yet?

```bash
npx stuffcss@latest create my-app
```

Creates `my-app/` with the theme already in, through the official [create-vite](https://vite.dev/guide/#scaffolding-your-first-vite-project): **React** (Vite + React + TypeScript) or **vanilla JS** (Vite + JavaScript, no framework). Vite's demo page and its CSS are replaced with a starter page built from the theme's classes, the CLI asks whether to install the dependencies (with npm or bun, plus pnpm and yarn if you have them) or leave that to you, and the skill is added for your agent. Then `cd my-app && npm run dev`.

`init` in an empty folder offers the same thing. Both need Node.js 20.19+ or 22.12+ (Vite's requirement); the package manager you run it through (`bunx stuffcss create`, `pnpm dlx stuffcss create`) is the default choice.

## What it does

| Project | Stylesheet | Loaded from |
| --- | --- | --- |
| Next.js, App Router | `app/stuff.css` | `app/layout.tsx` |
| Next.js, Pages Router | `styles/stuff.css` | `pages/_app.tsx` |
| Vite + React | `src/stuff.css` | `src/main.tsx` |
| Create React App | `src/stuff.css` | `src/index.js` |
| React Router / Remix | `app/stuff.css` | `app/root.tsx` |
| Vite, vanilla JS | `src/stuff.css` | `src/main.js` |
| Plain HTML | `css/stuff.css` | a `<link>` in `index.html` |

- The project type is read from `package.json`; you can override it, and the stylesheet path.
- The import (or `<link>`) goes **before** your other CSS. Themes live in `@layer stuff.*`, so your own CSS and Tailwind utilities still win.
- The agent skill is copied to `.claude/skills/<theme>/` (Claude Code) and `.agents/skills/<theme>/` (Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, Windsurf and others that read the shared folder). Pick one with `--agent`. Each copy has a note at the top that says where the stylesheet is, so the agent doesn't add it twice.
- Running it again updates the theme. Running it with another theme switches the stylesheet in place: every theme shares the same class names, so your markup keeps working.
- Nothing is overwritten without asking. A file at the stylesheet path that isn't a Stuff theme needs `--force`.

## Options

```
npx stuffcss init [theme]      Add a theme to this project
npx stuffcss create [folder]   Start a new project with a theme: React or vanilla JS (Vite)
npx stuffcss list              Show the themes

-t, --theme <name>             minimalism, maximalism
-f, --framework <name>         react or vanilla (detected from package.json)
    --css <path>               Where to write the stylesheet
    --no-skill                 Don't add the agent skill
-a, --agent <names>            claude, codex, cursor, copilot, gemini, opencode,
                               windsurf or all (default all; separate with commas)
    --skill-dir <dir>          Use this agent skills folder instead
    --pm <name>                create: install with npm, bun, pnpm or yarn
    --no-install               create: don't install dependencies
    --js                       create: JavaScript instead of TypeScript (React)
-y, --yes                      No questions: take the defaults
    --force                    Overwrite a stylesheet that isn't a Stuff theme
    --dry-run                  Show what would change, change nothing
    --cwd <dir>                Run in another folder
```

Without a terminal (CI, or an agent running it), pass `--theme`; everything else falls back to the defaults.

```bash
npx stuffcss@latest init maximalism --framework react --yes
npx stuffcss@latest create my-app --theme maximalism --yes
npx stuffcss@latest create my-app --theme minimalism --pm bun --yes
npx stuffcss@latest init minimalism --agent codex --yes
```

## Prefer a dependency?

The package also ships each theme's stylesheet, so you can import it and update it with npm instead of keeping a copy:

```bash
npm install stuffcss
```

```js
import "stuffcss/minimalism.css";
```

## License

MIT © fajarspace
