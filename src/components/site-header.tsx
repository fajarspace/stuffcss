import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand" aria-label="stuffcss home">
          <Logo />
        </Link>
        <nav aria-label="Main" className="site-nav">
          <Link href="/themes">Themes</Link>
          <Link href="/#install">Install</Link>
          <a href={site.repo} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
