import test from "node:test";
import assert from "node:assert/strict";
import { renderCodexMcpConfigSnippet } from "../lib/codex-config";

test("renderCodexMcpConfigSnippet includes escaped server path and cwd", () => {
  const snippet = renderCodexMcpConfigSnippet("C:\\repo\\unity-game-harness");

  assert.match(snippet, /\[mcp_servers\.unity_harness\]/);
  assert.match(snippet, /dist\\\\mcp\\\\server\.js/);
  assert.match(snippet, /UNITY_HARNESS_CWD = "C:\\\\repo\\\\unity-game-harness"/);
});
