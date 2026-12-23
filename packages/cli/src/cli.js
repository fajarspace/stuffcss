import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { createViteCommand, isEmptyDir, nodeSupportsVite, packageManager, replaceViteStarter, run, runScript, writeHtmlStarter } from "./create.js";
import { addImport, addLink, detectProject, installedTheme, relativeUrl, toPosix } from "./project.js";
import { listThemes, version } from "./themes.js";
import { bold, confirm, cyan, dim, isInteractive, log, select, text } from "./ui.js";

const SITE = "https://stuffcss.netlify.app";

/** @type {import("node:util").ParseArgsConfig["options"]} */
const OPTIONS = {
  theme: { type: "string", short: "t" },
  framework: { type: "string", short: "f" },
  css: { type: "string" },
  skill: { type: "boolean" },
  "no-skill": { type: "boolean" },
  "skill-dir": { type: "string" },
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
${bold("stuffcss")} ${dim(`v${version} · UI themes as agent skills`)}

${bold("Usage")}
  npx stuffcss init [theme]      Add a theme to this project (React or vanilla)
  npx stuffcss create [folder]   Start a new project with a theme: React (Vite) or HTML
  npx stuffcss list              Show the themes

${bold("Options")}
  -t, --theme <name>             ${themes}
  -f, --framework <name>         react or vanilla ${dim("(detected from package.json)")}
      --css <path>               Where to write the stylesheet
      --no-skill                 Don't add the agent skill
      --skill-dir <dir>          Where agent skills live ${dim("(default .claude/skills)")}
      --no-install               create: don't install dependencies
      --js                       create: JavaScript instead of TypeScript
  -y, --yes                      No questions: take the defaults
      --force                    Overwrite a stylesheet that isn't a Stuff theme
      --dry-run                  Show what would change, change nothing
      --cwd <dir>                Run in another folder
  -h, --help                     This help
  -v, --version                  The version

${bold("Examples")}
  npx stuffcss@latest init
  npx stuffcss@latest init maximalism --framework react --yes
  npx stuffcss@latest init --theme minimalism --css styles/stuff.css --no-skill
  npx stuffcss@latest create my-app --theme maximalism
`;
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
  throw new Error(`Unknown command "${command}". See: npx stuffcss --help`);
}

function list() {
  const themes = listThemes();
  const width = Math.max(...themes.map((theme) => theme.slug.length));
  log.line();
  for (const theme of themes) log.line(`  ${bold(theme.slug.padEnd(width))}  ${dim(theme.tagline)}`);
  log.line();
  log.line(`  Add one: npx stuffcss init --theme <name>`);
  log.line();
}

function cancelled() {
  log.info("Cancelled. Nothing was changed.");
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
  log.line(`${bold("stuff")} ${dim(`· UI themes as agent skills · v${version}`)}`);
  log.line();
}

/**
 * @param {Record<string, string | boolean | undefined>} flags
 * @param {string | undefined} themeArgument
 * @param {{ embedded?: boolean }} [options] embedded: run inside `create`, without the banner and the next steps.
 */
async function init(flags, themeArgument, { embedded = false } = {}) {
  const cwd = resolve(String(flags.cwd ?? process.cwd()));
  if (!existsSync(cwd)) throw new Error(`No such folder: ${cwd}`);
  const themes = listThemes();
  const prompt = isInteractive() && !flags.yes;
  const dry = Boolean(flags["dry-run"]);

  let framework = typeof flags.framework === "string" ? flags.framework.toLowerCase() : undefined;
  if (framework && framework !== "react" && framework !== "vanilla") {
    throw new Error(`--framework is react or vanilla, not "${flags.framework}".`);
  }
  const wanted = String(flags.theme ?? themeArgument ?? "").toLowerCase();
  let theme = wanted ? themes.find((candidate) => candidate.slug === wanted) : undefined;
  if (wanted && !theme) throw new Error(`There is no "${wanted}" theme. Pick one of: ${themes.map((t) => t.slug).join(", ")}.`);
  if (!theme && !prompt) throw new Error(`Pick a theme: npx stuffcss init --theme <${themes.map((t) => t.slug).join("|")}>`);

  const project = detectProject(cwd);
  if (!embedded) banner();

  // 0. Nothing here yet: offer to start a project instead.
  const empty = !existsSync(join(cwd, "package.json")) && !project.vanilla.html;
  if (empty && prompt && !embedded && !framework) {
    const next = await select("There's no project in this folder yet. What should I do?", [
      { value: "react", label: "Create a React app", hint: "Vite + React, ready to run" },
      { value: "vanilla", label: "Create an HTML page", hint: "index.html and the stylesheet, no build step" },
      { value: "here", label: "Just add the files here", hint: "The stylesheet and the skill, nothing else" },
    ]);
    if (next !== "here") return create({ ...flags, framework: next, theme: theme?.slug }, undefined, { fromInit: true });
  }

  // 1. React or vanilla
  if (!framework && prompt) {
    const detected = (kind) => project.detected === kind;
    framework = await select(
      "What kind of project is this?",
      [
        { value: "react", label: "React", hint: detected("react") ? `${project.react.label} · detected` : "Imports the stylesheet in your entry file" },
        { value: "vanilla", label: "Vanilla", hint: detected("vanilla") ? `${project.vanilla.label} · detected` : "HTML and CSS, linked from your page" },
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
      "Pick a theme",
      themes.map((candidate) => ({ value: candidate, label: candidate.title, hint: candidate.tagline })),
    );
  } else if (!embedded) {
    log.info(`Theme: ${theme.title}`);
  }

  // 3. Where the stylesheet goes
  let css = typeof flags.css === "string" ? flags.css : setup.css;
  if (typeof flags.css !== "string" && prompt) css = await text("Where should the stylesheet go?", setup.css);
  if (!css.endsWith(".css")) throw new Error(`The stylesheet should be a .css file, not "${css}".`);
  const cssFile = resolve(cwd, css);
  const cssRel = toPosix(relative(cwd, cssFile));

  let previous = null;
  if (existsSync(cssFile)) {
    const current = installedTheme(readFileSync(cssFile, "utf8"));
    if (current && current !== theme.slug) {
      previous = current;
      if (prompt && !(await confirm(`${cssRel} holds ${current}. Switch it to ${theme.slug}?`, true))) return cancelled();
    } else if (!current && !flags.force) {
      if (!prompt) throw new Error(`${cssRel} already exists and isn't a Stuff theme. Choose another --css path, or pass --force.`);
      if (!(await confirm(`${cssRel} exists and isn't a Stuff theme. Overwrite it?`, false))) return cancelled();
    }
  }

  // 4. The agent skill
  const skillRoot = typeof flags["skill-dir"] === "string" ? flags["skill-dir"] : ".claude/skills";
  const skillDir = resolve(cwd, skillRoot, theme.slug);
  const skillRel = toPosix(relative(cwd, skillDir));
  let skill = !flags["no-skill"];
  if (skill && !flags.skill && prompt) skill = await confirm(`Add the agent skill to ${skillRel}/?`, true);
  if (skill && resolve(skillDir) === resolve(theme.dir)) {
    log.warn(`${skillRel}/ is the theme's own source folder; skipping the skill.`);
    skill = false;
  } else if (skill && existsSync(skillDir) && skillName(join(skillDir, "SKILL.md")) !== theme.slug) {
    log.warn(`${skillRel}/ exists and isn't the ${theme.slug} skill, so it was left alone.`);
    skill = false;
  }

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
    if (result.status === "present") log.info(`${setup.entry} already imports it`);
    else act(`Imported it in ${setup.entry}${result.beforeCss ? ", before your other CSS" : ""}`, `add ${result.line} to ${setup.entry}`, () => writeFileSync(entryFile, result.content));
  } else if (react) {
    manual.push(`Import it once in your app's entry file, before your other CSS: ${cyan(`import "./${basename(cssRel)}";`)}`);
  } else if ("html" in setup && setup.html) {
    const htmlFile = join(cwd, setup.html);
    const href = relativeUrl(htmlFile, cssFile).replace(/^\.\//, "");
    const result = addLink(readFileSync(htmlFile, "utf8"), href);
    if (result.status === "no-head") {
      manual.push(`${setup.html} has no <head>. Add this to your pages: ${cyan(result.line)}`);
    } else {
      wired = `linked in \`${setup.html}\``;
      if (result.status === "present") log.info(`${setup.html} already links it`);
      else act(`Linked it in ${setup.html}${result.beforeCss ? ", before your other CSS" : ""}`, `add ${result.line} to ${setup.html}`, () => writeFileSync(htmlFile, result.content));
    }
  } else {
    manual.push(`Link it from every page's <head>, before your other CSS: ${cyan(`<link rel="stylesheet" href="${cssRel}" />`)}`);
  }

  if (skill) {
    act(`Added the agent skill to ${skillRel}/`, `copy the ${theme.slug} skill to ${skillRel}/`, () => {
      rmSync(skillDir, { recursive: true, force: true });
      cpSync(theme.dir, skillDir, { recursive: true, filter: (path) => !basename(path).startsWith(".") });
      const skillFile = join(skillDir, "SKILL.md");
      writeFileSync(skillFile, withProjectNote(readFileSync(skillFile, "utf8"), { framework, cssRel, wired }));
    });
  }

  if (previous && existsSync(resolve(cwd, skillRoot, previous))) {
    log.info(`${toPosix(join(skillRoot, previous))}/ is still there. Delete it if this project no longer uses ${previous}.`);
  }
  for (const step of manual) log.warn(step);

  if (embedded) return { skill };
  log.line();
  if (dry) {
    log.line(dim("Dry run: nothing was changed."));
    log.line();
    return;
  }
  log.line(bold("Next"));
  if (skill) log.info(`Ask your agent: ${cyan(`"Build a settings page with the ${theme.slug} skill."`)}`);
  log.info(`Or use the classes yourself: ${cyan(react ? '<button className="btn">Save</button>' : '<button class="btn">Save</button>')}`);
  log.info(`Every component: ${SITE}/themes/${theme.slug}`);
  log.line();
}

