import { spawn } from "node:child_process";
import type { CheckResult } from "./types";

export function runCommand(argv: string[], cwd: string, timeoutMs: number, name: string): Promise<CheckResult> {
  const [command, ...args] = argv;

  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(command, args, {
      cwd,
      shell: false
    });

    let stdout = "";
    let stderr = "";
    let settled = false;
    let timedOut = false;

    const timer = setTimeout(() => {
      if (!settled) {
        timedOut = true;
        child.kill();
      }
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += String(chunk);
    });

    child.stderr.on("data", (chunk) => {
      stderr += String(chunk);
    });

    child.on("error", (error) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve({
        name,
        ok: false,
        exitCode: null,
        durationMs: Date.now() - startedAt,
        command: argv,
        stdout,
        stderr: `${stderr}${stderr ? "\n" : ""}${error.message}`
      });
    });

    child.on("close", (code) => {
      if (settled) {
        return;
      }
      settled = true;
      clearTimeout(timer);
      resolve({
        name,
        ok: !timedOut && code === 0,
        exitCode: code,
        durationMs: Date.now() - startedAt,
        command: argv,
        stdout,
        stderr: timedOut ? `${stderr}${stderr ? "\n" : ""}Timed out after ${timeoutMs}ms` : stderr
      });
    });
  });
}

