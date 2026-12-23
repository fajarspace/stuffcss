import fs from "node:fs/promises";
import path from "node:path";
import { cache } from "react";

/**
 * Reads the skills/ folder. Every theme is one Agent Skill:
 *
 *   skills/<theme>/SKILL.md            frontmatter + guidelines for the agent
 *   skills/<theme>/<theme>.css         stylesheet, split by "@block <name>" markers
 *   skills/<theme>/components/<x>.md   one doc per component
 *   skills/<theme>/examples/*          optional full pages
 *
 * The site has no content of its own: add a folder and it shows up.
 */

export const SKILLS_DIR = path.join(process.cwd(), "skills");
const SLUG = /^[a-z0-9-]+$/;

type Frontmatter = Record<string, string | Record<string, string>>;

export function parseFrontmatter(source: string): { data: Frontmatter; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
  if (!match) return { data: {}, body: source };

  const data: Frontmatter = {};
  let parent: Record<string, string> | null = null;

  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon === -1) continue;

    const key = line.slice(0, colon).trim();
    const value = line
      .slice(colon + 1)
      .trim()
      .replace(/^(["'])(.*)\1$/, "$2");

    if (/^\s/.test(line) && parent) {
      parent[key] = value;
    } else if (value === "") {
      parent = {};
      data[key] = parent;
    } else {
      parent = null;
      data[key] = value;
    }
  }

  return { data, body: source.slice(match[0].length) };
}

const str = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);

const titleCase = (slug: string) =>
  slug.replace(/(^|-)(\w)/g, (_, dash: string, char: string) => (dash ? " " : "") + char.toUpperCase());

async function exists(file: string) {
  try {
    await fs.access(file);
    return true;
  } catch {
    return false;
  }
}

/* Themes */

export type Theme = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  version: string;
  /** Token names for the color strip on theme cards (metadata.swatches). */
  swatches: string[];
  body: string;
  raw: string;
};

const DEFAULT_SWATCHES = ["bg", "bg-muted", "border-strong", "fg-subtle", "fg-muted", "fg"];

export const getTheme = cache(async (slug: string): Promise<Theme | null> => {
  if (!SLUG.test(slug)) return null;
  const file = path.join(SKILLS_DIR, slug, "SKILL.md");
  if (!(await exists(file))) return null;

  const raw = await fs.readFile(file, "utf8");
  const { data, body } = parseFrontmatter(raw);
  const meta = typeof data.metadata === "object" ? data.metadata : {};

  return {
    slug,
    title: str(meta.title, titleCase(slug)),
    tagline: str(meta.tagline),
    description: str(data.description),
    version: str(meta.version, "1.0.0"),
    swatches: str(meta.swatches) ? str(meta.swatches).split(/[\s,]+/) : DEFAULT_SWATCHES,
    body,
    raw,
  };
});

export const listThemes = cache(async (): Promise<Theme[]> => {
  const entries = await fs.readdir(SKILLS_DIR, { withFileTypes: true });
  const themes = await Promise.all(
    entries.filter((entry) => entry.isDirectory()).map((entry) => getTheme(entry.name)),
  );
  return themes.filter((theme): theme is Theme => theme !== null);
});

/* Components */

export type ComponentDoc = {
  theme: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  order: number;
  body: string;
  raw: string;
};

export const listComponents = cache(async (theme: string): Promise<ComponentDoc[]> => {
  if (!SLUG.test(theme)) return [];
  const dir = path.join(SKILLS_DIR, theme, "components");
  if (!(await exists(dir))) return [];

  const files = (await fs.readdir(dir)).filter((file) => file.endsWith(".md"));
  const docs = await Promise.all(
    files.map(async (file): Promise<ComponentDoc> => {
      const raw = await fs.readFile(path.join(dir, file), "utf8");
      const { data, body } = parseFrontmatter(raw);
      const slug = file.replace(/\.md$/, "");
      return {
        theme,
        slug,
        title: str(data.title, titleCase(slug)),
        description: str(data.description),
        category: str(data.category, "Components"),
        order: Number(str(data.order, "999")),
        body,
        raw,
      };
    }),
  );

  return docs.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
});

export async function getComponent(theme: string, slug: string) {
  const docs = await listComponents(theme);
  return docs.find((doc) => doc.slug === slug) ?? null;
}

/** Groups components by category, in the order their first member appears. */
export function groupByCategory(docs: ComponentDoc[]) {
  const groups = new Map<string, ComponentDoc[]>();
  for (const doc of docs) {
    groups.set(doc.category, [...(groups.get(doc.category) ?? []), doc]);
  }
  return [...groups].map(([category, items]) => ({ category, items }));
}

/* Stylesheet */

export const getThemeCss = cache(async (theme: string) => {
  if (!SLUG.test(theme)) return "";
  const file = path.join(SKILLS_DIR, theme, `${theme}.css`);
  return (await exists(file)) ? fs.readFile(file, "utf8") : "";
});

/** Splits the stylesheet on its "@block <name>" comments. */
export function cssBlocks(css: string) {
  const blocks = new Map<string, string>();
  const parts = css.split(/\/\* @block ([\w-]+) \*\/\r?\n/);
  for (let i = 1; i < parts.length; i += 2) {
    blocks.set(parts[i], parts[i + 1].trim());
  }
  return blocks;
}

export type Token = { name: string; value: string; light?: string; dark?: string };

/** The color a token shows in light mode: its light-dark() pair or a plain hex value. */
export const lightValue = (token?: Token) =>
  token?.light ?? (token && /^#[0-9a-f]{3,8}$/i.test(token.value) ? token.value : undefined);

/** Reads the custom properties declared in the "tokens" block. */
export function parseTokens(css: string): Token[] {
  const block = cssBlocks(css).get("tokens") ?? "";
  const tokens: Token[] = [];
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    const clean = value.replace(/\s+/g, " ").trim();
    const pair = /^light-dark\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)$/.exec(clean);
    tokens.push({ name, value: clean, light: pair?.[1], dark: pair?.[2] });
  }
  return tokens;
}

/* Raw files */

/** Every file inside skills/, as path segments: ["minimalism", "components", "button.md"]. */
export const listSkillFiles = cache(async (): Promise<string[][]> => {
  const entries = await fs.readdir(SKILLS_DIR, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && !entry.name.startsWith("."))
    .map((entry) => path.relative(SKILLS_DIR, path.join(entry.parentPath, entry.name)).split(path.sep))
    .sort((a, b) => a.join("/").localeCompare(b.join("/")));
});
