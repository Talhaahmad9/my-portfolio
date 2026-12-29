import { assertSafeMongoUri } from "./safety";

// Fixed here on purpose: there is no setting that points the tests anywhere else.
export const PORT = 3100;
export const BASE_URL = `http://127.0.0.1:${PORT}`;

// Fixed, so the sitemap built from one seed matches the database of the next.
export const CASE_STUDY_UPDATED_AT = "2026-05-01T00:00:00.000Z";

export const ADMIN_EMAIL = "admin@e2e.invalid";
export const ADMIN_PASSWORD = "e2e-made-up-password";

const FAKE_ENV = {
  AUTH_SECRET: "e2e-made-up-secret-not-used-anywhere-else",
  CLOUDFLARE_R2_ACCOUNT_ID: "e2e-account",
  CLOUDFLARE_R2_ACCESS_KEY_ID: "e2e-access-key",
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: "e2e-secret-key",
  CLOUDFLARE_R2_BUCKET_NAME: "e2e-bucket",
  NEXT_PUBLIC_R2_PUBLIC_URL: "https://r2.invalid",
  NEXT_PUBLIC_APP_URL: BASE_URL,
};

// MONGODB_URI is made up too, but per run, so it is added in testEnv.
export const FAKE_ENV_NAMES = [...Object.keys(FAKE_ENV), "MONGODB_URI"];

// What Node, npm and the browsers need from the machine. Nothing else is passed on.
const SYSTEM_NAMES = [
  "PATH", "PATHEXT", "SystemRoot", "windir", "ComSpec", "TEMP", "TMP", "TMPDIR",
  "HOME", "USERPROFILE", "APPDATA", "LOCALAPPDATA", "CI", "PLAYWRIGHT_BROWSERS_PATH",
];

export function testEnv(uri: string): Record<string, string> & { NODE_ENV: "production" } {
  const system: Record<string, string> = {};
  for (const name of SYSTEM_NAMES) {
    const value = process.env[name];
    if (value) system[name] = value;
  }
  return {
    ...system,
    // The made-up values are the main protection: Next.js never overwrites a variable
    // that is already set. The flag below also stops it applying names we do not know.
    ...FAKE_ENV,
    MONGODB_URI: assertSafeMongoUri(uri),
    __NEXT_PROCESSED_ENV: "true",
    AUTH_URL: BASE_URL,
    AUTH_TRUST_HOST: "true",
    NEXT_TELEMETRY_DISABLED: "1",
    NODE_ENV: "production",
  };
}
