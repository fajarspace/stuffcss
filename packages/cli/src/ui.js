// Terminal output and the three prompts the CLI needs (select, confirm, text). No dependencies.
import readline from "node:readline";

const { stdin, stdout, stderr } = process;
const ESC = "\u001b[";

const useColor = Boolean(stdout.isTTY) && !("NO_COLOR" in process.env) && process.env.TERM !== "dumb";
const paint = (open, close) => (text) => (useColor ? `${ESC}${open}m${text}${ESC}${close}m` : String(text));

export const bold = paint(1, 22);
export const dim = paint(2, 22);
export const red = paint(31, 39);
export const green = paint(32, 39);
export const yellow = paint(33, 39);
export const cyan = paint(36, 39);

/** Prompts only make sense when a person is at a terminal on both ends. */
export const isInteractive = () => Boolean(stdin.isTTY && stdout.isTTY);

/** The colors stdout shows: 24 (true color), 8 (256), 4, or 1 (none, e.g. NO_COLOR). 0 when it isn't a terminal. */
export const colorDepth = () => (!stdout.isTTY ? 0 : useColor ? stdout.getColorDepth() : 1);

export const log = {
  line: (text = "") => stdout.write(`${text}\n`),
  done: (text) => stdout.write(`${green("✔")} ${text}\n`),
  info: (text) => stdout.write(`${dim("›")} ${text}\n`),
  warn: (text) => stdout.write(`${yellow("!")} ${text}\n`),
  error: (text) => stderr.write(`${red("✖")} ${text}\n`),
};

const cursor = {
  hide: useColor ? `${ESC}?25l` : "",
  show: useColor ? `${ESC}?25h` : "",
  /** Start of the line `n` lines up. */
  up: (n) => (n > 0 ? `${ESC}${n}F` : "\r"),
  clearDown: `${ESC}J`,
  clearLine: `${ESC}2K`,
};

if (stdout.isTTY) process.on("exit", () => stdout.write(cursor.show));

const truncate = (text, max) => (text.length <= max ? text : `${text.slice(0, Math.max(0, max - 1))}…`);
const ask = (message) => `${cyan("◆")} ${bold(message)}`;
const answered = (message, answer) => `${green("◇")} ${message}  ${dim(answer)}\n`;

function cancel(stop) {
  stop();
  stdout.write(`${cursor.show}\n`);
  log.info("Cancelled. No changes were made.");
  process.exit(130);
}

/** Raw keypresses until `stop()` is called. Ctrl+C cancels the whole run. */
function keypresses(onKey) {
  readline.emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  const stop = () => {
    stdin.off("keypress", handler);
    stdin.setRawMode(false);
    stdin.pause();
  };
  const handler = (text, key = {}) => {
    if (key.ctrl && key.name === "c") cancel(stop);
    else if (key.name === "escape") cancel(stop);
    else onKey(text, key);
  };
  stdin.on("keypress", handler);
  return stop;
}

/**
 * Arrow-key list. Resolves with the chosen option's value.
 * @template T
 * @param {string} message
 * @param {{ value: T, label: string, hint?: string }[]} options
 * @param {number} [initial]
 * @returns {Promise<T>}
 */
export function select(message, options, initial = 0) {
  return new Promise((resolve) => {
    let index = Math.min(Math.max(initial, 0), options.length - 1);
    const width = Math.max(...options.map((option) => option.label.length));

    const render = () =>
      options
        .map((option, i) => {
          const active = i === index;
          const label = option.label.padEnd(width);
          const room = (stdout.columns || 80) - width - 8;
          const hint = option.hint && room > 12 ? `  ${dim(truncate(option.hint, room))}` : "";
          return `${cursor.clearLine}  ${active ? cyan("❯") : " "} ${active ? bold(label) : label}${hint}\n`;
        })
        .join("");

    stdout.write(`${ask(message)}\n${cursor.hide}${render()}`);

    const stop = keypresses((_, key) => {
      if (key.name === "up" || key.name === "k") index = (index - 1 + options.length) % options.length;
      else if (key.name === "down" || key.name === "j" || key.name === "tab") index = (index + 1) % options.length;
      else if (key.name === "return" || key.name === "enter") {
        stop();
        stdout.write(cursor.up(options.length + 1) + cursor.clearDown + answered(message, options[index].label) + cursor.show);
        resolve(options[index].value);
        return;
      } else return;
      stdout.write(cursor.up(options.length) + render());
    });
  });
}

/**
 * Yes or no, one key.
 * @param {string} message
 * @param {boolean} [initial]
 * @returns {Promise<boolean>}
 */
export function confirm(message, initial = true) {
  return new Promise((resolve) => {
    stdout.write(`${ask(message)} ${dim(initial ? "(Y/n)" : "(y/N)")} ${cursor.hide}`);
    const stop = keypresses((_, key) => {
      let answer;
      if (key.name === "y") answer = true;
      else if (key.name === "n") answer = false;
      else if (key.name === "return" || key.name === "enter") answer = initial;
      else return;
      stop();
      stdout.write(`\r${cursor.clearLine}${answered(message, answer ? "Yes" : "No")}${cursor.show}`);
      resolve(answer);
    });
  });
}

/**
 * One line of text, prefilled with an editable default.
 * @param {string} message
 * @param {string} [initial]
 * @returns {Promise<string>}
 */
export async function text(message, initial = "") {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  rl.on("SIGINT", () => cancel(() => rl.close()));
  const pending = new Promise((resolve) => rl.question(`${ask(message)} `, resolve));
  rl.write(initial);
  const answer = String(await pending).trim() || initial;
  rl.close();
  stdout.write(cursor.up(1) + cursor.clearDown + answered(message, answer));
  return answer;
}
