---
name: task-handoff
description: Create, checkpoint, hand off, resume or close a task file in docs/tasks/. Use when starting multi-step work, before /compact or ending a session, when resuming earlier work, or when a task is finished.
---

# Task handoff

One task = one file `docs/tasks/YYYY-MM-DD-<slug>.md`, copied from `docs/tasks/TEMPLATE.md`.
The `status`, `branch` and `next` frontmatter lines are read by the SessionStart hook.

## Start
Fill objective, requirements and acceptance checks. Set `status: in-progress`, the branch, and one concrete `next` action. Link any Superpowers spec or plan instead of copying it.

## Checkpoint
Update after each finished step, before delegating, and before `/compact`: progress, decisions, known issues, `next`.

## Hand off
Write for a reader with no conversation history:
- `next` is a single action they can start immediately.
- Validation lists commands actually run and their results; unverified work is marked unverified.
- Note uncommitted changes and which worktree holds them. Uncommitted files do not appear in other worktrees.

## Resume
Read the file, run `git status` and `git log --oneline -5`, and check the file against the code before trusting it.

## Close
Only when every acceptance check passed: set `status: done`. Move lasting knowledge into `docs/architecture/`, `docs/database/` or a new `docs/decisions/` record.

Never put secrets, tokens or `.env` values in a task file.
