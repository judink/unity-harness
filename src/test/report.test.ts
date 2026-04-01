import test from "node:test";
import assert from "node:assert/strict";
import { createReport, renderReportMarkdown } from "../lib/report";

test("renderReportMarkdown includes summary and command output", () => {
  const report = createReport("C:/repo", "C:/repo/unity-harness.config.json", [
    {
      name: "unity_status",
      ok: true,
      exitCode: 0,
      durationMs: 12,
      command: ["unity-cli", "status"],
      stdout: "ready",
      stderr: ""
    }
  ]);

  const markdown = renderReportMarkdown(report);
  assert.match(markdown, /Unity Harness Verify Report/);
  assert.match(markdown, /unity_status/);
  assert.match(markdown, /ready/);
});
