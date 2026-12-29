import { expect, test, type Page } from "@playwright/test";

/** True when moving the mouse changes a patch of the page. The hero is hidden first, so only the smoke can change it. */
async function mouseMakesSmoke(page: Page): Promise<boolean> {
  await page.addStyleTag({ content: "#hero { visibility: hidden; }" });
  const patch = { x: 120, y: 120, width: 260, height: 160 };
  const before = await page.screenshot({ clip: patch });
  for (let i = 0; i < 12; i++) {
    await page.mouse.move(130 + ((i * 70) % 240), 140 + (i % 3) * 40);
    await page.waitForTimeout(16);
  }
  return !before.equals(await page.screenshot({ clip: patch }));
}

/** Canvas pixels for each CSS pixel: the desktop settings allow 2, the phone settings 1.25. */
const sharpness = (page: Page) =>
  page.locator("canvas#fluid").evaluate((c: HTMLCanvasElement) => Math.round((c.width / c.clientWidth) * 100) / 100);

test.describe("a laptop that also has a touchscreen", () => {
  // A small window: test machines draw the smoke without a graphics chip, and a full one can take 30 seconds.
  test.use({ viewport: { width: 500, height: 400 }, deviceScaleFactor: 2 });

  test("gets the desktop settings and follows the mouse", async ({ page }) => {
    // It supports touch, but its main pointer is still a mouse.
    await page.addInitScript(() => {
      window.ontouchstart = null;
    });
    await page.goto("/", { waitUntil: "networkidle" });
    expect(await page.evaluate(() => "ontouchstart" in window)).toBe(true);
    expect(await sharpness(page)).toBe(2);
    expect(await mouseMakesSmoke(page)).toBe(true);
  });
});

test.describe("a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

  test("gets the phone settings", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    expect(await sharpness(page)).toBeCloseTo(1.25, 1);
  });
});

test("resizing the window 20 times holds no more textures or framebuffers", async ({ page }) => {
  await page.addInitScript(() => {
    const held = { textures: new Set<unknown>(), framebuffers: new Set<unknown>() };
    Object.assign(window, { held });
    const proto = WebGL2RenderingContext.prototype;
    const { createTexture, deleteTexture, createFramebuffer, deleteFramebuffer } = proto;
    proto.createTexture = function () {
      const made = createTexture.call(this);
      held.textures.add(made);
      return made;
    };
    proto.deleteTexture = function (texture) {
      held.textures.delete(texture);
      deleteTexture.call(this, texture);
    };
    proto.createFramebuffer = function () {
      const made = createFramebuffer.call(this);
      held.framebuffers.add(made);
      return made;
    };
    proto.deleteFramebuffer = function (framebuffer) {
      held.framebuffers.delete(framebuffer);
      deleteFramebuffer.call(this, framebuffer);
    };
  });
  await page.goto("/", { waitUntil: "networkidle" });
  const held = () =>
    page.evaluate(() => {
      const { textures, framebuffers } = (window as unknown as { held: Record<string, Set<unknown>> }).held;
      return { textures: textures.size, framebuffers: framebuffers.size };
    });
  await expect.poll(async () => (await held()).textures).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  const before = await held();

  for (let i = 1; i <= 20; i++) {
    await page.setViewportSize({ width: 900 + i * 20, height: 600 + (i % 2) * 150 });
    // Asleep, the smoke does not resize.
    await page.mouse.move(100 + i * 5, 100);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  }
  const after = await held();
  console.log(`smoke holds ${JSON.stringify(before)} before and ${JSON.stringify(after)} after 20 resizes`);
  expect(after).toEqual(before);
});

test.describe("the smoke asleep", () => {
  test.use({ viewport: { width: 300, height: 300 } });

  test("draws nothing before the first movement, and stops once it has faded", async ({ page }) => {
    // Fading takes about 480 frames, which a test machine draws slowly.
    test.setTimeout(180_000);
    await page.addInitScript(() => {
      const counted = { draws: 0 };
      Object.assign(window, { counted });
      const proto = WebGL2RenderingContext.prototype;
      const { drawElements } = proto;
      proto.drawElements = function (...args) {
        counted.draws++;
        drawElements.apply(this, args);
      };
    });
    await page.goto("/", { waitUntil: "networkidle" });
    const draws = () => page.evaluate(() => (window as unknown as { counted: { draws: number } }).counted.draws);
    const drawnInASecond = async () => {
      const before = await draws();
      await page.waitForTimeout(1000);
      return (await draws()) - before;
    };

    await expect(page.locator("canvas#fluid")).toBeAttached();
    expect(await drawnInASecond()).toBe(0);
    expect(await draws()).toBe(0);

    await page.mouse.move(100, 100);
    await page.mouse.move(200, 180);
    await expect.poll(draws).toBeGreaterThan(0);

    await expect.poll(drawnInASecond, { timeout: 150_000 }).toBe(0);
  });
});
