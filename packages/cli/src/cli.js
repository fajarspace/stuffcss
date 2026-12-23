import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { PACKAGE_MANAGERS, createViteCommand, hasCommand, isEmptyDir, nodeSupportsVite, packageManager, replaceViteStarter, run, runScript, writeHtmlStarter } from "./create.js";
import { addImport, addLink, detectProject, installedTheme, relativeUrl, toPosix } from "./project.js";
import { picture } from "./art.js";
import { listThemes, version } from "./themes.js";
import { bold, colorDepth, confirm, cyan, dim, isInteractive, log, select, text } from "./ui.js";

const SITE = "https://stuffcss.com";

/** @type {import("node:util").ParseArgsConfig["options"]} */
const OPTIONS = {
  theme: { type: "string", short: "t" },
  framework: { type: "string", short: "f" },
  css: { type: "string" },
  skill: { type: "boolean" },
  "no-skill": { type: "boolean" },
  agent: { type: "string", short: "a" },
  "skill-dir": { type: "string" },
  pm: { type: "string" },
  "no-install": { type: "boolean" },
  js: { type: "boolean" },
  yes: { type: "boolean", short: "y" },
  force: { type: "boolean" },
  "dry-run": { type: "boolean" },
  cwd: { type: "string" },
  help: { type: "boolean", short: "h" },
  version: { type: "boolean", short: "v" },
};

function help() {
  const themes = listThemes().map((theme) => theme.slug).join(", ");
  return `
${bold("stuffcss")} ${dim(`v${version}`)}

${bold("Usage")}
  npx stuffcss init [theme]      Add a theme to an existing project
  npx stuffcss create [folder]   Create a new project with a theme
  npx stuffcss list              List the available themes

${bold("Options")}
  -t, --theme <name>             Theme: ${themes}
  -f, --framework <name>         react or vanilla ${dim("(default: detected)")}
      --css <path>               Stylesheet path
      --no-skill                 Skip the agent skill
  -a, --agent <names>            claude, codex, cursor, copilot, gemini, opencode, windsurf
                                 or all ${dim("(default: all; separate several with commas)")}
      --skill-dir <dir>          Use this agent skills folder instead
      --pm <name>                Install with npm, bun, pnpm or yarn ${dim("(create)")}
      --no-install               Skip installing dependencies ${dim("(create)")}
      --js                       Use JavaScript instead of TypeScript ${dim("(create)")}
  -y, --yes                      Skip prompts and use the defaults
      --force                    Overwrite a stylesheet that isn't a stuffcss theme
      --dry-run                  Preview the changes without writing files
      --cwd <dir>                Working folder
  -h, --help                     Show this help
  -v, --version                  Show the version

${bold("Examples")}
  npx stuffcss@latest init
  npx stuffcss@latest init minimalism --framework react --yes
  npx stuffcss@latest create my-app --theme maximalism
`;
}

/** Claude Code reads its own folder; the other agents share .agents/skills. */
const CLAUDE_SKILLS = ".claude/skills";
const SHARED_SKILLS = ".agents/skills";
const ALL_SKILLS = [CLAUDE_SKILLS, SHARED_SKILLS];

/** What --agent accepts, and the skills folders each name stands for. */
const AGENTS = {
  all: ALL_SKILLS,
  claude: [CLAUDE_SKILLS],
  codex: [SHARED_SKILLS],
  cursor: [SHARED_SKILLS],
  copilot: [SHARED_SKILLS],
  gemini: [SHARED_SKILLS],
  opencode: [SHARED_SKILLS],
  windsurf: [SHARED_SKILLS],
};

/**
 * The folders the skill goes into, from the flags or by asking. Empty: no skill.
 * @param {Record<string, string | boolean | undefined>} flags
 * @param {boolean} prompt
 * @returns {Promise<string[]>}
 */
