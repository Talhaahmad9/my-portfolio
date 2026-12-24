import { defineConfig } from "@playwright/test";
import { BASE_URL, PORT, testEnv } from "./env";

// Set by run.ts. testEnv refuses anything but the throwaway database.
if (!process.env.E2E_MARKER) throw new Error("Run the browser tests with: npm run test:e2e");
const env = testEnv(process.env.MONGODB_URI ?? "");

export default defineConfig({
  testDir: ".",
  outputDir: "../../test-results",
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: "list",
  use: { baseURL: BASE_URL },
  webServer: {
    command: `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p ${PORT}`,
    cwd: "../..",
    url: `${BASE_URL}/admin`,
    reuseExistingServer: false,
    env,
  },
  projects: [
    // Every test waits for this. If the server is not the test one, nothing else runs.
    { name: "server-check", testMatch: "server-check.setup.ts" },
    { name: "browser", testMatch: "*.spec.ts", dependencies: ["server-check"] },
  ],
});
