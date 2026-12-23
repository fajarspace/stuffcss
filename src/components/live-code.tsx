"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { demoClock, keyDelay } from "@/lib/demo-clock";
import { Frame } from "./frame";

type Slot = "theme" | "main" | "badge" | "title" | "text" | "button" | "grid" | "card";
type ClassSlot = Exclude<Slot, "theme">;
type Values = Record<Slot, string>;
type Line = { indent: number; tag: string; slot?: ClassSlot; text?: string; part?: "open" | "close" };

/** The page in the editor. A line's class is a slot the demo types into; lines that share a slot are typed together. */
const LINES: Line[] = [
  { indent: 0, tag: "main", slot: "main", part: "open" },
  { indent: 1, tag: "span", slot: "badge", text: "New" },
  { indent: 1, tag: "h1", slot: "title", text: "Ship every branch." },
  { indent: 1, tag: "p", slot: "text", text: "A preview link on every push." },
  { indent: 1, tag: "a", slot: "button", text: "Start free" },
  { indent: 1, tag: "div", slot: "grid", part: "open" },
  { indent: 2, tag: "article", slot: "card", text: "Preview" },
  { indent: 2, tag: "article", slot: "card", text: "Deploy" },
  { indent: 2, tag: "article", slot: "card", text: "Revert" },
  { indent: 1, tag: "div", part: "close" },
  { indent: 0, tag: "main", part: "close" },
];

const BARE: Record<ClassSlot, string> = {
  main: "",
  badge: "",
  title: "",
  text: "",
  button: "",
  grid: "",
  card: "",
};

/** The edits, in order. The theme changes last, on the markup that is there by then. */
const EDITS: [ClassSlot, string][] = [
  ["main", "stack gap-md"],
  ["title", "display"],
  ["text", "lead"],
  ["badge", "badge"],
  ["button", "btn btn-lg"],
  ["grid", "grid"],
  ["card", "card"],
  ["main", "stack gap-md hero-photo"],
];

const FINISHED = EDITS.reduce((values, [slot, value]) => ({ ...values, [slot]: value }), BARE);

const PHOTO = "/raw/minimalism/examples";

/** The preview: the editor's elements, and every theme's stylesheet loaded so a switch is instant. */
const previewPage = (themes: string[]) => `<!doctype html>
<html lang="en" data-look="${themes[0]}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    ${themes
      .map((slug, index) => `<link rel="stylesheet" href="/raw/${slug}/${slug}.css" data-theme-css="${slug}"${index ? ' media="not all"' : ""} />`)
      .join("\n    ")}
    <style>
      html { overflow: hidden; }
      body { display: flex; flex-direction: column; min-height: 100vh; margin: 0; }
      main { position: relative; isolation: isolate; flex: 1; padding: clamp(1.5rem, 9vh, 5rem) 1.5rem 1.5rem; }
      main > :is(span, a) { align-self: flex-start; }
      main > div { --min: 8rem; margin-top: auto; }
      article { font-weight: 600; }
      @media (max-width: 480px) {
        main { padding-inline: 1rem; }
        main > div { --min: 5.5rem; --gap: 0.75rem; }
        article { font-size: 0.875rem; }
        main article[class] { padding: 1rem; }
      }

      /* .hero-photo is the page's own class. One photo for every theme: plain in most, dyed in maximalism. */
      main::before { position: absolute; z-index: -1; inset: 0; background: var(--photo) 14% 100% / cover no-repeat; opacity: 0; content: ""; }
      main.hero-photo::before { opacity: 1; }
      :root { --photo: url("${PHOTO}/hero-light.webp"); --dye: linear-gradient(#ffd60a, #ff8fc4); --blend: multiply; }
      [data-theme="dark"] { --photo: url("${PHOTO}/hero-dark.webp"); --dye: linear-gradient(#2a0f4f, #a3195b); --blend: screen; }
      @media (prefers-color-scheme: dark) {
        :root:not([data-theme="light"]) { --photo: url("${PHOTO}/hero-dark.webp"); --dye: linear-gradient(#2a0f4f, #a3195b); --blend: screen; }
      }
      [data-look="maximalism"] main::before { background-image: var(--photo), var(--dye); background-blend-mode: var(--blend); }

      @media (prefers-reduced-motion: no-preference) {
        body, body * { transition: background-color .35s, border-radius .35s, box-shadow .35s, color .35s, padding .35s; }
        main::before { transition: opacity .9s; }
      }
    </style>
  </head>
  <body>
    ${LINES.map(({ tag, slot, text, part }) =>
      part === "close"
        ? `</${tag}>`
        : `<${tag} data-slot="${slot}" class="${slot ? FINISHED[slot] : ""}">${part === "open" ? "" : `${text}</${tag}>`}`,
    ).join("\n    ")}
  </body>
</html>`;

/**
 * An editor that writes classes on its own, next to the page they style. The preview is a real page with the real
 * stylesheets: each edit lands on its elements once it is typed out (half a name can be another class: "card" on the
 * way to "card-title"). Shows the finished code when motion is reduced or JS is off. `children` sit above the editor.
 */
