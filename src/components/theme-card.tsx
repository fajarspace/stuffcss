import Link from "next/link";
import { vars } from "@/lib/css-vars";
import { getThemeCss, lightValue, listComponents, parseTokens, type Theme } from "@/lib/skills";

export async function ThemeCard({ theme }: { theme: Theme }) {
  const [css, components] = await Promise.all([getThemeCss(theme.slug), listComponents(theme.slug)]);
  const tokens = new Map(parseTokens(css).map((token) => [token.name, token]));

  return (
    <Link href={`/themes/${theme.slug}`} className="theme-card" data-spotlight>
      <div className="theme-card-swatches" aria-hidden="true">
        {theme.swatches.map((name, index) => (
          <span key={name} style={{ background: lightValue(tokens.get(name)) ?? "transparent", ...vars({ j: index }) }} />
        ))}
      </div>
      <div className="theme-card-body">
        <div className="theme-card-title">
          <h3>{theme.title}</h3>
          <span className="tag">v{theme.version}</span>
        </div>
        <p>{theme.tagline}</p>
        <p className="theme-card-meta">
          {components.length} components · SKILL.md · {theme.slug}.css
        </p>
      </div>
    </Link>
  );
}
