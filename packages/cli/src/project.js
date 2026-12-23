// Works out what kind of project this is, where its stylesheet should go, and how to load it.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, posix, relative, sep } from "node:path";

const SCRIPT_EXTS = ["tsx", "jsx", "ts", "js", "mjs"];
const STYLE_IMPORT = /\.(css|scss|sass|less|styl|pcss)(\?[^"']*)?["']/;

/** Forward slashes, whatever the OS. */
export const toPosix = (path) => path.split(sep).join("/");

/** A path from `fromFile`'s folder to `toFile`, the way an import or href wants it. */
export function relativeUrl(fromFile, toFile) {
  const path = toPosix(relative(dirname(fromFile), toFile));
  return path.startsWith(".") ? path : `./${path}`;
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/**
 * @typedef {{ label: string, entry: string | null, css: string }} ReactSetup
 * @typedef {{ label: string, entry: string | null, html: string | null, css: string }} VanillaSetup
 * @typedef {{ detected: "react" | "vanilla", react: ReactSetup, vanilla: VanillaSetup }} Project
 * @param {string} cwd
 * @returns {Project}
 */
export function detectProject(cwd) {
  const pkg = readJson(join(cwd, "package.json")) ?? {};
  const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };
  const has = (name) => Boolean(deps[name]);

  /** First file that exists, as a cwd-relative posix path. */
  const find = (...bases) => {
    for (const base of bases) {
      for (const ext of SCRIPT_EXTS) {
        if (existsSync(join(cwd, `${base}.${ext}`))) return `${base}.${ext}`;
      }
    }
    return null;
  };
  const beside = (file, name = "stuff.css") => posix.join(posix.dirname(file), name);

  /** @returns {ReactSetup} */
  const react = () => {
    if (has("next")) {
      const layout = find("app/layout", "src/app/layout");
      if (layout) return { label: "Next.js · App Router", entry: layout, css: beside(layout) };
      const app = find("pages/_app", "src/pages/_app");
      if (app) return { label: "Next.js · Pages Router", entry: app, css: app.startsWith("src/") ? "src/styles/stuff.css" : "styles/stuff.css" };
      return { label: "Next.js", entry: null, css: existsSync(join(cwd, "src")) ? "src/app/stuff.css" : "app/stuff.css" };
    }
    if (has("@react-router/dev") || has("@remix-run/react")) {
      const root = find("app/root");
      return { label: has("@react-router/dev") ? "React Router" : "Remix", entry: root, css: root ? beside(root) : "app/stuff.css" };
    }
    if (has("vite")) {
      const main = find("src/main", "src/index");
      return { label: "Vite", entry: main, css: main ? beside(main) : "src/stuff.css" };
    }
    if (has("react-scripts")) {
      const index = find("src/index");
      return { label: "Create React App", entry: index, css: index ? beside(index) : "src/stuff.css" };
    }
    const entry = find("src/main", "src/index", "app/root", "src/App");
    return { label: entry ?? "no entry file found", entry, css: entry ? beside(entry) : "src/stuff.css" };
  };

  /** @returns {VanillaSetup} */
  const vanilla = () => {
    const html = ["index.html", "public/index.html", "src/index.html"].find((file) => existsSync(join(cwd, file))) ?? null;
    const linked = posix.join(html ? posix.dirname(html) : ".", "css/stuff.css");
    // Vite bundles CSS from JavaScript, so import it there, unless an earlier run already linked it from the page.
    const main = has("vite") && !existsSync(join(cwd, linked)) ? find("src/main", "src/index", "main") : null;
    if (main) return { label: `Vite · ${main}`, entry: main, html, css: beside(main) };
    return { label: html ? `HTML · ${html}` : "HTML", entry: null, html, css: linked };
  };

  return {
    detected: has("react") || has("next") || has("react-dom") ? "react" : "vanilla",
    react: react(),
    vanilla: vanilla(),
  };
}

/**
 * Adds `import "./stuff.css";` to a JS/TS entry, before its first stylesheet import (so the project's own
 * CSS and Tailwind come later and win), or after its last import.
 * @returns {{ status: "added" | "present", content: string, line: string, beforeCss?: boolean }}
 */
export function addImport(source, specifier) {
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const single = (source.match(/from\s+'|import\s+'/g) ?? []).length > (source.match(/from\s+"|import\s+"/g) ?? []).length;
  const imports = [...source.matchAll(/^import\b[\s\S]*?["'][^"'\n]+["'][^\S\n]*;?[^\S\n]*$/gm)];
  const semi = imports.length ? imports.some((match) => match[0].trimEnd().endsWith(";")) : true;
  const quote = single ? "'" : '"';
  const line = `import ${quote}${specifier}${quote}${semi ? ";" : ""}`;

  const target = specifier.replace(/^\.\//, "");
  const already = imports.some((match) => {
    const imported = /["']([^"']+)["']\s*;?\s*$/.exec(match[0])?.[1] ?? "";
    return imported.replace(/^\.\//, "") === target;
  });
  if (already) return { status: "present", content: source, line };

  const firstStyle = imports.find((match) => STYLE_IMPORT.test(match[0]));
  if (firstStyle) {
    const at = firstStyle.index;
    return { status: "added", content: source.slice(0, at) + line + eol + source.slice(at), line, beforeCss: true };
  }
  const last = imports.at(-1);
  if (last) {
    const at = last.index + last[0].length;
    return { status: "added", content: source.slice(0, at) + eol + line + source.slice(at), line };
  }
  // No imports: after any leading comments and directives ("use client"), or at the very top.
  const prologue = /^(?:\s*(?:\/\/[^\n]*|\/\*[\s\S]*?\*\/|["']use [a-z ]+["'];?))*/.exec(source)?.[0] ?? "";
  if (!prologue.trim()) return { status: "added", content: line + eol + eol + source.replace(/^\s+/, ""), line };
  return { status: "added", content: prologue + eol + line + source.slice(prologue.length), line };
}

/**
 * Adds `<link rel="stylesheet" href="...">` to an HTML page's <head>, before its other stylesheets.
 * @returns {{ status: "added" | "present" | "no-head", content: string, line: string, beforeCss?: boolean }}
 */
export function addLink(html, href) {
  const line = `<link rel="stylesheet" href="${href}" />`;
  const bare = href.replace(/^\.\//, "");
  const linked = [...html.matchAll(/<link\b[^>]*>/gi)].some((match) => {
    const value = /href\s*=\s*["']?([^"'\s>]+)/i.exec(match[0])?.[1] ?? "";
    return value.replace(/^\.\//, "") === bare;
  });
  if (linked) return { status: "present", content: html, line };

  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  const headEnd = /<\/head\s*>/i.exec(html);
  if (!headEnd) return { status: "no-head", content: html, line };

  const head = html.slice(0, headEnd.index);
  const firstStyle = /^([^\S\n]*)<(?:link\b[^>]*rel\s*=\s*["']?stylesheet|style\b)/im.exec(head);
  if (firstStyle) {
    const at = firstStyle.index;
    return { status: "added", content: html.slice(0, at) + firstStyle[1] + line + eol + html.slice(at), line, beforeCss: true };
  }
  // Before </head>, indented like the line above it.
  const lineStart = html.lastIndexOf("\n", headEnd.index - 1) + 1;
  const closingIndent = /^[^\S\n]*/.exec(html.slice(lineStart))?.[0] ?? "";
  const previous = html.slice(html.lastIndexOf("\n", lineStart - 2) + 1, lineStart);
  const indent = /^[^\S\n]*/.exec(previous)?.[0] || `${closingIndent}  `;
  if (html.slice(lineStart, headEnd.index).trim() === "") {
    return { status: "added", content: html.slice(0, lineStart) + indent + line + eol + html.slice(lineStart), line };
  }
  return { status: "added", content: html.slice(0, headEnd.index) + line + html.slice(headEnd.index), line };
}

/** The theme a stylesheet holds, if it is a Stuff theme. */
export function installedTheme(css) {
  const head = css.slice(0, 600);
  return /stuffcss:\s*([a-z0-9-]+)@/.exec(head)?.[1] ?? /Stuff · ([\w -]+?) theme/.exec(head)?.[1]?.toLowerCase().replace(/\s+/g, "-") ?? null;
}
