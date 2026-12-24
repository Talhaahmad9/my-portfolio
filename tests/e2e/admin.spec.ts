import { readdirSync } from "node:fs";
import { basename, join, sep } from "node:path";
import { expect, test } from "@playwright/test";
import mongoose from "mongoose";
import { ADMIN_EMAIL } from "./env";
import { ADMIN_STATE, submitLogin } from "./helpers";
import { assertSafeMongoUri } from "./safety";

// A value for each [bracket] folder. A new one fails the run until it is filled in here.
const BRACKET_VALUES: Record<string, string> = {};

// Built from the files, so a new page is covered without editing this test.
function dashboardPages(): string[] {
  const files = readdirSync(join(__dirname, "../../app/admin/dashboard"), { recursive: true, encoding: "utf8" });
  const pages = files
    .filter((file) => basename(file) === "page.tsx")
    .map((file) =>
      file.split(sep).slice(0, -1).map((folder) => {
        const value = folder.includes("[") ? BRACKET_VALUES[folder] : folder;
        if (!value) throw new Error(`Add a value for the ${folder} folder to BRACKET_VALUES.`);
        return `/${value}`;
      }).join("")
    );
  if (pages.length === 0) throw new Error("No dashboard pages found.");
  return pages;
}

test("every dashboard page redirects to the login when signed out", async ({ page }) => {
  for (const path of dashboardPages()) {
    await page.goto(`/admin/dashboard${path}`);
    await expect(page, path).toHaveURL(/\/admin$/);
  }
});

test.describe("sixth wrong password", () => {
  test.use({ extraHTTPHeaders: { "x-real-ip": "203.0.113.2" } });

  test("is refused", async ({ page }) => {
    await page.goto("/admin");
    for (let attempt = 1; attempt <= 5; attempt++) {
      await submitLogin(page, ADMIN_EMAIL, `wrong-${attempt}`);
      await expect(page.getByText("Invalid email or password")).toBeVisible();
    }
    await submitLogin(page, ADMIN_EMAIL, "wrong-6");
    await expect(page.getByText("Too many attempts. Try again in 15 minutes.")).toBeVisible();
  });
});

test.describe("signed in", () => {
  test.use({ storageState: ADMIN_STATE });

  test("saves a draft in the throwaway database", async ({ page }) => {
    await page.goto("/admin/dashboard/skills");
    await page.getByRole("button", { name: "Create Skill" }).click();
    await page.getByPlaceholder("e.g. Next.js, LangGraph, Python").fill("E2E Draft Skill");
    await page.locator('form button[type="submit"]').click();
    await expect(page.getByText('Skill "E2E Draft Skill" created successfully as draft.')).toBeVisible();

    await mongoose.connect(assertSafeMongoUri(process.env.MONGODB_URI));
    try {
      const saved = await mongoose.connection.collection("skills").findOne({ name: "E2E Draft Skill" });
      expect(saved?.publicationStatus).toBe("draft");
    } finally {
      await mongoose.disconnect();
    }
  });
});
