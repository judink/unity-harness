# Unity Harness MCP Server

This repository now includes a local stdio MCP server that wraps `unity-cli`.

## What It Exposes

- `unity_harness_info`
- `unity_verify`
- `unity_status`
- `unity_console`
- `unity_test`
- `unity_exec`
- `unity_screenshot`
- `unity_custom_tool`

The goal is to let Codex or another MCP client call Unity-facing tools through a stable server process instead of shelling out manually every time.

`unity_verify` is the highest-level tool in the set. It runs the same repository verification workflow as `unity-harness verify`, writes fresh JSON and Markdown reports, and returns the summary plus saved report paths to the MCP client.

## Build

```bash
npm install
npm run build
```

## Run Locally

```bash
npm run mcp
```

Or:

```bash
node dist/mcp/server.js
```

## Runtime Resolution

The MCP server resolves `unity-cli` settings in this order:

1. `UNITY_HARNESS_*` environment variables
2. `unity-harness.config.json`
3. built-in defaults

Supported env vars:

- `UNITY_HARNESS_CWD`
- `UNITY_HARNESS_CONFIG`
- `UNITY_HARNESS_UNITY_CLI`
- `UNITY_HARNESS_UNITY_PROJECT`
- `UNITY_HARNESS_TIMEOUT_MS`

## Codex Example

Add an MCP server entry to Codex config that points at this repo's built server.

You can print the snippet dynamically from this workspace:

```bash
unity-harness codex-config
```

Example Windows snippet:

```toml
[mcp_servers.unity_harness]
command = "node"
args = ["C:\\Users\\siyoon\\Documents\\codexharness\\dist\\mcp\\server.js"]

[mcp_servers.unity_harness.env]
UNITY_HARNESS_CWD = "C:\\Users\\siyoon\\Documents\\codexharness"
```

You can also set `UNITY_HARNESS_CONFIG` if you want the MCP server to load a config file from another workspace.

## Expected Local Flow

1. Start Unity with the `unity-cli` connector installed.
2. Build this repository.
3. Run `unity-harness doctor --probe-unity` and confirm the Unity connection check passes.
4. Connect Codex to the MCP server.
5. Call `unity_status`.
6. Call `unity_console` or `unity_test`.
7. Add project-specific custom Unity tools and reach them through `unity_custom_tool`.

## Why This Matters

This is the first step toward a genuinely usable Unity game-development harness:

- spec and task flow from the repository
- verification and control through `unity-cli`
- agent access through MCP
