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

test("axe passes for /", async ({ page }) => {
  await open(page, "/");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations).toEqual([]);
});

// Pages with no image of their own: no case study picture, and a certificate that is a PDF.
for (const path of ["/", "/cv", "/projects/market-mayhem", "/certificates/e2e-pdf", "/no-such-page"]) {
  test(`${path} has the share image`, async ({ page, request }) => {
    await page.goto(path);
    const content = (name: string) => page.locator(`meta[property="${name}"], meta[name="${name}"]`).first().getAttribute("content");
    const image = "https://talhaahmad.me/share-image.png";
    expect(await content("og:image")).toBe(image);
    expect(await content("twitter:image")).toBe(image);
    expect(await content("og:image:width")).toBe("1200");
    expect(await content("og:image:height")).toBe("630");
    expect(await content("og:image:alt")).toBe("Talha Ahmad. I build web apps and AI-powered tools.");
    // The address names the live site, so fetch the same path from the test server.
    const response = await request.get(new URL(image).pathname);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  });
}

test("a certificate's own picture wins over the share image", async ({ page }) => {
  await page.goto("/certificates/e2e-react");
  for (const meta of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    await expect(page.locator(meta)).toHaveAttribute("content", "https://talhaahmad.me/logo.png");
  }
});

const HEADER_LINKS = [
  ["Work", "work"],
  ["Experience", "experience"],
  ["About", "about"],
  ["Recognition", "recognition"],
  ["Contact", "contact"],
] as const;

// The header is 72px high, so a section reached from it must start below that.
async function expectReached(page: Page, id: string): Promise<void> {
  await expect(page).toHaveURL(new RegExp(`#${id}$`));
  const section = page.locator(`#${id}`);
  await expect(section).toBeInViewport();
  await expect.poll(async () => (await section.boundingBox())!.y).toBeGreaterThanOrEqual(72);
}

for (const [label, id] of HEADER_LINKS) {
  test(`header link ${label} reaches its section by mouse`, async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("banner").getByRole("link", { name: label, exact: true }).click();
    await expectReached(page, id);
  });

  test(`header link ${label} reaches its section by keyboard`, async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    const link = page.getByRole("banner").getByRole("link", { name: label, exact: true });
    for (let i = 0; i < 10 && !(await link.evaluate((el) => el === document.activeElement)); i++) {
      await page.keyboard.press("Tab");
    }
    await expect(link).toBeFocused();
    await page.keyboard.press("Enter");
    await expectReached(page, id);
  });
}

test("the skip link is first and jumps to the content", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("phones keep only Work and Contact in the header", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link")).toHaveText(["Work", "Contact"]);
});

for (const [old, id] of [["projects", "work"], ["wins", "recognition"]] as const) {
  test(`#${old} still works`, async ({ page }) => {
    await page.goto(`/#${old}`, { waitUntil: "networkidle" });
    // 88px, give or take the rounding of a part pixel.
    await expect.poll(async () => Math.abs((await page.locator(`#${id}`).boundingBox())!.y - 88)).toBeLessThanOrEqual(2);
  });
}

for (const path of ["/", "/cv", "/projects/market-mayhem", "/certificates/e2e-react"]) {
  test(`the header covers nothing at the top of ${path}`, async ({ page }) => {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response!.status()).toBe(200);
    const first = page.locator("#main").locator("h1, a").first();
    expect((await first.boundingBox())!.y).toBeGreaterThanOrEqual(72);
  });
}

test("axe passes for the header", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const { violations } = await new AxeBuilder({ page }).include("header").analyze();
  expect(violations).toEqual([]);
});

test("no visible text is cut off at the right edge at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await open(page, "/");
  // body hides overflow, so scrollWidth cannot show this. Timeline labels end with "…".
  const cut = await page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement!;
      if (!node.textContent!.trim() || parent.closest("[data-lane], script, style, .sr-only")) continue;
      if (!parent.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const right = Math.max(...[...range.getClientRects()].map((rect) => rect.right));
      if (right > document.documentElement.clientWidth + 0.5) found.push(`${node.textContent!.trim()} (${Math.round(right)}px)`);
    }
    return found;
  });
  expect(cut).toEqual([]);
});

test.describe("with scripts off", () => {
  test.use({ javaScriptEnabled: false });

  test("header, hero and every home section show their text", async ({ page }) => {
    await page.goto("/");
    const lines = [
      ["header", "Talha Ahmad"],
      ["header", "Recognition"],
      ["#hero", "Hello, I'm"],
      ["#hero h1", "Talha"],
      ["#hero", "Web Developer"],
      ["#hero", "Email me"],
      ["#hero", "Karachi, Pakistan"],
      ["#hero", "Resume"],
      ["#hero", "I build web apps from the first screen"],
      ["#work", "Market Mayhem"],
      ["#experience [data-timeline-list]", "Director, Modules and Operations"],
      ["#about", "I am studying BS Computer Science at IoBM."],
      ["#about", "What I build with"],
      ["#about [data-projects]", "Market Mayhem"],
      ["#recognition", "Guilty By Data, DevDay 2026"],
      ["#certifications", "React"],
      ["#contact", "Tell me what you need"],
    ];
    for (const [where, text] of lines) {
      const line = page.locator(where).getByText(text).first();
      await expect(line, text).toBeVisible();
      // toBeVisible accepts opacity 0, so check the element and everything around it.
      const shown = await line.evaluate((el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
      expect(shown, text).toBe(true);
    }
  });
});
