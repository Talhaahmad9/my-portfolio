import { expect, test, type Page } from "@playwright/test";
import { CASE_STUDY_UPDATED_AT } from "./env";

const SITE = "https://talhaahmad.me";
const CASE_STUDY = "/projects/market-mayhem";
const CERTIFICATE = "/certificates/e2e-react";

const canonical = (page: Page) => page.locator('link[rel="canonical"]');
const ogUrl = (page: Page) => page.locator('meta[property="og:url"]');
const description = (page: Page) => page.locator('meta[name="description"]').getAttribute("content");

for (const [path, address] of [
  ["/", SITE],
  ["/cv", `${SITE}/cv`],
  [CASE_STUDY, `${SITE}${CASE_STUDY}`],
  [CERTIFICATE, `${SITE}${CERTIFICATE}`],
]) {
  test(`${path} names its own address`, async ({ page }) => {
    await page.goto(path);
    await expect(canonical(page)).toHaveCount(1);
    await expect(canonical(page)).toHaveAttribute("href", address);
    await expect(ogUrl(page)).toHaveAttribute("content", address);
  });
}

for (const path of ["/no-such-page", "/admin"]) {
  test(`${path} names no address`, async ({ page }) => {
    await page.goto(path);
    await expect(canonical(page)).toHaveCount(0);
    await expect(ogUrl(page)).toHaveCount(0);
  });
}

test("only the admin page of these says noindex", async ({ page }) => {
  const robots = page.locator('meta[name="robots"]');
  await page.goto("/admin");
  await expect(robots).toHaveAttribute("content", "noindex, nofollow");
  for (const path of ["/", "/cv", CASE_STUDY]) {
    await page.goto(path);
    await expect(robots, path).not.toHaveAttribute("content", /noindex/);
  }
});

test("the markup of /, /cv and a case study names one person", async ({ page }) => {
  interface Node {
    "@type"?: string;
    "@id"?: string;
    url?: string;
    "@graph"?: Node[];
    mainEntity?: Node;
    author?: Node;
  }
  const people: unknown[] = [];
  for (const path of ["/", "/cv", CASE_STUDY]) {
    await page.goto(path);
    const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!) as Node;
    const person = data["@graph"]?.find((node) => node["@type"] === "Person") ?? data.mainEntity ?? data.author;
    people.push({ id: person?.["@id"], url: person?.url });
  }
  expect(people).toEqual(Array(3).fill({ id: `${SITE}/#person`, url: SITE }));
});

test("the sitemap lists the public pages, with a date only for the case study", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
    loc: entry.match(/<loc>(.*?)<\/loc>/)?.[1],
    lastmod: entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
  }));
  expect(entries).toEqual([
    { loc: SITE, lastmod: undefined },
    { loc: `${SITE}/cv`, lastmod: undefined },
    { loc: `${SITE}${CASE_STUDY}`, lastmod: CASE_STUDY_UPDATED_AT },
  ]);
});

test("/cv has its own description", async ({ page }) => {
  await page.goto("/");
  const home = await description(page);
  await page.goto("/cv");
  expect(await description(page)).not.toBe(home);
});
