#!/usr/bin/env node
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { renderCodexMcpConfigSnippet } from "./lib/codex-config";
import { CONFIG_FILE, getConfigPath, loadConfig, writeDefaultConfig } from "./lib/config";
import { renderDoctorReport, runDoctorChecks } from "./lib/doctor";
import { ensureDir, exists, joinPath, writeTextFile } from "./lib/fs";
import { COORDINATION_TEMPLATES, createHandoffTemplate, createTaskTemplate, PROMPT_TEMPLATES } from "./lib/templates";
import { runVerifyWorkflow } from "./lib/verify";

type ParsedArgs = {
  positionals: string[];
  flags: Record<string, string | boolean>;
};

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const [command, subcommand, ...rest] = args.positionals;
  const cwd = resolve(String(args.flags.cwd ?? process.cwd()));

  switch (command) {
    case "init":
      runInit(cwd, Boolean(args.flags.force));
      return;
    case "doctor":
      await runDoctor(cwd, {
        probeUnity: Boolean(args.flags["probe-unity"]),
        json: Boolean(args.flags.json)
      });
      return;
    case "verify":
      await runVerify(cwd, typeof args.flags.config === "string" ? args.flags.config : undefined);
      return;
    case "task":
      if (subcommand === "new") {
        const slug = rest[0];
        if (!slug) {
          fail("Missing slug. Example: unity-harness task new player-jump");
        }
        const title = typeof args.flags.title === "string" ? args.flags.title : toTitle(slug);
        runTaskNew(cwd, slug, title, Boolean(args.flags.force));
        return;
      }

      if (subcommand === "list") {
        runTaskList(cwd);
        return;
      }

      fail("Unknown task subcommand. Use `task new` or `task list`.");
      return;
    case "handoff":
      if (subcommand === "new") {
        const from = rest[0];
        const to = rest[1];
        const slug = rest[2];
        if (!from || !to || !slug) {
          fail("Missing arguments. Example: unity-harness handoff new planner builder player-jump");
        }
        const title =
          typeof args.flags.title === "string" ? args.flags.title : `${toTitle(slug)} ${from} to ${to}`;
        runHandoffNew(cwd, from, to, slug, title, Boolean(args.flags.force));
        return;
      }

      fail("Unknown handoff subcommand. Use `handoff new`.");
      return;
    case "codex-config":
      runCodexConfig(cwd);
      return;
    case "help":
    case undefined:
      printHelp();
      return;
    default:
      fail(`Unknown command: ${command}`);
  }
}

function parseArgs(argv: string[]): ParsedArgs {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) {
      positionals.push(token);
      continue;
    }

    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      flags[key] = true;
      continue;
    }

    flags[key] = next;
    index += 1;
  }

  return { positionals, flags };
}

function runInit(cwd: string, force: boolean): void {
  const root = joinPath(cwd, ".unity-harness");
  const promptsDir = joinPath(root, "prompts");
  const coordinationDir = joinPath(root, "coordination");

  ensureDir(joinPath(root, "tasks"));
  ensureDir(joinPath(root, "reports"));
  ensureDir(joinPath(root, "logs"));
  ensureDir(joinPath(root, "snapshots"));
  ensureDir(promptsDir);
  ensureDir(coordinationDir);
  ensureDir(joinPath(coordinationDir, "handoffs"));

  for (const [name, content] of Object.entries(PROMPT_TEMPLATES)) {
    const target = joinPath(promptsDir, name);
    if (!exists(target) || force) {
      writeTextFile(target, content);
    }
  }

  for (const [name, content] of Object.entries(COORDINATION_TEMPLATES)) {
    const target = joinPath(coordinationDir, name);
    if (!exists(target) || force) {
      writeTextFile(target, content);
    }
  }

  const configPath = getConfigPath(cwd);
  if (!exists(configPath) || force) {
    writeDefaultConfig(configPath);
  }

  const readmePath = joinPath(root, "README.md");
  if (!exists(readmePath) || force) {
    writeTextFile(
      readmePath,
      "# Unity Harness Workspace\n\nThis directory stores harness tasks, reports, snapshots, logs, and prompt templates.\n"
    );
  }

  console.log(`Initialized Unity Harness in ${cwd}`);
}

async function runDoctor(
  cwd: string,
  options: {
    probeUnity: boolean;
    json: boolean;
  }
): Promise<void> {
  const report = await runDoctorChecks(cwd, {
    probeUnity: options.probeUnity
  });

  if (options.json) {
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    return;
  }

  console.log(renderDoctorReport(report));
}

async function runVerify(cwd: string, explicitConfigPath?: string): Promise<void> {
  try {
    const result = await runVerifyWorkflow(cwd, explicitConfigPath);
    console.log(`Verify complete: ${result.report.summary.passed}/${result.report.summary.total} passed`);
    console.log(`JSON: ${result.jsonPath}`);
    console.log(`Markdown: ${result.markdownPath}`);
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}

function runTaskNew(cwd: string, slug: string, title: string, force: boolean): void {
  const tasksDir = joinPath(cwd, ".unity-harness", "tasks");
  ensureDir(tasksDir);
  const target = joinPath(tasksDir, `${slug}.md`);
  if (exists(target) && !force) {
    fail(`Task already exists: ${target}. Use --force to overwrite.`);
  }
  writeTextFile(target, createTaskTemplate(slug, title));
  console.log(`Created task: ${target}`);
}

function runTaskList(cwd: string): void {
  const tasksDir = joinPath(cwd, ".unity-harness", "tasks");
  if (!exists(tasksDir)) {
    fail("No task directory found. Run unity-harness init first.");
  }

  const names = readdirSync(tasksDir).filter((entry) => entry.endsWith(".md")).sort();
  if (names.length === 0) {
    console.log("No tasks found.");
    return;
  }

  for (const name of names) {
    console.log(name);
  }
}

function runCodexConfig(cwd: string): void {
  process.stdout.write(renderCodexMcpConfigSnippet(cwd));
}

function runHandoffNew(
  cwd: string,
  from: string,
  to: string,
  slug: string,
  title: string,
  force: boolean
): void {
  const handoffDir = joinPath(cwd, ".unity-harness", "coordination", "handoffs");
  ensureDir(handoffDir);
  const target = joinPath(handoffDir, `${slug}--${from}-to-${to}.md`);
  if (exists(target) && !force) {
    fail(`Handoff already exists: ${target}. Use --force to overwrite.`);
  }
  writeTextFile(target, createHandoffTemplate(from, to, slug, title));
  console.log(`Created handoff: ${target}`);
}

function toTitle(slug: string): string {
  return slug
    .split(/[-_]/g)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function printHelp(): void {
  console.log(`Unity Game Harness

Commands:
  unity-harness init [--cwd <path>] [--force]
  unity-harness doctor [--cwd <path>] [--probe-unity] [--json]
  unity-harness verify [--cwd <path>] [--config <path>]
  unity-harness task new <slug> [--title <title>] [--force]
  unity-harness task list [--cwd <path>]
  unity-harness handoff new <from> <to> <slug> [--title <title>] [--force]
  unity-harness codex-config [--cwd <path>]
`);
}

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

void main();
