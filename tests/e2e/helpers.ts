import type { Page } from "@playwright/test";

export const ADMIN_STATE = "test-results/.admin-state.json";

// Each caller sends its own made-up IP, so one test's login limit cannot block another.
export async function submitLogin(page: Page, email: string, password: string): Promise<void> {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  const answered = page.waitForResponse((response) => response.request().method() === "POST");
  await page.getByRole("button", { name: "Sign in" }).click();
  await answered;
}
