import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { FAKE_ENV_NAMES } from "./env";

const APP_PATHS = ["app", "actions", "components", "hooks", "lib", "types", "utils", "proxy.ts", "next.config.ts"];

function sourceFiles(path: string): string[] {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return /\.[cm]?[jt]sx?$/.test(path) ? [path] : [];
  return readdirSync(path).flatMap((name) => sourceFiles(join(path, name)));
}

export function namesInCode(source: string, file: string): string[] {
  // A name built at run time cannot be checked, so it fails. requireEnv("NAME") can.
  const dynamic = /process\.env\[(?!\s*["'])/.test(source) && !source.includes("requireEnv(");
  const wholeObject = /=\s*process\.env\b(?![.[])/.test(source);
  if (dynamic || wholeObject) throw new Error(`${file} reads process.env in a way the tests cannot check.`);

  const pattern = /(?:process\.env\.|process\.env\[\s*["']|requireEnv\(\s*["'])([A-Za-z_]\w*)/g;
  return [...source.matchAll(pattern)].map((match) => match[1]!);
}

function namesInClaudeMd(root: string): string[] {
  const line = readFileSync(join(root, "CLAUDE.md"), "utf8").match(/^- Names: .*$/m)?.[0];
  if (!line) throw new Error('CLAUDE.md has no "- Names:" line to check.');
  return [...line.matchAll(/`([A-Z0-9_]+)`/g)].map((match) => match[1]!);
}

export function missingEnvNames(root: string): string[] {
  const fromCode = APP_PATHS.flatMap((path) => sourceFiles(join(root, path))).flatMap((file) =>
    namesInCode(readFileSync(file, "utf8"), file)
  );
  const needed = new Set([...fromCode, ...namesInClaudeMd(root)]);
  needed.delete("NODE_ENV");
  return [...needed].filter((name) => !FAKE_ENV_NAMES.includes(name));
}