export function LiveCode({ themes, children }: { themes: string[]; children: ReactNode }) {
  const [values, setValues] = useState<Values>({ ...FINISHED, theme: themes[0] });
  const [applied, setApplied] = useState<Values>(values);
  const [active, setActive] = useState<Slot | null>(null);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [page] = useState(() => previewPage(themes));

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  // Put the applied classes and stylesheet on the preview, now and whenever its page (re)loads.
  useEffect(() => {
    const frame = preview.current?.querySelector("iframe");
    if (!frame) return;
    const apply = () => {
      const doc = frame.contentDocument;
      if (!doc) return;
      doc.documentElement.dataset.look = applied.theme;
      doc.querySelectorAll<HTMLElement>("[data-slot]").forEach((element) => {
        element.className = applied[element.dataset.slot as Slot];
      });
      doc.querySelectorAll<HTMLLinkElement>("[data-theme-css]").forEach((link) => {
        link.media = link.dataset.themeCss === applied.theme ? "all" : "not all";
      });
    };
    apply();
    frame.addEventListener("load", apply);
    return () => frame.removeEventListener("load", apply);
  }, [applied]);

  useEffect(() => {
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const clock = demoClock(element, () => pausedRef.current);
    let stopped = false;

    const run = async () => {
      for (let round = 0; !stopped; round++) {
        const theme = themes[round % themes.length];
        const next = themes[(round + 1) % themes.length];
        let current: Values = { ...BARE, theme };
        const write = (slot: Slot, value: string) => {
          current = { ...current, [slot]: value };
          setValues(current);
        };
        /** Edits one slot like a person: go there, delete what differs, type the rest. */
        const edit = async (slot: Slot, value: string) => {
          setActive(slot);
          await clock.wait(320);
          while (!value.startsWith(current[slot])) {
            write(slot, current[slot].slice(0, -1));
            await clock.wait(38);
          }
          for (let index = current[slot].length; index < value.length; index++) {
            write(slot, value.slice(0, index + 1));
            await clock.wait(keyDelay(index));
          }
          setApplied(current);
          await clock.wait(420);
        };

        setValues(current);
        setApplied(current);
        setActive(null);
        await clock.wait(900);
        for (const [slot, value] of EDITS) await edit(slot, value);
        await clock.wait(700);
        if (next !== theme) await edit("theme", next);
        setActive(null);
        await clock.wait(3600);
      }
    };
    setLive(true);
    void run();

    return () => {
      stopped = true;
      clock.stop();
    };
  }, [themes]);

  const caret = <span className="demo-caret" />;

  return (
    <div ref={root} className="live">
      <div className="live-side">
        {children}
        <div className="live-editor">
          <div className="demo-bar">
            <span className="demo-dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="demo-title">index.html</span>
            {live ? (
              <button type="button" className="demo-toggle" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
                {paused ? "Play" : "Pause"}
                <span className="sr-only"> the code demo</span>
              </button>
            ) : null}
          </div>
          <div
            className="live-code"
            role="img"
            aria-label="Code editor: classes such as display, btn and card are typed onto a plain HTML page, and the preview beside it becomes a finished layout with a background photo. Then the stylesheet changes to another theme and the same markup changes its look."
          >
            <div aria-hidden="true">
              <div className="live-line" data-active={active === "theme" || undefined}>
                <span className="c-punct">&lt;</span>
                <span className="c-tag">link</span> <span className="c-attr">rel</span>
                <span className="c-punct">=</span>
                <span className="c-string">&quot;stylesheet&quot;</span> <span className="c-attr">href</span>
                <span className="c-punct">=</span>
                <span className="c-string">
                  &quot;<b>{values.theme}</b>
                  {active === "theme" ? caret : null}.css&quot;
                </span>
                <span className="c-punct">&gt;</span>
              </div>
              <div className="live-line" />
              {LINES.map(({ indent, tag, slot, text, part }, index) => (
                <div key={index} className="live-line" data-active={(slot && active === slot) || undefined}>
                  {"  ".repeat(indent)}
                  {part === "close" ? null : (
                    <>
                      <span className="c-punct">&lt;</span>
                      <span className="c-tag">{tag}</span>
                      {slot && (values[slot] || active === slot) ? (
                        <>
                          {" "}
                          <span className="c-attr">class</span>
                          <span className="c-punct">=</span>
                          <span className="c-string">
                            &quot;<b>{values[slot]}</b>
                            {active === slot ? caret : null}&quot;
                          </span>
                        </>
                      ) : null}
                      <span className="c-punct">&gt;</span>
                      {text}
                    </>
                  )}
                  {part === "open" ? null : (
                    <>
                      <span className="c-punct">&lt;/</span>
                      <span className="c-tag">{tag}</span>
                      <span className="c-punct">&gt;</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="live-preview" aria-hidden="true" inert>
        <div className="live-preview-bar">
          <span>Live preview</span>
          <span className="live-theme">{applied.theme}</span>
        </div>
        <div ref={preview} className="live-page">
          <Frame srcDoc={page} title="Preview of the code" />
        </div>
      </div>
    </div>
  );
}
