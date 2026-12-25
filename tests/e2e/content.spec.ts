// The content forms, against the throwaway database.
import { expect, test, type Page } from "@playwright/test";
import mongoose from "mongoose";
import { ADMIN_STATE } from "./helpers";
import { assertSafeMongoUri } from "./safety";

test.use({ storageState: ADMIN_STATE });

async function stored(collection: string, filter: Record<string, unknown>) {
  await mongoose.connect(assertSafeMongoUri(process.env.MONGODB_URI));
  try {
    const found = await mongoose.connection.collection(collection).findOne(filter);
    if (!found) throw new Error(`Nothing found in ${collection}`);
    return Object.fromEntries(Object.entries(found).filter(([key]) => key !== "updatedAt"));
  } finally {
    await mongoose.disconnect();
  }
}

async function editProject(page: Page, title: string) {
  await page.goto("/admin/dashboard/projects");
  const row = page.getByRole("article").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
  await row.getByRole("button", { name: "Edit" }).click();
}

const tab = (page: Page, name: string) => page.getByRole("button", { name }).click();
const save = (page: Page) => page.getByRole("button", { name: "Save Changes" }).first().click();
const saved = (page: Page) => expect(page.getByText("Project updated successfully")).toBeVisible();

test("saving a project without touching it changes no content field", async ({ page }) => {
  const before = await stored("projects", { slug: "e2e-untouched" });

  await editProject(page, "E2E Untouched");
  await expect(page.getByRole("textbox", { name: "Live URL" })).toHaveValue("https://example.com/live");
  await expect(page.getByRole("spinbutton", { name: "Display Order" })).toHaveValue("7");
  await expect(page.getByRole("checkbox", { name: /Featured Project/ })).toBeChecked();
  await save(page);
  await saved(page);

  expect(await stored("projects", { slug: "e2e-untouched" })).toEqual(before);
});

