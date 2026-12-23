import Link from "next/link";
import { Fragment } from "react";
import { gzipSync } from "node:zlib";
import { CopyButton } from "@/components/copy-button";
import { Install } from "@/components/install";
import { LiveCode } from "@/components/live-code";
import { LOGO_S } from "@/components/logo";
import { Parameters } from "@/components/parameters";
import { ScrollEffects } from "@/components/scroll-effects";
import { TerminalDemo } from "@/components/terminal-demo";
import { ThemeCard } from "@/components/theme-card";
import { ThemeTour } from "@/components/theme-tour";
import { vars } from "@/lib/css-vars";
import {
  getThemeCss,
  lightValue,
  listComponents,
  listSkillFiles,
  listThemes,
  parseTokens,
} from "@/lib/skills";
import { site } from "@/lib/site";
import cliPackage from "../../packages/cli/package.json";

const NOTES: Record<string, string> = {
  "SKILL.md": "principles, rules, checklist",
  "components/": "one doc per component",
  "examples/": "full pages built with the theme",
};

/** Every class a stylesheet defines. */
const classNames = (css: string) =>
  new Set(
    [
      ...css
        .replace(/\/\*[\s\S]*?\*\/|"[^"]*"|url\([^)]*\)|@layer[^{;]*/g, "")
        .matchAll(/\.([a-z][\w-]*)/gi),
    ].map((match) => match[1]),
  );

/** A headline split into words, so each one can rise in on its own beat. */
function Words({ text, from = 0 }: { text: string; from?: number }) {
  return text.split(" ").map((word, index) => (
    <Fragment key={index}>
      {index > 0 ? " " : null}
      <span className="word" style={vars({ i: from + index })}>
        {word}
      </span>
    </Fragment>
  ));
}

async function SkillTree({ theme }: { theme: string }) {
  const [files, components] = await Promise.all([
    listSkillFiles(),
    listComponents(theme),
  ]);
  const own = files
    .filter(([root]) => root === theme)
    .map((segments) => segments.slice(1));
  const top = own
    .filter((segments) => segments.length === 1)
    .map(([name]) => name)
    .sort((a, b) => Number(b === "SKILL.md") - Number(a === "SKILL.md"));
  const examples = own
    .filter(([dir]) => dir === "examples")
    .map((segments) => segments.slice(1).join("/"));
  const shown = components.slice(0, 3).map((doc) => `${doc.slug}.md`);
  const rest = components.length - shown.length;

  const lines: [string, string, string?][] = [["", `skills/${theme}/`]];
  top.forEach((name) =>
    lines.push([
      "├── ",
      name,
      NOTES[name] ??
        (name.endsWith(".css")
          ? "tokens and every component, in cascade layers"
          : undefined),
    ]),
  );
  const indent = examples.length ? "│   " : "    ";
  lines.push([
    examples.length ? "├── " : "└── ",
    "components/",
    NOTES["components/"],
  ]);
  shown.forEach((name, index) =>
    lines.push([
      `${indent}${rest > 0 || index < shown.length - 1 ? "├── " : "└── "}`,
      name,
    ]),
  );
  if (rest > 0) lines.push([`${indent}└── `, `… ${rest} more`]);
  if (examples.length) {
    lines.push(["└── ", "examples/", NOTES["examples/"]]);
    examples.forEach((name, index) =>
      lines.push([
        index === examples.length - 1 ? "    └── " : "    ├── ",
        name,
      ]),
    );
  }

  return (
    <pre
      className="tree"
      aria-label={`Files in the ${theme} skill`}
      data-reveal="up"
    >
      {lines.map(([branch, name, note], index) => (
        <span key={index} className="tree-line" style={vars({ i: index })}>
          <span>
            <span className="tree-branch">{branch}</span>
            <span className="tree-name">{name}</span>
          </span>
          {note ? <span className="tree-note">{note}</span> : null}
        </span>
      ))}
    </pre>
  );
}

