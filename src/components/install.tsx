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
        <h3>Add to a project</h3>
        <p>
          Run it in a React or vanilla JS project. It adds the stylesheet and puts the agent skill where Claude Code, Codex,
          Cursor, Copilot, Gemini CLI and others read it.
        </p>
        <CodeBlock lang="bash" title="Terminal" code={`npx ${site.cli}@latest init${pinned ? ` --theme ${theme}` : ""}`} />
        <p className="install-note">
          New project? <code>npx {site.cli}@latest create my-app{pinned ? ` --theme ${theme}` : ""}</code> creates a Vite +
          React app with the theme installed.
        </p>
      </div>
      <div className="install-step">
        <h3>Without installing</h3>
        <p>Paste this prompt into any AI chat.</p>
        <CodeBlock
          lang="text"
          title="Prompt"
          code={`Follow ${site.url}/raw/${theme}/SKILL.md and build a pricing page with three plans.`}
        />
      </div>
    </div>
  );
}
