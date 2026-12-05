import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

import { evaluateCommand, findCommit } from "./lib/command-rules.mjs";
import { checkCommit } from "./lib/commit-gate.mjs";
import { listOpenTasks } from "./lib/open-tasks.mjs";

const decisionFor = (command) => evaluateCommand(command)?.decision ?? null;
// Built at runtime so this file never contains something that looks like a key.
const fakeSecret = ["sb", "secret", "x".repeat(24)].join("_");

const sandboxes = [];
function sandbox(files) {
  const root = mkdtempSync(join(tmpdir(), "hooks-"));
  sandboxes.push(root);
  spawnSync("git", ["init", "-q"], { cwd: root });
  for (const [name, content] of Object.entries(files)) writeFileSync(join(root, name), content);
  return root;
}
after(() => sandboxes.forEach((root) => rmSync(root, { recursive: true, force: true })));

describe("command rules", () => {
  it("denies destructive or secret-leaking commands", () => {
    for (const command of [
      "git push --force",
      "git push -f origin main",
      "git push origin +main",
      "git -C /x push --force",
      "npm test && git commit --no-verify -m x",
      "git commit -nm x",
      "rm -rf /",
      "rm -fr .git",
      "sudo rm -r ~",
      "cat .env",
      "grep KEY ./.env.local",
      "bash -c 'cat .env'",
      "git add -f .env",
      "npx supabase db reset --linked",
    ])
      assert.equal(decisionFor(command), "deny", command);
  });

  it("asks before risky commands", () => {
    for (const command of [
      "git reset --hard HEAD~1",
      "git clean -fd",
      "git checkout -- .",
      "git branch -D old",
      "git push --force-with-lease",
      "supabase db push",
      "npx supabase db reset",
      "vercel deploy --prod",
    ])
      assert.equal(decisionFor(command), "ask", command);
  });

  it("allows ordinary commands, including text that only mentions danger", () => {
    for (const command of [
      "git push -u origin feat/x",
      "git status",
      "rm -rf .next",
      "cat .env.example",
      "grep -n '.env' .gitignore",
      "git commit -m 'docs: never git push --force'",
      "git commit -F - <<'EOF'\ndocs: x\n\ngit reset --hard is dangerous\nEOF",
      "echo 'rm -rf /'",
    ])
      assert.equal(decisionFor(command), null, command);
  });

  it("detects how a line commits", () => {
    assert.equal(findCommit("git status"), null);
    assert.equal(findCommit("git commit -m x").includesWorkingTree, false);
    assert.equal(findCommit("git add a && git commit -m x").includesWorkingTree, true);
    assert.equal(findCommit("git commit -am x").includesWorkingTree, true);
  });
});

describe("commit gate", () => {
  const options = { runChecks: false };

  it("blocks a staged secret without echoing it", () => {
    const root = sandbox({ "a.txt": fakeSecret });
    spawnSync("git", ["add", "a.txt"], { cwd: root });
    const reason = checkCommit(root, { dir: null, includesWorkingTree: false }, options);
    assert.match(reason, /a\.txt: Supabase secret key/);
    assert.ok(!reason.includes(fakeSecret));
  });

  it("blocks an env file about to be added", () => {
    const root = sandbox({ ".env": "A=1" });
    assert.match(checkCommit(root, { dir: null, includesWorkingTree: true }, options), /env file/);
  });

  it("passes a clean change", () => {
    const root = sandbox({ ".env.example": "A=", "b.md": "hello" });
    assert.equal(checkCommit(root, { dir: null, includesWorkingTree: true }, options), null);
  });
});

describe("hook entry points", () => {
  const run = (script, input) =>
    spawnSync("node", [fileURLToPath(new URL(script, import.meta.url))], { input: JSON.stringify(input), encoding: "utf8" });

  it("guard-bash emits a PreToolUse deny", () => {
    const out = run("./guard-bash.mjs", { cwd: process.cwd(), tool_input: { command: "git push --force" } });
    assert.equal(JSON.parse(out.stdout).hookSpecificOutput.permissionDecision, "deny");
  });

  it("guard-bash stays silent for safe commands", () => {
    assert.equal(run("./guard-bash.mjs", { cwd: process.cwd(), tool_input: { command: "ls" } }).stdout, "");
  });

  it("lists only unfinished tasks", () => {
    const root = sandbox({});
    mkdirSync(join(root, "docs/tasks"), { recursive: true });
    writeFileSync(join(root, "docs/tasks/a.md"), "---\nstatus: in-progress\nbranch: feat/a\nnext: write test\n---\n");
    writeFileSync(join(root, "docs/tasks/b.md"), "---\nstatus: done\n---\n");
    writeFileSync(join(root, "docs/tasks/TEMPLATE.md"), "---\nstatus: planned\n---\n");
    assert.deepEqual(listOpenTasks(root).map((t) => t.next), ["write test"]);
    assert.match(run("./session-context.mjs", { cwd: root }).stdout, /docs\/tasks\/a\.md/);
  });
});
