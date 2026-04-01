import test from "node:test";
import assert from "node:assert/strict";
import { mergeConfig } from "../lib/config";

test("mergeConfig fills missing values from defaults", () => {
  const merged = mergeConfig({
    unityCli: {
      command: "custom-cli",
      project: null,
      timeoutMs: 5000
    },
    checks: {
      status: false,
      console: {
        enabled: true,
        types: ["error"],
        lines: 5
      },
      editModeTests: {
        enabled: false,
        filter: ""
      },
      playModeTests: {
        enabled: false,
        filter: "Jump"
      },
      custom: []
    }
  });

  assert.equal(merged.unityCli.command, "custom-cli");
  assert.equal(merged.checks.console.lines, 5);
  assert.equal(merged.checks.playModeTests.filter, "Jump");
});

