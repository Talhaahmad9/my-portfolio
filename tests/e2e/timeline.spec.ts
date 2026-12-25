import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noWebGl } from "./helpers";

// The seed for 2026: the degree all year, Director from March to August, and two dots in April.
const section = (page: Page) => page.locator("#experience");
const rail = (page: Page) => section(page).locator("[data-rail]");
const slider = (page: Page) => section(page).getByRole("slider", { name: "Month" });
const detail = (page: Page) => section(page).locator("[data-detail]");

async function open(page: Page) {
  await noWebGl(page);
  await page.goto("/", { waitUntil: "networkidle" });
  await rail(page).scrollIntoViewIfNeeded();
}

/** A point over one month of the rail. Month 0 is January. */
async function over(page: Page, month: number) {
  const box = (await rail(page).boundingBox())!;
  return { x: box.x + (box.width * (month + 0.5)) / 12, y: box.y + 60 };
}

async function expectMonth(page: Page, name: string, shows: string[], hides: string[] = []) {
  await expect(slider(page)).toHaveAttribute("aria-valuetext", name);
  await expect(detail(page).locator("h3")).toHaveText(name);
  for (const text of shows) await expect(detail(page).getByText(text).first()).toBeVisible();
  for (const text of hides) await expect(detail(page).getByText(text)).toHaveCount(0);
}

test("arrow keys change the month and its list", async ({ page }) => {
  await open(page);
  await slider(page).focus();
  await page.keyboard.press("End");
  await expectMonth(page, "December 2026", ["BS Computer Science"], ["Director, Modules and Operations"]);
  await expect(detail(page)).toHaveAttribute("aria-live", "polite");

  await page.keyboard.press("Home");
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
  await expectMonth(page, "April 2026", ["Guilty By Data, DevDay 2026", "Build Night", "Director, Modules and Operations"]);
  // Dots first.
  await expect(detail(page).locator("li").first()).toContainText(/Guilty By Data|Build Night/);
  await page.keyboard.press("ArrowLeft");
  await expectMonth(page, "March 2026", ["Director, Modules and Operations"], ["Build Night"]);
});

test("the mouse moves and drags the playhead", async ({ page }) => {
  await open(page);
  const april = await over(page, 3);
  await page.mouse.move(april.x, april.y);
  await expectMonth(page, "April 2026", ["Build Night"]);

  await page.mouse.down();
  const september = await over(page, 8);
  await page.mouse.move(september.x, september.y, { steps: 5 });
  await page.mouse.up();
  await expectMonth(page, "September 2026", ["BS Computer Science"], ["Director, Modules and Operations"]);
});

test("touch changes the month, and the page still scrolls up and down", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 800 }, hasTouch: true });
  await open(page);
  await expect(rail(page)).toHaveCSS("touch-action", "pan-y");
  const april = await over(page, 3);
  await page.touchscreen.tap(april.x, april.y);
  await expectMonth(page, "April 2026", ["Build Night"]);
  await page.close();
});

test("the year buttons switch the year and keep the month", async ({ page }) => {
  await open(page);
  await slider(page).focus();
  await page.keyboard.press("Home");
  for (let i = 0; i < 2; i++) await page.keyboard.press("ArrowRight");

  const year = section(page).getByRole("group", { name: "Year" });
  await expect(year.getByRole("button")).toHaveText(["2025", "2026"]);
  await year.getByRole("button", { name: "2025" }).click();
  await expect(section(page).getByRole("heading", { level: 2 })).toHaveText("My 2025, month by month");
  await expectMonth(page, "March 2025", ["Volunteer, Web Team"], ["Director, Modules and Operations"]);
  await expect(section(page).locator("[data-lane]")).toHaveCount(1);
});

test("the sweep runs once and ends on December", async ({ page }) => {
  await open(page);
  await expect(slider(page)).not.toHaveAttribute("aria-valuetext", "December 2026");
  await expect(detail(page)).toHaveAttribute("aria-live", "off");
  await expect(slider(page)).toHaveAttribute("aria-valuetext", "December 2026", { timeout: 8000 });
  await expect(detail(page)).toHaveAttribute("aria-live", "off");
});

test("a click stops the sweep for good", async ({ page }) => {
  await open(page);
  await expect(slider(page)).not.toHaveAttribute("aria-valuetext", "December 2026");
  // On the timeline, but not on the rail, so the click itself does not move the playhead.
  await section(page).getByText("Drag across the year").click();
  const stoppedAt = await slider(page).getAttribute("aria-valuetext");
  await page.waitForTimeout(3000);
  await expect(slider(page)).toHaveAttribute("aria-valuetext", stoppedAt!);
});

test("reduced motion has no sweep and stands on December", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  for (let i = 0; i < 4; i++) {
    expect(await slider(page).getAttribute("aria-valuetext")).toBe("December 2026");
    await page.waitForTimeout(400);
  }
});

test("no sideways scroll and no label outside its lane at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);

  for (const year of ["2025", "2026"]) {
    await section(page).getByRole("button", { name: year }).click();
    const outside = await section(page)
      .locator("[data-lane]")
      .evaluateAll((lanes) =>
        lanes.flatMap((lane) => {
          const box = lane.getBoundingClientRect();
          const label = lane.querySelector("b")!.getBoundingClientRect();
          const fits = label.left >= box.left - 0.5 && label.right <= box.right + 0.5 && box.right <= window.innerWidth;
          return fits ? [] : [lane.textContent];
        }),
      );
    expect(outside, year).toEqual([]);
  }
});

test("axe passes for the timeline", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page);
  const { violations } = await new AxeBuilder({ page }).include("#experience").analyze();
  expect(violations).toEqual([]);
});

test.describe("with scripts off", () => {
  test.use({ javaScriptEnabled: false });

  test("every entry of every year is a plain list with its dates", async ({ page }) => {
    await page.goto("/");
    await expect(slider(page)).toBeHidden();
    const items = section(page).locator("[data-timeline-list] li");
    await expect(items).toHaveCount(6);
    for (const [title, dates] of [
      ["Volunteer, Web Team", "Feb 2025 – May 2025"],
      ["Director, Modules and Operations", "Mar 2026 – Aug 2026"],
      ["Guilty By Data, DevDay 2026", "Apr 2026"],
      ["Build Night", "Apr 10, 2026"],
      ["Hackfest x Datathon", "Feb 2026"],
      ["BS Computer Science", "Expected 2027"],
    ]) {
      const item = items.filter({ hasText: title });
      await expect(item, title).toBeVisible();
      await expect(item, title).toContainText(dates);
    }
  });
});
