// SessionStart (startup, resume, clear, compact): surface unfinished tasks.
import { git, readHookInput } from "./lib/hook-io.mjs";
import { listOpenTasks } from "./lib/open-tasks.mjs";

const { cwd } = await readHookInput();
let root = cwd;
try {
  root = git(cwd, ["rev-parse", "--show-toplevel"]).trim();
} catch {
  // Not a git checkout: look relative to cwd.
}

const tasks = listOpenTasks(root);
if (tasks.length) {
  console.log("Unfinished tasks (read the file before resuming one; see the task-handoff skill):");
  for (const task of tasks) console.log(`- ${task.path} [${task.status}, branch ${task.branch}] next: ${task.next}`);
}
