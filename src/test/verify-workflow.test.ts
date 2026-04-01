import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { runVerifyWorkflow } from "../lib/verify";

test("runVerifyWorkflow writes report files and returns summary", async () => {
  const cwd = mkdtempSync(join(tmpdir(), "unity-harness-verify-"));
  const configPath = join(cwd, "unity-harness.config.json");

  writeFileSync(
    configPath,
    `${JSON.stringify(
      {
        unityCli: {
          command: "node",
          project: null,
          timeoutMs: 5000
        },
        checks: {
          status: false,
          console: {
            enabled: false,
            types: ["error", "warning", "log"],
            lines: 60
          },
          editModeTests: {
            enabled: false,
            filter: ""
          },
          playModeTests: {
            enabled: false,
            filter: ""
          },
          custom: [
            {
              name: "smoke_check",
              enabled: true,
              argv: ["node", "-e", "process.stdout.write('verify-ok')"]
            }
          ]
        }
      },
      null,
      2
    )}\n`
  );

  try {
    const result = await runVerifyWorkflow(cwd);

    assert.equal(result.report.summary.total, 1);
    assert.equal(result.report.summary.passed, 1);
    assert.equal(result.report.checks[0]?.name, "smoke_check");
    assert.match(readFileSync(result.markdownPath, "utf8"), /verify-ok/);
    assert.match(readFileSync(result.jsonPath, "utf8"), /smoke_check/);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
