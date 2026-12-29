import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noWebGl } from "./helpers";

const about = (page: Page) => page.locator("#about");
const tool = (page: Page, name: string) => about(page).locator("[data-tools]").getByRole("button", { name, exact: true });
const project = (page: Page, name: string) => about(page).locator("[data-projects]").getByRole("button", { name, exact: true });
const sentence = (page: Page) => about(page).locator("[aria-live=polite]");
const lit = (page: Page) => about(page).locator("button[data-lit]");
const height = async (page: Page) => (await about(page).boundingBox())!.height;

async function open(page: Page) {
  await noWebGl(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await about(page).scrollIntoViewIfNeeded();
}

async function expectNextJs(page: Page) {
  await expect(sentence(page)).toHaveText("Next.js: Market Mayhem, Vestra.");
  await expect(lit(page)).toHaveText(["Next.js", "Market Mayhem", "Vestra"]);
  await expect(tool(page, "Next.js")).toHaveAttribute("aria-pressed", "true");
  await expect(tool(page, "Python")).toHaveCSS("opacity", "0.5");
  await expect(project(page, "LLM Project Generator")).toHaveCSS("opacity", "0.5");
}

async function expectVestra(page: Page) {
  await expect(sentence(page)).toHaveText("Vestra uses TypeScript, Next.js.");
  await expect(lit(page)).toHaveText(["TypeScript", "Next.js", "Vestra"]);
  await expect(project(page, "Vestra")).toHaveAttribute("aria-pressed", "true");
  await expect(about(page).locator('button[aria-pressed="true"]')).toHaveCount(1);
}

async function expectCleared(page: Page) {
  await expect(lit(page)).toHaveCount(0);
  await expect(about(page).locator('button[aria-pressed="true"]')).toHaveCount(0);
  await expect(sentence(page)).toContainText("a tool to see where I used it.");
  await expect(tool(page, "Python")).toHaveCSS("opacity", "1");
}

test("only tools a project uses are shown, and the bio has its orange words", async ({ page }) => {
  await open(page);
  await expect(about(page).locator("[data-tools] button")).toHaveText(["Python", "TypeScript", "Next.js", "Socket.IO"]);
  await expect(about(page).locator("[data-projects] button")).toHaveText(["Market Mayhem", "LLM Project Generator", "Vestra"]);
  await expect(about(page).locator("em")).toHaveText("IoBM");
  await expect(about(page)).not.toContainText("*");
  await expect(sentence(page)).toHaveText("Point at a tool to see where I used it. Or a project, to see its tools.", { useInnerText: true });
});

test("/cv drops the asterisks and keeps every skill", async ({ page }) => {
  await page.goto("/cv");
  await expect(page.getByText("I am studying BS Computer Science at IoBM.")).toBeVisible();
  await expect(page.getByRole("definition").filter({ hasText: "Rust" })).toBeVisible();
});

test("the mouse picks, and leaving clears", async ({ page }) => {
  await open(page);
  await tool(page, "Next.js").hover();
  await expectNextJs(page);
  await project(page, "Vestra").hover();
  await expectVestra(page);
  await page.mouse.move(0, 0);
  await expectCleared(page);
});

test("the keyboard picks, and moving the focus out clears", async ({ page }) => {
  await open(page);
  await tool(page, "Next.js").focus();
  await expectNextJs(page);
  // From the last tool into the projects, which is not leaving.
  await tool(page, "Socket.IO").focus();
  await page.keyboard.press("Tab");
  await expect(project(page, "Market Mayhem")).toBeFocused();
  await expect(sentence(page)).toHaveText("Market Mayhem uses Python, TypeScript, Next.js, Socket.IO.");
  await project(page, "Vestra").focus();
  await page.keyboard.press("Enter");
  await expectVestra(page);
  await tool(page, "Python").focus();
  await page.keyboard.press("Shift+Tab");
  await expectCleared(page);
});

test("a tap picks, and it stays until another tap", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
  await open(page);
  await expect(sentence(page)).toHaveText("Tap a tool to see where I used it. Or a project, to see its tools.", { useInnerText: true });
  await tool(page, "Next.js").tap();
  await expectNextJs(page);
  await about(page).getByRole("heading", { name: "What I build with" }).tap();
  await expectNextJs(page);
  await project(page, "Vestra").tap();
  await expectVestra(page);
  await page.close();
});

for (const width of [360, 1280]) {
  test(`picking never changes the section's height at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page);
    const atRest = await height(page);
    for (const button of await about(page).getByRole("button").all()) {
      await button.focus();
      await expect(button).toHaveAttribute("aria-pressed", "true");
      expect(await height(page)).toBe(atRest);
    }
  });
}

test("no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  await tool(page, "Next.js").focus();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("with scripts off each project shows its tools and the hint is hidden", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  const row = (title: string) => about(page).locator("[data-projects] li", { hasText: title });
  await expect(row("Market Mayhem").getByText("Python, TypeScript, Next.js, Socket.IO")).toBeVisible();
  await expect(row("LLM Project Generator").getByText("Python", { exact: true })).toBeVisible();
  await expect(row("Vestra").getByText("TypeScript, Next.js")).toBeVisible();
  await expect(sentence(page)).toBeHidden();
  await page.close();
});

test("axe passes at rest and with a tool picked", async ({ page }) => {
  // No transitions, so colours are read where they end up.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const violations = async () => (await new AxeBuilder({ page }).include("#about").analyze()).violations;
  expect(await violations()).toEqual([]);
  await tool(page, "Next.js").focus();
  await expectNextJs(page);
  expect(await violations()).toEqual([]);
});
