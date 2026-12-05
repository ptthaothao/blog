import { spawnSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { git } from "./hook-io.mjs";
import { findSecrets, isSecretFile } from "./secret-scan.mjs";

const CHECKS = ["lint", "typecheck", "test"];
const CODE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs|css)$|(^|\/)(package(-lock)?|tsconfig)\.json$/;
const MAX_SCANNED_BYTES = 1024 * 1024;
const OUTPUT_TAIL = 4000;

const lines = (output) => output.split("\0").filter(Boolean);

function changedFiles(root, includesWorkingTree) {
  const staged = lines(git(root, ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"]));
  if (!includesWorkingTree) return staged;
  const unstaged = lines(git(root, ["diff", "--name-only", "--diff-filter=ACMR", "-z"]));
  const untracked = lines(git(root, ["ls-files", "--others", "--exclude-standard", "-z"]));
  return [...new Set([...staged, ...unstaged, ...untracked])];
}

function readContent(root, file, includesWorkingTree) {
  try {
    if (!includesWorkingTree) return git(root, ["show", `:${file}`]);
    const path = join(root, file);
    return statSync(path).size <= MAX_SCANNED_BYTES ? readFileSync(path, "utf8") : "";
  } catch {
    return "";
  }
}

/** Reason to block the commit, or null. */
export function checkCommit(cwd, { dir, includesWorkingTree }, { runChecks = true } = {}) {
  const root = git(dir ? resolve(cwd, dir) : cwd, ["rev-parse", "--show-toplevel"]).trim();
  const files = changedFiles(root, includesWorkingTree);

  const problems = files.flatMap((file) => {
    if (isSecretFile(file)) return [`${file}: env file`];
    return findSecrets(readContent(root, file, includesWorkingTree)).map((kind) => `${file}: ${kind}`);
  });
  if (problems.length) return `Commit blocked, possible secrets:\n${problems.join("\n")}`;

  if (!runChecks || !files.some((file) => CODE_FILE.test(file))) return null;
  for (const script of CHECKS) {
    const result = spawnSync("npm", ["run", "--silent", script], { cwd: root, encoding: "utf8" });
    if (result.status !== 0) {
      const output = `${result.stdout ?? ""}${result.stderr ?? ""}${result.error?.message ?? ""}`.slice(-OUTPUT_TAIL);
      return `Commit blocked: \`npm run ${script}\` failed in ${root}.\n${output}`;
    }
  }
  return null;
}
