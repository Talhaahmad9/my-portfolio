// Courses and Contact, the end of the home page.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { mailtoHref } from "@/lib/public/contact";

const EMAIL = "talha@talhaahmad.me";
const contact = (page: Page) => page.locator("#contact");
const select = (page: Page, name: string) => contact(page).getByRole("combobox", { name });
const send = (page: Page) => contact(page).getByRole("link", { name: "Open this as an email" });

/** The link for whatever the three selects show now. */
async function expectLinkMatches(page: Page): Promise<void> {
  const picked = await contact(page)
    .locator("select")
    .evaluateAll((all) => all.map((el) => (el as HTMLSelectElement).value));
  await expect(send(page)).toHaveAttribute("href", mailtoHref(EMAIL, picked));
}

test("choices change the link by mouse and by keyboard", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expectLinkMatches(page);

  await select(page, "What you need").selectOption("an AI feature");
  await expect(send(page)).toHaveAttribute("href", mailtoHref(EMAIL, ["an AI feature", "my startup", "this month"]));

  // Typing picks an option in a closed select on every system.
  await select(page, "Who it is for").focus();
  await page.keyboard.type("our");
  await expect(select(page, "Who it is for")).toHaveValue("our team");
  await expectLinkMatches(page);
});

test("a choice made before scripts load is in the link", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*.js", async (route) => {
    await held;
    await route.continue();
  });

  await page.goto("/", { waitUntil: "commit" });
  await select(page, "When to start").selectOption("whenever it fits");
  await expect(send(page)).toHaveAttribute("href", `mailto:${EMAIL}`);
  release();
  await expect(send(page)).toHaveAttribute("href", mailtoHref(EMAIL, ["a web app", "my startup", "whenever it fits"]));
});

test("after Back the link matches the selects", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await select(page, "What you need").selectOption("an online store");
  await page.goto("/cv", { waitUntil: "networkidle" });
  await page.goBack({ waitUntil: "networkidle" });
  await expectLinkMatches(page);
});

test("the address is copied, and the row does not move", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/", { waitUntil: "networkidle" });
  const button = contact(page).getByRole("button", { name: `Copy ${EMAIL}` });
  await button.scrollIntoViewIfNeeded();
  const before = await button.boundingBox();

  await button.press("Enter");
  await expect(contact(page).getByRole("status")).toHaveText("Copied");
  expect(await button.boundingBox()).toEqual(before);
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(EMAIL);
  await expect(contact(page).getByRole("status")).toHaveText("", { timeout: 4000 });
});

test("a refused copy shows the address to select", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("refused")) },
    });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await contact(page).getByRole("button", { name: `Copy ${EMAIL}` }).click();
  await expect(contact(page).getByText(EMAIL, { exact: true }).locator("visible=true")).toBeFocused();
  await expect(contact(page).getByRole("status")).toContainText(EMAIL);
});

test("the links under the sentence", async ({ page }) => {
  await page.goto("/");
  const github = contact(page).getByRole("link", { name: "GitHub" });
  await expect(github).toHaveAttribute("target", "_blank");
  await expect(github).toHaveAttribute("rel", "noopener noreferrer");
  await expect(contact(page).getByRole("link", { name: "Resume" })).toHaveAttribute("href", "/cv");
});

test("a course name opens its certificate", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.locator("#certifications").getByRole("link", { name: "React" }).click();
  await expect(page).toHaveURL(/\/certificates\/e2e-react$/);
});

test("no sideways scroll at 360px with the longest choices", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/", { waitUntil: "networkidle" });
  await select(page, "What you need").selectOption("a full-stack developer");
  await select(page, "When to start").selectOption("in a month or two");

  // body hides overflow, so measure the parts themselves.
  const past = () =>
    contact(page)
      .locator("select, a, button")
      .evaluateAll((all) => all.filter((el) => el.getBoundingClientRect().right > 360.5).length);
  expect(await past()).toBe(0);

  // As in browsers without field-sizing, where each select is as wide as its longest option.
  await page.addStyleTag({ content: "#contact select { field-sizing: fixed !important; }" });
  expect(await past()).toBe(0);
});

test("the comma and the full stop stay with their selects at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/", { waitUntil: "networkidle" });

  /** Marks that do not start beside their select, on its line. */
  const strays = () =>
    contact(page)
      .locator("select")
      .evaluateAll((all) =>
        all.slice(1).flatMap((el) => {
          const mark = el.nextSibling!;
          const range = document.createRange();
          range.selectNodeContents(mark);
          const at = range.getBoundingClientRect();
          const box = el.getBoundingClientRect();
          const middle = at.top + at.height / 2;
          const beside = middle > box.top && middle < box.bottom && at.left >= box.right - 1;
          return beside ? [] : [mark.textContent];
        })
      );

  expect(await strays()).toEqual([]);

  await select(page, "What you need").selectOption("a full-stack developer");
  await select(page, "Who it is for").selectOption("a side project");
  await select(page, "When to start").selectOption("in a month or two");
  expect(await strays()).toEqual([]);
});

test("axe passes for Courses and Contact", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const { violations } = await new AxeBuilder({ page }).include("#certifications").include("#contact").analyze();
  expect(violations).toEqual([]);
});

test.describe("with scripts off", () => {
  test.use({ javaScriptEnabled: false });

  test("the sentence, the address and the courses are there", async ({ page }) => {
    await page.goto("/");
    await expect(contact(page).getByText("Hi Talha, I need")).toBeVisible();
    await expect(send(page)).toHaveAttribute("href", `mailto:${EMAIL}`);
    await expect(contact(page).getByRole("link", { name: EMAIL })).toBeVisible();
    await expect(contact(page).getByRole("button")).toBeHidden();
    await expect(page.locator("#certifications")).toContainText("Two on Udemy: React and Web Bootcamp.");
  });
});
