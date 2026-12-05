# Environment audit

Snapshot taken 2026-12-05, before the environment was configured.

## Machine and tools
| Item | Found |
| --- | --- |
| OS | Ubuntu 22.04.5, kernel 6.8.0 |
| Claude Code | 2.1.296 (CLI and VS Code extension) |
| Node / npm / pnpm | 22.23.1 / 10.9.8 / 12.6.0 |
| Git | 2.34.1 |
| Docker | 29.10.0, running |
| Supabase CLI | 2.118.0 (project dependency) |
| GitNexus | 1.6.12, global install |
| Not installed | `jq`, Vercel CLI |

## Repository
- Next.js 16.3.6, React 19.2.8, TypeScript, Tailwind 4, Supabase, Vitest. See `../architecture/overview.md`.
- Branch `main`, clean at `0d46f52`; one worktree; several older remote branches.
- CI (`.github/workflows/ci.yml`): lint, typecheck, unit tests, build; separate pgTAP job.
- No `docs/` folder. No formatter. No component or end-to-end tests.

## Existing Claude Code configuration
- `CLAUDE.md` importing `AGENTS.md`; GitNexus skills and a project `commit` skill.
- No project settings, agents, hooks, rules or `.mcp.json`.
- User level: global `CLAUDE.md`, personal skills, auto memory. Not modified.
- Plugins synced from claude.ai include superpowers 7.0.2, supabase 0.1.17, vercel 0.58.0, hzblj-skills 1.7.1, commit-commands 1.0.1, plus design, engineering, operations, figma and coding skills.
- MCP: claude.ai connectors connected; several plugin MCP servers unauthenticated or failing. None configured by this project.

## Baseline
| Check | Result |
| --- | --- |
| typecheck | pass |
| unit tests | 69 files, 179 tests pass |
| lint | **fail**: 3 errors, all in the local `.gitnexus/run.cjs` |

## Problems found
| Problem | Action |
| --- | --- |
| Lint scanned `.gitnexus/` | Fixed (ignored) |
| GitNexus block duplicated in `CLAUDE.md` and `AGENTS.md` | Removed from `CLAUDE.md` |
| `AGENTS.md` mandates GitNexus MCP tools but no server was configured | Added `.mcp.json` |
| GitNexus index stale | Re-indexed with `--index-only` |
| Worktree and local-index ignores existed only in `.git/info/exclude` | Added to `.gitignore` |
| Project `commit` skill and personal `commit` skill differ (scope optional vs mandatory, approval before commit) | Left as is; project skill takes precedence |
| `npm run dev` uses port 3001 while `.env.example` and `supabase/config.toml` use 3000 | **Open**: may break local auth redirects |
| Local `.env` defines `RESEND_SMTP_PASSWORD`, absent from `.env.example` | **Open** |
