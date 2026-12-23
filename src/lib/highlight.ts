import { createHighlighter, type Highlighter } from "shiki";

const THEMES = { light: "github-light", dark: "github-dark" } as const;
const LANGS = ["html", "css", "javascript", "typescript", "tsx", "bash", "json", "markdown", "yaml"];
const ALIASES: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  md: "markdown",
  yml: "yaml",
};

let highlighter: Promise<Highlighter> | undefined;

/** Server-side highlighting with both color themes as CSS variables. */
export async function highlight(code: string, lang: string) {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES), langs: LANGS });
  const resolved = ALIASES[lang] ?? lang;
  return (await highlighter).codeToHtml(code, {
    lang: LANGS.includes(resolved) ? resolved : "text",
    themes: THEMES,
    defaultColor: false,
  });
}
