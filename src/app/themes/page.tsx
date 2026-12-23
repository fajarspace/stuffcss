import type { Metadata } from "next";
import { ThemeCard } from "@/components/theme-card";
import { listThemes } from "@/lib/skills";

export const metadata: Metadata = {
  title: "Themes",
  description: "Every stuffcss theme is an agent skill with tokens, a stylesheet and documentation for each component.",
};

export default async function ThemesPage() {
  const themes = await listThemes();

  return (
    <main className="page">
      <header className="page-header">
        <p className="eyebrow">Themes</p>
        <h1>Pick a look</h1>
        <p className="lead">Every theme is a complete skill. Install one, and your agent builds in that style.</p>
      </header>
      <div className="theme-grid">
        {themes.map((theme) => (
          <ThemeCard key={theme.slug} theme={theme} />
        ))}
        <div className="theme-card theme-card-soon">
          <p>More themes are on the way.</p>
          <p className="muted">Each one is just a folder in skills/.</p>
        </div>
      </div>
    </main>
  );
}
