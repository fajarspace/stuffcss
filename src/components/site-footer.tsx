import Image from "next/image";
import { getContributors } from "@/lib/contributors";

const SHOWN = 8;

export async function SiteFooter() {
  const contributors = await getContributors();
  const more = contributors.length - SHOWN;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <p>
          Built with{" "}
          <span className="footer-heart" role="img" aria-label="love">
            ♥
          </span>{" "}
          in Indonesia
        </p>
        <div className="footer-people">
          <span id="contributors-label">Contributors</span>
          <ul className="contributors" aria-labelledby="contributors-label">
            {contributors.slice(0, SHOWN).map(({ login, url, avatar }) => (
              <li key={login}>
                <a href={url} target="_blank" rel="noopener noreferrer" title={login}>
                  <Image src={`${avatar}&s=64`} alt={login} width={32} height={32} unoptimized />
                </a>
              </li>
            ))}
            {more > 0 ? <li className="contributors-more">+{more}</li> : null}
          </ul>
        </div>
      </div>
    </footer>
  );
}
