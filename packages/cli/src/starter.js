// The page a new project starts with. The site shows the same markup in the browser of its terminal demo.
const SITE = "https://stuffcss.com";

/**
 * The starter page: a navbar, a short hero and three cards, all theme classes.
 * @param {{ name: string, theme: { slug: string, title: string }, react: boolean, appFile: string }} options
 * appFile: the file that holds this markup
 */
export function starterMarkup({ name, theme, react, appFile }) {
  const cls = react ? "className" : "class";
  const docs = `${SITE}/themes/${theme.slug}`;
  const code = (text) => `<code>${text}</code>`;
  const entry = react ? `src/main.${appFile.endsWith(".jsx") ? "jsx" : "tsx"}` : appFile;
  const button = react
    ? `<button ${cls}="btn" type="button" onClick={() => setCount((value) => value + 1)}>
              Clicked {count} {count === 1 ? "time" : "times"}
            </button>`
    : `<button ${cls}="btn" type="button" id="counter">Clicked 0 times</button>`;

  return `<header ${cls}="navbar navbar-contained">
        <a ${cls}="navbar-brand" href="/">${name}</a>
        <nav aria-label="Main">
          <ul ${cls}="navbar-links">
            <li><a href="/" aria-current="page">Home</a></li>
            <li><a href="${docs}">Components</a></li>
          </ul>
        </nav>
        <div ${cls}="navbar-actions">
          <span ${cls}="badge">${theme.title}</span>
        </div>
      </header>

      <main ${cls}="container section stack gap-xl">
        <div ${cls}="stack gap-md">
          <p ${cls}="eyebrow">Vite + ${react ? "React" : "JavaScript"} + ${theme.title}</p>
          <h1 ${cls}="display">Your project is ready.</h1>
          <p ${cls}="lead">
            Edit ${code(appFile)}, or ask your agent to build a page with the ${theme.slug} skill.
          </p>
          <div ${cls}="row gap-sm">
            ${button}
            <a ${cls}="btn btn-secondary" href="${docs}">Browse components</a>
          </div>
        </div>

        <div ${cls}="grid">
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Stylesheet</h2>
              <p ${cls}="card-description">${code("src/stuff.css")}, imported in ${code(entry)} before your own CSS.</p>
            </div>
          </article>
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Agent skill</h2>
              <p ${cls}="card-description">
                The ${code(theme.slug)} skill documents the theme's components for your agent.
              </p>
            </div>
          </article>
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Switch themes</h2>
              <p ${cls}="card-description">Run ${code("npx stuffcss init")} and choose another theme. The markup stays the same.</p>
            </div>
          </article>
        </div>
      </main>`;
}
