import test from "node:test";
import assert from "node:assert/strict";
import { isPathLikeCommand, renderDoctorReport, resolveCommandPath } from "../lib/doctor";

test("isPathLikeCommand detects relative and absolute command paths", () => {
  assert.equal(isPathLikeCommand("unity-cli"), false);
  assert.equal(isPathLikeCommand("./tools/unity-cli"), true);
  assert.equal(isPathLikeCommand("tools\\unity-cli.exe"), true);
  assert.equal(isPathLikeCommand("C:\\tools\\unity-cli.exe"), true);
});

test("resolveCommandPath resolves commands relative to cwd", () => {
  assert.equal(
    resolveCommandPath(".\\tools\\unity-cli.exe", "C:\\repo"),
    "C:\\repo\\tools\\unity-cli.exe"
  );
});

test("renderDoctorReport renders status lines and summary", () => {
  const output = renderDoctorReport({
    ok: false,
    cwd: "C:\\repo",
    checks: [
      { label: "Config", ok: true, detail: "unity-harness.config.json" },
      { label: "Unity connection", ok: false, detail: "status probe failed" }
    ],
    summary: {
      total: 2,
      passed: 1,
      warnings: 1
    }
  });

  assert.match(output, /\[OK\] Config/);
  assert.match(output, /\[WARN\] Unity connection/);
  assert.match(output, /Results: 1 passed, 1 warnings/);
});
