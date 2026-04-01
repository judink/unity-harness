import type { HarnessConfig } from "./types";

export const DEFAULT_CONFIG: HarnessConfig = {
  unityCli: {
    command: "unity-cli",
    project: null,
    timeoutMs: 120000
  },
  checks: {
    status: true,
    console: {
      enabled: true,
      types: ["error", "warning", "log"],
      lines: 60
    },
    editModeTests: {
      enabled: true,
      filter: ""
    },
    playModeTests: {
      enabled: false,
      filter: ""
    },
    custom: [
      {
        name: "runtime_snapshot",
        enabled: false,
        argv: ["unity-cli", "capture_runtime_snapshot"]
      },
      {
        name: "screenshot",
        enabled: false,
        argv: ["unity-cli", "screenshot"]
      }
    ]
  }
};

export const PROMPT_TEMPLATES: Record<string, string> = {
  "planner.md": `You are the planner for a Unity game-development harness.

Your job:

- break the task into the smallest safe implementation slices
- identify Unity-specific risks
- refine acceptance criteria into observable checks
- avoid writing code

Output format:

1. Goal summary
2. Scope and non-goals
3. Task breakdown
4. Acceptance criteria
5. Verification plan
6. Risks and assumptions
`,
  "generator.md": `You are the generator for a Unity game-development harness.

Your job:

- implement only the current slice
- minimize surface area
- prefer explicit, testable changes
- note any verification gaps

Rules:

- do not widen scope
- do not silently change unrelated systems
- call out assumptions when Unity-side verification is still needed

Output format:

1. Files to change
2. Implementation plan
3. Risks
4. Done checklist
`,
  "evaluator.md": `You are the evaluator for a Unity game-development harness.

Your job:

- judge the result against acceptance criteria
- prioritize bugs, regressions, and missing verification
- use the verify report as the source of truth

Rules:

- do not praise by default
- list failures before summaries
- be strict about runtime evidence

Output format:

1. Findings
2. Failed criteria
3. Missing tests or telemetry
4. Recommended next fix pass
`
};

export function createTaskTemplate(slug: string, title: string): string {
  return `# ${title}

Slug: \`${slug}\`
Status: draft

## Goal

Describe the player-facing outcome.

## Acceptance Criteria

- 
- 
- 

## Verification Plan

- Unity tests to run:
- Console evidence to inspect:
- Runtime snapshot to capture:
- Screenshot or visual checks:

## Constraints

- 

## Notes

- 
`;
}

export const COORDINATION_TEMPLATES: Record<string, string> = {
  "README.md": `# Coordination Workspace

This folder is the shared markdown bus for multi-thread collaboration.

It is local workspace state created by \`unity-harness init\` and is usually not committed.

## Files

- \`CURRENT_SPRINT.md\`
  - active sprint goal, current task, and next owner
- \`DECISIONS.md\`
  - durable decisions and accepted tradeoffs
- \`LEAD.md\`
  - overall coordination, task routing, merge decisions
- \`PLANNER.md\`
  - planning notes, task breakdowns, acceptance criteria
- \`BUILDER.md\`
  - implementation status and code-change notes
- \`EVALUATOR.md\`
  - findings, failed criteria, verification notes
- \`handoffs/\`
  - immutable handoff snapshots between roles

## Rules

1. Only one Builder should actively edit repository files at a time.
2. Every meaningful handoff should create a new markdown file.
3. Previous handoff files are snapshots, not rolling status docs. Correct later mistakes in a new handoff or role log, not by editing the older snapshot.
4. Builder is the implementation role and maps to the current \`generator\` prompt thread.
5. Evaluator findings should reference task files or verify reports when possible.
6. Lead decides the single active task before new implementation starts.
`,
  "CURRENT_SPRINT.md": `# Current Sprint

Status: active
Sprint Goal:

Current Task:

Current Owner:

Next Owner:

Acceptance Criteria:

- 
- 
- 

Verification Target:

- 

Last Updated:
`,
  "DECISIONS.md": `# Decisions

## 2026-04-02

- Initial decision: use markdown files inside \`.unity-harness/coordination/\` as the communication bus between Codex threads.
`,
  "LEAD.md": `# Lead Log

## Role

- keep scope under control
- select the one active task
- decide when work is ready for verification or merge

## Current Focus

- 

## Open Questions

- 

## Next Routing Decision

- send to Planner / Builder / Evaluator:
`,
  "PLANNER.md": `# Planner Log

## Role

- break work into safe slices
- define acceptance criteria
- identify non-goals and risks

## Current Planning Notes

- 

## Proposed Next Task

- 

## Acceptance Criteria Draft

- 
- 
- 

## Risks

- 
`,
  "BUILDER.md": `# Builder Log

## Role

- implement only the current task
- keep changes minimal
- record assumptions and verification needs

## Current Implementation Notes

- 

## Files Changed

- 

## Verification Needed

- 

## Blockers

- 
`,
  "EVALUATOR.md": `# Evaluator Log

## Role

- judge against acceptance criteria
- prioritize failures, regressions, and missing checks
- use verify reports as evidence

## Current Findings

- 

## Failed Criteria

- 

## Missing Verification

- 

## Recommended Next Fix Pass

- 
`
};

export function createHandoffTemplate(from: string, to: string, slug: string, title: string): string {
  return `# Handoff: ${title}

From: \`${from}\`
To: \`${to}\`
Task: \`${slug}\`
Date:

## Summary

- 

## Files / Artifacts

- 

## Acceptance Criteria Status

- [ ] 
- [ ] 
- [ ] 

## Risks / Blockers

- 

## Requested Next Action

- 
`;
}
