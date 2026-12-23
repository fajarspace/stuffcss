import { notFound } from "next/navigation";
import { DocsMobileNav, DocsSidebar } from "@/components/docs-nav";
import { getTheme, groupByCategory, listComponents, listThemes } from "@/lib/skills";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await listThemes()).map((theme) => ({ theme: theme.slug }));
}

type Props = { children: React.ReactNode; params: Promise<{ theme: string }> };

export default async function ThemeLayout({ children, params }: Props) {
  const { theme: slug } = await params;
  const theme = await getTheme(slug);
  if (!theme) notFound();

  const groups = groupByCategory(await listComponents(slug)).map(({ category, items }) => ({
    category,
    items: items.map(({ slug, title }) => ({ slug, title })),
  }));
  const nav = { theme: slug, title: theme.title, groups };

  return (
    <div className="docs">
      <DocsSidebar {...nav} />
      <div className="docs-body">
        <DocsMobileNav {...nav} />
        {children}
      </div>
    </div>
  );
}
