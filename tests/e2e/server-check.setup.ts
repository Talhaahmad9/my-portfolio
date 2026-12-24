import { expect, test } from "@playwright/test";
import { ADMIN_EMAIL, ADMIN_PASSWORD } from "./env";
import { ADMIN_STATE, submitLogin } from "./helpers";

test.use({ extraHTTPHeaders: { "x-real-ip": "203.0.113.1" } });

test("the server is the test one: the test admin signs in and sees this run's seed record", async ({ page }) => {
  await page.goto("/admin");
  await submitLogin(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  await expect(page).toHaveURL(/\/admin\/dashboard$/);

  await page.goto("/admin/dashboard/skills");
  await expect(page.getByRole("cell", { name: process.env.E2E_MARKER!, exact: true }).first()).toBeVisible();

  await page.context().storageState({ path: ADMIN_STATE });
});
