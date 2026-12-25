import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noWebGl } from "./helpers";

const PATH = "/projects/market-mayhem";
const dialog = (page: Page) => page.getByRole("dialog", { name: "Market Mayhem" });
const nameOf = (page: Page) => page.locator("#work").getByRole("button", { name: "Market Mayhem" });
const link = (page: Page) => page.locator("#work").getByRole("link", { name: "Read how it works" });
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);
const leftOfWork = async (page: Page) => (await page.locator("#work h2").boundingBox())!.x;

const TEXT = [
  "A stock market that only existed for six days.",
  "Sign up",
  "Prices move with every order.",
  "The problem",
  "It ran for one six-day event.",
  "Role",
  "See it on GitHub",
];

async function home(page: Page) {
  await noWebGl(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await link(page).scrollIntoViewIfNeeded();
}

async function expectOpen(page: Page) {
  await expect(dialog(page)).toBeVisible();
  await expect(page).toHaveURL(PATH);
}

async function expectClosed(page: Page) {
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL("/");
}

const CLOSERS: [string, (page: Page) => Promise<unknown>][] = [
  ["Esc", (page) => page.keyboard.press("Escape")],
  ["the button", (page) => dialog(page).getByRole("button", { name: "Close" }).click()],
  ["the backdrop", (page) => page.mouse.click(20, 300)],
  ["the back button", (page) => page.goBack()],
];

for (const [way, close] of CLOSERS) {
  test(`the panel closes with ${way}, and the focus and scroll return`, async ({ page }) => {
    await home(page);
    const before = await scrollY(page);
    const left = await leftOfWork(page);
    await link(page).click();
    await expectOpen(page);
    for (const text of TEXT) await expect(dialog(page)).toContainText(text);
    // Locking the scroll moves nothing sideways, and the page behind stays put.
    expect(await leftOfWork(page)).toBe(left);
    await page.mouse.move(20, 300);
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
    expect(await scrollY(page)).toBe(before);

    await close(page);
    await expectClosed(page);
    await expect(link(page)).toBeFocused();
    expect(await scrollY(page)).toBe(before);
  });
}

test("the keyboard opens the panel from the link and from the name", async ({ page }) => {
  await home(page);
  for (const opener of [link(page), nameOf(page)]) {
    await opener.focus();
    await page.keyboard.press("Enter");
    await expectOpen(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect(opener).toBeFocused();
  }
});

test("a mouse click on the picked name opens the panel", async ({ page }) => {
  await home(page);
  await nameOf(page).click();
  await expectOpen(page);
});

test("by touch the first tap picks and the second opens", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 1180, height: 820 }, hasTouch: true });
  await home(page);
  await page.locator("#work").getByRole("button", { name: "Vestra" }).tap();
  await nameOf(page).tap();
  await expect(nameOf(page)).toHaveAttribute("aria-expanded", "true");
  await expect(page).toHaveURL("/");
  await nameOf(page).tap();
  await expectOpen(page);
  await page.close();
});

test("forward reopens the panel, and a refresh shows the full page", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  await home(page);
  const before = await scrollY(page);
  await link(page).click();
  await expectOpen(page);
  await page.goBack();
  await expectClosed(page);
  await page.goForward();
  await expectOpen(page);

  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Market Mayhem");
  await expect(page.locator("dialog")).toHaveCount(0);
  expect(await scrollY(page)).toBe(0);

  // The home page still gets its own place back.
  await page.goBack();
  await expect(page).toHaveURL("/");
  await expect.poll(() => scrollY(page)).toBe(before);
});

test("a Ctrl click opens the page in a new tab", async ({ page, context }) => {
  await home(page);
  const [tab] = await Promise.all([context.waitForEvent("page"), link(page).click({ modifiers: ["ControlOrMeta"] })]);
  await expect(tab).toHaveURL(PATH);
  await expect(tab.getByRole("heading", { level: 1 })).toHaveText("Market Mayhem");
  await expect(dialog(page)).toBeHidden();
  await expect(page).toHaveURL("/");
});

test("the loop stops behind the panel", async ({ page }) => {
  await home(page);
  const svg = page.locator("#work svg[role=img]:not([aria-hidden])");
  await expect(svg).toBeVisible();
  await link(page).click();
  await expectOpen(page);
  await page.waitForTimeout(300);
  const before = await svg.evaluate((element) => element.innerHTML);
  await page.waitForTimeout(600);
  expect(await svg.evaluate((element) => element.innerHTML)).toBe(before);
});

test("with reduced motion the panel does not slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await home(page);
  await link(page).click();
  await expect(dialog(page)).toHaveCSS("animation-name", "none");
});

test("with scripts off the link opens a page with the whole case study", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await page.goto("/");
  await link(page).click();
  await expect(page).toHaveURL(PATH);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Market Mayhem");
  for (const text of TEXT) await expect(page.locator("main").getByText(text)).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Work" })).toHaveAttribute("href", "/#work");
  await page.close();
});

test("a published project without a case study redirects to Work", async ({ page, request }) => {
  const response = await request.get("/projects/vestra", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  await page.goto("/projects/vestra");
  await expect(page).toHaveURL("/#work");
});

for (const slug of ["no-such-project", "e2e-case-study"]) {
  test(`/projects/${slug} is a 404`, async ({ request }) => {
    expect((await request.get(`/projects/${slug}`)).status()).toBe(404);
  });
}

test("no sideways scroll at 360px, on the page or in the panel", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await home(page);
  await link(page).click();
  await expectOpen(page);
  expect(await dialog(page).evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);

  await page.goto(PATH, { waitUntil: "networkidle" });
  // body hides overflow, so measure the content itself.
  expect(await page.locator("main").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
});

test("axe passes for the page and the panel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await home(page);
  await link(page).click();
  await expectOpen(page);
  expect((await new AxeBuilder({ page }).include("dialog[open]").analyze()).violations).toEqual([]);

  await page.goto(PATH, { waitUntil: "networkidle" });
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
