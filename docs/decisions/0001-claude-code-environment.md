# 0001: Claude Code environment

Date: 2026-12-05. Status: accepted.

| Decision | Reason |
| --- | --- |
| Reuse installed plugins (Superpowers, Supabase, Vercel and others); install nothing | Needed capabilities already present |
| Project agents instead of the `hzblj-skills` agents | Those assume a Turborepo and different code style than `AGENTS.md` |
| Expose the already-installed GitNexus CLI as an MCP server in `.mcp.json` | `AGENTS.md` mandates its MCP tools, but no server was configured |
| Hooks in plain Node, no dependencies | `jq` is absent on this machine; Node is required anyway |
| Commit gate in a Claude hook, not a Git hook | Leaves the user's own Git workflow and `.git/` untouched; CI covers everyone |
| ESLint reports after edits, never auto-fixes; no formatter added | The project has none; adding one would reformat the codebase |
| Agent Teams not enabled | Experimental and token-heavy; opt in per task |
| No LSP plugin, no browser MCP | Typecheck, GitNexus and IDE diagnostics cover current needs |
| No `.worktreeinclude`, no `node_modules` symlink | Avoids copying secrets automatically and bundler symlink issues |
