// The resume, the certificate pages and the 404 page.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PDF_NAME = /^Complete Web Development Bootcamp/;
const MISSING = ["/projects/no-such-project", "/certificates/no-such-certificate", "/nothing-here"];
const PAGES = ["/cv", "/certificates/e2e-react", "/certificates/e2e-pdf"];

const main = (page: Page) => page.locator("main");
const downloads = (page: Page) => page.getByRole("link", { name: "Download the PDF" });

async function expectNotFound(page: Page) {
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page doesn't exist");
  await expect(main(page).getByText("The address may be old or mistyped.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to the home page" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "/#work");
}

test("the resume shows each section in order", async ({ page }) => {
  await page.goto("/cv");
  await expect(page).toHaveTitle("Resume | Talha Ahmad");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Talha Ahmad");
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(["Summary", "Experience", "Projects", "Recognition", "Education", "Skills", "Courses"]);
  for (const text of [
    "Computer Science Student",
    "Karachi, Pakistan",
    "talha@talhaahmad.me",
    "I am studying BS Computer Science at IoBM.",
    "Director, Modules and Operations",
    "A stock trading game for one six-day event",
    "Python, TypeScript, Next.js, Socket.IO",
    "836 of 1000",
    "BS Computer Science",
    "Rust",
  ]) {
    await expect(main(page).getByText(text).first(), text).toBeVisible();
  }
  await expect(main(page).getByRole("link", { name: "React", exact: true })).toHaveAttribute("href", "/certificates/e2e-react");
  await expect(main(page).getByRole("link", { name: PDF_NAME })).toHaveAttribute("href", "/certificates/e2e-pdf");
  // The subtitle repeats the bio.
  await expect(main(page)).not.toContainText("I build web apps from the first screen");
});

test("one download button, and no link to a live site", async ({ page }) => {
  await page.goto("/cv");
  await expect(downloads(page)).toHaveCount(1);
  await expect(downloads(page)).toHaveAttribute("href", "/api/resume/download");
  const links = await page.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
  expect(links.filter((href) => href.includes("example.com") || href === "#ask")).toEqual([]);
});

test("the printed resume is black on white, without the header and buttons", async ({ page }) => {
  await page.goto("/cv");
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("banner")).toBeHidden();
  await expect(downloads(page)).toBeHidden();
  await expect(page.getByRole("link", { name: "Back to home" })).toBeHidden();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator(".public-site")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("color", "rgb(0, 0, 0)");
});

test("an image certificate shows its picture and opens it in a new tab", async ({ page }) => {
  await page.goto("/certificates/e2e-react");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("React");
  await expect(main(page).getByText("Issued by Udemy")).toBeVisible();
  await expect(main(page).getByRole("img", { name: "React" })).toBeVisible();
  const full = main(page).getByRole("link", { name: "Open the full image" });
  await expect(full).toHaveAttribute("target", "_blank");
  await expect(full).toHaveAttribute("rel", "noopener noreferrer");
  await expect(main(page).getByRole("link", { name: /^Check it with/ })).toHaveCount(0);
  await expect(main(page).getByRole("link", { name: "Back to Courses" })).toHaveAttribute("href", "/#certifications");
});

test("a PDF certificate has a button and no picture", async ({ page }) => {
  await page.goto("/certificates/e2e-pdf");
  await expect(main(page).getByRole("link", { name: "Open the certificate (PDF)" })).toHaveAttribute("href", "/e2e-certificate.pdf");
  await expect(main(page).getByRole("img")).toHaveCount(0);
  await expect(main(page).getByRole("link", { name: "Open the full image" })).toHaveCount(0);
  await expect(main(page).getByRole("link", { name: "Check it with Udemy" })).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.locator('meta[property="og:image"][content*=".pdf"]')).toHaveCount(0);
});

for (const path of MISSING) {
  test(`${path} is a 404 with the header and both links`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response!.status()).toBe(404);
    await expectNotFound(page);
    await expect(page).toHaveTitle("Page not found | Talha Ahmad");
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(13, 17, 23)");
  });
}

for (const path of [...PAGES, ...MISSING]) {
  test(`${path} fits 360px and passes axe`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto(path, { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    // body hides overflow, so measure the parts themselves.
    const past = await main(page)
      .locator("*")
      .evaluateAll((all) => all.filter((el) => el.getBoundingClientRect().right > 360.5).map((el) => el.textContent));
    expect(past).toEqual([]);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  });
}

// A missing project or certificate is not here: Next draws notFound() from a page with scripts only.
test.describe("with scripts off", () => {
  test.use({ javaScriptEnabled: false });

  test("the resume and both certificate pages are there", async ({ page }) => {
    await page.goto("/cv");
    await expect(main(page).getByText("Director, Modules and Operations").first()).toBeVisible();
    await expect(downloads(page)).toBeVisible();
    await page.goto("/certificates/e2e-react");
    await expect(main(page).getByRole("img", { name: "React" })).toBeVisible();
    await page.goto("/certificates/e2e-pdf");
    await expect(main(page).getByRole("link", { name: "Open the certificate (PDF)" })).toBeVisible();
  });

  test("an unknown address still shows the 404 page", async ({ page }) => {
    expect((await page.goto("/nothing-here"))!.status()).toBe(404);
    await expectNotFound(page);
  });
});
