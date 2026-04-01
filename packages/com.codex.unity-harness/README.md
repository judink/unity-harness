# Codex Unity Harness Tools

This package is a small sample companion to the CLI in the repository root.

It provides example `[UnityCliTool]` commands you can expose through `unity-cli` so an AI-assisted harness can inspect actual game state instead of guessing from code alone.

## Included Samples

- `capture_runtime_snapshot`
  - returns scene name, play mode, object counts, and optional player transform data
- `list_root_objects`
  - returns root objects for the active scene

## How To Use

1. Install `unity-cli` and its connector.
2. Install this package into the Unity project.
   Local path option:
   `file:C:/path/to/codexharness/packages/com.codex.unity-harness`
   GitHub option after publishing:
   `https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness`
3. Ensure the project compiles.
4. Run:

```bash
unity-cli list
unity-cli capture_runtime_snapshot
unity-cli list_root_objects
```

Adapt the sample scripts to your own game systems.

## Unity Package Manager Manifest Example

Add this to the Unity project's `Packages/manifest.json` dependencies after publishing:

```json
{
  "dependencies": {
    "com.codex.unity-harness": "https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness"
  }
}
```

This package does not replace the upstream `unity-cli` connector. You need both:

- the upstream connector so `unity-cli` can discover and control the Unity Editor
- this package so your harness has richer custom tools like `capture_runtime_snapshot`
