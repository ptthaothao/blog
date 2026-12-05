# Installation report

Date: 2026-12-05. Related: `environment-audit.md`, `agent-architecture.md`, `workflow.md`, `../decisions/0001-claude-code-environment.md`.

## A. Installation
Nothing was downloaded or installed, and no dependency was added. User-level configuration was not edited.

| Tool | Version | Source | Configured in |
| --- | --- | --- | --- |
| Claude Code | 2.1.296 | existing | `.claude/settings.json` |
| Superpowers | 7.0.2 | plugin synced from claude.ai (upstream obra/superpowers) | user account |
| Supabase, Vercel, commit-commands plugins | 0.1.17, 0.58.0, 1.0.1 | synced from claude.ai | user account |
| GitNexus | 1.6.12 | existing global npm install | `.mcp.json` |

Plugins live in the user's account, not in the repo: another contributor must install Superpowers and GitNexus themselves.

Added to the repo: `.claude/{settings.json,agents,hooks,rules,skills/task-handoff}`, `.mcp.json`, `docs/`. Changed: `CLAUDE.md`, `.gitignore`, `eslint.config.mjs`, `vitest.config.ts`, `package.json` (`test:hooks`), `.github/workflows/ci.yml` (runs it). No application code was changed.

Evaluated and not added: LSP plugin, browser/Playwright MCP, formatter, extra frontend design skills (already available), Agent Teams by default.

## B. Agents
Seven project agents; rules in `agent-architecture.md`.

## C. Workflow
Task start, Superpowers, delegation, worktrees, review and testing: `workflow.md`.

## D. Context management
Project, task and session layers, handoff and compaction rules: `workflow.md`, `task-handoff` skill.

## E. Verification

### Verified
| Feature | How |
| --- | --- |
| Lint, typecheck, 179 unit tests | run after the changes |
| 10 hook tests | `npm run test:hooks` |
| Project instructions load | fresh headless session named the workflow document |
| Seven agents and project skills recognized | headless session init list |
| Delegation | headless session ran code-reviewer, which returned a correct result |
| PreToolUse deny, env read deny, SessionStart task list | real headless session in a throwaway repo |
| Post-edit lint report; commit gate allow and block | hook scripts run with simulated input; no commit made |
| GitNexus MCP | server connected with `--mcp-config`; `detect_changes` run: low risk, no affected processes |
| Worktree | temporary `git worktree`: tests ran inside it; main lint and test counts unchanged; removed |

### Not verified
- pgTAP: local Supabase images are not present; not downloaded. CI runs these.
- `npm run build`; the CI workflow change on GitHub.
- `claude --worktree`, subagent `isolation: worktree`, Agent Teams.
- Delegation to the six agents other than code-reviewer.
- The `ask` decisions in an interactive permission prompt.

### Failures and limitations
- One verification command was killed (exit 137) before finishing; the cause was not established. The rerun completed in 22s.
- `claude mcp list` shows `gitnexus` as pending approval: approve it once when prompted.
- GitNexus impact did not find a symbol in `.claude/hooks/` (risk UNKNOWN); callers were confirmed by text search.
- Guards are text matching, and `grep`-style commands with unusual option order can still be wrongly blocked.
- Agent read-only and file ownership are not technically enforced.

## Next steps
1. Review the diff and commit.
2. Approve the `gitnexus` MCP server.
3. Run `npx supabase db start && npx supabase test db` once.
4. Resolve the port 3000/3001 mismatch and document `RESEND_SMTP_PASSWORD`.
5. Install `jq` or the Vercel CLI only if you need them; this setup does not.