export default async function Home() {
  const [themes, files] = await Promise.all([listThemes(), listSkillFiles()]);
  const featured =
    themes.find((theme) => theme.slug === "minimalism") ?? themes[0];
  const ordered = [featured, ...themes.filter((theme) => theme !== featured)];

  const details = await Promise.all(
    ordered.map(async (theme) => {
      const [css, components] = await Promise.all([
        getThemeCss(theme.slug),
        listComponents(theme.slug),
      ]);
      return { theme, css, tokens: parseTokens(css), components };
    }),
  );

  // The live preview: every theme that ships the shared example landing page.
  const examples = new Set(files.map((segments) => segments.join("/")));
  const tour = details
    .filter(({ theme }) => examples.has(`${theme.slug}/examples/landing.html`))
    .map(({ theme }) => ({
      slug: theme.slug,
      title: theme.title,
      tagline: theme.tagline,
    }));

  const liveThemes = ordered.map(({ slug }) => slug);

  // The terminal demo lists themes the way the CLI does: by name.
  const demoThemes = [...themes]
    .sort((a, b) => a.slug.localeCompare(b.slug))
    .map(({ slug, title, tagline, version }) => ({
      slug,
      title,
      tagline,
      version,
    }));

  // What the themes measure up to, all read from skills/.
  const shared = (sets: Set<string>[]) =>
    [...(sets[0] ?? [])].filter((name) => sets.every((set) => set.has(name)));
  const sharedTokens = shared(
    details.map(
      ({ tokens }) =>
        new Set(
          tokens
            .map((token) => token.name)
            .filter((name) => !name.startsWith("_")),
        ),
    ),
  );
  const sharedClasses = shared(details.map(({ css }) => classNames(css)));
  const sizes = details.map(({ theme, css }) => ({
    title: theme.title,
    size: gzipSync(css).length / 1000,
  }));
  const docs = Math.min(...details.map(({ components }) => components.length));
  // The boldest set of status colors: the last theme's, in light mode.
  const lastTokens = new Map(
    details.at(-1)?.tokens.map((token) => [token.name, token]),
  );
  const colors = ["primary", "warning", "success", "info", "danger"]
    .map((name) => lightValue(lastTokens.get(name)))
    .filter((color) => color !== undefined);

  // The three "how it works" panels.
  const installCommand = `npx ${site.cli}@latest init`;
  const featuredDocs = details[0]?.components ?? [];
  const picked = ["card", "table"].filter((slug) =>
    featuredDocs.some((doc) => doc.slug === slug),
  );
  const loaded = (
    picked.length ? picked : featuredDocs.slice(0, 2).map((doc) => doc.slug)
  ).map((slug) => `${slug}.md`);
  const prompt = `Build a pricing page with three plans, ${featured.slug} theme.`;

  return (
    <main className="landing">
      <ScrollEffects />
      <div className="scroll-progress" aria-hidden="true" />

      <section className="hero" aria-labelledby="hero-title">
        <svg className="hero-s" viewBox="4 6 24 20" aria-hidden="true">
          <path pathLength="1" d={LOGO_S} />
        </svg>
        <div className="page hero-grid">
          <div className="hero-head">
            <Link className="pill" href="/themes">
              <span className="pill-tag">2.0</span>
              UI themes as agent skills
              <span className="pill-arrow" aria-hidden="true">
                →
              </span>
            </Link>
            <h1 id="hero-title" className="display">
              <span className="line">
                <Words text="Ship consistent interfaces" />
              </span>
              <span className="line line-muted">
                <Words text="with the AI agent you already use." from={3} />
              </span>
            </h1>
          </div>
          <div className="hero-copy">
            <p className="lead">
              A UI theme your agent can read design principles, tokens, a
              stylesheet and docs for every component. Install it with one
              command, then describe the page you want.
            </p>
            <div className="actions">
              <Link className="button button-lg" href="/themes">
                Browse themes
              </Link>
              <Link
                className="button button-secondary button-lg"
                href="#install"
              >
                Installation
              </Link>
            </div>
            <div className="hero-command">
              <code>
                <span className="hero-command-prompt" aria-hidden="true">
                  $
                </span>
                {installCommand}
              </code>
              <CopyButton text={installCommand} />
            </div>
          </div>
          <div className="hero-demo">
            <TerminalDemo
              themes={demoThemes}
              cli={site.cli}
              version={cliPackage.version}
            />
          </div>
        </div>
      </section>

      <section className="live-section" aria-labelledby="live">
        <LiveCode themes={liveThemes}>
          <div className="section-intro" data-reveal="up">
            <p className="eyebrow">Live code</p>
            <h2 id="live" className="section-title">
              Write a class.
              <br />
              Watch it land.
            </h2>
            <p className="muted">
              The code is plain HTML and the preview loads the real stylesheet.
              The last edit swaps the whole theme.
            </p>
          </div>
        </LiveCode>
      </section>

      <section className="page" aria-labelledby="why">
        <div className="section-intro" data-reveal="up">
          <p className="eyebrow">Why stuffcss</p>
          <h2 id="why" className="section-title">
            Small files.
            <br />
            Shared names.
          </h2>
        </div>
        <Parameters
          sizes={sizes}
          classes={sharedClasses}
          tokens={{ count: sharedTokens.length, colors }}
          docs={{
            count: docs,
            files: featuredDocs.slice(0, 3).map((doc) => `${doc.slug}.md`),
          }}
        />
      </section>

      {tour.length ? <ThemeTour themes={tour} /> : null}

      <section className="page" aria-labelledby="how">
        <div className="section-intro" data-reveal="up">
          <p className="eyebrow">How it works</p>
          <h2 id="how" className="section-title">
            Install once.
            <br />
            Build consistently.
          </h2>
        </div>
        <ol className="steps" data-reveal="stagger">
          <li className="step">
            <div className="step-visual diff" aria-hidden="true">
              <p className="diff-file">src/main.tsx</p>
              <pre className="diff-code">
                <span className="diff-line">
                  import {"{"} createRoot {"}"} from
                  &quot;react-dom/client&quot;;
                </span>
                <span className="diff-line diff-add">
                  import &quot;./stuff.css&quot;;
                </span>
                <span className="diff-line">
                  import &quot;./index.css&quot;;
                </span>
              </pre>
              <p className="diff-file diff-file-new">
                .claude/skills/{featured.slug}/{" "}
                <span className="diff-badge">new</span>
              </p>
              <p className="diff-file diff-file-new">
                .agents/skills/{featured.slug}/{" "}
                <span className="diff-badge">new</span>
              </p>
            </div>
            <span className="step-number">01</span>
            <h3>Install a theme</h3>
            <p>
              One command adds the stylesheet to a React or vanilla JS project and the
              skill to the folder your agent reads.
            </p>
          </li>
          <li className="step">
            <div className="step-visual chat" aria-hidden="true">
              <p className="bubble bubble-user">{prompt}</p>
              <p className="bubble bubble-agent">
                <span className="typing">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="reply">
                  Using <b>{featured.slug}</b>/SKILL.md
                </span>
              </p>
            </div>
            <span className="step-number">02</span>
            <h3>Describe the page</h3>
            <p>
              <span className="quote">&ldquo;{prompt}&rdquo;</span>
            </p>
          </li>
          <li className="step">
            <ul className="step-visual checklist" aria-hidden="true">
              {[
                "Principles from SKILL.md",
                `Opened ${loaded.join(" and ")}`,
                "Ran the checklist",
              ].map((item, index) => (
                <li key={item} style={vars({ k: index })}>
                  <span className="tick" />
                  {item}
                </li>
              ))}
            </ul>
            <span className="step-number">03</span>
            <h3>Get consistent UI</h3>
            <p>
              The agent applies the principles, reads only the component docs it
              needs and checks the result against the checklist.
            </p>
          </li>
        </ol>
      </section>

      <section className="page" aria-labelledby="themes">
        <div className="section-head">
          <div className="section-intro" data-reveal="up">
            <p className="eyebrow">Themes</p>
            <h2 id="themes" className="section-title">
              Change the look, not the markup.
            </h2>
            <p className="muted">
              All themes share the same class names and tokens. Switching themes
              means swapping one stylesheet.
            </p>
          </div>
          <Link href="/themes">All themes →</Link>
        </div>
        <div className="theme-grid" data-reveal="stagger">
          {themes.map((theme) => (
            <ThemeCard key={theme.slug} theme={theme} />
          ))}
          <div className="theme-card theme-card-soon">
            <p>More themes coming soon.</p>
          </div>
        </div>
      </section>

      <section className="page anatomy" aria-labelledby="anatomy">
        <div className="section-intro" data-reveal="up">
          <p className="eyebrow">Inside a skill</p>
          <h2 id="anatomy" className="section-title">
            Plain files.
            <br />
            No build step.
          </h2>
          <p className="muted">
            The agent reads <code>SKILL.md</code> first and opens component docs
            only when it needs them. This documentation is generated from the
            same files, so it always matches what the agent reads.
          </p>
        </div>
        <SkillTree theme={featured.slug} />
      </section>

      <section
        className="install-tile"
        id="install"
        aria-labelledby="install-title"
      >
        <div className="page">
          <div className="section-intro" data-reveal="up">
            <p className="eyebrow">Install</p>
            <h2 id="install-title" className="section-title">
              Get started.
            </h2>
          </div>
          <Install theme={featured.slug} reveal />
        </div>
      </section>
    </main>
  );
}
