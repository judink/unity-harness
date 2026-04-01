# GitHub Publishing Guide

This repository is structured so it can be published as:

- a GitHub-hosted Node CLI
- a GitHub-hosted Unity package under `packages/com.codex.unity-harness`

## 1. Create The Repository

Create a GitHub repository, for example:

- `https://github.com/judink/unity-harness`

## 2. Update Placeholders

Before pushing, replace placeholder values in:

- `README.md`
- `package.json`
- `packages/com.codex.unity-harness/package.json`
- `packages/com.codex.unity-harness/README.md`

## 3. Push The Repository

Typical flow:

```bash
git remote add origin https://github.com/judink/unity-harness.git
git add .
git commit -m "Initial open-source release"
git push -u origin main
```

## 4. Test The CLI Install From GitHub

From another terminal or machine:

```bash
npm install -g git+https://github.com/judink/unity-harness.git
unity-harness --help
```

## 5. Test The Unity Package Install From GitHub

In Unity Package Manager, use:

```text
https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness
```

Then confirm the project compiles and `unity-cli list` shows your custom tools.

## 6. Tag A Release

After a verified publish:

```bash
git tag v0.1.0
git push origin v0.1.0
```

Then Unity projects can pin:

```text
https://github.com/judink/unity-harness.git?path=packages/com.codex.unity-harness#v0.1.0
```

## 7. Recommended Manual Smoke Test

Use a real Unity project and verify all of the following:

1. `unity-cli status`
2. `unity-harness doctor --probe-unity --cwd "<unity-project>"`
3. `unity-harness verify --cwd "<unity-project>"`
4. Codex MCP connection using `unity_status`
5. Codex MCP verification using `unity_verify`
