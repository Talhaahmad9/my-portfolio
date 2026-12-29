import { expect, test, type Page } from "@playwright/test";
import { loads, noWebGl, setHidden } from "./helpers";

/** A string only gsap holds. */
const GSAP = "_gsap";

const drawing = (page: Page) => page.locator("#hero [data-drawing]");
const part = (page: Page, selector: string) => drawing(page).locator(selector);
const laughButton = (page: Page) => page.getByRole("button", { name: "Make Talha laugh" });

/** Every transform and style in the drawing: it changes on each frame while anything moves. */
const frame = (page: Page) =>
  drawing(page).evaluate((root) =>
    Array.from(root.querySelectorAll("svg *"), (el) => `${el.getAttribute("transform")}${el.getAttribute("style")}`).join(),
  );

async function expectStillPicture(page: Page) {
  for (const shown of ["[data-real]", "[data-chat]", "[data-rocket]", '[data-label="2"]', '[data-label="3"]']) {
    await expect(part(page, shown)).toBeVisible();
  }
  for (const gone of ["[data-sketch]", "[data-think]", "[data-flame]", '[data-label="1"]', '[data-label="4"]']) {
    await expect(part(page, gone)).toHaveCSS("opacity", "0");
  }
  await expect(laughButton(page)).toHaveCount(0);
}

test("reduced motion shows the still drawing and fetches no gsap", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await loads(page, GSAP)).toBe(false);
  await expectStillPicture(page);
});

test("with scripts off the drawing is the still picture", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/", { waitUntil: "networkidle" });
  await expectStillPicture(page);
  await page.close();
});

test("the still picture shows when the animation fails to load", async ({ page }) => {
  await page.route("**/*.js", async (route) => {
    const response = await route.fetch();
    if ((await response.text()).includes(GSAP)) await route.abort();
    else await route.fulfill({ response });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(drawing(page)).toHaveAttribute("data-drawing", "still");
  await expectStillPicture(page);
});

test("the drawing runs, and waits off screen and in a hidden tab", async ({ page }) => {
  await noWebGl(page);
  expect(await loads(page, GSAP)).toBe(true);
  await expect(drawing(page)).toHaveAttribute("data-drawing", "playing");
  // Six seconds in, the chat arrives. Left running for six more, "and live!" would be up.
  await expect(part(page, "[data-chat]")).toBeVisible({ timeout: 10_000 });

  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const offScreen = await frame(page);
  await page.waitForTimeout(6500);
  expect(await frame(page)).toBe(offScreen);

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(() => frame(page)).not.toBe(offScreen);
  await expect(part(page, "[data-chat]")).toBeVisible();
  // Still clipped away: its turn has not come.
  await expect(part(page, '[data-label="4"]')).toHaveCSS("clip-path", /100%/);

  await setHidden(page, true);
  const hidden = await frame(page);
  await page.waitForTimeout(700);
  expect(await frame(page)).toBe(hidden);
  await setHidden(page, false);
  await expect.poll(() => frame(page)).not.toBe(hidden);
});

test("Talha laughs when pressed from the keyboard", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await laughButton(page).focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => part(page, "[data-mouth]").getAttribute("transform")).toContain("matrix");
});

test("the drawing causes no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(drawing(page)).toHaveAttribute("data-drawing", "playing");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
