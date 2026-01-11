#!/usr/bin/env ts-node

import * as fs from "fs";
import * as path from "path";
import { App } from "./cli/App";

// Only run if this file is being executed directly (not imported)
if (require.main === module) {
  let input: string;

  // Figure out where to read from: TTY (local dev) or pipe (production)
  if (process.stdin.isTTY) {
    // Dev mode: grab data from local stdin file
    const stdinFilePath = path.join(__dirname, "stdin");
    input = fs.readFileSync(stdinFilePath, "utf8");
  } else {
    // Production mode: read straight from stdin pipe
    input = fs.readFileSync(0, "utf8");
  }

  // Process everything and spit out the result
  const app = new App();
  const output = app.processInput(input);
  process.stdout.write(output);
}