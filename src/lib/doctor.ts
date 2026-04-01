import { resolve } from "node:path";
import { getConfigPath } from "./config";
import { exists, joinPath } from "./fs";
import { runCommand } from "./process";
import { resolveRuntimeOptions, runUnityCliTool } from "./unity-cli";

export type DoctorCheck = {
  label: string;
  ok: boolean;
  detail: string;
};

export type DoctorReport = {
  ok: boolean;
  cwd: string;
  checks: DoctorCheck[];
  summary: {
    total: number;
    passed: number;
    warnings: number;
  };
};

export async function runDoctorChecks(
  cwd: string,
  options: {
    probeUnity: boolean;
  }
): Promise<DoctorReport> {
  const configPath = getConfigPath(cwd);
  const checks: DoctorCheck[] = [];

  checks.push({
    label: "Config",
    ok: exists(configPath),
    detail: exists(configPath) ? "unity-harness.config.json" : "missing unity-harness.config.json"
  });
  checks.push({
    label: "Harness workspace",
    ok: exists(joinPath(cwd, ".unity-harness")),
    detail: exists(joinPath(cwd, ".unity-harness")) ? ".unity-harness found" : "run unity-harness init"
  });
  checks.push({
    label: "Prompt templates",
    ok: exists(joinPath(cwd, ".unity-harness", "prompts", "planner.md")),
    detail: exists(joinPath(cwd, ".unity-harness", "prompts", "planner.md")) ? "prompts ready" : "missing prompt files"
  });
  checks.push({
    label: "MCP server build",
    ok: exists(joinPath(cwd, "dist", "mcp", "server.js")),
    detail: exists(joinPath(cwd, "dist", "mcp", "server.js")) ? "dist/mcp/server.js present" : "run npm run build"
  });

  const runtime = resolveRuntimeOptions(cwd);
  const availability = await checkCommandAvailability(runtime.unityCliCommand, cwd, runtime.timeoutMs);
  checks.push({
    label: "unity-cli",
    ok: availability.ok,
    detail: availability.detail
  });

  if (options.probeUnity) {
    if (!availability.ok) {
      checks.push({
        label: "Unity connection",
        ok: false,
        detail: "skipped because unity-cli is unavailable"
      });
    } else {
      const probe = await runUnityCliTool(runtime, "unity_status_probe", "status");
      checks.push({
        label: "Unity connection",
        ok: probe.ok,
        detail: summarizeProcessOutput(probe.stdout, probe.stderr, probe.ok ? "connected" : "status probe failed")
      });
    }
  }

  const passed = checks.filter((item) => item.ok).length;
  return {
    ok: passed === checks.length,
    cwd,
    checks,
    summary: {
      total: checks.length,
      passed,
      warnings: checks.length - passed
    }
  };
}

export function renderDoctorReport(report: DoctorReport): string {
  const lines = ["Unity Harness doctor", ""];

  for (const check of report.checks) {
    lines.push(`[${check.ok ? "OK" : "WARN"}] ${check.label}: ${check.detail}`);
  }

  lines.push("");
  lines.push(`Results: ${report.summary.passed} passed, ${report.summary.warnings} warnings`);
  return lines.join("\n");
}

export function isPathLikeCommand(command: string): boolean {
  return /[\\/]/.test(command) || /^[A-Za-z]:/.test(command) || command.startsWith(".");
}

export function resolveCommandPath(command: string, cwd: string): string {
  return resolve(cwd, command);
}

async function checkCommandAvailability(
  command: string,
  cwd: string,
  timeoutMs: number
): Promise<{ ok: boolean; detail: string }> {
  if (isPathLikeCommand(command)) {
    const resolved = resolveCommandPath(command, cwd);
    return {
      ok: exists(resolved),
      detail: exists(resolved) ? `configured path found: ${resolved}` : `configured path missing: ${resolved}`
    };
  }

  const result = await runCommand(platformWhich(command), cwd, timeoutMs, "unity-cli");
  return {
    ok: result.ok,
    detail: result.ok ? `${command} available` : summarizeProcessOutput(result.stdout, result.stderr, "not found")
  };
}

function summarizeProcessOutput(stdout: string, stderr: string, fallback: string): string {
  const firstLine = `${stderr}\n${stdout}`
    .split(/\r?\n/g)
    .map((line) => line.trim())
    .find(Boolean);

  return firstLine ?? fallback;
}

function platformWhich(command: string): string[] {
  return process.platform === "win32" ? ["where.exe", command] : ["which", command];
}
