import { getTheme, listThemes } from "@/lib/skills";
import { starterMarkup } from "../../../../packages/cli/src/starter.js";

/**
 * The page `stuffcss create` starts a React project with, as plain HTML. The landing page's terminal demo opens
 * it in its browser window, so what it shows is what the CLI really writes.
 */

export const dynamic = "force-static";
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listThemes()).map(({ slug }) => ({ theme: slug }));
}

/** The starter's JSX is HTML apart from class names and the counter button. */
const toHtml = (jsx: string) =>
  jsx
    .replaceAll("className=", "class=")
    .replace(/ onClick=\{[^}]*\}/g, "")
    .replace(/\{count\} \{[^}]*\}/g, "0 times");

export async function GET(_request: Request, { params }: { params: Promise<{ theme: string }> }) {
  const theme = await getTheme((await params).theme);
  if (!theme) return new Response("Not found", { status: 404 });
  const markup = toHtml(starterMarkup({ name: "my-app", theme, react: true, appFile: "src/App.tsx" }));
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>my-app</title>
    <link rel="stylesheet" href="/raw/${theme.slug}/${theme.slug}.css" />
  </head>
  <body>
      ${markup}
  </body>
</html>
`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
