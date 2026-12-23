// The picture printed when a run ends (src/art-data.js, made by scripts/make-art.js). Each cell is a ▀
// whose foreground is the upper pixel and background the lower one, in as many colors as the terminal has.
import { height, pixels, width } from "./art-data.js";

const data = Buffer.from(pixels, "base64");
const at = (x, y) => Array.from(data.subarray((y * width + x) * 3, (y * width + x) * 3 + 3));

// xterm's 256 colors past the first 16 (which every terminal themes its own way): the 6×6×6 cube (16–231)
// and the gray ramp (232–255).
const LEVELS = [0, 95, 135, 175, 215, 255];
const PALETTE = Array.from({ length: 240 }, (_, i) =>
  i < 216 ? [LEVELS[Math.floor(i / 36)], LEVELS[Math.floor(i / 6) % 6], LEVELS[i % 6]] : Array(3).fill(8 + 10 * (i - 216)),
);
// "Redmean": a cheap distance that weighs the channels the way eyes do, so grays don't turn blue.
function distance([r1, g1, b1], [r2, g2, b2]) {
  const mean = (r1 + r2) / 2;
  return (2 + mean / 256) * (r1 - r2) ** 2 + 4 * (g1 - g2) ** 2 + (2 + (255 - mean) / 256) * (b1 - b2) ** 2;
}
const cache = new Map();
export function to256(rgb) {
  const key = rgb.join();
  if (!cache.has(key)) {
    let best = 0;
    if (Math.max(...rgb) - Math.min(...rgb) < 36) {
      // Nearly neutral: the nearest gray. The cube's coarse steps would make a faintly blue white lilac.
      const average = rgb.reduce((a, b) => a + b, 0) / 3;
      best = average > 243 ? 215 : 216 + Math.max(0, Math.min(23, Math.round((average - 8) / 10)));
    } else {
      for (let i = 1; i < PALETTE.length; i++) if (distance(rgb, PALETTE[i]) < distance(rgb, PALETTE[best])) best = i;
    }
    cache.set(key, 16 + best);
  }
  return cache.get(key);
}

// Without color: one character per cell, denser where it's brighter (for a dark terminal).
const RAMP = " .:-=+*#%@";
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/**
 * @param {number} depth Color depth of the terminal: 24 (true color), 8 (256 colors), anything else draws with characters.
 * @param {string} [indent]
 */
export function picture(depth, indent = "  ") {
  const lines = [];
  for (let y = 0; y < height; y += 2) {
    let line = indent;
    let last = "";
    for (let x = 0; x < width; x++) {
      const top = at(x, y);
      const bottom = y + 1 < height ? at(x, y + 1) : top;
      if (depth >= 8) {
        const code = depth >= 24 ? `38;2;${top.join(";")};48;2;${bottom.join(";")}` : `38;5;${to256(top)};48;5;${to256(bottom)}`;
        line += (code === last ? "" : `\u001b[${code}m`) + "▀";
        last = code;
      } else {
        const level = (luminance(top) + luminance(bottom)) / 2 / 256;
        line += RAMP[Math.min(RAMP.length - 1, Math.floor(level * RAMP.length))];
      }
    }
    lines.push(depth >= 8 ? `${line}\u001b[0m` : line.trimEnd());
  }
  return lines.join("\n");
}
