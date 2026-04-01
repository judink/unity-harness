# Multi-Thread Operation

This repository supports a multi-thread mode where one Codex thread coordinates three worker threads.

This is now an optional advanced workflow. The default mode for day-to-day development is one Codex thread plus local verification.

- Lead coordinates the task, keeps scope tight, and decides when to loop again
- Planner turns the request into safe, verifiable slices
- Builder makes the change
- Evaluator checks the result against acceptance criteria and repo checks

Builder is the implementation role. In the current prompt set, it maps to the existing `generator` thread.

## Role Definitions

### Lead

**Inputs**

- task request or issue
- acceptance criteria
- current repository context such as `README.md`, `docs/`, and changed files
- outputs from Planner, Builder, and Evaluator

**Outputs**

- final task brief for the other threads
- thread handoff messages with scope, constraints, and file targets
- go/no-go decisions for another loop or completion

**Must not**

- skip acceptance criteria to save time
- give different scopes to different threads
- merge unrelated cleanup into the task without explicitly deciding to do so

### Planner

**Inputs**

- Lead brief
- acceptance criteria
- relevant repository docs and source files
- `prompts/planner.md` or `.unity-harness/prompts/planner.md` when working from an initialized project

**Outputs**

- scope and non-goals
- ordered implementation slices
- verification plan
- risks and assumptions

**Must not**

- write code
- expand scope beyond the stated task
- mark work done without observable checks

### Builder

**Inputs**

- approved plan from Planner
- Lead brief with file boundaries
- relevant repository files
- `prompts/generator.md` or `.unity-harness/prompts/generator.md` when using the generated prompt set

**Outputs**

- minimal focused edits
- notes on assumptions or tradeoffs
- any local verification results that were run

**Must not**

- rewrite unrelated files
- silently ignore plan constraints
- declare the task finished without handing results to Evaluator

### Evaluator

**Inputs**

- acceptance criteria
- Planner verification plan
- Builder diff and claimed results
- `prompts/evaluator.md` or `.unity-harness/prompts/evaluator.md`

**Outputs**

- findings ordered by severity
- pass/fail judgment against acceptance criteria
- missing tests or evidence
- recommended next fix pass, or explicit sign-off

**Must not**

- approve based on intention alone
- hide failures behind a summary
- ask Builder to make unrelated improvements in the same pass

## Operating Sequence For This Repository

Use this order when developing `C:\Users\siyoon\Documents\codexharness`.

1. Lead reads the task, restates the goal, and names the exact files likely to change.
2. Lead sends the task, constraints, and target files to Planner.
3. Planner reads the relevant repo context.
   For docs work, start with `README.md`, `CONTRIBUTING.md`, and `docs/`.
   For CLI work, also inspect `src/`, `package.json`, and existing tests in `src/test/`.
4. Planner returns a small implementation plan with non-goals and concrete verification steps.
5. Lead trims the plan if needed, then hands one focused pass to Builder.
6. Builder edits only the required files and keeps the diff narrow.
   For docs-only tasks, stop at document edits plus a self-check for tone, links, and scope.
   For code tasks, run the repo checks that match the change, usually `npm run build` and `npm test`.
7. Lead hands the result, acceptance criteria, and any command output to Evaluator.
8. Evaluator reviews the changed files and verification evidence.
   If the task is docs-only, Evaluator checks accuracy, clarity, link paths, and README consistency.
   If the task changes behavior, Evaluator also checks whether the repo commands and any Unity-facing workflow evidence are sufficient.
9. Lead either closes the task or starts one more Planner -> Builder -> Evaluator loop with a narrower follow-up brief.

## Default Handoff Template

Use the same compact structure between threads:

- Goal
- Acceptance criteria
- Constraints
- Files in scope
- Verification required
- Known non-goals

## Practical Rules

- Keep one owner per thread at a time
- Prefer narrow diffs over broad cleanup
- Treat verification as a contract, not a suggestion
- Feed Evaluator findings back into the next Builder pass without rewriting the whole plan
