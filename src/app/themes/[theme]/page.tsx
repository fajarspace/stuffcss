import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton } from "@/components/copy-button";
import { Foundations } from "@/components/foundations";
import { Install } from "@/components/install";
import { Markdown } from "@/components/markdown";
import { renderMarkdown, sliceSection } from "@/lib/markdown";
import { getTheme, getThemeCss, listComponents, parseTokens } from "@/lib/skills";

type Props = { params: Promise<{ theme: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const theme = await getTheme((await params).theme);
  return theme ? { title: `${theme.title} theme`, description: theme.tagline || theme.description } : {};
}

export default async function ThemePage({ params }: Props) {
  const { theme: slug } = await params;
  const theme = await getTheme(slug);
  if (!theme) notFound();

  const [css, components] = await Promise.all([getThemeCss(slug), listComponents(slug)]);
  const principles = renderMarkdown(sliceSection(theme.body, "Principles"), slug);
  const stylesheet = `/raw/${slug}/${slug}.css`;

  return (
    <div className="doc-with-toc">
      <article className="doc">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/themes">Themes</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{theme.title}</span>
        </nav>
        <header className="doc-header">
          <p className="eyebrow">Theme · v{theme.version}</p>
          <h1>{theme.title}</h1>
          <p className="lead">{theme.tagline}</p>
          <div className="actions">
            <CopyButton className="button" text={theme.raw} label="Copy SKILL.md" />
            <Link className="button button-secondary" href={`/themes/${slug}/skill`}>
              Read SKILL.md
            </Link>
            <a className="button button-secondary" href={stylesheet} download>
              Download {slug}.css
            </a>
          </div>
        </header>

        <section aria-labelledby="principles">
          <h2 id="principles">Principles</h2>
          <Markdown segments={principles.segments} stylesheet={stylesheet} title={theme.title} />
        </section>

        <section aria-labelledby="components">
          <h2 id="components">Components</h2>
          <ul className="component-grid">
            {components.map((doc) => (
              <li key={doc.slug}>
                <Link href={`/themes/${slug}/${doc.slug}`} className="component-card">
                  <span className="component-card-category">{doc.category}</span>
                  <span className="component-card-title">{doc.title}</span>
                  <span className="component-card-description">{doc.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="foundations">
          <h2 id="foundations">Foundations</h2>
          <Foundations tokens={parseTokens(css)} stylesheet={stylesheet} title={theme.title} />
        </section>

        <section aria-labelledby="install">
          <h2 id="install">Install</h2>
          <Install theme={slug} pinned />
        </section>
      </article>

      <aside className="toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          <li><a href="#principles">Principles</a></li>
          <li><a href="#components">Components</a></li>
          <li><a href="#foundations">Foundations</a></li>
          <li><a href="#install">Install</a></li>
        </ul>
      </aside>
    </div>
  );
}
