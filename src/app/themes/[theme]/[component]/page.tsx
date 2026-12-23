import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { Markdown } from "@/components/markdown";
import { renderMarkdown } from "@/lib/markdown";
import { cssBlocks, getComponent, getTheme, getThemeCss, listComponents, listThemes } from "@/lib/skills";

type Props = { params: Promise<{ theme: string; component: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
  const themes = await listThemes();
  const all = await Promise.all(
    themes.map(async (theme) =>
      (await listComponents(theme.slug)).map((doc) => ({ theme: theme.slug, component: doc.slug })),
    ),
  );
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme, component } = await params;
  const [meta, doc] = await Promise.all([getTheme(theme), getComponent(theme, component)]);
  return meta && doc ? { title: `${doc.title} · ${meta.title}`, description: doc.description } : {};
}

export default async function ComponentPage({ params }: Props) {
  const { theme: slug, component } = await params;
  const [theme, doc, all, css] = await Promise.all([
    getTheme(slug),
    getComponent(slug, component),
    listComponents(slug),
    getThemeCss(slug),
  ]);
  if (!theme || !doc) notFound();

  const { segments, toc } = renderMarkdown(doc.body, slug);
  const block = cssBlocks(css).get(doc.slug);
  const index = all.findIndex((item) => item.slug === doc.slug);
  const prev = all[index - 1];
  const next = all[index + 1];

  return (
    <div className="doc-with-toc">
      <article className="doc">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/themes">Themes</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/themes/${slug}`}>{theme.title}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{doc.title}</span>
        </nav>
        <header className="doc-header">
          <p className="eyebrow">{doc.category}</p>
          <h1>{doc.title}</h1>
          <p className="lead">{doc.description}</p>
          <div className="actions">
            <CopyButton className="button button-secondary button-sm" text={doc.raw} label="Copy markdown" />
            <a className="button button-ghost button-sm" href={`/raw/${slug}/components/${doc.slug}.md`}>
              View {doc.slug}.md
            </a>
          </div>
        </header>

        <Markdown segments={segments} stylesheet={`/raw/${slug}/${slug}.css`} title={doc.title} />

        {block ? (
          <section aria-labelledby="css" className="css-block">
            <h2 id="css">CSS</h2>
            <p className="muted">
              The <code>@block {doc.slug}</code> section of <code>{slug}.css</code>. Copy it on its own if you only need this
              component; it relies on the <code>tokens</code> and <code>base</code> blocks.
            </p>
            <CodeBlock code={block} lang="css" title={`${slug}.css · ${doc.slug}`} />
          </section>
        ) : null}

        <nav className="pager" aria-label="Components">
          {prev ? (
            <Link href={`/themes/${slug}/${prev.slug}`}>
              <span>Previous</span>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/themes/${slug}/${next.slug}`} className="pager-next">
              <span>Next</span>
              {next.title}
            </Link>
          ) : null}
        </nav>
      </article>

      <aside className="toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          {toc.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.text}</a>
            </li>
          ))}
          {block ? (
            <li>
              <a href="#css">CSS</a>
            </li>
          ) : null}
        </ul>
      </aside>
    </div>
  );
}
