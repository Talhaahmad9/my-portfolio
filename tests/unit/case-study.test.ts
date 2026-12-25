import { describe, expect, test } from "vitest";
import { hasCaseStudy } from "@/lib/public/case-study-rule";

const step = { title: "One", text: "x" };
const section = { heading: "Why", text: "x" };
const project = { publicationStatus: "published", slug: "a", caseStudy: { lead: "Lead", steps: [step] } };

describe("hasCaseStudy", () => {
  test("needs a lead and at least one step or section", () => {
    expect(hasCaseStudy(project)).toBe(true);
    expect(hasCaseStudy({ ...project, caseStudy: { lead: "Lead", sections: [section] } })).toBe(true);
    expect(hasCaseStudy({ ...project, caseStudy: { lead: "Lead", steps: [], sections: [] } })).toBe(false);
    expect(hasCaseStudy({ ...project, caseStudy: { lead: " ", steps: [step] } })).toBe(false);
    expect(hasCaseStudy({ ...project, caseStudy: undefined })).toBe(false);
  });

  test("needs a published project with a slug", () => {
    expect(hasCaseStudy({ ...project, publicationStatus: "draft" })).toBe(false);
    expect(hasCaseStudy({ ...project, publicationStatus: "archived" })).toBe(false);
    expect(hasCaseStudy({ ...project, slug: " " })).toBe(false);
    expect(hasCaseStudy({ ...project, slug: undefined })).toBe(false);
  });
});
