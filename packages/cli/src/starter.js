// The page a new project starts with. The site shows the same markup in the browser of its terminal demo.
const SITE = "https://stuffcss.com";

/**
 * The starter page: a navbar, a short hero and three cards, all theme classes.
 * @param {{ name: string, theme: { slug: string, title: string }, react: boolean, appFile?: string }} options
 */
export function starterMarkup({ name, theme, react, appFile }) {
  const cls = react ? "className" : "class";
  const docs = `${SITE}/themes/${theme.slug}`;
  const code = (text) => `<code>${text}</code>`;
  const where = react
    ? `${code("src/stuff.css")}, imported in ${code(`src/main.${appFile?.endsWith(".jsx") ? "jsx" : "tsx"}`)} before your own CSS.`
    : `${code("css/stuff.css")}, linked in ${code("index.html")} before your own CSS.`;
  const edit = react ? code(appFile ?? "src/App.tsx") : code("index.html");
  const button = react
    ? `<button ${cls}="btn" type="button" onClick={() => setCount((value) => value + 1)}>
              Clicked {count} {count === 1 ? "time" : "times"}
            </button>`
    : `<a ${cls}="btn" href="${docs}">Browse components</a>`;
  const secondary = react
    ? `<a ${cls}="btn btn-secondary" href="${docs}">Browse components</a>`
    : `<a ${cls}="btn btn-secondary" href="${SITE}">About stuffcss</a>`;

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
          <p ${cls}="eyebrow">${react ? "Vite + React" : "HTML"} + ${theme.title}</p>
          <h1 ${cls}="display">Your project is ready.</h1>
          <p ${cls}="lead">
            Edit ${edit}, or ask your agent to build a page with the ${theme.slug} skill.
          </p>
          <div ${cls}="row gap-sm">
            ${button}
            ${secondary}
          </div>
        </div>

        <div ${cls}="grid">
          <article ${cls}="card">
            <div ${cls}="card-header">
              <h2 ${cls}="card-title">Stylesheet</h2>
              <p ${cls}="card-description">${where}</p>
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
