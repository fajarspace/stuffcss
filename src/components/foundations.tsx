import type { Token } from "@/lib/skills";
import { Preview } from "./preview";

const HEX = /^#[0-9a-f]{3,8}$/i;

const px = (value: string) => {
  const rem = /^([\d.]+)rem$/.exec(value);
  return rem ? `${Number(rem[1]) * 16}px` : value;
};

const firstFamily = (stack: string) => stack.split(",")[0].trim().replace(/^["']|["']$/g, "");

/** Type is drawn inside the theme's own stylesheet, so its fonts load and show. */
function typeSpecimen(fonts: Token[], sizes: Token[]) {
  const label = (text: string) =>
    `<span style="font-family:var(--font-mono);font-size:12px;line-height:1.4;color:var(--fg-subtle)">${text}</span>`;
  const row = (left: string, right: string) =>
    `<div style="display:grid;grid-template-columns:9rem minmax(0,1fr);gap:1rem;align-items:baseline;padding:.75rem 0;border-bottom:1px solid var(--border)">${left}${right}</div>`;
  const sample = (style: string, text: string) =>
    `<span style="${style};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.15">${text}</span>`;

  return [
    `<p class="display" style="margin-bottom:1.5rem">Display</p>`,
    ...fonts.map((font) =>
      row(label(`--${font.name}<br>${firstFamily(font.value)}`), sample(`font-family:var(--${font.name});font-size:1.75rem`, "Aa Bb Gg Qq 0123")),
    ),
    ...sizes
      .slice()
      .reverse()
      .map((size) => row(label(`--${size.name} · ${px(size.value)}`), sample(`font-size:var(--${size.name})`, "The quick brown fox"))),
  ].join("\n");
}

type Props = { tokens: Token[]; stylesheet: string; title: string };

export function Foundations({ tokens, stylesheet, title }: Props) {
  const colors = tokens.filter((token) => (token.light && token.dark) || HEX.test(token.value));
  const fonts = tokens.filter((token) => /^font-/.test(token.name));
  const type = tokens.filter((token) => /^text-/.test(token.name));
  const space = tokens.filter((token) => /^space-/.test(token.name));
  const radius = tokens.filter((token) => /^radius/.test(token.name));

  return (
    <div className="foundations">
      <section aria-labelledby="color">
        <h3 id="color">Color</h3>
        <p className="muted">
          Pairs are <code>light-dark()</code>: left half light, right half dark. A single swatch is the same in both modes.
        </p>
        <ul className="swatches">
          {colors.map((token) => (
            <li key={token.name}>
              <span className="swatch" aria-hidden="true">
                <span style={{ background: token.light ?? token.value }} />
                <span style={{ background: token.dark ?? token.value }} />
              </span>
              <code>--{token.name}</code>
              <span className="swatch-values">{token.light ? `${token.light} · ${token.dark}` : token.value}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="type">
        <h3 id="type">Type</h3>
        <Preview html={typeSpecimen(fonts, type)} stylesheet={stylesheet} title={`${title} type scale`} />
      </section>

      <div className="foundations-pair">
        <section aria-labelledby="space">
          <h3 id="space">Spacing</h3>
          <ul className="scale">
            {space.map((token) => (
              <li key={token.name}>
                <code>--{token.name}</code>
                <span className="scale-value">{px(token.value)}</span>
                <span className="space-bar" style={{ width: token.value }} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="radius">
          <h3 id="radius">Radius</h3>
          <ul className="radii">
            {radius.map((token) => (
              <li key={token.name}>
                <span className="radius-box" style={{ borderRadius: token.value }} />
                <code>--{token.name}</code>
                <span className="scale-value">{token.value === "9999px" ? "full" : token.value}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
