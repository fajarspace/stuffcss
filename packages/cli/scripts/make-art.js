// Turns a PNG into the picture the CLI prints when a run ends: src/art-data.js holds it as a small grid of
// RGB pixels, two pixels per terminal cell. No dependencies: it decodes the PNG itself.
//
//   node scripts/make-art.js <image.png> [--width 36]
//
// 8-bit PNGs only (grayscale, RGB, with or without alpha: what screenshots are). For a JPEG, convert it
// first: sips -s format png photo.jpg --out photo.png
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { inflateSync } from "node:zlib";

const { values, positionals } = parseArgs({ options: { width: { type: "string", default: "36" } }, allowPositionals: true });
const [file] = positionals;
if (!file) {
  console.error("Usage: node scripts/make-art.js <image.png> [--width 36]");
  process.exit(1);
}
const columns = Number(values.width);
if (!Number.isInteger(columns) || columns < 8 || columns > 80) throw new Error("--width is a whole number from 8 to 80.");

/** @returns {{ width: number, height: number, rgb: Uint8Array }} */
function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error(`${file} isn't a PNG.`);
  let offset = 8;
  let header;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString("ascii", offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") header = { width: data.readUInt32BE(0), height: data.readUInt32BE(4), depth: data[8], color: data[9], interlace: data[12] };
    if (type === "IDAT") idat.push(data);
    if (type === "IEND") break;
    offset += 12 + length;
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[header?.color];
  if (!header || header.depth !== 8 || !channels || header.interlace !== 0) {
    throw new Error("Only 8-bit, non-interlaced grayscale or RGB(A) PNGs. Re-save it as PNG first.");
  }
  const { width, height } = header;
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = new Uint8Array(stride * height);
  // Undo the per-row filters (PNG spec, section 9).
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let i = 0; i < stride; i++) {
      const left = i >= channels ? pixels[y * stride + i - channels] : 0;
      const up = y > 0 ? pixels[(y - 1) * stride + i] : 0;
      const upLeft = y > 0 && i >= channels ? pixels[(y - 1) * stride + i - channels] : 0;
      let predictor = 0;
      if (filter === 1) predictor = left;
      else if (filter === 2) predictor = up;
      else if (filter === 3) predictor = (left + up) >> 1;
      else if (filter === 4) {
        const p = left + up - upLeft;
        const [pa, pb, pc] = [Math.abs(p - left), Math.abs(p - up), Math.abs(p - upLeft)];
        predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
      }
      pixels[y * stride + i] = (line[i] + predictor) & 0xff;
    }
  }
  // To RGB, with any transparency laid over black (a dark terminal).
  const rgb = new Uint8Array(width * height * 3);
  for (let p = 0; p < width * height; p++) {
    const px = pixels.subarray(p * channels, (p + 1) * channels);
    const [r, g, b] = channels >= 3 ? [px[0], px[1], px[2]] : [px[0], px[0], px[0]];
    const alpha = channels === 4 ? px[3] : channels === 2 ? px[1] : 255;
    rgb.set([r, g, b].map((c) => Math.round((c * alpha) / 255)), p * 3);
  }
  return { width, height, rgb };
}

const image = decodePng(readFileSync(file));
const at = (x, y) => image.rgb.subarray((y * image.width + x) * 3, (y * image.width + x) * 3 + 3);
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

// Screenshots often carry a dark frame: drop near-black edge lines, up to 5% of each side.
const dark = (pixels) => pixels.reduce((sum, px) => sum + luminance(px), 0) / pixels.length < 24;
const row = (y, x0, x1) => Array.from({ length: x1 - x0 }, (_, i) => at(x0 + i, y));
const column = (x, y0, y1) => Array.from({ length: y1 - y0 }, (_, i) => at(x, y0 + i));
let [top, right, bottom, left] = [0, image.width, image.height, 0];
const maxX = Math.ceil(image.width * 0.05);
const maxY = Math.ceil(image.height * 0.05);
while (top < maxY && dark(row(top, left, right))) top++;
while (image.height - bottom < maxY && dark(row(bottom - 1, left, right))) bottom--;
while (left < maxX && dark(column(left, top, bottom))) left++;
while (image.width - right < maxX && dark(column(right - 1, top, bottom))) right--;

// Average each box of source pixels into one. A cell is about twice as tall as it is wide and holds two
// pixels, so pixels come out square.
const width = columns;
const height = Math.max(2, Math.round((width * (bottom - top)) / (right - left) / 2) * 2);
const out = new Uint8Array(width * height * 3);
for (let y = 0; y < height; y++) {
  for (let x = 0; x < width; x++) {
    const [x0, x1] = [left + Math.floor((x * (right - left)) / width), left + Math.floor(((x + 1) * (right - left)) / width)];
    const [y0, y1] = [top + Math.floor((y * (bottom - top)) / height), top + Math.floor(((y + 1) * (bottom - top)) / height)];
    const sum = [0, 0, 0];
    for (let sy = y0; sy < Math.max(y1, y0 + 1); sy++) {
      for (let sx = x0; sx < Math.max(x1, x0 + 1); sx++) at(sx, sy).forEach((c, i) => (sum[i] += c));
    }
    const count = Math.max(1, x1 - x0) * Math.max(1, y1 - y0);
    out.set(sum.map((c) => Math.round(c / count)), (y * width + x) * 3);
  }
}

const target = fileURLToPath(new URL("../src/art-data.js", import.meta.url));
writeFileSync(
  target,
  `// Made by scripts/make-art.js from ${basename(file)}: don't edit it, run the script again.\n` +
    `// ${width}×${height} RGB pixels, row by row, base64.\n` +
    `export const width = ${width};\nexport const height = ${height};\nexport const pixels =\n  "${Buffer.from(out).toString("base64")}";\n`,
);
console.log(`Wrote src/art-data.js: ${width}×${height} pixels (${height / 2} lines) from ${image.width}×${image.height}, trimmed ${top}/${image.width - right}/${image.height - bottom}/${left} px (top/right/bottom/left).`);
