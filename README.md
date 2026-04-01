# Unity Game Harness

Open-source, local-first game development harness for Unity teams that want a `plan -> build -> verify -> fix` loop around Codex and [`unity-cli`](https://github.com/youngwoocho02/unity-cli).

This repository gives you a practical MVP you can open-source and extend:

- a Node CLI for workspace setup, task scaffolding, diagnostics, and verification
- a local MCP server that wraps `unity-cli` for agent-facing Unity control
  - including a repo-level `unity_verify` MCP tool that writes fresh harness reports
- Codex-friendly prompt templates for planner, generator, and evaluator threads
- report generation for logs, tests, and custom `unity-cli` checks
- a Unity package sample that exposes custom `[UnityCliTool]` commands for richer validation

It is designed to work even if you are not paying for extra API calls yet. The default path is one Codex thread plus local verification, with optional multi-thread coordination when the task grows.

## What This Solves

Unity projects need more than code generation:

- scene and prefab safety
- test execution
- console error visibility
- runtime state inspection
- screenshot-based visual checks
- repeatable acceptance criteria

This harness treats Unity as the source of truth. AI can plan and propose edits, but verification comes from the engine through `unity-cli`, tests, logs, and custom tools.

## MVP Features

- `unity-harness init`
  - creates `.unity-harness/` state folders
  - writes a starter `unity-harness.config.json`
  - installs prompt templates into the project workspace
- `unity-harness doctor`
  - checks for `unity-cli`, config, prompt templates, and harness folders
  - can probe a live Unity Editor connection with `--probe-unity`
- `unity-harness task new <slug>`
  - creates a task file with goal, acceptance criteria, and verification sections
- `unity-harness verify`
  - runs configured `unity-cli` checks
  - saves JSON and Markdown reports into `.unity-harness/reports`

## Recommended Workflow

1. Install [`unity-cli`](https://github.com/youngwoocho02/unity-cli) in your Unity project.
2. Run `unity-harness init` in the project root.
3. Create a task with `unity-harness task new player-jump`.
4. Run `unity-harness doctor --probe-unity` when you want to confirm that `unity-cli` can actually reach a live Unity Editor.
5. If you want stronger upfront structure, run an Ouroboros interview from WSL before implementation.
6. Implement in one Codex thread using the generated prompt templates and the task file.
7. After code changes, run `unity-harness verify`.
8. Use the report to tighten the next pass until the task passes.

## Default Development Mode

The default mode for this repository is:

- one Codex thread for day-to-day implementation
- `unity-harness verify` for hard evidence
- optional Ouroboros interviews for upstream spec shaping

Use multiple Codex threads only when the task is big enough to justify handoffs and coordination overhead.

## Install Paths

You can use this repository in two different ways:

- install the CLI in a local workspace or from GitHub
- install the Unity companion package into an actual Unity project

### 0. Install `unity-cli` And The Unity Connector

Before this harness can talk to Unity, the target Unity project needs the upstream `unity-cli` pieces:

1. Install the `unity-cli` binary on your machine.
2. Install the Unity connector package into the Unity project.
3. Open the Unity project and wait for compilation to finish.

Windows binary install:

```powershell
irm https://raw.githubusercontent.com/youngwoocho02/unity-cli/master/install.ps1 | iex
```

Unity connector package install:

- Unity Package Manager -> `Add package from git URL`
- URL:

```text
https://github.com/youngwoocho02/unity-cli.git?path=unity-connector
```

Or add this directly to the Unity project's `Packages/manifest.json`:

```json
{
  "dependencies": {
    "com.youngwoocho02.unity-cli-connector": "https://github.com/youngwoocho02/unity-cli.git?path=unity-connector"
  }
}
```

After Unity finishes compiling, confirm the connector works:

```bash
unity-cli status
unity-cli list
```

If Unity is open and the connector is installed, `unity-cli status` should no longer say `no Unity instances running`.

### A. Clone And Run Locally

```bash
git clone https://github.com/judink/unity-harness.git
cd codexharness
npm install
npm run build
```

Initialize the harness state inside a Unity project:

```bash
node dist/cli.js init --cwd "C:\\Path\\To\\YourUnityProject"
node dist/cli.js doctor --cwd "C:\\Path\\To\\YourUnityProject" --probe-unity
```

### B. Install The CLI From GitHub

After you publish this repository to GitHub, the CLI can be installed directly from the repo:

```bash
npm install -g git+https://github.com/judink/unity-harness.git
unity-harness init --cwd "C:\\Path\\To\\YourUnityProject"
unity-harness doctor --cwd "C:\\Path\\To\\YourUnityProject" --probe-unity
```

Because this repository has a `prepare` script, npm will build the CLI during GitHub installs.

### C. Install The Unity Package From GitHub

This repository also contains a UPM-style Unity package at:

- `packages/com.codex.unity-harness`

In Unity Package Manager, use `Add package from git URL` with:

```text
https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness
```

To pin a release later:

```text
https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness#v0.1.0
```

You still need the upstream `unity-cli` connector package in the Unity project as well.

## Installation

```bash
npm install
npm run build
node dist/cli.js init
```

To use it globally later:

```bash
npm link
unity-harness doctor
```

## Commands

```bash
unity-harness init
unity-harness doctor --probe-unity
unity-harness task new player-jump --title "Implement player jump"
unity-harness task list
unity-harness verify
npm run mcp
```

## End-To-End Test In A Unity Project

For a real smoke test in another Unity project:

1. Install the upstream `unity-cli` connector package into the Unity project.
2. Install this repository's Unity package from GitHub using the `packages/com.codex.unity-harness` subpath.
3. Keep the Unity Editor open until compilation finishes.
4. Run:

```bash
unity-harness init --cwd "C:\\Path\\To\\YourUnityProject"
unity-harness doctor --cwd "C:\\Path\\To\\YourUnityProject" --probe-unity
unity-harness verify --cwd "C:\\Path\\To\\YourUnityProject"
```

5. If you want Codex to control that project through MCP, print a config snippet for the project:

```bash
unity-harness codex-config --cwd "C:\\Path\\To\\YourUnityProject"
```

6. Add the snippet to Codex config and call `unity_status`, `unity_verify`, or `unity_custom_tool`.

## Test From A Fresh Codex Thread

After the Unity project is ready, start a new Codex thread in the Unity project folder and provide:

- the Unity project path
- the current task markdown inside `.unity-harness/tasks/`
- the latest report inside `.unity-harness/reports/`
- a request to use `unity_verify` and `unity_status` before making assumptions

Recommended starter message:

```text
Use this Unity project as the active workspace.
Read .unity-harness/tasks/ and the latest .unity-harness/reports/ file first.
Before changing code, call unity_status and unity_verify so runtime evidence is the source of truth.
```

## Repository Layout

```text
docs/                                architecture and setup docs
packages/com.codex.unity-harness/    sample Unity package with custom tools
src/                                 CLI source
.unity-harness/                      generated project state after init
```

## Optional Multi-Thread Development

This repository still supports multi-thread development through markdown coordination files, but it is now an optional advanced mode rather than the default.

Use:

- [THREADS.md](./THREADS.md) for role rules
- [Markdown Coordination](./docs/coordination.md) for the file-based collaboration model
- `.unity-harness/coordination/` for active local thread state after `init`
  - this is the working log for the current workspace and is usually gitignored

Typical flow:

1. Human gives direction.
2. Lead updates `CURRENT_SPRINT.md`.
3. Planner updates `PLANNER.md`.
4. Builder implements one task and updates `BUILDER.md`.
5. Builder runs `unity-harness verify` when the task changes behavior or needs repo evidence.
6. Evaluator reviews the report or document changes and writes findings.
7. Lead decides the next task and records any durable decisions.

You can scaffold a handoff file with:

```bash
unity-harness handoff new planner builder player-jump
```

## Why This Starts Local-First

This repository does not require an API orchestration backend to be useful.

- Codex can run in one thread for most work, with optional separate threads for planning and evaluation
- `unity-cli` provides hard verification from the Unity Editor
- reports and task files make the loop durable and shareable

Later, you can add:

- API orchestration
- a web dashboard
- CI report upload
- screenshot diffing
- automatic issue generation

## Docs

- [Architecture](./docs/architecture.md)
- [Workflow](./docs/workflow.md)
- [Markdown Coordination](./docs/coordination.md)
- [Dev Environment Rules](./docs/dev-environment.md)
- [MCP Server](./docs/mcp.md)
- [Ouroboros Dev Flow](./docs/ouroboros-dev-flow.md)
- [GitHub Publishing Guide](./docs/github-publishing.md)
- [Unity Setup](./docs/unity-setup.md)
- [Sample Config](./examples/unity-harness.config.json)
- [Codex MCP Config Example](./examples/codex-mcp-config.toml)
- [Unity Package Manifest Snippet](./examples/unity-package-manifest-snippet.json)
- [Example Task](./examples/player-jump-task.md)
- [Unity Package Sample](./packages/com.codex.unity-harness/README.md)

## Open Source Checklist

Before publishing:

- replace placeholder GitHub URLs in this README and `package.json`
- add screenshots and example reports
- run `npm test`
- verify the Unity package in a real project
- choose a release workflow
