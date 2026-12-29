import { describe, expect, it } from "vitest";
import { cvDescription } from "@/lib/public/cv-description";

const END = ": experience, projects, competition results, education and skills.";

describe("cvDescription", () => {
  it("names the person, headline and location", () => {
    expect(cvDescription({ fullName: "Talha Ahmad", headline: "Computer Science Student", location: "Karachi, Pakistan" })).toBe(
      `The resume of Talha Ahmad, Computer Science Student in Karachi, Pakistan${END}`,
    );
  });

  it("still reads well when values are empty", () => {
    expect(cvDescription({ fullName: "Talha Ahmad", headline: " ", location: "" })).toBe(`The resume of Talha Ahmad${END}`);
    expect(cvDescription({ fullName: "", headline: "", location: "Karachi" })).toBe(`The resume of Talha Ahmad in Karachi${END}`);
  });
});
