@AGENTS.md

# Working in this repo (Claude Code)

- Lifecycle, delegation, worktrees and context: `docs/claude-code/workflow.md`.
- Anything longer than one sitting gets a task file in `docs/tasks/`; use the `task-handoff` skill.
- Delegate to the agents in `.claude/agents/` only when the work is independent; see `docs/claude-code/agent-architecture.md`.
- Architecture: `docs/architecture/overview.md`. Database: `docs/database/overview.md`. Decisions: `docs/decisions/`.
- Verify with `npm run lint`, `npm run typecheck`, `npm test` before calling work done.
- Superpowers plans and specs stay under `docs/superpowers/`; link them from the task file.
- The GitNexus section lives in `AGENTS.md` only. Refresh with `--index-only`; a plain `analyze` re-adds a copy here (use `--skip-agents-md`).
