import { normalizeCommands, parseGit } from "./shell-parse.mjs";
import { isSecretFile } from "./secret-scan.mjs";

export const DECISION = { deny: "deny", ask: "ask" };

const FILE_READERS = new Set(["cat", "less", "more", "head", "tail", "grep", "rg", "sed", "awk", "source", ".", "cp", "mv", "base64", "xxd", "od", "strings", "sort", "cut", "nl", "tac"]);
// Their first operand is a search pattern or script, not a file.
const PATTERN_FIRST = new Set(["grep", "rg", "sed", "awk"]);
const CATASTROPHIC_TARGETS = new Set(["/", "/*", "~", "~/", "~/*", "$HOME", "${HOME}", ".", "./", "..", "*", ".git", "./.git"]);

const hasShortFlag = (args, letter) => args.some((a) => /^-[A-Za-z]+$/.test(a) && a.includes(letter));
const deny = (reason) => ({ decision: DECISION.deny, reason });
const ask = (reason) => ({ decision: DECISION.ask, reason });

function checkGit({ subcommand, args }) {
  const has = (flag) => args.includes(flag);
  switch (subcommand) {
    case "push":
      if (has("--force") || hasShortFlag(args, "f") || args.some((a) => /^\+\S/.test(a))) return deny("Force push rewrites remote history.");
      if (args.some((a) => a.startsWith("--force-with-lease"))) return ask("Force push (with lease) rewrites remote history.");
      if (has("--delete") || has("--mirror")) return ask("This push deletes or mirrors remote refs.");
      return null;
    case "commit":
      if (has("--no-verify") || hasShortFlag(args.filter((a) => !a.startsWith("-m")), "n")) return deny("Do not skip commit hooks; fix the cause instead.");
      return null;
    case "reset":
      return has("--hard") ? ask("git reset --hard discards uncommitted work.") : null;
    case "clean":
      return hasShortFlag(args, "f") || has("--force") ? ask("git clean deletes untracked files.") : null;
    case "checkout":
    case "restore":
      return args.includes(".") ? ask("This discards every uncommitted change.") : null;
    case "branch":
      return hasShortFlag(args, "D") ? ask("Force-deleting a branch can lose commits.") : null;
    case "stash":
      return ["drop", "clear"].includes(args[0]) ? ask("This permanently removes stashed work.") : null;
    case "worktree":
      return args[0] === "remove" && (has("--force") || has("-f")) ? ask("Force-removing a worktree loses its uncommitted work.") : null;
    case "add":
      return (has("-f") || has("--force")) && args.some(isSecretFile) ? deny("Never force-add env files.") : null;
    default:
      return null;
  }
}

function fileOperands(program, args) {
  if (!PATTERN_FIRST.has(program) || args.includes("-e") || args.includes("-f")) return args;
  const patternIndex = args.findIndex((a) => !a.startsWith("-"));
  return args.filter((_, i) => i !== patternIndex);
}

function checkCommand(tokens) {
  const gitCommand = parseGit(tokens);
  if (gitCommand) return checkGit(gitCommand);

  const [program, ...args] = tokens;
  if (program === "rm" && (hasShortFlag(args, "r") || hasShortFlag(args, "R") || args.includes("--recursive"))) {
    if (args.some((a) => CATASTROPHIC_TARGETS.has(a))) return deny("Recursive delete of a root, home, repo or .git path.");
  }
  if (FILE_READERS.has(program) && fileOperands(program, args).some(isSecretFile)) return deny("Env files hold secrets. Use .env.example for variable names.");
  if (program === "supabase") {
    const line = args.join(" ");
    if (/^db reset\b/.test(line) && args.includes("--linked")) return deny("This would wipe the linked remote database.");
    if (/^db reset\b/.test(line)) return ask("supabase db reset wipes the local database.");
    if (/^(db push|migration repair|migration up .*--linked)/.test(line)) return ask("This changes the remote database.");
  }
  if (program === "vercel" && args.includes("--prod")) return ask("This deploys to production.");
  return null;
}

/** Strictest verdict across every command in the line, or null. */
export function evaluateCommand(command) {
  const verdicts = normalizeCommands(command).map(checkCommand).filter(Boolean);
  return verdicts.find((v) => v.decision === DECISION.deny) ?? verdicts[0] ?? null;
}

/** How a command line commits, or null when it does not. */
export function findCommit(command) {
  const gits = normalizeCommands(command).map(parseGit).filter(Boolean);
  const commit = gits.find((g) => g.subcommand === "commit");
  if (!commit) return null;
  const includesWorkingTree = gits.some((g) => g.subcommand === "add") || commit.args.includes("--all") || commit.args.some((a) => /^-[A-Za-z]*a/.test(a));
  return { dir: commit.dir, includesWorkingTree };
}
