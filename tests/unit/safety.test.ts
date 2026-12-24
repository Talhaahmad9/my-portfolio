import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { testEnv } from "../e2e/env";
import { missingEnvNames, namesInCode } from "../e2e/env-names";
import { assertSafeMongoUri } from "../e2e/safety";

const SAFE = "mongodb://127.0.0.1:27017/portfolio_test?replicaSet=testset";

describe("database guard", () => {
  test("allows the throwaway database", () => {
    expect(assertSafeMongoUri(SAFE)).toBe(SAFE);
  });

  test.each([
    undefined,
    "",
    "mongodb+srv://user:pass@cluster.example.net/portfolio_test",
    "mongodb://localhost:27017/portfolio_test",
    "mongodb://127.0.0.1:27017/portfolio",
    "mongodb://127.0.0.1:27017/portfolio_test_live",
    "mongodb://127.0.0.1:27017,db.example.net:27017/portfolio_test",
    "mongodb://user:pass@127.0.0.1:27017/portfolio_test",
    "mongodb://127.0.0.1.example.net:27017/portfolio_test",
    "mongodb://127.0.0.1:27017/portfolio_test?authSource=admin",
  ])("refuses %s", (uri) => {
    expect(() => assertSafeMongoUri(uri)).toThrow("Refused");
  });
});

describe("made-up environment", () => {
  test("covers every name in the code and in CLAUDE.md", () => {
    expect(missingEnvNames(process.cwd())).toEqual([]);
  });

  test("finds names, and refuses a read it cannot check", () => {
    expect(namesInCode('process.env.A; process.env["B"]; requireEnv("C")', "x.ts")).toEqual(["A", "B", "C"]);
    expect(() => namesInCode("process.env[name]", "x.ts")).toThrow("cannot check");
    expect(() => namesInCode("const { A } = process.env;", "x.ts")).toThrow("cannot check");
  });

  // Runs Next's own env loader on a made-up .env.local, so an upgrade that changes it fails here.
  test("Next.js takes nothing from .env.local", () => {
    const dir = mkdtempSync(join(tmpdir(), "env-canary-"));
    try {
      writeFileSync(join(dir, ".env.local"), "E2E_CANARY=from-file\nMONGODB_URI=mongodb://from-file.invalid/x\n");
      const load = (env: NodeJS.ProcessEnv) => {
        const code =
          "require('@next/env').loadEnvConfig(process.argv[1], false, { info() {}, error() {} });" +
          "process.stdout.write(JSON.stringify([process.env.E2E_CANARY ?? null, process.env.MONGODB_URI]))";
        return JSON.parse(execFileSync(process.execPath, ["-e", code, dir], { env, encoding: "utf8" }));
      };

      expect(load(testEnv(SAFE))).toEqual([null, SAFE]);

      // Without the flag the file is read, but a value that is already set still wins.
      const unflagged = { ...testEnv(SAFE), __NEXT_PROCESSED_ENV: "" };
      expect(load(unflagged)).toEqual(["from-file", SAFE]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
