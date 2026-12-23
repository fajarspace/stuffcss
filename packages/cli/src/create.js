// `stuffcss create`: a new project with the theme already in. React goes through the official create-vite;
// vanilla is one index.html. Either way the starter page is built from the theme's own classes.
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, delimiter, join } from "node:path";

const SITE = "https://stuffcss.com";

export const PACKAGE_MANAGERS = ["npm", "bun", "pnpm", "yarn"];

/** Whether a command is on the PATH. */
export function hasCommand(name) {
  const names = process.platform === "win32" ? [`${name}.exe`, `${name}.cmd`, `${name}.bat`] : [name];
  return (process.env.PATH ?? "").split(delimiter).some((dir) => dir && names.some((file) => existsSync(join(dir, file))));
}

/** The package manager that ran us (npx, pnpm dlx, yarn dlx, bunx), so the new project uses the same one. */
export function packageManager() {
  const agent = process.env.npm_config_user_agent ?? "";
  return ["pnpm", "yarn", "bun"].find((name) => agent.startsWith(`${name}/`)) ?? "npm";
}

/** `npm run dev`, `pnpm dev`, … */
export const runScript = (pm, script) => (pm === "npm" ? `npm run ${script}` : `${pm} ${script}`);

/**
 * The create-vite call for a folder and template, without prompts and without starting a dev server.
 * @returns {[string, string[]]}
 */
export function createViteCommand(pm, dir, template) {
  const options = ["--template", template, "--no-interactive", "--no-immediate"];
  if (pm === "npm") return ["npm", ["create", "--yes", "vite@latest", dir, "--", ...options]];
  return [pm, ["create", "vite", dir, ...options]];
}

/** True when a folder is missing or holds nothing but version-control and OS leftovers. */
export function isEmptyDir(dir) {
  if (!existsSync(dir)) return true;
  return readdirSync(dir).every((name) => name === ".git" || name === ".DS_Store" || name === "Thumbs.db");
}

/** Vite 7+ needs Node 20.19 or 22.12 and later. */
export function nodeSupportsVite(version = process.versions.node) {
  const [major, minor] = version.split(".").map(Number);
  return major > 22 || (major === 22 && minor >= 12) || (major === 20 && minor >= 19);
}

/**
 * Runs a command. Quiet runs keep the output and return it, for an error message.
 * @returns {Promise<{ code: number, output: string }>}
 */
export function run(command, args, { cwd, quiet = false }) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd,
      env: process.env,
      shell: process.platform === "win32",
      stdio: quiet ? ["ignore", "pipe", "pipe"] : "inherit",
    });
    let output = "";
    child.stdout?.on("data", (chunk) => (output += chunk));
    child.stderr?.on("data", (chunk) => (output += chunk));
    child.on("error", (error) => resolve({ code: 1, output: `${output}${error.message}\n` }));
    child.on("close", (code) => resolve({ code: code ?? 1, output }));
  });
}

/**
 * The starter page: a navbar, a short hero and three cards, all theme classes.
 * @param {{ name: string, theme: { slug: string, title: string }, react: boolean, appFile?: string }} options
 */
function starterMarkup({ name, theme, react, appFile }) {
  const cls = react ? "className" : "class";
  const docs = `${SITE}/themes/${theme.slug}`;
  const code = (text) => `<code>${text}</code>`;
  const where = react
    ? `${code("src/stuff.css")}, imported in ${code(`src/main.${appFile?.endsWith(".jsx") ? "jsx" : "tsx"}`)} before your own CSS.`
    : `${code("css/stuff.css")}, linked in ${code("index.html")} before your own CSS.`;
  const edit = react ? code(appFile ?? "src/App.tsx") : code("index.html");
  const button = react
    ? `<button ${cls}="btn" type="button" onClick={() => setCount((value) => value + 1)}>
              Clicked {count} {count === 1 ? "time" : "times"}
            </button>`
    : `<a ${cls}="btn" href="${docs}">Browse components</a>`;
  const secondary = react
    ? `<a ${cls}="btn btn-secondary" href="${docs}">Browse components</a>`
    : `<a ${cls}="btn btn-secondary" href="${SITE}">About stuffcss</a>`;

  return `<header ${cls}="navbar navbar-contained">
        <a ${cls}="navbar-brand" href="/">${name}</a>
        <nav aria-label="Main">
          <ul ${cls}="navbar-links">
            <li><a href="/" aria-current="page">Home</a></li>
            <li><a href="${docs}">Components</a></li>
          </ul>
        </nav>
        <div ${cls}="navbar-actions">
          <span ${cls}="badge">${theme.title}</span>
        </div>
      </header>

      <main ${cls}="container section stack gap-xl">
        <div ${cls}="stack gap-md">
          <p ${cls}="eyebrow">${react ? "Vite + React" : "HTML"} + ${theme.title}</p>
          <h1 ${cls}="display">Your project is ready.</h1>
          <p ${cls}="lead">
            Edit ${edit}, or ask your agent to build a page with the ${theme.slug} skill.
          </p>
          <div ${cls}="row gap-sm">
            ${button}
            ${secondary}
          </div>
        </div>

        <div ${cls}="grid">
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Stylesheet</h2>
              <p ${cls}="card-description">${where}</p>
            </div>
          </article>
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Agent skill</h2>
              <p ${cls}="card-description">
                The ${code(theme.slug)} skill documents the theme's components for your agent.
              </p>
            </div>
          </article>
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Switch themes</h2>
              <p ${cls}="card-description">Run ${code("npx stuffcss init")} and choose another theme. The markup stays the same.</p>
            </div>
          </article>
        </div>
      </main>`;
}

/**
 * Swaps create-vite's demo page for a themed starter. Its index.css and App.css restyle the page (and define
 * --bg and --border, which are theme tokens), so they go, with the demo's images.
 * @param {string} dir
 * @param {{ slug: string, title: string }} theme
 */
export function replaceViteStarter(dir, theme) {
  const ts = existsSync(join(dir, "src/App.tsx"));
  const appFile = ts ? "src/App.tsx" : "src/App.jsx";
  const name = basename(dir);
  const app = `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      ${starterMarkup({ name, theme, react: true, appFile })}
    </>
  );
}
`;
  writeFileSync(join(dir, appFile), app);
  writeFileSync(join(dir, "src/index.css"), `/* Your own styles. The theme is in stuff.css, which loads first, so rules here win. */\n`);
  rmSync(join(dir, "src/App.css"), { force: true });
  rmSync(join(dir, "src/assets"), { recursive: true, force: true });

  const html = join(dir, "index.html");
  if (existsSync(html)) writeFileSync(html, readFileSync(html, "utf8").replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`));
  return appFile;
}

/**
 * A plain page for vanilla projects. `init` links the stylesheet into it afterwards.
 * @param {string} dir
 * @param {{ slug: string, title: string }} theme
 */
export function writeHtmlStarter(dir, theme) {
  const name = basename(dir);
  writeFileSync(
    join(dir, "index.html"),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${name}</title>
  </head>
  <body>
    ${starterMarkup({ name, theme, react: false }).replace(/\n      /g, "\n    ")}
  </body>
</html>
`,
  );
}
