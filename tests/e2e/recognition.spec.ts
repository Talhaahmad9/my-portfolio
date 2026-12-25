import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noWebGl } from "./helpers";

// The seed: 836 of 1,000 (April) then 88 of 100 (February), both 1st place.
const section = (page: Page) => page.locator("#recognition");
const canvas = (page: Page) => section(page).locator("canvas").first();
const score = (page: Page) => section(page).locator("[data-score]").first();

const frames = (page: Page) => page.evaluate(() => (window as unknown as { frames2d: number }).frames2d);
const picture = (page: Page) => canvas(page).evaluate((c: HTMLCanvasElement) => c.toDataURL());

/** Orange pixels, or all painted ones within `near` of the middle. */
const painted = (page: Page, near?: number) =>
  canvas(page).evaluate((c: HTMLCanvasElement, radius) => {
    const box = radius === null ? [0, 0, c.width, c.height] : [c.width / 2 - radius, c.height / 2 - radius, radius * 2, radius * 2];
    const data = c.getContext("2d")!.getImageData(box[0], box[1], box[2], box[3]).data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 200 && (radius !== null || (data[i] > 200 && data[i + 2] < 80))) count++;
    }
    return count;
  }, near ?? null);

async function settled(page: Page) {
  let before = -1;
  await expect
    .poll(async () => {
      const now = await frames(page);
      const still = now > 0 && now === before;
      before = now;
      return still;
    }, { intervals: [500], timeout: 10_000 })
    .toBe(true);
}

async function open(page: Page) {
  await noWebGl(page);
  // Every drawn frame of the dots clears its canvas once.
  await page.addInitScript(() => {
    const counted = window as unknown as { frames2d: number };
    counted.frames2d = 0;
    const clear = CanvasRenderingContext2D.prototype.clearRect;
    CanvasRenderingContext2D.prototype.clearRect = function (...args) {
      counted.frames2d++;
      clear.apply(this, args);
    };
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await canvas(page).scrollIntoViewIfNeeded();
}

test("the score ends on its final value and the dots are drawn", async ({ page }) => {
  await open(page);
  await expect(section(page).getByRole("heading", { level: 2 })).toHaveText("Two first places");
  await settled(page);
  // More than one frame: it counted.
  expect(await frames(page)).toBeGreaterThan(10);
  await expect(score(page)).toHaveText("836");
  await expect(section(page).getByText("836 out of 1,000")).toHaveCount(1);
  expect(await painted(page)).toBeGreaterThan(0);
});

test("reduced motion shows the final score and dots at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  await expect(score(page)).toHaveText("836");
  await expect.poll(() => painted(page)).toBeGreaterThan(0);
  const first = await picture(page);

  const box = (await canvas(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(1500);
  expect(await picture(page)).toBe(first);
  await expect(score(page)).toHaveText("836");
});

test("after it settles no more frames are drawn", async ({ page }) => {
  await open(page);
  await settled(page);
  const count = await frames(page);
  await page.waitForTimeout(1000);
  expect(await frames(page)).toBe(count);
});

test("dots move away from the mouse and come back", async ({ page }) => {
  await open(page);
  await settled(page);
  const home = await picture(page);
  const before = await painted(page, 20);

  const box = (await canvas(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(() => painted(page, 20)).toBeLessThan(before);

  await page.mouse.move(1, 1);
  await expect.poll(() => picture(page)).toBe(home);
});

test("no sideways scroll at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  const right = await section(page).evaluate((el) =>
    Math.max(...[...el.querySelectorAll("p, h2, h3, canvas")].map((part) => part.getBoundingClientRect().right)),
  );
  expect(right).toBeLessThanOrEqual(360);
});

test("axe passes for recognition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const { violations } = await new AxeBuilder({ page }).include("#recognition").analyze();
  expect(violations).toEqual([]);
});

test.describe("with scripts off", () => {
  test.use({ javaScriptEnabled: false });

  test("the score, title and story are there, and no canvas", async ({ page }) => {
    await page.goto("/");
    await expect(score(page)).toBeVisible();
    await expect(score(page)).toHaveText("836");
    await expect(section(page).getByRole("heading", { name: "Guilty By Data, DevDay 2026" })).toBeVisible();
    await expect(section(page).getByText("FAST-NUCES Karachi, April 2026.")).toBeVisible();
    await expect(canvas(page)).toBeHidden();
  });
});