async function skillRoots(flags, prompt) {
  if (flags["no-skill"]) return [];
  if (typeof flags["skill-dir"] === "string") return [flags["skill-dir"]];
  if (typeof flags.agent === "string") {
    const names = flags.agent.toLowerCase().split(",").map((name) => name.trim()).filter(Boolean);
    const unknown = names.find((name) => !Object.hasOwn(AGENTS, name));
    if (unknown !== undefined || !names.length) {
      throw new Error(`Invalid --agent "${unknown ?? flags.agent}". Use ${Object.keys(AGENTS).join(", ")}.`);
    }
    return [...new Set(names.flatMap((name) => AGENTS[name]))];
  }
  if (!prompt || flags.skill) return ALL_SKILLS;
  return select("Add the agent skill for", [
    { value: ALL_SKILLS, label: "All agents", hint: "both folders" },
    { value: [CLAUDE_SKILLS], label: "Claude Code", hint: CLAUDE_SKILLS },
    { value: [SHARED_SKILLS], label: "Codex, Cursor and others", hint: SHARED_SKILLS },
    { value: [], label: "None" },
  ]);
}

/** @param {string[]} argv */
export async function main(argv) {
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true });
  } catch (error) {
    log.error(error instanceof Error ? error.message : String(error));
    log.line(help());
    process.exitCode = 1;
    return;
  }
  const { values, positionals } = parsed;
  const [command = "init", argument] = positionals;

  if (values.version) return log.line(version);
  if (values.help || command === "help") return log.line(help());
  if (command === "list" || command === "ls") return list();
  if (command === "init" || command === "add") return init(values, argument);
  if (command === "create" || command === "new") return create(values, argument);
  if (listThemes().some((theme) => theme.slug === command)) return init(values, command);
  throw new Error(`Unknown command "${command}". Run npx stuffcss --help for usage.`);
}

function list() {
  const themes = listThemes();
  const width = Math.max(...themes.map((theme) => theme.slug.length));
  log.line();
  for (const theme of themes) log.line(`  ${bold(theme.slug.padEnd(width))}  ${dim(theme.tagline)}`);
  log.line();
  log.line(`  Usage: npx stuffcss init --theme <name>`);
  log.line();
}

/** The picture that ends a run that changed something. Only on a terminal: logs and CI stay plain text. */
function finale() {
  const depth = colorDepth();
  if (!depth) return;
  log.line(picture(depth));
  log.line();
}

function cancelled() {
  log.info("Cancelled. No changes were made.");
}

