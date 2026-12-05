import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const TASKS_DIR = "docs/tasks";
const NON_TASK_FILES = new Set(["README.md", "TEMPLATE.md"]);
const CLOSED_STATUS = "done";

const field = (text, name) => text.match(new RegExp(`^${name}:[ \\t]*(.+)$`, "m"))?.[1].trim();

export function listOpenTasks(root) {
  let names;
  try {
    names = readdirSync(join(root, TASKS_DIR));
  } catch {
    return [];
  }
  return names
    .filter((name) => name.endsWith(".md") && !NON_TASK_FILES.has(name))
    .sort()
    .map((name) => {
      const text = readFileSync(join(root, TASKS_DIR, name), "utf8");
      return {
        path: `${TASKS_DIR}/${name}`,
        status: field(text, "status") ?? "unknown",
        branch: field(text, "branch") ?? "?",
        next: field(text, "next") ?? "(no next action recorded)",
      };
    })
    .filter((task) => task.status !== CLOSED_STATUS);
}
