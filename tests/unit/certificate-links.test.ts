import { describe, expect, test } from "vitest";
import { isPdf, isWebAddress } from "@/lib/public/certificate-links";

describe("certificate links", () => {
  test("only http and https addresses are linked", () => {
    expect(isWebAddress("https://www.udemy.com/certificate/abc")).toBe(true);
    expect(isWebAddress("http://example.com")).toBe(true);
    for (const bad of ["javascript:alert(1)", "data:text/html,x", "udemy.com/abc", ""]) expect(isWebAddress(bad), bad).toBe(false);
  });

  test("a PDF is told by the end of its path", () => {
    expect(isPdf("https://files.example.com/certificates/1-react.PDF?v=2")).toBe(true);
    expect(isPdf("/e2e-certificate.pdf")).toBe(true);
    expect(isPdf("https://files.example.com/react.png?name=a.pdf")).toBe(false);
  });
});
