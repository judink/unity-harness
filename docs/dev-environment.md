# Dev Environment Rules

This project currently uses a mixed Windows + WSL development setup.

## Source Of Truth

The project files live in the Windows workspace:

- `C:\Users\siyoon\Documents\codexharness`

WSL accesses the same files through:

- `/mnt/c/Users/siyoon/Documents/codexharness`

That means there is one project, not two copies.

## What Runs Where

### Windows side

Use Windows for:

- Codex desktop threads
- direct repository editing
- local coordination files in `.unity-harness/coordination/`
- the TypeScript CLI in this repository

### WSL side

Use WSL for:

- `ouroboros`
- WSL-local `codex`
- Linux-oriented tooling or workflows that expect a Unix shell

## Current Helper Command

From the Windows repo root:

```powershell
.\scripts\ouroboros-wsl.ps1 --version
.\scripts\ouroboros-wsl.ps1 init start "I want to build a Unity game development harness"
```

This launches Ouroboros in WSL while still operating on the same repository files, and quoted prompt strings are preserved by the wrapper.

## Working Rules

1. Repository files are shared between Windows and WSL.
2. Tool configuration is not fully shared.
3. Treat Windows Codex config and WSL Codex config as separate environments.
4. Prefer one active implementation flow at a time to reduce confusion.
5. Keep coordination state in markdown files inside `.unity-harness/coordination/`.
6. Use WSL only when a tool specifically works better there.

## Important Distinction

- Project files: shared
- Tool settings: separate

Examples:

- Windows Codex config: `C:\Users\siyoon\.codex\config.toml`
- WSL Codex config: `~/.codex/config.toml`
- WSL Ouroboros config: `~/.ouroboros/config.yaml`

## Current Recommendation

- Keep day-to-day implementation in the Windows repo workflow
- Use WSL-based Ouroboros only as an additional planning/spec tool
- Do not move the repository itself into a second WSL-only copy unless you intentionally want a full Linux-first workflow
