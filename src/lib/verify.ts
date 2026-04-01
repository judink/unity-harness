import { getConfigPath, loadConfig } from "./config";
import { ensureDir, exists, joinPath, writeTextFile } from "./fs";
import { runCommand } from "./process";
import { createReport, renderReportMarkdown } from "./report";
import type { CheckResult, Report } from "./types";

export type VerifyRunResult = {
  report: Report;
  configPath: string;
  jsonPath: string;
  markdownPath: string;
};

export async function runVerifyWorkflow(cwd: string, explicitConfigPath?: string): Promise<VerifyRunResult> {
  const configPath = getConfigPath(cwd, explicitConfigPath);
  if (!exists(configPath)) {
    throw new Error(`Missing config file at ${configPath}. Run unity-harness init first.`);
  }

  const config = loadConfig(configPath);
  const checks: CheckResult[] = [];
  const prefix = buildUnityCliPrefix(config.unityCli.command, config.unityCli.project);

  if (config.checks.status) {
    checks.push(await runCommand([...prefix, "status"], cwd, config.unityCli.timeoutMs, "unity_status"));
  }

  if (config.checks.console.enabled) {
    checks.push(
      await runCommand(
        [...prefix, "console", "--type", config.checks.console.types.join(","), "--lines", String(config.checks.console.lines)],
        cwd,
        config.unityCli.timeoutMs,
        "unity_console"
      )
    );
  }

  if (config.checks.editModeTests.enabled) {
    const argv = [...prefix, "test", "--mode", "EditMode"];
    if (config.checks.editModeTests.filter.trim()) {
      argv.push("--filter", config.checks.editModeTests.filter.trim());
    }
    checks.push(await runCommand(argv, cwd, config.unityCli.timeoutMs, "edit_mode_tests"));
  }

  if (config.checks.playModeTests.enabled) {
    const argv = [...prefix, "test", "--mode", "PlayMode"];
    if (config.checks.playModeTests.filter.trim()) {
      argv.push("--filter", config.checks.playModeTests.filter.trim());
    }
    checks.push(await runCommand(argv, cwd, config.unityCli.timeoutMs, "play_mode_tests"));
  }

  for (const custom of config.checks.custom) {
    if (!custom.enabled) {
      continue;
    }
    checks.push(await runCommand(custom.argv, cwd, config.unityCli.timeoutMs, custom.name));
  }

  const report = createReport(cwd, configPath, checks);
  const timestamp = report.createdAt.replace(/[:.]/g, "-");
  const reportDir = joinPath(cwd, ".unity-harness", "reports");
  ensureDir(reportDir);

  const jsonPath = joinPath(reportDir, `${timestamp}.json`);
  const markdownPath = joinPath(reportDir, `${timestamp}.md`);
  writeTextFile(jsonPath, `${JSON.stringify(report, null, 2)}\n`);
  writeTextFile(markdownPath, renderReportMarkdown(report));

  return {
    report,
    configPath,
    jsonPath,
    markdownPath
  };
}

function buildUnityCliPrefix(command: string, project: string | null): string[] {
  const prefix = [command];
  if (project) {
    prefix.push("--project", project);
  }
  return prefix;
}
