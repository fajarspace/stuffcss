import type { ReactNode } from "react";
import { vars } from "@/lib/css-vars";

type Props = {
  /** Gzipped kB per theme. */
  sizes: { title: string; size: number }[];
  /** Class names every theme has. */
  classes: string[];
  /** How many tokens every theme has, and a few of their colors to show. */
  tokens: { count: number; colors: string[] };
  /** The fewest component docs a theme has, and some of the files. */
  docs: { count: number; files: string[] };
};

function Card({
  kind,
  name,
  value,
  unit,
  note,
  children,
}: {
  kind: string;
  name: string;
  value: number | string;
  unit?: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <div className={`param param-${kind}`}>
      <dt>
        <span className="param-cell" aria-hidden="true" />
        {name}
      </dt>
      <dd className="param-value">
        {typeof value === "number" ? <span data-count={value}>{value}</span> : value}
        {unit ? <span className="param-unit">{unit}</span> : null}
      </dd>
      <dd className="param-note">{note}</dd>
      <dd className="param-art" aria-hidden="true">
        {children}
      </dd>
    </div>
  );
}

/**
 * What a theme measures up to, each number next to a picture of the thing it counts. The cards sit in a hairline grid
 * like the steps (.param-cell is a card's part of it). Their borders carry a light that
 * travels from card to card, and glow near the pointer (data-glow: ScrollEffects sets --mx / --my on every card).
 */
export function Parameters({ sizes, classes, tokens, docs }: Props) {
  const largest = Math.max(...sizes.map(({ size }) => size));
  return (
    <dl className="params" data-reveal="stagger" data-glow>
      <Card
        kind="size"
        name="Stylesheet size"
        value={largest.toFixed(1)}
        unit="kB"
        note="One CSS file. This is the largest theme, gzipped, web fonts not counted."
      >
        {sizes.map(({ title, size }, index) => (
          <span key={title} className="param-bar" style={vars({ part: size / largest, k: index })}>
            <span>{title}</span>
            <i />
            <span>{size.toFixed(1)} kB</span>
          </span>
        ))}
      </Card>
      <Card
        kind="classes"
        name="Shared classes"
        value={classes.length}
        note="The same names in every theme, so your markup survives a redesign."
      >
        {classes.map((name, index) => (
          <span key={name} style={vars({ k: (index * 7) % 12 })}>
            .{name}
          </span>
        ))}
      </Card>
      <Card kind="deps" name="Dependencies" value={0} note="Plain CSS with no build step and no runtime, in any framework.">
        <span>
          &quot;dependencies&quot;: <b>{"{}"}</b>
        </span>
      </Card>
      <Card
        kind="tokens"
        name="Shared tokens"
        value={tokens.count}
        note="Color, type, spacing and radius, each one a CSS variable you can override."
      >
        {tokens.colors.map((color, index) => (
          <i key={index} style={{ background: color }} />
        ))}
      </Card>
      <Card
        kind="docs"
        name="Docs per theme"
        value={docs.count}
        unit="+"
        note="Usage, classes, rules and accessibility notes your agent can open."
      >
        {docs.files.map((file) => (
          <span key={file}>{file}</span>
        ))}
      </Card>
      <Card kind="modes" name="Color modes" value={2} note="Light and dark in every component, following the system or your toggle.">
        <span>Aa</span>
        <span>Aa</span>
      </Card>
    </dl>
  );
}
