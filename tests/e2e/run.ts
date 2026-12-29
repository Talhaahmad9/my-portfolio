// Starts a throwaway MongoDB, seeds it, then builds, tests or both. Always stops MongoDB.
//   build: next build     test: browser tests on that build     (no argument): both
// Arguments after `test` go to Playwright, such as a file name.
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { connect } from "node:net";
import { MongoMemoryReplSet } from "mongodb-memory-server";
import { PORT, testEnv } from "./env";
import { missingEnvNames } from "./env-names";
import { assertSafeMongoUri, TEST_DB_HOST, TEST_DB_NAME } from "./safety";
import { seed } from "./seed";

// Written after a test build, so tests never run on a build made with other values.
const STAMP = ".next/e2e-stamp";

function isPortTaken(): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = connect(PORT, TEST_DB_HOST);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });
}

// Async on purpose: MongoDB is a child of this process and must keep being served.
function run(script: string, args: string[], env: NodeJS.ProcessEnv): Promise<void> {
  return new Promise((resolve, reject) => {
    spawn(process.execPath, [script, ...args], { stdio: "inherit", env })
      .once("error", reject)
      .once("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${args[0]} failed (exit ${code})`))));
  });
}

function assertTestBuild(): void {
  const buildId = existsSync(".next/BUILD_ID") ? readFileSync(".next/BUILD_ID", "utf8") : null;
  if (!buildId || !existsSync(STAMP) || readFileSync(STAMP, "utf8") !== buildId) {
    throw new Error("No test build found. Run: npm run build:test");
  }
}

async function main(): Promise<void> {
  const mode = process.argv[2] ?? "all";
  if (!["all", "build", "test"].includes(mode)) throw new Error(`Unknown mode: ${mode}`);

  const missing = missingEnvNames(process.cwd());
  if (missing.length > 0) throw new Error(`No made-up test value for: ${missing.join(", ")}`);
  if (mode !== "build" && (await isPortTaken())) {
    throw new Error(`Port ${PORT} is in use. The tests only use a server they start. Free the port and retry.`);
  }

  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: "wiredTiger" } });
  try {
    const uri = assertSafeMongoUri(mongo.getUri(TEST_DB_NAME));
    const marker = `e2e-marker-${randomUUID().slice(0, 8)}`;
    await seed(uri, marker);
    const env = testEnv(uri);

    if (mode !== "test") {
      await run("node_modules/next/dist/bin/next", ["build"], env);
      writeFileSync(STAMP, readFileSync(".next/BUILD_ID", "utf8"));
    }
    if (mode !== "build") {
      assertTestBuild();
      await run("node_modules/@playwright/test/cli.js", ["test", "-c", "tests/e2e/playwright.config.ts", ...process.argv.slice(3)], {
        ...env,
        E2E_MARKER: marker,
      });
    }
  } finally {
    await mongo.stop();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
