// Best-effort shell splitting: enough to find commands and flags without
// matching text inside commit messages or heredocs. Not a sandbox.

const HEREDOC = /<<-?\s*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|\)|$)/g;
const SEPARATORS = new Set([";", "&", "|", "\n", "(", ")"]);

export function parseCommands(command) {
  const text = command.replace(HEREDOC, "$3");
  const commands = [];
  let tokens = [];
  let token = null;
  let quote = null;

  const endToken = () => {
    if (token !== null) tokens.push(token);
    token = null;
  };
  const endCommand = () => {
    endToken();
    if (tokens.length) commands.push(tokens);
    tokens = [];
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = null;
      else token += char;
    } else if (char === "'" || char === '"') {
      quote = char;
      token ??= "";
    } else if (char === "\\") {
      i += 1;
      if (text[i] !== "\n") token = (token ?? "") + (text[i] ?? "");
    } else if (SEPARATORS.has(char)) endCommand();
    else if (/\s/.test(char)) endToken();
    else token = (token ?? "") + char;
  }
  endCommand();
  return commands;
}

const WRAPPERS = new Set(["sudo", "command", "time", "nohup", "exec", "env"]);
const PACKAGE_RUNNERS = new Set(["npx", "pnpm", "bunx"]);
const SHELLS = new Set(["bash", "sh", "zsh"]);

/** Strips env assignments, wrappers and package runners; expands `bash -c`. */
export function normalizeCommands(command) {
  return parseCommands(command).flatMap((tokens) => {
    let rest = [...tokens];
    while (rest.length) {
      const head = rest[0];
      if (/^[A-Za-z_]\w*=/.test(head) || WRAPPERS.has(head)) rest = rest.slice(1);
      else if (PACKAGE_RUNNERS.has(head)) rest = rest.slice(1).filter((t, i) => i > 0 || !["exec", "dlx", "--no-install", "--yes", "-y"].includes(t));
      else break;
    }
    if (!rest.length) return [];
    const flagIndex = rest.findIndex((t) => /^-[a-z]*c$/.test(t));
    if (SHELLS.has(rest[0]) && flagIndex > 0 && rest[flagIndex + 1]) return normalizeCommands(rest[flagIndex + 1]);
    return [rest];
  });
}

/** `git -C dir -c k=v push -f` -> { subcommand: "push", args: ["-f"], dir: "dir" } */
export function parseGit(tokens) {
  if (tokens[0] !== "git") return null;
  let i = 1;
  let dir = null;
  while (tokens[i]?.startsWith("-")) {
    if (tokens[i] === "-C") dir = tokens[i + 1] ?? null;
    i += tokens[i] === "-C" || tokens[i] === "-c" ? 2 : 1;
  }
  return { subcommand: tokens[i] ?? "", args: tokens.slice(i + 1), dir };
}
