#!/usr/bin/env node
import { main } from "../src/cli.js";
import { log } from "../src/ui.js";

main(process.argv.slice(2)).catch((error) => {
  log.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
