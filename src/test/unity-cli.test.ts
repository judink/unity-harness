import test from "node:test";
import assert from "node:assert/strict";
import { buildUnityCliArgs, createUnityCliPrefix } from "../lib/unity-cli";

test("createUnityCliPrefix includes project when configured", () => {
  const prefix = createUnityCliPrefix({
    cwd: "C:/repo",
    configPath: "C:/repo/unity-harness.config.json",
    unityCliCommand: "unity-cli",
    unityProject: "MyUnityProject",
    timeoutMs: 1000
  });

  assert.deepEqual(prefix, ["unity-cli", "--project", "MyUnityProject"]);
});

test("buildUnityCliArgs appends subcommand and args", () => {
  const argv = buildUnityCliArgs(
    {
      cwd: "C:/repo",
      configPath: null,
      unityCliCommand: "unity-cli",
      unityProject: null,
      timeoutMs: 1000
    },
    "test",
    ["--mode", "EditMode"]
  );

  assert.deepEqual(argv, ["unity-cli", "test", "--mode", "EditMode"]);
});
