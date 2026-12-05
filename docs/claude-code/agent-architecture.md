# Agent architecture

The main session plans, delegates, integrates and verifies. Definitions are in `.claude/agents/`.

| Agent | Responsibility | May write | Owns |
| --- | --- | --- | --- |
| software-architect | Design, trade-offs, task split | no | none |
| backend-engineer | Actions, handlers, queries, schemas, proxy | yes | server files in `features/*`, `app/api`, `app/auth`, `lib`, `proxy.ts` |
| frontend-engineer | Pages, components, hooks, accessibility | yes | route UI files, `components`, `features/*/{components,hooks,api.ts}` |
| database-engineer | Migrations, RLS, functions, pgTAP | yes | `supabase`, `types/database.ts` |
| qa-engineer | Tests, reproduction, regression | tests only | `*.test.ts`, `supabase/tests` |
| code-reviewer | Correctness and conventions | no | none |
| security-reviewer | Auth, RLS, injection, secrets | no | none |

Limits: "may write: no" removes the edit tools, but these agents keep Bash, so read-only is an instruction backed by the permission mode and hooks, not a sandbox. Ownership is also instruction only. No agent has the `Agent` tool or the remote Supabase connector.

## When to delegate
- Do it in the main session when the task is small, sequential or touches the same files.
- Delegate research, review and audits freely when independent.
- Delegate implementation only with a written assignment: goal, owned files, contract with other tasks, acceptance checks, task file path.
- Typical full-stack order: architect, database-engineer, then backend and frontend (parallel once DTOs are agreed), qa-engineer, reviewers.
- Most changes need only code-reviewer. Add security-reviewer for auth, RLS, input or storage.

## Collaboration rules
- One writer per file at a time. Parallel writers use separate worktrees.
- Agents report to the main session; it reads the diff and reruns checks before accepting.
- `types/database.ts`, `package.json` and `config/` are shared: change them in the main session or assign to exactly one agent.

## Agent Teams (not enabled)
Experimental. Use only when workers must argue or coordinate (competing bug hypotheses, cross-layer work). Opt in through `.claude/settings.local.json`:

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```
Teammates can use these agent definitions. Known limits: no resume of in-process teammates, no nested teams, higher token use. Not tested here.

## Plugin agents
`hzblj-skills` agents assume a different repo layout and style. Prefer the project agents.
