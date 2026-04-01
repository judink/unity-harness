# Ouroboros As A Dev Tool

This project can use Ouroboros as an upstream development workflow tool, and that is now the preferred way to tighten specs before implementation when the idea is still fuzzy.

Use it for:

- shaping vague feature ideas into clearer specs
- tightening acceptance criteria before implementation
- generating higher-signal planning questions before Codex Builder/Evaluator loops

Do not treat it as the product itself. The product remains the Unity Game Harness in this repository.

## Recommended Split

- Ouroboros:
  - interview
  - seed/spec shaping
  - high-level workflow framing
- Unity Game Harness:
  - actual implementation
  - single-thread day-to-day execution
  - markdown coordination when needed
  - `unity-cli` verification
  - implementation/review iteration

## Local Setup On This Machine

WSL is configured with:

- `ouroboros`
- `codex`
- `ouroboros setup --runtime codex`

Use:

```powershell
.\scripts\ouroboros-wsl.ps1 --version
.\scripts\ouroboros-wsl.ps1 init start "I want to build a Unity game development harness with strong verification"
```

The helper wrapper now preserves quoted multi-word context strings correctly when launching WSL commands from PowerShell.

## Current Runtime Note

The installation and setup completed, and a fresh retry of `ouroboros init start --llm-backend codex` now reaches the interview flow correctly. The remaining blocker is downstream: question generation still fails because the Codex websocket request returns repeated `500 Internal Server Error` responses from `wss://api.openai.com/v1/responses`.

That means:

- Ouroboros is installed and configured
- the PowerShell-to-WSL wrapper is working
- live interview execution is currently blocked by the runtime/backend failure observed during testing, not by local command wiring

## Practical Use Right Now

Until the runtime issue is stable, keep using the repository's native Codex + verify loop for active implementation work, and retry Ouroboros for higher-level spec shaping later.