test("a full case study is saved, reloaded and kept when only the title changes", async ({ page }) => {
  await editProject(page, "E2E Case Study");
  await tab(page, "5. Case study");
  await page.getByLabel("Loop").selectOption("vestra");
  await page.getByLabel("Lead", { exact: true }).fill("What it is and why it exists.");

  const add = (noun: string) => page.getByRole("button", { name: `+ Add ${noun}` }).click();
  const box = (name: string) => page.getByRole("textbox", { name, exact: true });

  await add("step");
  await expect(box("step 1 title")).toBeFocused();
  await box("step 1 title").fill("Second");
  await box("step 1 text").fill("Comes second.");
  await add("step");
  await box("step 2 title").fill("First");
  await box("step 2 text").fill("Comes first.");
  await add("step");
  await box("step 3 title").fill("Removed");

  // By keyboard: focus stays with the row that moved.
  await page.getByRole("button", { name: "Move step 2 up" }).press("Enter");
  await expect(page.getByRole("button", { name: "Move step 1 down" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Move step 2 down" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(box("step 1 title")).toHaveValue("First");
  await page.getByRole("button", { name: "Remove step 3" }).press("Enter");
  await expect(page.getByRole("button", { name: "+ Add step" })).toBeFocused();

  await add("section");
  await box("section 1 heading").fill("The problem");
  await box("section 1 text").fill("A longer piece of text, with a comma.");
  await add("fact");
  await box("fact 1 label").fill("Year");
  await box("fact 1 value").fill("2026");
  await save(page);
  await saved(page);

  const check = async () => {
    await editProject(page, "E2E Case Study");
    await tab(page, "5. Case study");
    await expect(page.getByLabel("Loop")).toHaveValue("vestra");
    await expect(page.getByLabel("Lead", { exact: true })).toHaveValue("What it is and why it exists.");
    await expect(box("step 1 title")).toHaveValue("First");
    await expect(box("step 1 text")).toHaveValue("Comes first.");
    await expect(box("step 2 title")).toHaveValue("Second");
    await expect(box("step 3 title")).toHaveCount(0);
    await expect(box("section 1 heading")).toHaveValue("The problem");
    await expect(box("section 1 text")).toHaveValue("A longer piece of text, with a comma.");
    await expect(box("fact 1 label")).toHaveValue("Year");
    await expect(box("fact 1 value")).toHaveValue("2026");
  };

  await page.reload();
  await check();
  const before = await stored("projects", { slug: "e2e-case-study" });

  await tab(page, "1. Live Portfolio");
  await page.getByPlaceholder("e.g. StayDue").fill("E2E Case Study, renamed");
  await save(page);
  await saved(page);

  expect(await stored("projects", { slug: "e2e-case-study" })).toEqual({ ...before, title: "E2E Case Study, renamed" });
});

test("a refused save names the problem and keeps what was typed", async ({ page }) => {
  const before = await stored("projects", { slug: "e2e-untouched" });
  await editProject(page, "E2E Untouched");
  await tab(page, "5. Case study");
  await page.getByRole("button", { name: "+ Add step" }).click();
  await page.getByRole("textbox", { name: "step 1 title" }).fill("A title with no text");
  await save(page);

  await expect(page.getByRole("alert").filter({ hasText: "Not saved." })).toHaveText(
    "Not saved. Case study step 1: text is missing"
  );
  await expect(page.getByRole("textbox", { name: "step 1 title" })).toHaveValue("A title with no text");
  await page.getByRole("button", { name: "Remove step 1" }).click();

  // A slug that another project already uses.
  await tab(page, "2. Canonical V2 Profile");
  const slug = page.getByRole("textbox", { name: "Slug", exact: true });
  await slug.fill("market-mayhem");
  await tab(page, "1. Live Portfolio");
  await save(page);
  await expect(slug).toHaveAttribute("aria-invalid", "true");
  await expect(slug).toHaveValue("market-mayhem");
  await expect(page.locator("#slug-error")).toHaveText('Slug "market-mayhem" is already in use by another project.');

  expect(await stored("projects", { slug: "e2e-untouched" })).toEqual(before);
});

test("the timeline year is checked, saved and kept on screen when refused", async ({ page }) => {
  await page.goto("/admin/dashboard/site-content");
  const form = page.locator("form").filter({ has: page.getByRole("heading", { name: "Timeline" }) });
  const year = form.getByLabel(/Timeline year/);

  await year.fill("1999");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("status")).toHaveText("Timeline year must be a year from 2000 to 2100");
  await expect(year).toHaveValue("1999");

  await year.fill("2027");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("status")).toHaveText("Saved.");
  expect((await stored("sitesettings", { key: "main" })).timelineYear).toBe(2027);
  await page.reload();
  await expect(year).toHaveValue("2027");
});

test("an award score needs both numbers, and a refused save keeps them", async ({ page }) => {
  await page.goto("/admin/dashboard/achievements/awards");
  await page.getByRole("button", { name: "Edit" }).first().click();
  const value = page.getByLabel("Score value");
  const max = page.getByLabel("Score maximum");
  const submit = page.getByRole("button", { name: "Save Changes" });

  // The seeded award has both numbers.
  await max.fill("");
  await value.fill("836");
  await submit.click();
  await expect(page.getByText("fill in both or neither")).toBeVisible();
  await expect(value).toHaveValue("836");

  await max.fill("100");
  await submit.click();
  await expect(page.getByText("Score value cannot be more than Score maximum")).toBeVisible();

  await max.fill("1000");
  await submit.click();
  // The button reads "Saving..." meanwhile, so wait for the message that follows the save.
  await expect(page.getByText("successfully.")).toBeVisible();
  expect(await stored("awards", { score: "836 of 1,000" })).toMatchObject({ scoreValue: 836, scoreMax: 1000 });
});

test("a certificate's short name is saved and reloaded, and one too long is refused", async ({ page }) => {
  await page.goto("/admin/dashboard/achievements/certifications");
  const edit = () =>
    page
      .locator("div.rounded-xl")
      .filter({ has: page.getByRole("heading", { name: "E2E Draft Course", exact: true }) })
      .getByRole("button", { name: "Edit" })
      .click();
  const shortName = page.getByLabel(/Short name/);
  const submit = page.getByRole("button", { name: "Save Changes" });

  await edit();
  await shortName.fill("Drafting");
  await submit.click();
  await expect(page.getByText("successfully.")).toBeVisible();
  await page.reload();
  await edit();
  await expect(shortName).toHaveValue("Drafting");

  const long = "x".repeat(61);
  await shortName.fill(long);
  await submit.click();
  await expect(page.getByText("Short name is too long (max 60 characters)")).toBeVisible();
  await expect(shortName).toHaveValue(long);
  expect((await stored("certifications", { name: "E2E Draft Course" })).shortName).toBe("Drafting");
});
