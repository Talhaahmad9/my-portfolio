import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Vercel serves this script only on its own hosting, so it fails to load anywhere else.
const ANALYTICS = "/_vercel/insights/";

// Scrolls down in steps, so content that appears on scroll is on the page before checking.
async function open(page: Page, path: string): Promise<void> {
  await page.goto(path, { waitUntil: "networkidle" });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(100);
  }
  await page.waitForTimeout(1000);
}

for (const path of ["/", "/cv"]) {
  test(`${path} loads without console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      const from = `${message.text()} ${message.location().url}`;
      if (message.type() === "error" && !from.includes(ANALYTICS)) errors.push(from);
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await open(page, path);
    expect(errors).toEqual([]);
  });

  test(`${path} does not scroll sideways at 360px`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await open(page, path);
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`${path} at 360px: page is ${width}px wide`);
    expect(width).toBeLessThanOrEqual(360);
  });
}

// Report only: the old sections are being replaced, so findings do not fail the run.
test("axe report for /", async ({ page }) => {
  await open(page, "/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  console.log(`axe found ${violations.length} rule violations on /`);
  for (const violation of violations) {
    console.log(`  [${violation.impact}] ${violation.id}: ${violation.help} (${violation.nodes.length})`);
    for (const node of violation.nodes.slice(0, 3)) console.log(`      ${node.target.join(" ")}`);
  }
});
