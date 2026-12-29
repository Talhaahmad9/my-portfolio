import type { Page } from "@playwright/test";

export const ADMIN_STATE = "test-results/.admin-state.json";

// Each caller sends its own made-up IP, so one test's login limit cannot block another.
export async function submitLogin(page: Page, email: string, password: string): Promise<void> {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  const answered = page.waitForResponse((response) => response.request().method() === "POST");
  await page.getByRole("button", { name: "Sign in" }).click();
  await answered;
}

/** True when a script that came down holds the marker. */
export async function loads(page: Page, marker: string): Promise<boolean> {
  const bodies: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.url().endsWith(".js") && response.ok()) bodies.push(response.text());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  return (await Promise.all(bodies)).some((body) => body.includes(marker));
}

/** Also used under a fake clock, where every smoke frame would be run too and time the test out. */
export const noWebGl = (page: Page) =>
  page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, options?: unknown) {
      return type.includes("webgl") ? null : get.call(this, type, options);
    } as typeof get;
  });

/** Headless tabs never really hide, so the page is told it has. */
export const setHidden = (page: Page, hidden: boolean) =>
  page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