/**
 * A new project with the theme in it: React through create-vite, or a plain HTML page.
 * @param {Record<string, string | boolean | undefined>} flags
 * @param {string | undefined} folderArgument
 * @param {{ fromInit?: boolean }} [options] fromInit: `init` found an empty folder and already showed the banner.
 */
async function create(flags, folderArgument, { fromInit = false } = {}) {
  const cwd = resolve(String(flags.cwd ?? process.cwd()));
  if (!existsSync(cwd)) throw new Error(`No such folder: ${cwd}`);
  const themes = listThemes();
  const prompt = isInteractive() && !flags.yes;
  const dry = Boolean(flags["dry-run"]);
  const pm = packageManager();

  let framework = typeof flags.framework === "string" ? flags.framework.toLowerCase() : undefined;
  if (framework && framework !== "react" && framework !== "vanilla") {
    throw new Error(`--framework is react or vanilla, not "${flags.framework}".`);
  }
  const wanted = String(flags.theme ?? "").toLowerCase();
  let theme = wanted ? themes.find((candidate) => candidate.slug === wanted) : undefined;
  if (wanted && !theme) throw new Error(`There is no "${wanted}" theme. Pick one of: ${themes.map((t) => t.slug).join(", ")}.`);
  if (!theme && !prompt) throw new Error(`Pick a theme: npx stuffcss create ${folderArgument ?? "my-app"} --theme <${themes.map((t) => t.slug).join("|")}>`);
  if (!fromInit) banner();

  // 1. Where
  const fallback = isEmptyDir(cwd) ? "." : "my-app";
  let folder = folderArgument ?? (prompt ? await text("Project folder? (. for this one)", fallback) : fallback);
  folder = folder.replace(/[\\/]+$/, "") || ".";
  if (folder !== "." && !/^[a-z0-9][\w.-]*$/i.test(folder)) {
    throw new Error(`"${folder}" isn't a good folder name: use letters, digits, ".", "-" and "_".`);
  }
  const target = resolve(cwd, folder);
  if (!isEmptyDir(target)) throw new Error(`${folder === "." ? "This folder" : folder} isn't empty. Pick a new folder name.`);

  // 2. What
  if (!framework) {
    framework = prompt
      ? await select("What should I create?", [
          { value: "react", label: "React", hint: `Vite + React + ${flags.js ? "JavaScript" : "TypeScript"}, ready to run` },
          { value: "vanilla", label: "HTML", hint: "index.html and the stylesheet, no build step" },
        ])
      : "react";
  }
  const react = framework === "react";
  if (react && !nodeSupportsVite()) {
    throw new Error(`Vite needs Node.js 20.19+ or 22.12+, and this is ${process.version}. Update Node, or use --framework vanilla.`);
  }

  // 3. Theme
  if (!theme) {
    theme = await select(
      "Pick a theme",
      themes.map((candidate) => ({ value: candidate, label: candidate.title, hint: candidate.tagline })),
    );
  }

  // 4. Install
  let install = react && !flags["no-install"];
  if (install && prompt) install = await confirm(`Install dependencies with ${pm}?`, true);

  const template = flags.js ? "react" : "react-ts";
  const [command, args] = createViteCommand(pm, folder, template);
  const shown = folder === "." ? "the app here" : folder;
  if (prompt) log.line();

  if (dry) {
    if (react) {
      log.info(`${dim("dry run ·")} run ${command} ${args.join(" ")}`);
      log.info(`${dim("dry run ·")} replace Vite's demo page with a ${theme.title} starter`);
    } else {
      log.info(`${dim("dry run ·")} write ${toPosix(join(folder, "index.html"))}`);
    }
    log.info(`${dim("dry run ·")} add ${theme.title}: the stylesheet, its ${react ? "import" : "link"} and the skill`);
    if (install) log.info(`${dim("dry run ·")} run ${pm} install`);
    log.line();
    log.line(dim("Dry run: nothing was changed."));
    log.line();
    return;
  }

  if (react) {
    log.info(`Creating ${shown} with Vite…`);
    const result = await run(command, args, { cwd, quiet: true });
    if (result.code !== 0 || !existsSync(join(target, "package.json"))) {
      log.line(result.output.trim());
      throw new Error(`create-vite didn't finish. The command was: ${command} ${args.join(" ")}`);
    }
    replaceViteStarter(target, theme);
    log.done(`Created ${shown} ${dim(`· Vite + React + ${flags.js ? "JavaScript" : "TypeScript"}`)}`);
  } else {
    mkdirSync(target, { recursive: true });
    writeHtmlStarter(target, theme);
    log.done(`Created ${toPosix(join(folder, "index.html"))}`);
  }

  const added = await init({ ...flags, cwd: target, theme: theme.slug, framework, yes: true, css: undefined }, undefined, { embedded: true });

  let installed = false;
  if (install) {
    log.line();
    log.info(`Installing dependencies with ${pm}…`);
    const result = await run(pm, ["install"], { cwd: target });
    installed = result.code === 0;
    if (installed) log.done("Dependencies installed");
    else log.warn(`${pm} install failed. Run it again in ${shown}.`);
  }

  log.line();
  log.line(bold("Next"));
  if (react) {
    const steps = folder === "." ? [] : [`cd ${folder}`];
    if (!installed) steps.push(`${pm} install`);
    steps.push(runScript(pm, "dev"));
    log.info(cyan(steps.join(" && ")));
  } else {
    log.info(`Open ${toPosix(join(folder, "index.html"))} in your browser`);
  }
  if (added?.skill) log.info(`Ask your agent: ${cyan(`"Build a settings page with the ${theme.slug} skill."`)}`);
  log.info(`Every component: ${SITE}/themes/${theme.slug}`);
  log.line();
}
