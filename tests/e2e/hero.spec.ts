import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const ROLES = ["Web Developer", "Next.js Developer", "Frontend Developer", "Backend Developer"];
const TIME = /^\d{1,2}:\d{2}\s(AM|PM) in Karachi$/;

const typed = (page: Page) => page.locator("#hero h1 + p > span").first();
// Each widest-case sizer is empty, so the first child is the only one with text.
const clock = (page: Page) => page.locator("#hero .tabular-nums > span").first();
const name = (page: Page) => page.getByRole("heading", { level: 1, name: "Talha Ahmad" });

/** Where everything outside the name is, to show that nothing moved. */
const around = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll("#hero p, #hero a, #hero img, #work")).map((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      return [x, y + window.scrollY, width, height].map(Math.round).join(",");
    }),
  );

/** True when a script that came down holds the smoke's shaders. */
async function loadsSmoke(page: Page): Promise<boolean> {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js") && response.ok()) bodies.push(response.text());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  return (await Promise.all(bodies)).some((body) => body.includes("uDivergence"));
}

/** Also used under a fake clock, where every smoke frame would be run too and time the test out. */
const noWebGl = (page: Page) =>
  page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type.includes("webgl") ? null : get.call(this, type, options);
    } as typeof get;
  });

test("the smoke is loaded and drawn when motion is allowed", async ({ page }) => {
  expect(await loadsSmoke(page)).toBe(true);
  await expect(page.locator("canvas#fluid")).toHaveCount(1);
});

test("reduced motion shows the first role, still, and loads no smoke", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await loadsSmoke(page)).toBe(false);
  await expect(page.locator("canvas#fluid")).toHaveCount(0);
  await page.waitForTimeout(2500);
  await expect(typed(page)).toHaveText(ROLES[0]);

  await name(page).hover();
  await page.waitForTimeout(300);
  await expect(name(page).locator("span[style*=wght]")).toHaveCount(0);
});

test("without WebGL there is no smoke and no error", async ({ page }) => {
  await noWebGl(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await expect(page.locator("canvas#fluid")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const width of [360, 1366]) {
  test(`nothing below the role moves in a full typing cycle at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await noWebGl(page);
    await page.clock.install();
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);

    const positions = () =>
      page.evaluate(() =>
        Array.from(document.querySelectorAll("#hero h1 + p ~ *, #hero h1 + p ~ * a, #hero img"), (el) =>
          Math.round(el.getBoundingClientRect().y),
        ).join(),
      );
    const before = await positions();
    const seen = new Set<string>();
    // Four roles take under 20 seconds to type, hold and delete.
    for (let ms = 0; ms < 22_000; ms += 100) {
      await page.clock.runFor(100);
      seen.add((await typed(page).textContent())!);
      expect(await positions()).toBe(before);
    }
    for (const role of ROLES) expect(seen).toContain(role);
    await expect(page.locator("#hero h1 + p .sr-only")).toHaveText(ROLES[0]);
  });
}

test("letters get lighter near the mouse and nothing outside the name moves", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const letter = name(page).locator("span").nth(2);
  const before = await around(page);
  const box = (await letter.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);

  const weight = () => letter.evaluate((el) => Number(/\d+/.exec(el.style.fontVariationSettings)?.[0] ?? 800));
  await expect.poll(weight).toBeLessThan(480);
  expect(await weight()).toBeGreaterThanOrEqual(420);
  expect(await around(page)).toEqual(before);
});

test("the name and the clock rest while the hero is off screen", async ({ page }) => {
  await noWebGl(page);
  await page.clock.install({ time: new Date("2026-04-01T10:00:00Z") });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(clock(page)).toHaveText("3:00 PM in Karachi");

  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.mouse.move(100, 100);
  await page.mouse.move(200, 200);
  await page.clock.runFor(120_000);
  await expect(name(page).locator("span[style*=wght]")).toHaveCount(0);
  await expect(clock(page)).toHaveText("3:00 PM in Karachi");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(clock(page)).toHaveText("3:02 PM in Karachi");
});

test("the clock arrives without moving anything", async ({ page, browser, baseURL }) => {
  const plain = await browser.newPage({ baseURL, javaScriptEnabled: false });
  await plain.goto("/", { waitUntil: "networkidle" });
  const before = await around(plain);
  await plain.close();

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(clock(page)).toHaveText(TIME);
  expect(await around(page)).toEqual(before);
});

test("the hero row links work", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const hero = page.locator("#hero");
  await expect(hero.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", "https://github.com/Talhaahmad9");
  await expect(hero.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://linkedin.com/in/talha-ahmad9");
  await hero.getByRole("link", { name: "Resume" }).click();
  await expect(page).toHaveURL(/\/cv$/);
});

/** Headless tabs never really hide, so the page is told it has. */
const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);

test("the typewriter, name effect and clock stop in a hidden tab and start again", async ({ page }) => {
  await noWebGl(page);
  await page.clock.install({ time: new Date("2026-04-01T10:00:00Z") });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(clock(page)).toHaveText("3:00 PM in Karachi");
  await page.clock.runFor(2500);
  await expect(typed(page)).not.toHaveText(ROLES[0]);
  const moveOverName = async () => {
    const box = (await name(page).boundingBox())!;
    await page.mouse.move(box.x + 40, box.y + box.height / 2);
    await page.mouse.move(box.x + 60, box.y + box.height / 2);
    await page.clock.runFor(500);
  };
  const thinned = name(page).locator("span[style*=wght]");

  await setHidden(page, true);
  const stoppedAt = await typed(page).textContent();
  await moveOverName();
  await page.clock.runFor(120_000);
  await expect(typed(page)).toHaveText(stoppedAt!);
  await expect(clock(page)).toHaveText("3:00 PM in Karachi");
  await expect(thinned).toHaveCount(0);

  await setHidden(page, false);
  await expect(clock(page)).toHaveText("3:02 PM in Karachi");
  await page.clock.runFor(1000);
  await expect(typed(page)).not.toHaveText(stoppedAt!);
  await moveOverName();
  await expect(thinned).not.toHaveCount(0);
});

test("the smoke stops in a hidden tab and starts again", async ({ page }) => {
  await page.addInitScript(() => {
    const draw = WebGL2RenderingContext.prototype.drawElements;
    WebGL2RenderingContext.prototype.drawElements = function (...args) {
      document.documentElement.dataset.draws = String(Number(document.documentElement.dataset.draws ?? 0) + 1);
      return draw.apply(this, args);
    };
  });
  await page.goto("/", { waitUntil: "networkidle" });
  const draws = () => page.evaluate(() => Number(document.documentElement.dataset.draws ?? 0));
  await expect.poll(draws).toBeGreaterThan(0);

  await setHidden(page, true);
  const stoppedAt = await draws();
  await page.waitForTimeout(700);
  expect(await draws()).toBe(stoppedAt);

  await setHidden(page, false);
  await expect.poll(draws).toBeGreaterThan(stoppedAt);
});

test("axe passes for the hero", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const { violations } = await new AxeBuilder({ page }).include("#hero").analyze();
  expect(violations).toEqual([]);
});
