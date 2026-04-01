import { resolve } from "node:path";
import { getConfigPath, loadConfig } from "./config";
import { exists } from "./fs";
import { runCommand } from "./process";
import type { CheckResult, HarnessConfig } from "./types";

export type UnityHarnessRuntimeOptions = {
  cwd: string;
  configPath: string | null;
  unityCliCommand: string;
  unityProject: string | null;
  timeoutMs: number;
};

export type ToolCommandResult = CheckResult & {
  cwd: string;
  configPath: string | null;
};

export function resolveRuntimeOptions(cwd?: string): UnityHarnessRuntimeOptions {
  const runtimeCwd = resolve(
    process.env.UNITY_HARNESS_CWD?.trim() || cwd || process.cwd()
  );

  const explicitConfig = process.env.UNITY_HARNESS_CONFIG?.trim();
  const configPath = explicitConfig ? resolve(explicitConfig) : getConfigPath(runtimeCwd);
  const config = exists(configPath) ? loadConfig(configPath) : null;

  return {
    cwd: runtimeCwd,
    configPath: exists(configPath) ? configPath : null,
    unityCliCommand: process.env.UNITY_HARNESS_UNITY_CLI?.trim() || config?.unityCli.command || "unity-cli",
    unityProject: process.env.UNITY_HARNESS_UNITY_PROJECT?.trim() || config?.unityCli.project || null,
    timeoutMs: readTimeoutOverride() ?? config?.unityCli.timeoutMs ?? 120000
  };
}

export function createUnityCliPrefix(options: UnityHarnessRuntimeOptions): string[] {
  const prefix = [options.unityCliCommand];
  if (options.unityProject) {
    prefix.push("--project", options.unityProject);
  }
  return prefix;
}

export function buildUnityCliArgs(
  options: UnityHarnessRuntimeOptions,
  subcommand: string,
  args: string[] = []
): string[] {
  return [...createUnityCliPrefix(options), subcommand, ...args];
}

export async function runUnityCliTool(
  options: UnityHarnessRuntimeOptions,
  name: string,
  subcommand: string,
  args: string[] = []
): Promise<ToolCommandResult> {
  const result = await runCommand(buildUnityCliArgs(options, subcommand, args), options.cwd, options.timeoutMs, name);
  return {
    ...result,
    cwd: options.cwd,
    configPath: options.configPath
  };
}

export async function runUnityCliRawTool(
  options: UnityHarnessRuntimeOptions,
  name: string,
  command: string[]
): Promise<ToolCommandResult> {
  const result = await runCommand(command, options.cwd, options.timeoutMs, name);
  return {
    ...result,
    cwd: options.cwd,
    configPath: options.configPath
  };
}

function readTimeoutOverride(): number | null {
  const raw = process.env.UNITY_HARNESS_TIMEOUT_MS?.trim();
  if (!raw) {
    return null;
  }

  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function getConfigSummary(config: HarnessConfig | null): Record<string, unknown> {
  if (!config) {
    return {
      loaded: false
    };
  }

  return {
    loaded: true,
    unityCli: config.unityCli,
    checks: {
      status: config.checks.status,
      console: config.checks.console,
      editModeTests: config.checks.editModeTests,
      playModeTests: config.checks.playModeTests,
      customCount: config.checks.custom.length
    }
  };
}

