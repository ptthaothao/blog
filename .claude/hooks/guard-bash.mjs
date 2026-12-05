// PreToolUse(Bash): block destructive commands and validate commits.
import { DECISION, evaluateCommand, findCommit } from "./lib/command-rules.mjs";
import { checkCommit } from "./lib/commit-gate.mjs";
import { emitPreToolDecision, readHookInput } from "./lib/hook-io.mjs";

try {
  const { tool_input: toolInput, cwd } = await readHookInput();
  const command = toolInput?.command ?? "";
  const verdict = evaluateCommand(command);

  if (verdict?.decision === DECISION.deny) emitPreToolDecision(verdict.decision, verdict.reason);
  else {
    const commit = findCommit(command);
    const blocked = commit ? checkCommit(cwd, commit) : null;
    if (blocked) emitPreToolDecision(DECISION.deny, blocked);
    else if (verdict) emitPreToolDecision(verdict.decision, verdict.reason);
  }
} catch (error) {
  emitPreToolDecision(DECISION.ask, `Bash guard could not evaluate this command: ${error.message}`);
}