/** The `name:` a SKILL.md declares, if any. */
function skillName(file) {
  try {
    return /^name:\s*["']?([\w-]+)/m.exec(readFileSync(file, "utf8"))?.[1] ?? null;
  } catch {
    return null;
  }
}

/** Puts a short "how this project uses the theme" note right under the skill's frontmatter. */
function withProjectNote(skill, { framework, cssRel, wired }) {
  const lines = [
    `**In this project** the theme is already installed: \`${cssRel}\`${wired ? `, ${wired}` : ""}. Use its classes, change that file if you must, and don't add the theme a second time.`,
  ];
  if (framework === "react") {
    lines.push(
      "This is a React project: write `className` and `htmlFor` where the docs say `class` and `for`, and open `.modal` dialogs from a ref with `showModal()`.",
    );
  }
  const note = ["<!-- stuffcss:project -->", lines.map((line) => `> ${line}`).join("\n>\n"), "<!-- /stuffcss:project -->"].join("\n");
  const cleaned = skill.replace(/<!-- stuffcss:project -->[\s\S]*?<!-- \/stuffcss:project -->\s*/g, "");
  const at = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(cleaned)?.[0].length ?? 0;
  return `${cleaned.slice(0, at)}\n${note}\n\n${cleaned.slice(at).replace(/^\s+/, "")}`;
}

function banner() {
  log.line();
  log.line(`${bold("stuffcss")} ${dim(`v${version}`)}`);
  log.line();
}

/**
 * @param {Record<string, string | boolean | undefined>} flags
 * @param {string | undefined} themeArgument
 * @param {{ embedded?: boolean, roots?: string[] }} [options] embedded: run inside `create`, without the banner and
 *   the next steps; roots: the skill folders `create` already asked for.
 */
async function init(flags, themeArgument, { embedded = false, roots: chosen } = {}) {
  const cwd = resolve(String(flags.cwd ?? process.cwd()));
  if (!existsSync(cwd)) throw new Error(`Folder not found: ${cwd}`);
  const themes = listThemes();
  const prompt = isInteractive() && !flags.yes;
  const dry = Boolean(flags["dry-run"]);

  let framework = typeof flags.framework === "string" ? flags.framework.toLowerCase() : undefined;
  if (framework && framework !== "react" && framework !== "vanilla") {
    throw new Error(`Invalid --framework "${flags.framework}". Use react or vanilla.`);
  }
  const wanted = String(flags.theme ?? themeArgument ?? "").toLowerCase();
  let theme = wanted ? themes.find((candidate) => candidate.slug === wanted) : undefined;
  if (wanted && !theme) throw new Error(`Unknown theme "${wanted}". Available themes: ${themes.map((t) => t.slug).join(", ")}.`);
  if (!theme && !prompt) throw new Error(`No theme given. Use: npx stuffcss init --theme <${themes.map((t) => t.slug).join("|")}>`);

  const project = detectProject(cwd);
  if (!embedded) banner();

  // 0. Nothing here yet: offer to start a project instead.
  const empty = !existsSync(join(cwd, "package.json")) && !project.vanilla.html;
  if (empty && prompt && !embedded && !framework) {
    const next = await select("No project found in this folder. What would you like to do?", [
      { value: "react", label: "Create a React app", hint: "Vite + TypeScript" },
      { value: "vanilla", label: "Create an HTML page", hint: "No build step" },
      { value: "here", label: "Add the theme to this folder" },
    ]);
    if (next !== "here") return create({ ...flags, framework: next, theme: theme?.slug }, undefined, { fromInit: true });
  }

  // 1. React or vanilla
  if (!framework && prompt) {
    const detected = (kind) => project.detected === kind;
    framework = await select(
      "Select a project type",
      [
        { value: "react", label: "React", hint: detected("react") ? `${project.react.label} · detected` : undefined },
        { value: "vanilla", label: "Vanilla", hint: detected("vanilla") ? `${project.vanilla.label} · detected` : undefined },
      ],
      detected("react") ? 0 : 1,
    );
  } else {
    framework ??= project.detected;
    if (!embedded) log.info(`Project: ${framework === "react" ? `React · ${project.react.label}` : `Vanilla · ${project.vanilla.label}`}`);
  }
  const react = framework === "react";
  const setup = react ? project.react : project.vanilla;

  // 2. Theme
  if (!theme) {
    theme = await select(
      "Select a theme",
      themes.map((candidate) => ({ value: candidate, label: candidate.title, hint: candidate.tagline })),
    );
  } else if (!embedded) {
    log.info(`Theme: ${theme.title}`);
  }

  // 3. Where the stylesheet goes
  let css = typeof flags.css === "string" ? flags.css : setup.css;
  if (typeof flags.css !== "string" && prompt) css = await text("Stylesheet path", setup.css);
  if (!css.endsWith(".css")) throw new Error(`The stylesheet path must end in .css, not "${css}".`);
  const cssFile = resolve(cwd, css);
  const cssRel = toPosix(relative(cwd, cssFile));

  let previous = null;
  if (existsSync(cssFile)) {
    const current = installedTheme(readFileSync(cssFile, "utf8"));
    if (current && current !== theme.slug) {
      previous = current;
      if (prompt && !(await confirm(`${cssRel} has the ${current} theme. Replace it with ${theme.slug}?`, true))) return cancelled();
    } else if (!current && !flags.force) {
      if (!prompt) throw new Error(`${cssRel} already exists and isn't a stuffcss theme. Use another --css path, or pass --force.`);
      if (!(await confirm(`${cssRel} already exists and isn't a stuffcss theme. Overwrite it?`, false))) return cancelled();
    }
  }

  // 4. The agent skill, in every folder the chosen agents read
  const roots = chosen ?? (await skillRoots(flags, prompt));
  const skillDirs = roots
    .map((root) => ({ dir: resolve(cwd, root, theme.slug), rel: toPosix(relative(cwd, resolve(cwd, root, theme.slug))) }))
    .filter(({ dir, rel }) => {
      if (dir === resolve(theme.dir)) {
        log.warn(`Skipped the agent skill: ${rel}/ is the theme's source folder.`);
        return false;
      }
      if (existsSync(dir) && skillName(join(dir, "SKILL.md")) !== theme.slug) {
        log.warn(`Skipped the agent skill: ${rel}/ already holds a different skill.`);
        return false;
      }
      return true;
    });
  const skill = skillDirs.length > 0;

  // Do it.
  if (!embedded) log.line();
  const act = (done, would, run) => {
    if (dry) return log.info(`${dim("dry run ·")} ${would}`);
    run();
    log.done(done);
  };
  /** @type {string[]} */
  const manual = [];

  act(`Wrote ${cssRel} ${dim(`· ${theme.title} ${theme.version}`)}`, `write ${cssRel} (${theme.title} ${theme.version})`, () => {
    mkdirSync(dirname(cssFile), { recursive: true });
    const header = `/* stuffcss: ${theme.slug}@${theme.version} · ${SITE}/themes/${theme.slug} · switch themes with: npx stuffcss init */\n`;
    writeFileSync(cssFile, header + readFileSync(theme.css, "utf8"));
  });

  let wired = "";
  if (react && setup.entry) {
    const entryFile = join(cwd, setup.entry);
    const result = addImport(readFileSync(entryFile, "utf8"), relativeUrl(entryFile, cssFile));
    wired = `imported in \`${setup.entry}\``;
    if (result.status === "present") log.info(`${setup.entry} already imports the stylesheet`);
    else act(`Imported it in ${setup.entry}`, `add ${result.line} to ${setup.entry}`, () => writeFileSync(entryFile, result.content));
  } else if (react) {
    manual.push(`Import the stylesheet in your entry file, before your other CSS: ${cyan(`import "./${basename(cssRel)}";`)}`);
  } else if ("html" in setup && setup.html) {
    const htmlFile = join(cwd, setup.html);
    const href = relativeUrl(htmlFile, cssFile).replace(/^\.\//, "");
    const result = addLink(readFileSync(htmlFile, "utf8"), href);
    if (result.status === "no-head") {
      manual.push(`${setup.html} has no <head>. Add this to each page: ${cyan(result.line)}`);
    } else {
      wired = `linked in \`${setup.html}\``;
      if (result.status === "present") log.info(`${setup.html} already links the stylesheet`);
      else act(`Linked it in ${setup.html}`, `add ${result.line} to ${setup.html}`, () => writeFileSync(htmlFile, result.content));
    }
  } else {
    manual.push(`Add this to the <head> of each page, before your other CSS: ${cyan(`<link rel="stylesheet" href="${cssRel}" />`)}`);
  }

  for (const { dir, rel } of skillDirs) {
    act(`Added the agent skill to ${rel}/`, `copy the ${theme.slug} skill to ${rel}/`, () => {
      rmSync(dir, { recursive: true, force: true });
      cpSync(theme.dir, dir, { recursive: true, filter: (path) => !basename(path).startsWith(".") });
      const skillFile = join(dir, "SKILL.md");
      writeFileSync(skillFile, withProjectNote(readFileSync(skillFile, "utf8"), { framework, cssRel, wired }));
    });
  }

  for (const root of previous ? roots : []) {
    if (!existsSync(resolve(cwd, root, previous))) continue;
    log.info(`${toPosix(join(root, previous))}/ was kept. Remove it if the project no longer uses ${previous}.`);
  }
  for (const step of manual) log.warn(step);

  if (embedded) return { skill };
  log.line();
  if (dry) {
    log.line(dim("Dry run: no files were changed."));
    log.line();
    return;
  }
  log.line(bold("Next steps"));
  if (skill) log.info(`Ask your agent: ${cyan(`"Build a settings page with the ${theme.slug} skill."`)}`);
  log.info(`Docs: ${SITE}/themes/${theme.slug}`);
  log.line();
  finale();
}

/**
 * A new project with the theme in it: React through create-vite, or a plain HTML page.
 * @param {Record<string, string | boolean | undefined>} flags
 * @param {string | undefined} folderArgument
 * @param {{ fromInit?: boolean }} [options] fromInit: `init` found an empty folder and already showed the banner.
 */
async function create(flags, folderArgument, { fromInit = false } = {}) {
  const cwd = resolve(String(flags.cwd ?? process.cwd()));
  if (!existsSync(cwd)) throw new Error(`Folder not found: ${cwd}`);
  const themes = listThemes();
  const prompt = isInteractive() && !flags.yes;
  const dry = Boolean(flags["dry-run"]);
  // The one that ran us starts the project; the one that installs it can be another.
  const runner = packageManager();
  let pm = typeof flags.pm === "string" ? flags.pm.toLowerCase() : runner;
  if (!PACKAGE_MANAGERS.includes(pm)) throw new Error(`Invalid --pm "${flags.pm}". Use ${PACKAGE_MANAGERS.join(", ")}.`);

  let framework = typeof flags.framework === "string" ? flags.framework.toLowerCase() : undefined;
  if (framework && framework !== "react" && framework !== "vanilla") {
    throw new Error(`Invalid --framework "${flags.framework}". Use react or vanilla.`);
  }
  const wanted = String(flags.theme ?? "").toLowerCase();
  let theme = wanted ? themes.find((candidate) => candidate.slug === wanted) : undefined;
  if (wanted && !theme) throw new Error(`Unknown theme "${wanted}". Available themes: ${themes.map((t) => t.slug).join(", ")}.`);
  if (!theme && !prompt) throw new Error(`No theme given. Use: npx stuffcss create ${folderArgument ?? "my-app"} --theme <${themes.map((t) => t.slug).join("|")}>`);
  if (!fromInit) banner();

  // 1. Where
  const fallback = isEmptyDir(cwd) ? "." : "my-app";
  let folder = folderArgument ?? (prompt ? await text("Project folder", fallback) : fallback);
  folder = folder.replace(/[\\/]+$/, "") || ".";
  if (folder !== "." && !/^[a-z0-9][\w.-]*$/i.test(folder)) {
    throw new Error(`Invalid folder name "${folder}". Use letters, digits, ".", "-" and "_".`);
  }
  const target = resolve(cwd, folder);
  if (!isEmptyDir(target)) throw new Error(`${folder === "." ? "The current folder" : folder} isn't empty. Choose a new folder name.`);

  // 2. What
  if (!framework) {
    framework = prompt
      ? await select("Select a project type", [
          { value: "react", label: "React", hint: `Vite + ${flags.js ? "JavaScript" : "TypeScript"}` },
          { value: "vanilla", label: "HTML", hint: "No build step" },
        ])
      : "react";
  }
  const react = framework === "react";
  if (react && !nodeSupportsVite()) {
    throw new Error(`Vite requires Node.js 20.19+ or 22.12+ (current: ${process.version}). Upgrade Node.js, or use --framework vanilla.`);
  }

  // 3. Theme
  if (!theme) {
    theme = await select(
      "Select a theme",
      themes.map((candidate) => ({ value: candidate, label: candidate.title, hint: candidate.tagline })),
    );
  }

  // 4. The agent skill: asked here, so nothing interrupts the run below
  const roots = await skillRoots(flags, prompt);

  // 5. Install
  let install = react && !flags["no-install"];
  if (install && prompt && !flags.pm) {
    // npm and bun are always listed; pnpm and yarn only where they exist.
    const choices = PACKAGE_MANAGERS.filter((name) => name === "npm" || name === "bun" || name === runner || hasCommand(name));
    const choice = await select(
      "Install dependencies",
      [
        ...choices.map((name) => ({
          value: name,
          label: `Yes, with ${name}`,
          hint: name === runner || hasCommand(name) ? undefined : "not installed on this computer",
        })),
        { value: "", label: "No, I'll do it later", hint: "no node_modules" },
      ],
      choices.indexOf(runner),
    );
    if (choice) pm = choice;
    else install = false;
  }
  const missing = install && pm !== runner && !hasCommand(pm);
  if (missing && !prompt) throw new Error(`${pm} isn't installed. Install it first, use another --pm, or pass --no-install.`);
  if (missing) install = false;

  const template = flags.js ? "react" : "react-ts";
  const [command, args] = createViteCommand(runner, folder, template);
  const shown = folder === "." ? "the project" : folder;
  if (prompt) log.line();

  if (dry) {
    if (react) {
      log.info(`${dim("dry run ·")} run ${command} ${args.join(" ")}`);
      log.info(`${dim("dry run ·")} replace the Vite demo page with a ${theme.title} starter`);
    } else {
      log.info(`${dim("dry run ·")} write ${toPosix(join(folder, "index.html"))}`);
    }
    log.info(`${dim("dry run ·")} add ${theme.title}: the stylesheet and its ${react ? "import" : "link"}${roots.length ? `, and the skill in ${roots.join(" and ")}` : ""}`);
    if (install) log.info(`${dim("dry run ·")} run ${pm} install`);
    log.line();
    log.line(dim("Dry run: no files were changed."));
    log.line();
    return;
  }

  if (react) {
    log.info(`Creating ${shown} with Vite…`);
    const result = await run(command, args, { cwd, quiet: true });
    if (result.code !== 0 || !existsSync(join(target, "package.json"))) {
      log.line(result.output.trim());
      throw new Error(`create-vite failed. Command: ${command} ${args.join(" ")}`);
    }
    replaceViteStarter(target, theme);
    log.done(`Created ${shown} ${dim(`· Vite + React + ${flags.js ? "JavaScript" : "TypeScript"}`)}`);
  } else {
    mkdirSync(target, { recursive: true });
    writeHtmlStarter(target, theme);
    log.done(`Created ${toPosix(join(folder, "index.html"))}`);
  }

  const added = await init({ ...flags, cwd: target, theme: theme.slug, framework, yes: true, css: undefined }, undefined, { embedded: true, roots });

  let installed = false;
  if (install) {
    log.line();
    log.info(`Installing dependencies with ${pm}…`);
    const result = await run(pm, ["install"], { cwd: target });
    installed = result.code === 0;
    if (installed) log.done("Dependencies installed");
    else log.warn(`${pm} install failed. Run it manually in ${folder === "." ? "this folder" : folder}.`);
  }

  if (missing) {
    log.line();
    log.warn(`Dependencies weren't installed: ${pm} isn't on this computer. Install ${pm} first, then follow the steps below.`);
  }

  log.line();
  log.line(bold("Next steps"));
  if (react) {
    const steps = folder === "." ? [] : [`cd ${folder}`];
    if (!installed) steps.push(`${pm} install`);
    steps.push(runScript(pm, "dev"));
    log.info(cyan(steps.join(" && ")));
  } else {
    log.info(`Open ${toPosix(join(folder, "index.html"))} in a browser`);
  }
  if (added?.skill) log.info(`Ask your agent: ${cyan(`"Build a settings page with the ${theme.slug} skill."`)}`);
  log.info(`Docs: ${SITE}/themes/${theme.slug}`);
  log.line();
  finale();
}
