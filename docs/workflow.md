# Workflow

## 1. Initialize the Project

Run:

```bash
unity-harness init
```

This creates:

- `.unity-harness/tasks`
- `.unity-harness/reports`
- `.unity-harness/logs`
- `.unity-harness/snapshots`
- `.unity-harness/prompts`

## 2. Create a Task

```bash
unity-harness task new player-jump --title "Implement player jump"
```

Fill in:

- goal
- user-facing behavior
- acceptance criteria
- verification plan
- known constraints

## 3. Confirm Tooling And Live Unity Access

Before a task depends on runtime evidence, run:

```bash
unity-harness doctor --probe-unity
```

This checks both local setup and whether `unity-cli status` can actually reach a Unity instance.

## 4. Run the Default Single-Thread Loop

Use one Codex thread as the default implementation loop.

Recommended inputs:

- the task markdown
- the current verification report, if one exists
- `.unity-harness/prompts/generator.md` as the implementation role prompt
- `.unity-harness/prompts/evaluator.md` when asking the same thread to switch into review mode

Recommended loop:

1. read the task
2. implement one small slice
3. run `unity-harness verify`
4. review failures against acceptance criteria
5. fix the next smallest issue
6. repeat until green

## 5. Use Ouroboros Upstream When Helpful

If the feature is still vague, use Ouroboros before implementation:

```powershell
.\scripts\ouroboros-wsl.ps1 init start "I want to add [feature] to the Unity Game Harness project"
```

Use Ouroboros for:

- spec shaping
- acceptance criteria tightening
- clarifying non-goals and constraints

Then bring the result back into the local task markdown and continue normal implementation.

## 6. Optional Multi-Thread Loop

If the task grows, you can switch into the markdown coordination model documented in [docs/coordination.md](/C:/Users/siyoon/Documents/codexharness/docs/coordination.md) and [THREADS.md](/C:/Users/siyoon/Documents/codexharness/THREADS.md).

Use this only when separate Planner, Builder, and Evaluator threads give more value than the extra coordination overhead.

## 7. Verify

```bash
unity-harness verify
```

The harness writes:

- JSON report
- Markdown summary

## 8. Repeat Until Green

Treat failed checks as contract failures, not vague suggestions.
