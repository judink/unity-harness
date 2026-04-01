# Markdown Coordination

This repository supports a markdown-first coordination model so multiple Codex threads can collaborate without relying on chat history as the only memory layer.

It is now an optional advanced workflow. The default development mode is one Codex thread plus verification.

## Shared Workspace

After `unity-harness init`, the harness creates:

```text
.unity-harness/coordination/
  README.md
  CURRENT_SPRINT.md
  DECISIONS.md
  LEAD.md
  PLANNER.md
  BUILDER.md
  EVALUATOR.md
  handoffs/
```

This coordination folder is local workspace state created by `init`. It is typically gitignored, so tracked docs such as `README.md` and `THREADS.md` should still explain the baseline workflow clearly.

## Why This Exists

Codex threads do not automatically share memory.

Markdown coordination files solve that by making each role leave behind:

- the current state
- what changed
- what is blocked
- what the next role should do

## Recommended Ownership

- Lead updates `CURRENT_SPRINT.md` and `DECISIONS.md`
- Planner updates `PLANNER.md`
- Builder updates `BUILDER.md`
- Evaluator updates `EVALUATOR.md`
- every transition creates a new file in `handoffs/`

Builder is the implementation role. In the current prompt set, it maps to the existing `generator` thread.

## Handoff Pattern

Use:

```bash
node dist/cli.js handoff new planner builder player-jump
```

Then fill in:

- summary
- files or artifacts
- acceptance criteria status
- risks or blockers
- requested next action

Treat each handoff file as an append-only snapshot. Update the role log for the current thread, then create a new handoff file for the next owner.
If a previous handoff later proves inaccurate, record the correction in the role log plus a new handoff file instead of editing the older snapshot.

## Evidence Pattern

Evaluator should prefer repository evidence over memory:

- task markdown
- verify reports
- screenshots
- runtime snapshot outputs

## Suggested Cadence

- update role log before handing off
- create a handoff file for each meaningful transition
- do not overwrite an earlier handoff to represent a new transition
- update `CURRENT_SPRINT.md` when ownership changes
