import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { Markdown } from "@/components/markdown";
import { renderMarkdown } from "@/lib/markdown";
import { getTheme } from "@/lib/skills";

type Props = { params: Promise<{ theme: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const theme = await getTheme((await params).theme);
  return theme ? { title: `SKILL.md · ${theme.title}`, description: theme.description } : {};
}

export default async function SkillPage({ params }: Props) {
  const { theme: slug } = await params;
  const theme = await getTheme(slug);
  if (!theme) notFound();

  const frontmatter = /^---\r?\n[\s\S]*?\r?\n---/.exec(theme.raw)?.[0] ?? "";
  const { segments, toc } = renderMarkdown(theme.body, slug);

  return (
    <div className="doc-with-toc">
      <article className="doc">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/themes">Themes</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/themes/${slug}`}>{theme.title}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">SKILL.md</span>
        </nav>
        <header className="doc-header">
          <p className="eyebrow">Skill file</p>
          <h1>SKILL.md</h1>
          <p className="lead">
            This is exactly what your agent reads. The <code>description</code> below tells it when to use the skill; the rest
            tells it how.
          </p>
          <div className="actions">
            <CopyButton className="button" text={theme.raw} label="Copy SKILL.md" />
            <a className="button button-secondary" href={`/raw/${slug}/SKILL.md`}>
              View raw
            </a>
          </div>
        </header>

        <CodeBlock code={frontmatter} lang="yaml" title="Frontmatter" />
        <Markdown segments={segments} stylesheet={`/raw/${slug}/${slug}.css`} title={theme.title} />
      </article>

      <aside className="toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          {toc.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.text}</a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
