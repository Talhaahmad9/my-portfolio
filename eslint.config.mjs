import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // These two files are replaced in the redesign, so their new hook lint errors
  // are not being fixed. Delete this block when the files are removed.
  {
    files: [
      "components/about/certificate-slideshow.tsx",
      "components/projects/project-showcase.tsx",
    ],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Written by the browser tests.
    "test-results/**",
    "playwright-report/**",
  ]),
]);

export default eslintConfig;
