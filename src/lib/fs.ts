import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export function ensureDir(path: string): void {
  mkdirSync(path, { recursive: true });
}

export function writeTextFile(path: string, content: string): void {
  ensureDir(dirname(path));
  writeFileSync(path, content, "utf8");
}

export function readTextFile(path: string): string {
  return readFileSync(path, "utf8");
}

export function listFiles(path: string): string[] {
  try {
    return readdirSync(path);
  } catch {
    return [];
  }
}

export function exists(path: string): boolean {
  try {
    statSync(path);
    return true;
  } catch {
    return false;
  }
}

export function joinPath(...parts: string[]): string {
  return join(...parts);
}

