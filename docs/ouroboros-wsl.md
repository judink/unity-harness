# Ouroboros WSL Usage

Ouroboros is installed and configured in WSL for this machine.

## Why WSL

The upstream Codex runtime guide recommends WSL2 for Windows users, and this machine already has:

- Python 3.12 in WSL
- `uv`
- WSL-local `codex`
- WSL-local `ouroboros`

## Installed Paths

- `codex`: `/home/judink/.npm-global/bin/codex`
- `ouroboros`: `/home/judink/.local/bin/ouroboros`
- config: `/home/judink/.ouroboros/config.yaml`

## From This Repository

Use the helper script from PowerShell in the repo root:

```powershell
.\scripts\ouroboros-wsl.ps1 --version
.\scripts\ouroboros-wsl.ps1 init list
.\scripts\ouroboros-wsl.ps1 setup list
```

The wrapper preserves quoted multi-word prompts, so full interview context strings can be passed from Windows PowerShell into WSL without manual escaping.

## Starting a Project Flow

From this repo root:

```powershell
.\scripts\ouroboros-wsl.ps1 init start "I want to build a Unity game development harness with strong verification and scene tooling"
```

Then continue with the generated seed/workflow instructions inside WSL.

## Important Limitation

The local wrapper and install are working, but the latest `--llm-backend codex` interview retry still failed during question generation because the Codex websocket endpoint returned repeated `500 Internal Server Error` responses.

That means the current blocker is runtime/backend stability rather than the Windows-to-WSL command bridge.
