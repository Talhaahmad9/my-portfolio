import { describe, expect, test } from "vitest";
import { CONTACT_CHOICES, mailtoHref } from "@/lib/public/contact";

const { what, who, when } = CONTACT_CHOICES;
const all = what.options.flatMap((a) => who.options.flatMap((b) => when.options.map((c) => [a, b, c])));

describe("mailto link", () => {
  test.each(all)("holds %s, %s, %s", (a, b, c) => {
    const url = new URL(mailtoHref("talha@talhaahmad.me", [a, b, c]));
    expect(url.pathname).toBe("talha@talhaahmad.me");
    expect(url.searchParams.get("subject")).toBe(`I need ${a}`);
    expect(url.searchParams.get("body")).toBe(`Hi Talha,\r\n\r\nI need ${a} for ${b}, and I want to start ${c}.\r\n\r\n`);
  });

  test("encodes spaces as %20 and line breaks as %0D%0A, never +", () => {
    expect(mailtoHref("a@b.co", ["a web app", "my startup", "this month"])).toBe(
      "mailto:a@b.co?subject=I%20need%20a%20web%20app&body=Hi%20Talha%2C%0D%0A%0D%0AI%20need%20a%20web%20app%20for%20my%20startup%2C%20and%20I%20want%20to%20start%20this%20month.%0D%0A%0D%0A"
    );
  });
});
