import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noWebGl, setHidden } from "./helpers";

const work = (page: Page) => page.locator("#work");
const nameOf = (page: Page, title: string) => work(page).getByRole("button", { name: title });
const panel = (page: Page, title: string) => work(page).locator("h3", { hasText: title }).locator("+ [data-panel]");
const loop = (page: Page, title: string) => panel(page, title).locator("svg[role=img]:not([aria-hidden])");

/** Changes on each frame while the loop moves. */
const frame = (page: Page, title: string) => loop(page, title).evaluate((svg) => svg.innerHTML);

async function open(page: Page) {
  await noWebGl(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await work(page).scrollIntoViewIfNeeded();
}

async function expectPicked(page: Page, title: string) {
  await expect(nameOf(page, title)).toHaveAttribute("aria-expanded", "true");
  await expect(work(page).locator('button[aria-expanded="true"]')).toHaveCount(1);
  await expect(panel(page, title).locator("p").first()).toBeVisible();
}

const PROJECTS = [
  { title: "Market Mayhem", text: "A stock trading game", tools: "Python, TypeScript, Next.js", link: "Read how it works", href: "/projects/market-mayhem" },
  { title: "LLM Project Generator", text: "A Python package on PyPI", tools: "Python", link: "Open it on PyPI", href: "https://pypi.org/project/llm-project-generator/" },
  { title: "Vestra", text: "An online store", tools: "", link: "Open it on GitHub", href: "https://github.com/Talhaahmad9" },
];

test("the mouse and the keyboard pick a project", async ({ page }) => {
  await open(page);
  await expectPicked(page, "Market Mayhem");
  await expect(panel(page, "Vestra").locator("p").first()).toBeHidden();

  await nameOf(page, "Vestra").hover();
  await expectPicked(page, "Vestra");
  await expect(loop(page, "Vestra")).toBeVisible();

  await nameOf(page, "Market Mayhem").focus();
  await expectPicked(page, "Market Mayhem");
  // The picked project's link comes next, then the next name.
  await page.keyboard.press("Tab");
  await expect(panel(page, "Market Mayhem").getByRole("link")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(nameOf(page, "LLM Project Generator")).toBeFocused();
  await expectPicked(page, "LLM Project Generator");
});

test("a tap picks, and the name stays where it was", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 800 }, hasTouch: true });
  await open(page);
  const vestra = nameOf(page, "Vestra");
  await vestra.scrollIntoViewIfNeeded();
  const before = (await vestra.boundingBox())!.y;
  await vestra.tap();
  await expectPicked(page, "Vestra");
  expect(Math.abs((await vestra.boundingBox())!.y - before)).toBeLessThanOrEqual(2);
  await expect(panel(page, "Market Mayhem")).toBeHidden();
  // The details are under the picked name.
  expect((await panel(page, "Vestra").boundingBox())!.y).toBeGreaterThan(before);
  await page.close();
});

test("with scripts off every project shows its text and link", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await expect(work(page).getByRole("heading", { level: 2 })).toHaveText("Things I've built");
  for (const { title, text, tools, link, href } of PROJECTS) {
    await expect(nameOf(page, title)).toBeVisible();
    await expect(panel(page, title)).toContainText(text);
    await expect(panel(page, title)).toContainText(tools);
    await expect(panel(page, title).getByRole("link", { name: link })).toHaveAttribute("href", href);
    await expect(panel(page, title).getByRole("link")).toBeVisible();
  }
  await expect(panel(page, "LLM Project Generator").getByRole("img")).toBeVisible();
  await expect(panel(page, "Vestra").locator("[data-frame]")).toBeHidden();
  await page.close();
});

test("reduced motion shows a still loop", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(loop(page, "Market Mayhem")).toHaveAttribute("aria-label", /^Drawing: a price line/);
  const before = await frame(page, "Market Mayhem");
  await page.waitForTimeout(700);
  expect(await frame(page, "Market Mayhem")).toBe(before);
  // 5.6s: the round is over.
  await expect(loop(page, "Market Mayhem").locator(".over")).toHaveCSS("opacity", "1");
  await expect(panel(page, "Market Mayhem").locator("[data-frame]")).toHaveCSS("animation-name", "none");
});

test("the loop stops off screen and in a hidden tab, then carries on", async ({ page }) => {
  await open(page);
  const moves = async () => {
    const before = await frame(page, "Market Mayhem");
    await page.waitForTimeout(600);
    return (await frame(page, "Market Mayhem")) !== before;
  };
  await expect(loop(page, "Market Mayhem")).toBeVisible();
  expect(await moves()).toBe(true);

  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect(await moves()).toBe(false);

  await work(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  expect(await moves()).toBe(true);

  await setHidden(page, true);
  expect(await moves()).toBe(false);
  await setHidden(page, false);
  expect(await moves()).toBe(true);
});

test("only the picked loop is left", async ({ page }) => {
  await open(page);
  await expect(loop(page, "Market Mayhem")).toBeVisible();
  await nameOf(page, "Vestra").hover();
  await expect(loop(page, "Vestra")).toBeVisible();
  await expect(work(page).locator("[data-frame] svg")).toHaveCount(1);
});

test("a project without a loop shows its picture", async ({ page }) => {
  await open(page);
  await nameOf(page, "LLM Project Generator").hover();
  await expect(panel(page, "LLM Project Generator").getByRole("img", { name: "Picture of LLM Project Generator" })).toBeVisible();
  await expect(panel(page, "LLM Project Generator").locator("svg")).toHaveCount(0);
});

test("no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  await expect(loop(page, "Market Mayhem")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("axe passes for the Work section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(loop(page, "Market Mayhem")).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).include("#work").analyze();
  expect(violations).toEqual([]);
});
