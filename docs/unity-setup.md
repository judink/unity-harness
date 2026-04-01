# Unity Setup

## 1. Install `unity-cli`

Follow the upstream project:

- [youngwoocho02/unity-cli](https://github.com/youngwoocho02/unity-cli)

### Windows install

```powershell
irm https://raw.githubusercontent.com/youngwoocho02/unity-cli/master/install.ps1 | iex
```

### macOS / Linux install

```bash
curl -fsSL https://raw.githubusercontent.com/youngwoocho02/unity-cli/master/install.sh | sh
```

### Confirm the binary works

```bash
unity-cli --help
```

## 2. Install The Unity Connector Package

The `unity-cli` binary alone is not enough. Each Unity project must also install the Unity connector package.

### Package Manager UI

In Unity:

- `Window -> Package Manager`
- `+ -> Add package from git URL`
- paste:

```text
https://github.com/youngwoocho02/unity-cli.git?path=unity-connector
```

### `manifest.json` option

Add this to the Unity project's `Packages/manifest.json`:

```json
{
  "dependencies": {
    "com.youngwoocho02.unity-cli-connector": "https://github.com/youngwoocho02/unity-cli.git?path=unity-connector"
  }
}
```

After installing, keep the Unity Editor open until scripts compile.

### Confirm the connector is live

From a terminal:

```bash
unity-cli status
unity-cli list
```

If you still see `Error: no Unity instances running`, the connector is not installed in that Unity project yet or compilation has not finished.

## 3. Disable Editor Throttling

Unity may delay commands while unfocused.

Set:

`Edit -> Preferences -> General -> Interaction Mode -> No Throttling`

## 4. Add The Sample Package From This Repository

This repository includes a UPM-style package at:

`packages/com.codex.unity-harness`

You can copy or reference it into your Unity project to expose extra `unity-cli` tools.

### Git URL install

```text
https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness
```

### `manifest.json` example

See [unity-package-manifest-snippet.json](/C:/Users/siyoon/Documents/codexharness/examples/unity-package-manifest-snippet.json) for a combined example that installs both the upstream connector and this repository's Unity package.

## 5. Suggested Verification Surface

Start with:

- EditMode tests
- PlayMode tests
- console log capture
- runtime snapshot tool
- one screenshot command

## 6. Suggested Runtime Data To Expose

- active scene name
- player position and velocity
- current health and mana
- enemy counts
- quest flags
- current game state enum
- important timers
