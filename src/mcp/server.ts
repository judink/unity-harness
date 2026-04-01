#!/usr/bin/env node
import * as z from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio";
import { loadConfig } from "../lib/config";
import { exists } from "../lib/fs";
import { runVerifyWorkflow } from "../lib/verify";
import {
  buildUnityCliArgs,
  getConfigSummary,
  resolveRuntimeOptions,
  runUnityCliRawTool,
  runUnityCliTool
} from "../lib/unity-cli";

const server = new McpServer({
  name: "unity-game-harness-mcp",
  version: "0.1.0"
});

server.registerTool(
  "unity_harness_info",
  {
    title: "Unity Harness Info",
    description: "Show the current runtime configuration used by the Unity Game Harness MCP server."
  },
  async () => {
    const options = resolveRuntimeOptions();
    const config = options.configPath && exists(options.configPath) ? loadConfig(options.configPath) : null;

    return success("unity_harness_info", {
      cwd: options.cwd,
      configPath: options.configPath,
      unityCliCommand: options.unityCliCommand,
      unityProject: options.unityProject,
      timeoutMs: options.timeoutMs,
      configSummary: getConfigSummary(config)
    });
  }
);

server.registerTool(
  "unity_verify",
  {
    title: "Unity Harness Verify",
    description: "Run the repository's configured Unity Harness verification workflow and write a new report.",
    inputSchema: {
      configPath: z.string().optional().describe("Optional override config path.")
    }
  },
  async ({ configPath }) => {
    const options = resolveRuntimeOptions();

    try {
      const result = await runVerifyWorkflow(options.cwd, configPath ?? options.configPath ?? undefined);
      return success("unity_verify", {
        cwd: options.cwd,
        configPath: result.configPath,
        jsonPath: result.jsonPath,
        markdownPath: result.markdownPath,
        summary: result.report.summary,
        checks: result.report.checks
      });
    } catch (error) {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                name: "unity_verify",
                ok: false,
                cwd: options.cwd,
                configPath: configPath ?? options.configPath ?? null,
                error: error instanceof Error ? error.message : String(error)
              },
              null,
              2
            )
          }
        ],
        structuredContent: {
          name: "unity_verify",
          ok: false,
          cwd: options.cwd,
          configPath: configPath ?? options.configPath ?? null,
          error: error instanceof Error ? error.message : String(error)
        },
        isError: true
      };
    }
  }
);

server.registerTool(
  "unity_status",
  {
    title: "Unity Status",
    description: "Run `unity-cli status` to show the current Unity Editor connection state."
  },
  async () => toToolResult(await runUnityCliTool(resolveRuntimeOptions(), "unity_status", "status"))
);

server.registerTool(
  "unity_console",
  {
    title: "Unity Console",
    description: "Read Unity console logs through unity-cli.",
    inputSchema: {
      types: z
        .array(z.enum(["error", "warning", "log"]))
        .optional()
        .describe("Log types to include. Default: error, warning, log"),
      lines: z.number().int().positive().max(500).optional().describe("Number of lines to return. Default: 60"),
      stacktrace: z.enum(["none", "user", "full"]).optional().describe("Include stack traces if supported.")
    }
  },
  async ({ types, lines, stacktrace }) => {
    const args = ["--type", (types ?? ["error", "warning", "log"]).join(","), "--lines", String(lines ?? 60)];
    if (stacktrace) {
      args.push("--stacktrace", stacktrace);
    }

    return toToolResult(await runUnityCliTool(resolveRuntimeOptions(), "unity_console", "console", args));
  }
);

server.registerTool(
  "unity_test",
  {
    title: "Unity Test",
    description: "Run Unity EditMode or PlayMode tests through unity-cli.",
    inputSchema: {
      mode: z.enum(["EditMode", "PlayMode"]).optional().describe("Default: EditMode"),
      filter: z.string().optional().describe("Optional substring filter for test selection")
    }
  },
  async ({ mode, filter }) => {
    const args = ["--mode", mode ?? "EditMode"];
    if (filter?.trim()) {
      args.push("--filter", filter.trim());
    }
    return toToolResult(await runUnityCliTool(resolveRuntimeOptions(), "unity_test", "test", args));
  }
);

server.registerTool(
  "unity_exec",
  {
    title: "Unity Exec",
    description: "Run arbitrary C# code inside Unity through `unity-cli exec`.",
    inputSchema: {
      code: z.string().min(1).describe("C# code to execute inside Unity."),
      usings: z.array(z.string()).optional().describe("Optional extra using namespaces.")
    }
  },
  async ({ code, usings }) => {
    const args = [code];
    if (usings && usings.length > 0) {
      args.push("--usings", usings.join(","));
    }

    return toToolResult(await runUnityCliTool(resolveRuntimeOptions(), "unity_exec", "exec", args));
  }
);

server.registerTool(
  "unity_screenshot",
  {
    title: "Unity Screenshot",
    description: "Capture a screenshot from Unity through `unity-cli screenshot`."
  },
  async () => toToolResult(await runUnityCliTool(resolveRuntimeOptions(), "unity_screenshot", "screenshot"))
);

server.registerTool(
  "unity_custom_tool",
  {
    title: "Unity Custom Tool",
    description: "Call any custom unity-cli tool by name, optionally passing a JSON params object.",
    inputSchema: {
      toolName: z.string().min(1).describe("The unity-cli tool name to invoke."),
      paramsJson: z.record(z.string(), z.unknown()).optional().describe("Optional params object for `--params`."),
      extraArgs: z.array(z.string()).optional().describe("Optional raw extra arguments.")
    }
  },
  async ({ toolName, paramsJson, extraArgs }) => {
    const options = resolveRuntimeOptions();
    const command = buildUnityCliArgs(options, toolName, []);

    if (paramsJson && Object.keys(paramsJson).length > 0) {
      command.push("--params", JSON.stringify(paramsJson));
    }

    if (extraArgs && extraArgs.length > 0) {
      command.push(...extraArgs);
    }

    return toToolResult(await runUnityCliRawTool(options, `unity_custom_tool:${toolName}`, command));
  }
);

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

function toToolResult(result: {
  name: string;
  ok: boolean;
  exitCode: number | null;
  durationMs: number;
  command: string[];
  stdout: string;
  stderr: string;
  cwd: string;
  configPath: string | null;
}) {
  const payload = {
    name: result.name,
    ok: result.ok,
    exitCode: result.exitCode,
    durationMs: result.durationMs,
    command: result.command,
    cwd: result.cwd,
    configPath: result.configPath,
    stdout: result.stdout,
    stderr: result.stderr
  };

  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(payload, null, 2)
      }
    ],
    structuredContent: payload,
    isError: !result.ok
  };
}

function success(name: string, payload: Record<string, unknown>) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(
          {
            name,
            ok: true,
            ...payload
          },
          null,
          2
        )
      }
    ],
    structuredContent: {
      name,
      ok: true,
      ...payload
    }
  };
}

void main();
