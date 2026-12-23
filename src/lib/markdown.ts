import { Marked, type Token } from "marked";

/**
 * Turns a skill's markdown into segments the page renders in order:
 * plain HTML, highlighted code, or a live preview (```html preview).
 *
 * Links written for the agent (./button.md, components/button.md,
 * examples/app.html) are rewritten to the matching docs pages.
 */

export type Segment =
  | { kind: "html"; html: string }
  | { kind: "code"; lang: string; code: string }
  | { kind: "preview"; lang: string; code: string; height?: number };

export type TocItem = { id: string; text: string };

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const escapeAttr = escapeHtml;

const plain = (text: string) =>
  text
    .replace(/<[^>]+>/g, "")
    .replace(/[`*_~]/g, "")
    .trim();

export const slugify = (text: string) =>
  plain(text)
    .toLowerCase()
    .replace(/&[a-z]+;/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-");

function rewriteHref(href: string, theme: string) {
  if (/^(https?:|mailto:|#|\/)/.test(href)) return href;
  const doc = /^(?:\.\.?\/)*(?:components\/)?([a-z0-9-]+)\.md(#.*)?$/.exec(href);
  if (doc) return `/themes/${theme}/${doc[1]}${doc[2] ?? ""}`;
  if (/^(?:\.\.?\/)*SKILL\.md$/.test(href)) return `/themes/${theme}/skill`;
  return `/raw/${theme}/${href.replace(/^(?:\.\.?\/)+/, "")}`;
}

function createMarked(theme: string) {
  return new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth, text }) {
        return `<h${depth} id="${slugify(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const url = rewriteHref(href, theme);
        const external = /^https?:/.test(url);
        return `<a href="${escapeAttr(url)}"${title ? ` title="${escapeAttr(title)}"` : ""}${
          external ? ' target="_blank" rel="noopener noreferrer"' : ""
        }>${this.parser.parseInline(tokens)}</a>`;
      },
      codespan({ text }) {
        const doc = /^components\/([a-z0-9-]+)\.md$/.exec(text);
        const code = `<code>${escapeHtml(text)}</code>`;
        return doc ? `<a href="/themes/${theme}/${doc[1]}">${code}</a>` : code;
      },
    },
  });
}

/** Keeps only the "## heading" section (without the heading itself). */
export function sliceSection(markdown: string, heading: string) {
  const lines = markdown.split("\n");
  const out: string[] = [];
  let inside = false;
  let fence = false;

  for (const line of lines) {
    if (/^(```|~~~)/.test(line)) fence = !fence;
    if (!fence && /^##\s/.test(line)) {
      if (inside) break;
      inside = line.replace(/^##\s+/, "").trim() === heading;
      continue;
    }
    if (inside) out.push(line);
  }

  return out.join("\n").trim();
}

export function renderMarkdown(markdown: string, theme: string) {
  const marked = createMarked(theme);
  const tokens = marked.lexer(markdown);
  const segments: Segment[] = [];
  const toc: TocItem[] = [];
  let buffer: Token[] = [];

  const flush = () => {
    if (!buffer.length) return;
    segments.push({ kind: "html", html: marked.parser(Object.assign(buffer, { links: tokens.links })) });
    buffer = [];
  };

  for (const token of tokens) {
    if (token.type === "heading" && token.depth === 1) continue;

    if (token.type === "code") {
      const info: string = token.lang ?? "";
      const [lang = "text", ...flags] = info.trim().split(/\s+/);
      flush();
      if (flags.includes("preview")) {
        const height = flags.find((flag) => flag.startsWith("height="))?.slice(7);
        segments.push({ kind: "preview", lang, code: String(token.text), height: height ? Number(height) : undefined });
      } else {
        segments.push({ kind: "code", lang: lang || "text", code: String(token.text) });
      }
      continue;
    }

    if (token.type === "heading" && token.depth === 2) {
      const text = String(token.text);
      toc.push({ id: slugify(text), text: plain(text) });
    }
    buffer.push(token);
  }

  flush();
  return { segments, toc };
}
