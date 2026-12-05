// PostToolUse(Edit|Write): report ESLint errors for the file just changed.
// Reports only; never rewrites files.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname } from "node:path";

import { git, readHookInput } from "./lib/hook-io.mjs";

const LINTABLE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const LINT_ERRORS_EXIT = 1;
const FEEDBACK_EXIT = 2;

const { tool_input: toolInput } = await readHookInput();
const file = toolInput?.file_path;
if (!file || !LINTABLE.test(file) || !existsSync(file)) process.exit(0);

let root;
try {
  root = git(dirname(file), ["rev-parse", "--show-toplevel"]).trim();
} catch {
  process.exit(0);
}
if (!existsSync(`${root}/eslint.config.mjs`)) process.exit(0);

const result = spawnSync("npx", ["--no-install", "eslint", "--no-warn-ignored", file], { cwd: root, encoding: "utf8" });
if (result.status === LINT_ERRORS_EXIT) {
  process.stderr.write(`ESLint errors:\n${result.stdout}`);
  process.exit(FEEDBACK_EXIT);
}
