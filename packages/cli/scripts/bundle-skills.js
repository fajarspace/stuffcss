// Copies the repo's skills/ into the package before `npm pack` / `npm publish`, and removes the copy after,
// so a checkout always reads the live skills/ folder and the published package carries its own.
import { cpSync, existsSync, rmSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../../../skills/", import.meta.url));
const target = fileURLToPath(new URL("../skills/", import.meta.url));

rmSync(target, { recursive: true, force: true });

if (!process.argv.includes("--clean")) {
  if (!existsSync(source)) throw new Error(`No skills/ folder at ${source}`);
  cpSync(source, target, { recursive: true, filter: (path) => !basename(path).startsWith(".") });
  console.log(`Bundled ${source} into ${target}`);
}
