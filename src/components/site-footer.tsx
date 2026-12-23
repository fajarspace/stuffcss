import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span>Stuff · UI themes as agent skills · MIT</span>
        <span>
          <a href={site.repo} target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          {" · "}
          <a href="https://github.com/fajarspace" target="_blank" rel="noopener noreferrer">
            fajarspace
          </a>
        </span>
      </div>
    </footer>
  );
}
