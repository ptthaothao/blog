# Development workflow

## Starting a task
1. Create a task file (`task-handoff` skill) for anything beyond one sitting.
2. Branch from `main`.

## Lifecycle
| Step | How |
| --- | --- |
| 1 Understand | `superpowers:brainstorming` for new features or behaviour changes |
| 2 Explore | GitNexus `query` / `context`, `gitnexus-exploring` |
| 3 Risks | `impact` before editing a symbol; warn on HIGH/CRITICAL; confirm UNKNOWN by text search |
| 4 Design | software-architect when it spans layers; record lasting choices in `docs/decisions/` |
| 5 Plan | `superpowers:writing-plans` |
| 6 Split | independent tasks with owned files |
| 7 Delegate | see `agent-architecture.md`; `superpowers:subagent-driven-development` |
| 8 Implement | `superpowers:test-driven-development`; `superpowers:systematic-debugging` for bugs |
| 9 Review | code-reviewer, plus security-reviewer when relevant |
| 10 Regression | `npm run lint && npm run typecheck && npm test`; `npm run build`; pgTAP for SQL |
| 11 Document | update `docs/`, close the task file |
| 12 Commit | `/commit` (project skill), only when asked; Conventional Commits, no attribution lines |

Small fixes skip 1 and 4 to 7. Never skip 10.

## Git worktrees
```bash
claude --worktree <name>        # new session in .claude/worktrees/<name>
```
Or ask Claude to work in a worktree, or give a subagent `isolation: worktree`. Manual: `git worktree add .claude/worktrees/<name> -b <branch>`.

- New Claude worktrees branch from local `HEAD` (`worktree.baseRef`). Uncommitted changes are not carried over.
- `.env*` files are not copied. Copy what you need yourself.
- Run `npm ci` in the worktree before `dev` or `build`.
- Only one local Supabase stack and one dev port: do not run migrations or `dev` in two worktrees at once.
- Hooks run from the main checkout's `.claude/hooks`.
- Merge in the main session, rerun all checks, then `git worktree remove`.

## Guards
| Hook | Does |
| --- | --- |
| `guard-bash.mjs` | Denies force push, `--no-verify`, catastrophic `rm`, shell reads of env files, remote DB reset. Asks before other destructive commands. On `git commit`: secret scan, then lint, typecheck and tests for code changes (about 20s here) |
| `lint-edited-file.mjs` | Reports ESLint errors after an edit |
| `session-context.mjs` | Lists unfinished tasks |

`settings.json` also denies reading and editing env files. The guards match command text; they catch mistakes, not a determined bypass (scripts, variables, aliases). The commit gate applies only to commits made through Claude; CI is the backstop. In a combined `git add ... && git commit`, every changed and untracked file is scanned, and checks run against the whole working tree.

## Context management
| Layer | Where | Lifetime |
| --- | --- | --- |
| Project | `CLAUDE.md`, `AGENTS.md`, `.claude/rules/`, `docs/` | permanent, committed |
| Task | `docs/tasks/<date>-<slug>.md` | until done; the unit of continuity |
| Session | conversation, scratchpad | disposable |

| Situation | Do |
| --- | --- |
| Same task, context still relevant | continue |
| Same task, context long or full of dead ends but mid-step | checkpoint the task file, then `/compact` |
| Natural break, new day, change of direction | hand off, then `/clear` or a new session |
| Different task | new session |
| All acceptance checks pass | set `status: done`, promote lasting knowledge to `docs/` |

A task file shared with another worktree or machine must be committed first.

## Maintenance
- Refresh the code index: `node .gitnexus/run.cjs analyze --index-only`.
- After changing hooks: `npm run test:hooks`.
- New agent or rule: add it only when a real repeated need appears.
