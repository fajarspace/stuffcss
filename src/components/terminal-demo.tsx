"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type DemoTheme = { slug: string; title: string; tagline: string; version: string };

type Tone = "dim" | "bold" | "cyan" | "green";
type Segment = string | [Tone, string];
type Line = Segment[];
type Op =
  | { type: "set"; at: number; lines: Line[] }
  | { type: "type"; text: string }
  | { type: "caret"; on: boolean }
  | { type: "wait"; ms: number };

/** The width the demo pretends to have, for cutting menu hints the way the CLI does. */
const COLUMNS = 64;

const truncate = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`);
const ask = (message: string): Line => [["cyan", "◆"], " ", ["bold", message]];
const answered = (message: string, answer: string): Line => [["green", "◇"], ` ${message}  `, ["dim", answer]];

/**
 * One run of `npx stuffcss init` in a Vite + React app, as the real CLI prints it (packages/cli/src/cli.js),
 * ending on the theme at `pick`. A list of steps, so the final screen can also be built without playing it.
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
    wait(900);
    for (let index = 1; index <= target; index++) {
      set(at, frame(index));
      wait(420);
    }
    wait(380);
    set(at, [answered(message, options[target][0])]);
    wait(320);
  };

  print([["cyan", "~/my-app"], " ", ["dim", "❯"], " "]);
  ops.push({ type: "caret", on: true });
  wait(650);
  ops.push({ type: "type", text: `npx ${cli}@latest init` });
  wait(480);
  ops.push({ type: "caret", on: false });
  print([], [["bold", "stuffcss"], ["dim", ` v${version}`]], []);
  wait(500);

  select(
    "Select a project type",
    [
      ["React", "Vite · detected"],
      ["Vanilla", ""],
    ],
    0,
  );
  select(
    "Select a theme",
    themes.map((candidate) => [candidate.title, candidate.tagline]),
    pick,
  );

  const where = "Stylesheet path";
  print([...ask(where), " src/stuff.css"]);
  ops.push({ type: "caret", on: true });
  wait(850);
  ops.push({ type: "caret", on: false });
  set(size - 1, [answered(where, "src/stuff.css")]);
  wait(300);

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

  print([]);
  const done: Line[] = [
    [["green", "✔"], " Wrote src/stuff.css ", ["dim", `· ${theme.title} ${theme.version}`]],
    [["green", "✔"], " Imported it in src/main.tsx"],
    [["green", "✔"], ` Added the agent skill to .claude/skills/${theme.slug}/`],
    [["green", "✔"], ` Added the agent skill to .agents/skills/${theme.slug}/`],
  ];
  for (const line of done) {
    print(line);
    wait(260);
  }
  print([], [["bold", "Next steps"]], [["dim", "›"], " Ask your agent: ", ["cyan", `"Build a settings page with the ${theme.slug} skill."`]]);
  wait(4200);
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

/** Fixed per-character delays, so typing feels human but plays the same every time. */
const keyDelay = (index: number) => 34 + ((index * 37) % 7) * 9;

/**
 * The hero's terminal: plays the CLI once per theme, round after round. It pauses off screen, in a background
 * tab and on request (the button), and shows the finished run as text when motion is reduced or JS is off.
 */
export function TerminalDemo({ themes, cli, version }: { themes: DemoTheme[]; cli: string; version: string }) {
  const [screen, setScreen] = useState<Line[]>(() => finalScreen(script(themes, 0, cli, version)));
  const [caret, setCaret] = useState(false);
  const [live, setLive] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // A clock that only runs while the demo is on screen and not paused.
    let visible = true;
    let cancelled = false;
    let time = 0;
    let last = performance.now();
    let frame = 0;
    const waiters = new Set<{ at: number; resolve: () => void }>();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 100);
      last = now;
      if (visible && !pausedRef.current) time += delta;
      for (const waiter of waiters) {
        if (waiter.at > time) continue;
        waiters.delete(waiter);
        waiter.resolve();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const wait = (ms: number) => new Promise<void>((resolve) => waiters.add({ at: time + ms, resolve }));

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(element);

    const run = async () => {
      for (let round = 0; !cancelled; round++) {
        let current: Line[] = [];
        setScreen(current);
        setClearing(false);
        await wait(250);
        for (const op of script(themes, round % themes.length, cli, version)) {
          if (cancelled) return;
          if (op.type === "wait") await wait(op.ms);
          else if (op.type === "caret") setCaret(op.on);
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
        setClearing(true);
        await wait(320);
      }
    };
    setLive(true);
    void run();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      waiters.clear();
    };
  }, [themes, cli, version]);

  // Keep the newest line in view when a narrow screen wraps lines past the bottom.
  useLayoutEffect(() => {
    const element = body.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [screen]);

  return (
    <div ref={root} className="demo" data-live={live || undefined}>
      <div className="demo-bar">
        <span className="demo-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="demo-title">~/my-app — zsh</span>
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
        aria-label={`Terminal: npx ${cli}@latest init asks for the project type and a theme, then writes the stylesheet, imports it and adds the agent skill.`}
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
  );
}
