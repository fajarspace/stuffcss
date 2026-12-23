import { site } from "./site";

export type Contributor = { login: string; url: string; avatar: string };

const FALLBACK: Contributor[] = [
  { login: "fajarspace", url: "https://github.com/fajarspace", avatar: "https://avatars.githubusercontent.com/u/52228231?v=4" },
];

type GitHubContributor = { type: string; login: string; html_url: string; avatar_url: string };

async function load(): Promise<Contributor[]> {
  try {
    const repo = new URL(site.repo).pathname;
    const response = await fetch(`https://api.github.com/repos${repo}/contributors?per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) return FALLBACK;
    const people = ((await response.json()) as GitHubContributor[]).filter(({ type }) => type === "User");
    return people.length ? people.map((p) => ({ login: p.login, url: p.html_url, avatar: p.avatar_url })) : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

let cached: Promise<Contributor[]> | undefined;

/**
 * The repo's contributors, most commits first, read from GitHub when the site is built. Every page has the footer, so
 * the request is shared: GitHub allows 60 an hour without a token. If it fails, the build goes on with the maintainer.
 */
export const getContributors = () => (cached ??= load());
