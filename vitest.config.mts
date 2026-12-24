import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  // Unit tests never read a .env file.
  envDir: false,
  resolve: {
    alias: {
      "@": path("."),
      // The real package throws outside a React Server Component.
      "server-only": path("./node_modules/next/dist/compiled/server-only/empty.js"),
    },
  },
  test: { include: ["tests/unit/**/*.test.ts"] },
});
