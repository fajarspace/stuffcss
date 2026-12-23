// `stuffcss create`: a new project with the theme already in, through the official create-vite: React, or
// vanilla JavaScript. Either way the starter page is built from the theme's own classes.
import { spawn } from "node:child_process";
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, delimiter, join } from "node:path";
import { starterMarkup } from "./starter.js";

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

/** The app file of a React starter: it is JSX, so the markup goes in as is. */
const reactApp = (markup) => `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      ${markup}
    </>
  );
}
`;

/** The main.js of a vanilla starter: it renders the markup into #app, then wires the counter button. */
const vanillaMain = (markup) => `import "./style.css";

document.querySelector("#app").innerHTML = \`
      ${markup.replace(/[\\`]|\$\{/g, "\\$&")}
\`;

const button = document.querySelector("#counter");
let count = 0;

button.addEventListener("click", () => {
  count += 1;
  button.textContent = \`Clicked \${count} \${count === 1 ? "time" : "times"}\`;
});
`;

/**
 * Swaps create-vite's demo page for a themed starter. Its stylesheets restyle the page (and define
 * --bg and --border, which are theme tokens), so they go, with the demo's images.
 * @param {string} dir
 * @param {{ slug: string, title: string }} theme
 * @param {boolean} react
 */
export function replaceViteStarter(dir, theme, react) {
  const appFile = !react ? "src/main.js" : existsSync(join(dir, "src/App.tsx")) ? "src/App.tsx" : "src/App.jsx";
  const name = basename(dir);
  const markup = starterMarkup({ name, theme, react, appFile });
  writeFileSync(join(dir, appFile), react ? reactApp(markup) : vanillaMain(markup));
  writeFileSync(
    join(dir, react ? "src/index.css" : "src/style.css"),
    `/* Your own styles. The theme is in stuff.css, which loads first, so rules here win. */\n`,
  );
  for (const demo of react ? ["App.css", "assets"] : ["counter.js", "javascript.svg", "assets"]) {
    rmSync(join(dir, "src", demo), { recursive: true, force: true });
  }

  const html = join(dir, "index.html");
  if (existsSync(html)) writeFileSync(html, readFileSync(html, "utf8").replace(/<title>[^<]*<\/title>/, `<title>${name}</title>`));
}
