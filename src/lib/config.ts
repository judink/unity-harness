import { resolve } from "node:path";
import { readTextFile, writeTextFile } from "./fs";
import { DEFAULT_CONFIG } from "./templates";
import type { HarnessConfig } from "./types";

export const CONFIG_FILE = "unity-harness.config.json";

export function getConfigPath(cwd: string, explicitPath?: string): string {
  return explicitPath ? resolve(explicitPath) : resolve(cwd, CONFIG_FILE);
}

export function loadConfig(configPath: string): HarnessConfig {
  const raw = JSON.parse(readTextFile(configPath)) as Partial<HarnessConfig>;
  return mergeConfig(raw);
}

export function writeDefaultConfig(configPath: string): void {
  writeTextFile(configPath, `${JSON.stringify(DEFAULT_CONFIG, null, 2)}\n`);
}

export function mergeConfig(raw: Partial<HarnessConfig>): HarnessConfig {
  return {
    unityCli: {
      command: raw.unityCli?.command ?? DEFAULT_CONFIG.unityCli.command,
      project: raw.unityCli?.project ?? DEFAULT_CONFIG.unityCli.project,
      timeoutMs: raw.unityCli?.timeoutMs ?? DEFAULT_CONFIG.unityCli.timeoutMs
    },
    checks: {
      status: raw.checks?.status ?? DEFAULT_CONFIG.checks.status,
      console: {
        enabled: raw.checks?.console?.enabled ?? DEFAULT_CONFIG.checks.console.enabled,
        types: raw.checks?.console?.types ?? DEFAULT_CONFIG.checks.console.types,
        lines: raw.checks?.console?.lines ?? DEFAULT_CONFIG.checks.console.lines
      },
      editModeTests: {
        enabled: raw.checks?.editModeTests?.enabled ?? DEFAULT_CONFIG.checks.editModeTests.enabled,
        filter: raw.checks?.editModeTests?.filter ?? DEFAULT_CONFIG.checks.editModeTests.filter
      },
      playModeTests: {
        enabled: raw.checks?.playModeTests?.enabled ?? DEFAULT_CONFIG.checks.playModeTests.enabled,
        filter: raw.checks?.playModeTests?.filter ?? DEFAULT_CONFIG.checks.playModeTests.filter
      },
      custom: raw.checks?.custom ?? DEFAULT_CONFIG.checks.custom
    }
  };
}

