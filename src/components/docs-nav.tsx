"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

type Group = { category: string; items: { slug: string; title: string }[] };
type Props = { theme: string; title: string; groups: Group[] };

function NavList({ theme, title, groups }: Props) {
  const pathname = usePathname();
  const base = `/themes/${theme}`;
  const link = (href: string, label: string) => (
    <li key={href}>
      <Link href={href} aria-current={pathname === href ? "page" : undefined}>
        {label}
      </Link>
    </li>
  );

  return (
    <nav aria-label={`${title} docs`} className="docs-nav">
      <p className="docs-nav-heading">{title}</p>
      <ul>
        {link(base, "Overview")}
        {link(`${base}/skill`, "SKILL.md")}
      </ul>
      {groups.map((group) => (
        <div key={group.category}>
          <p className="docs-nav-heading">{group.category}</p>
          <ul>{group.items.map((item) => link(`${base}/${item.slug}`, item.title))}</ul>
        </div>
      ))}
    </nav>
  );
}

export function DocsSidebar(props: Props) {
  return (
    <aside className="docs-sidebar">
      <NavList {...props} />
    </aside>
  );
}

/** The same list in a disclosure, for small screens. Closes after navigating. */
export function DocsMobileNav(props: Props) {
  const pathname = usePathname();
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (details.current) details.current.open = false;
  }, [pathname]);

  return (
    <details ref={details} className="docs-mobile-nav">
      <summary>Menu</summary>
      <NavList {...props} />
    </details>
  );
}
