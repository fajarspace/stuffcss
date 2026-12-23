import fs from "node:fs/promises";
import path from "node:path";
import { SKILLS_DIR, listSkillFiles } from "@/lib/skills";

/**
 * Serves skill files as they are on disk, so agents can fetch them:
 *   /raw/minimalism/SKILL.md
 *   /raw/minimalism/minimalism.css
 *   /raw/minimalism/components/button.md
 */

export const dynamic = "force-static";
export const dynamicParams = false;

const TYPES: Record<string, string> = {
  ".md": "text/markdown; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

export async function generateStaticParams() {
  return (await listSkillFiles()).map((segments) => ({ path: segments }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const file = path.join(SKILLS_DIR, ...segments);

  if (!file.startsWith(SKILLS_DIR + path.sep)) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const body = await fs.readFile(file);
    return new Response(body, {
      headers: {
        "Content-Type": TYPES[path.extname(file)] ?? "text/plain; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
