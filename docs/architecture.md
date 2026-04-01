# Architecture

## Goal

Build a Unity-specific harness that keeps AI useful but verifiable.

The harness should let a developer or team run this loop repeatedly:

1. define a task
2. plan the implementation
3. modify code or content
4. verify inside Unity
5. feed failures back into the next pass

## Core Components

### 1. Codex Threads

- `planner`: scope, task breakdown, acceptance criteria
- `generator`: code and content edits
- `evaluator`: verification mindset, failure analysis, regression review

### 2. `unity-cli`

`unity-cli` is the execution bridge into the Unity Editor. It lets the harness:

- run editor commands
- execute tests
- read console logs
- call custom Unity tools
- capture screenshots

### 3. Harness CLI

This repository's CLI handles:

- workspace bootstrap
- task file creation
- config loading
- diagnostics
- report generation

### 4. Unity Custom Tools

The sample Unity package provides project-side tools for richer runtime validation:

- object existence checks
- scene snapshots
- gameplay state probes

## Data Flow

```text
Task file -> Planner prompt -> Generator changes -> unity-cli verify -> Report -> Evaluator prompt -> Fix loop
```

## Design Principles

- local-first
- engine-verified
- tool-friendly
- prompt-template-driven
- open-source and inspectable

