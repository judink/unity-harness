import type { CheckResult, Report } from "./types";

export function createReport(workspace: string, configPath: string, checks: CheckResult[]): Report {
  const passed = checks.filter((check) => check.ok).length;
  return {
    createdAt: new Date().toISOString(),
    workspace,
    configPath,
    summary: {
      ok: passed === checks.length,
      total: checks.length,
      passed,
      failed: checks.length - passed
    },
    checks
  };
}

export function renderReportMarkdown(report: Report): string {
  const lines: string[] = [];
  lines.push("# Unity Harness Verify Report");
  lines.push("");
  lines.push(`- Created: ${report.createdAt}`);
  lines.push(`- Workspace: \`${report.workspace}\``);
  lines.push(`- Config: \`${report.configPath}\``);
  lines.push(`- Summary: ${report.summary.passed}/${report.summary.total} passed`);
  lines.push("");

  for (const check of report.checks) {
    lines.push(`## ${check.name}`);
    lines.push("");
    lines.push(`- Status: ${check.ok ? "PASS" : "FAIL"}`);
    lines.push(`- Exit code: ${check.exitCode ?? "error"}`);
    lines.push(`- Duration: ${check.durationMs}ms`);
    lines.push(`- Command: \`${check.command.join(" ")}\``);
    lines.push("");

    if (check.stdout.trim()) {
      lines.push("### stdout");
      lines.push("");
      lines.push("```text");
      lines.push(check.stdout.trimEnd());
      lines.push("```");
      lines.push("");
    }

    if (check.stderr.trim()) {
      lines.push("### stderr");
      lines.push("");
      lines.push("```text");
      lines.push(check.stderr.trimEnd());
      lines.push("```");
      lines.push("");
    }
  }

  return `${lines.join("\n")}\n`;
}

