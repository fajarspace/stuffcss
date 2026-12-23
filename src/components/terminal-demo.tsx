"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { demoClock, keyDelay } from "@/lib/demo-clock";
import { Frame } from "./frame";

export type DemoTheme = { slug: string; title: string; tagline: string; version: string };

type Tone = "dim" | "bold" | "cyan" | "green";
type Segment = string | [Tone, string];
type Line = Segment[];
type Op =
  | { type: "set"; at: number; lines: Line[] }
  | { type: "type"; text: string }
  | { type: "caret"; on: boolean }
  | { type: "browser"; open: boolean }
  | { type: "wait"; ms: number };

/** Where Vite serves the new project. */
const DEV_URL = "http://localhost:5173/";

/** The width the demo pretends to have, for cutting menu hints the way the CLI does. */
const COLUMNS = 64;

const truncate = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`);
const ask = (message: string): Line => [["cyan", "◆"], " ", ["bold", message]];
const answered = (message: string, answer: string): Line => [["green", "◇"], ` ${message}  `, ["dim", answer]];

/**
 * From nothing to a page in the browser: one run of `npx stuffcss create`, as the real CLI prints it
 * (packages/cli/src/cli.js), then `npm run dev`, with the theme at `pick`. A list of steps, so the final screen can also be built without playing it.
 */
function script(themes: DemoTheme[], pick: number, cli: string, version: string): Op[] {
  const theme = themes[pick];
  const ops: Op[] = [];
  let size = 0;
  const set = (at: number, lines: Line[]) => {
    ops.push({ type: "set", at, lines });
    size = at + lines.length;
  };
  const print = (...lines: Line[]) => set(size, lines);
  const wait = (ms: number) => ops.push({ type: "wait", ms });
  const select = (message: string, options: [string, string][], target: number) => {
    const at = size;
    const width = Math.max(...options.map(([label]) => label.length));
    const room = COLUMNS - width - 8;
    const frame = (index: number): Line[] => [
      ask(message),
      ...options.map(([label, hint], i): Line => {
        const note: Segment[] = hint && room > 12 ? ["  ", ["dim", truncate(hint, room)]] : [];
        return i === index ? ["  ", ["cyan", "❯"], " ", ["bold", label.padEnd(width)], ...note] : ["    ", label.padEnd(width), ...note];
      }),
    ];
    set(at, frame(0));
    wait(620);
    for (let index = 1; index <= target; index++) {
      set(at, frame(index));
      wait(420);
    }
    wait(260);
    set(at, [answered(message, options[target][0])]);
    wait(260);
  };

  const prompt = (folder: string): Line => [["cyan", folder], " ", ["dim", "❯"], " "];
  const type = (text: string) => {
    ops.push({ type: "caret", on: true });
    wait(600);
    ops.push({ type: "type", text });
    wait(420);
    ops.push({ type: "caret", on: false });
  };
  const working = (text: string): Line => [["dim", "›"], ` ${text}`];
  const done = (text: string, note?: string): Line => [["green", "✔"], ` ${text}`, ...(note ? [["dim", ` ${note}`] as Segment] : [])];

  // Create the project.
  print(prompt("~"));
  type(`npx ${cli}@latest create my-app`);
  print([], [["bold", "stuffcss"], ["dim", ` v${version}`]], []);
  wait(400);
  select(
    "Select a project type",
    [
      ["React", "Vite + TypeScript"],
      ["HTML", "No build step"],
    ],
    0,
  );
  select(
    "Select a theme",
    themes.map((candidate) => [candidate.title, candidate.tagline]),
    pick,
  );
  select(
    "Add the agent skill for",
    [
      ["All agents", "both folders"],
      ["Claude Code", ".claude/skills"],
      ["Codex, Cursor and others", ".agents/skills"],
      ["None", ""],
    ],
    0,
  );
  select(
    "Install dependencies",
    [
      ["Yes, with npm", ""],
      ["Yes, with bun", ""],
      ["No, I'll do it later", "no node_modules"],
    ],
    0,
  );

  print([], working("Creating my-app with Vite…"));
  wait(900);
  for (const line of [
    done("Created my-app", "· Vite + React + TypeScript"),
    done("Wrote src/stuff.css", `· ${theme.title} ${theme.version}`),
    done("Imported it in src/main.tsx"),
    done(`Added the agent skill to .claude/skills/${theme.slug}/`),
    done(`Added the agent skill to .agents/skills/${theme.slug}/`),
  ]) {
    print(line);
    wait(200);
  }
  print([], working("Installing dependencies with npm…"));
  wait(1300);
  print(done("Dependencies installed"));
  wait(700);

  // Start it, and open it in the browser.
  print([], prompt("~"));
  type("cd my-app && npm run dev");
  wait(500);
  print([], ["  ", ["green", "VITE"], " ready in 312 ms"], []);
  wait(250);
  print(["  ", ["green", "➜"], "  ", ["bold", "Local:"], "   ", ["cyan", DEV_URL]]);
  wait(900);
  ops.push({ type: "browser", open: true });
  wait(5200);
  return ops;
}

/** Appends typed text to the last line, joining it to a trailing plain segment. */
function typeInto(screen: Line[], text: string): Line[] {
  const last = screen.at(-1) ?? [];
  const tail = last.at(-1);
  const line: Line = typeof tail === "string" ? [...last.slice(0, -1), tail + text] : [...last, text];
  return [...screen.slice(0, -1), line];
}

function finalScreen(ops: Op[]): Line[] {
  let screen: Line[] = [];
  for (const op of ops) {
    if (op.type === "set") screen = [...screen.slice(0, op.at), ...op.lines];
    else if (op.type === "type") screen = typeInto(screen, op.text);
  }
  return screen;
}

/**
 * The hero's terminal: creates a project with each theme in turn, then opens it in a browser window. It pauses off screen, in a background
 * tab and on request (the button), and shows the end of the run when motion is reduced or JS is off.
 */
export function TerminalDemo({ themes, cli, version }: { themes: DemoTheme[]; cli: string; version: string }) {
  const [screen, setScreen] = useState<Line[]>(() => finalScreen(script(themes, 0, cli, version)));
  const [caret, setCaret] = useState(false);
  const [live, setLive] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pick, setPick] = useState(0);
  const [open, setOpen] = useState(true);
  const pausedRef = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { wait, stop } = demoClock(element, () => pausedRef.current);
    let cancelled = false;

    const run = async () => {
      for (let round = 0; !cancelled; round++) {
        let current: Line[] = [];
        setScreen(current);
        setClearing(false);
        setOpen(false);
        setPick(round % themes.length);
        await wait(250);
        for (const op of script(themes, round % themes.length, cli, version)) {
          if (cancelled) return;
          if (op.type === "wait") await wait(op.ms);
          else if (op.type === "caret") setCaret(op.on);
          else if (op.type === "browser") setOpen(op.open);
          else if (op.type === "set") {
            current = [...current.slice(0, op.at), ...op.lines];
            setScreen(current);
          } else {
            for (const [index, char] of [...op.text].entries()) {
              if (cancelled) return;
              current = typeInto(current, char);
              setScreen(current);
              await wait(keyDelay(index));
            }
          }
        }
        setOpen(false);
        await wait(450);
        setClearing(true);
        await wait(320);
      }
    };
    setLive(true);
    void run();

    return () => {
      cancelled = true;
      stop();
    };
  }, [themes, cli, version]);

  // Keep the newest line in view when a narrow screen wraps lines past the bottom.
  useLayoutEffect(() => {
    const element = body.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [screen]);

  return (
    <div ref={root} className="demo-stage" data-live={live || undefined}>
      <div className="demo">
        <div className="demo-bar">
          <span className="demo-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className="demo-title">zsh</span>
          {live ? (
            <button type="button" className="demo-toggle" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
              {paused ? "Play" : "Pause"}
              <span className="sr-only"> the terminal demo</span>
            </button>
          ) : null}
        </div>
        <div
          ref={body}
          className="demo-body"
          role="img"
          aria-label={`Terminal: npx ${cli}@latest create my-app asks for the project type and a theme, creates a React app with it and installs the dependencies. After npm run dev, the new page opens in the browser.`}
        >
          <div className="demo-screen" data-clearing={clearing || undefined} aria-hidden="true">
            {screen.map((line, index) => (
              <div key={index} className="demo-line">
                {line.map((segment, part) =>
                  typeof segment === "string" ? (
                    segment
                  ) : (
                    <span key={part} className={`t-${segment[0]}`}>
                      {segment[1]}
                    </span>
                  ),
                )}
                {caret && index === screen.length - 1 ? <span className="demo-caret" /> : null}
                {line.length === 0 ? "\u00a0" : null}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="demo-browser" data-open={open || undefined} aria-hidden="true" inert>
        <div className="demo-browser-bar">
          <span className="demo-dots">
            <i />
            <i />
            <i />
          </span>
          <span className="demo-url">{DEV_URL.replace(/^http:\/\/|\/$/g, "")}</span>
        </div>
        <div className="demo-page">
          <Frame key={themes[pick].slug} src={`/starter/${themes[pick].slug}`} title={`A new project with ${themes[pick].title}`} />
        </div>
      </div>
    </div>
  );
}
