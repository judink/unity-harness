export type CheckResult = {
  name: string;
  ok: boolean;
  exitCode: number | null;
  durationMs: number;
  command: string[];
  stdout: string;
  stderr: string;
};

export type Report = {
  createdAt: string;
  workspace: string;
  configPath: string;
  summary: {
    ok: boolean;
    total: number;
    passed: number;
    failed: number;
  };
  checks: CheckResult[];
};

export type HarnessConfig = {
  unityCli: {
    command: string;
    project: string | null;
    timeoutMs: number;
  };
  checks: {
    status: boolean;
    console: {
      enabled: boolean;
      types: string[];
      lines: number;
    };
    editModeTests: {
      enabled: boolean;
      filter: string;
    };
    playModeTests: {
      enabled: boolean;
      filter: string;
    };
    custom: Array<{
      name: string;
      enabled: boolean;
      argv: string[];
    }>;
  };
};

