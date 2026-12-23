// Reads the themes from skills/: the copy bundled into the published package, or the repo's own folder.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const packageDir = fileURLToPath(new URL("..", import.meta.url));

function findSkillsDir() {
  const bundled = join(packageDir, "skills");
  if (existsSync(bundled)) return bundled;
  // Running from a checkout of the repo (packages/cli/src -> skills/).
  const repo = join(packageDir, "..", "..");
  try {
    const root = JSON.parse(readFileSync(join(repo, "package.json"), "utf8"));
    if (root.name === "stuffcss-site" && existsSync(join(repo, "skills"))) return join(repo, "skills");
  } catch {
    // not a checkout
  }
  throw new Error("This copy of stuffcss has no themes bundled. Reinstall it: npx stuffcss@latest");
}

/** The flat key/value pairs of a SKILL.md frontmatter, nested `metadata:` keys included. */
function frontmatter(raw) {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? "";
  /** @type {Record<string, string>} */
  const data = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^\s*([\w-]+):\s*(.+)$/.exec(line);
    if (match) data[match[1]] = match[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return data;
}

const titleCase = (slug) => slug.replace(/(^|-)(\w)/g, (_, dash, letter) => `${dash ? " " : ""}${letter.toUpperCase()}`);

/**
 * @typedef {{ slug: string, title: string, tagline: string, version: string, dir: string, css: string }} Theme
 * @returns {Theme[]}
 */
export function listThemes() {
  const dir = findSkillsDir();
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((slug) => existsSync(join(dir, slug, "SKILL.md")) && existsSync(join(dir, slug, `${slug}.css`)))
    .sort()
    .map((slug) => {
      const meta = frontmatter(readFileSync(join(dir, slug, "SKILL.md"), "utf8"));
      return {
        slug,
        title: meta.title ?? titleCase(slug),
        tagline: meta.tagline ?? "",
        version: meta.version ?? "1.0.0",
        dir: join(dir, slug),
        css: join(dir, slug, `${slug}.css`),
      };
    });
}

export const version = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8")).version;
