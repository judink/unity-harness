import { resolve } from "node:path";

export function renderCodexMcpConfigSnippet(cwd: string): string {
  const serverPath = resolve(cwd, "dist", "mcp", "server.js").replaceAll("\\", "\\\\");
  const escapedCwd = resolve(cwd).replaceAll("\\", "\\\\");

  return `[mcp_servers.unity_harness]
command = "node"
args = ["${serverPath}"]

[mcp_servers.unity_harness.env]
UNITY_HARNESS_CWD = "${escapedCwd}"
`;
}

