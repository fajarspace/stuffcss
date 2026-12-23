import { site } from "@/lib/site";
import { CodeBlock } from "./code-block";

/**
 * The ways in. `theme` fills the examples; `pinned` adds `--theme` to the CLI command (on a theme's own page),
 * otherwise the CLI asks which theme to use.
 */
export function Install({ theme, pinned = false, reveal = false }: { theme: string; pinned?: boolean; reveal?: boolean }) {
  return (
    <div className="install" data-reveal={reveal ? "stagger" : undefined}>
      <div className="install-step">
        <h3>Into your project</h3>
        <p>
          React or vanilla. Run it in the project folder: it writes the stylesheet, imports it before your own CSS and adds
          the agent skill to <code>.claude/skills/</code>.
        </p>
        <CodeBlock lang="bash" title="Terminal" code={`npx ${site.cli}@latest init${pinned ? ` --theme ${theme}` : ""}`} />
        <p className="install-note">
          No project yet? <code>npx {site.cli}@latest create my-app{pinned ? ` --theme ${theme}` : ""}</code> starts a Vite +
          React app with the theme already in.
        </p>
      </div>
      <div className="install-step">
        <h3>Claude Code plugin</h3>
        <p>Every theme, in every project. Run inside Claude Code.</p>
        <CodeBlock
          lang="bash"
          title="Claude Code"
          code={`/plugin marketplace add ${site.repoSlug}\n/plugin install ${site.plugin}@${site.marketplace}`}
        />
      </div>
      <div className="install-step">
        <h3>Or just link it</h3>
        <p>No install: paste this into any chat and ask for what you need.</p>
        <CodeBlock
          lang="text"
          title="Prompt"
          code={`Follow ${site.url}/raw/${theme}/SKILL.md and build a pricing page with three plans.`}
        />
      </div>
    </div>
  );
}
