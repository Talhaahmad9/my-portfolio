import { describe, expect, test } from "vitest";
import { z } from "zod";
import {
  checkScore,
  createProjectSchema,
  objectIdSchema,
  parseProjectForm,
  projectSchema,
  scoreFields,
  timelineYearSchema,
} from "@/lib/validate";

const ID = "0123456789abcdef01234567";

function form(fields: Record<string, unknown>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    data.set(key, typeof value === "string" ? value : JSON.stringify(value));
  }
  return data;
}

const parse = (fields: Record<string, unknown>) => parseProjectForm(form(fields), projectSchema);

function errorOf(fields: Record<string, unknown>): string | undefined {
  const result = parse(fields);
  return result.success ? undefined : result.error;
}

const many = <T>(count: number, make: (n: number) => T): T[] => Array.from({ length: count }, (_, n) => make(n));
const a = (length: number) => "a".repeat(length);

describe("project form", () => {
  test("accepts a full form", () => {
    const result = parseProjectForm(
      form({
        title: " Market Mayhem ",
        slug: "market-mayhem",
        tagline: "A game",
        badge: "",
        githubUrl: "https://github.com/example/repo",
        demoUrl: "http://example.com",
        publicationStatus: "published",
        projectType: "personal",
        category: "",
        loopKey: "market-mayhem",
        isFeatured: "true",
        displayOrder: "3",
        outcomes: ["Ran for six days", " "],
        technicalDecisions: [{ title: "T", context: "C", decision: "D", consequences: ["One, with a comma"] }],
        challenges: [{ title: "T", problem: "P", solution: "S", impact: "I" }],
        metrics: [{ label: "Teams", value: "12" }],
        seo: { metaTitle: "M", metaDescription: "", keywords: ["one"] },
        caseStudy: {
          lead: "Lead",
          steps: [{ title: "Step", text: "Text" }],
          sections: [{ heading: "Heading", text: "Text" }],
          facts: [{ label: "Year", value: "2026" }],
        },
        skillIds: [ID],
        roleIds: [],
        existingImages: ["/logo.png"],
      }),
      createProjectSchema
    );

    expect(result).toMatchObject({
      success: true,
      data: {
        title: "Market Mayhem",
        isFeatured: true,
        displayOrder: 3,
        outcomes: ["Ran for six days"],
        technicalDecisions: [{ consequences: ["One, with a comma"] }],
      },
    });
  });

  test("leaves a missing field out, and keeps an emptied one so it can be cleared", () => {
    const result = parse({ tagline: "" });
    expect(result).toEqual({ success: true, data: { tagline: "" } });
  });

  test("create needs a title and a slug", () => {
    expect(parseProjectForm(form({ slug: "x" }), createProjectSchema)).toMatchObject({ error: "Title is missing", field: "title" });
    expect(parseProjectForm(form({ title: "X" }), createProjectSchema)).toMatchObject({ error: "Slug is missing", field: "slug" });
    expect(errorOf({ title: "  " })).toBe("Title is missing");
  });

  test("refuses a lone minus as the display order", () => {
    expect(errorOf({ displayOrder: "-" })).toBe("Display order must be a whole number");
  });

  test.each(["", "My-Slug","-a", "a-", "a--b", "a b", "a_b"])("refuses the slug %j", (slug) => {
    expect(parse({ slug })).toMatchObject({ success: false, field: "slug" });
  });

  test.each(["example.com", "ftp://example.com", "javascript:alert(1)", "https://", "/path"])(
    "refuses the link %j",
    (value) => {
      for (const field of ["githubUrl", "demoUrl", "documentationUrl", "architectureDiagramUrl"]) {
        expect(parse({ [field]: value })).toMatchObject({ success: false, field });
      }
    }
  );

  test.each(["outcomes", "technicalDecisions", "challenges", "metrics", "seo", "caseStudy", "skillIds", "roleIds", "existingImages"])(
    "refuses bad JSON in %s",
    (field) => {
      for (const value of ["{", ""]) {
        expect(parse({ [field]: value })).toMatchObject({ success: false, field });
        expect(errorOf({ [field]: value })).toContain("bad JSON");
      }
    }
  );

  test.each([
    ["title", 120],
    ["slug", 80],
    ["tagline", 200],
    ["shortDescription", 500],
    ["longDescription", 5000],
    ["badge", 40],
    ["architectureOverview", 2000],
  ])("limits %s to %i characters", (field, max) => {
    expect(parse({ [field]: a(max) }).success).toBe(true);
    expect(errorOf({ [field]: a(max + 1) })).toContain(`max ${max} characters`);
  });

  test("limits a link to 500 characters", () => {
    const link = (length: number) => `https://${a(length - 8)}`;
    expect(parse({ demoUrl: link(500) }).success).toBe(true);
    expect(parse({ demoUrl: link(501) }).success).toBe(false);
  });

  const decision = (n: number) => ({ title: `t${n}`, context: "c", decision: "d" });
  const challenge = (n: number) => ({ title: `t${n}`, problem: "p", solution: "s", impact: "i" });
  const step = (n: number) => ({ title: `t${n}`, text: "x" });
  const section = (n: number) => ({ heading: `h${n}`, text: "x" });
  const fact = (n: number) => ({ label: `l${n}`, value: "v" });

  test.each<[string, number, (count: number) => Record<string, unknown>]>([
    ["outcomes", 20, (n) => ({ outcomes: many(n, String) })],
    ["technical decisions", 12, (n) => ({ technicalDecisions: many(n, decision) })],
    ["consequences", 10, (n) => ({ technicalDecisions: [{ ...decision(0), consequences: many(n, String) }] })],
    ["challenges", 12, (n) => ({ challenges: many(n, challenge) })],
    ["metrics", 12, (n) => ({ metrics: many(n, fact) })],
    ["keywords", 20, (n) => ({ seo: { keywords: many(n, String) } })],
    ["steps", 8, (n) => ({ caseStudy: { steps: many(n, step) } })],
    ["sections", 8, (n) => ({ caseStudy: { sections: many(n, section) } })],
    ["facts", 10, (n) => ({ caseStudy: { facts: many(n, fact) } })],
    ["skills", 50, (n) => ({ skillIds: many(n, () => ID) })],
    ["roles", 20, (n) => ({ roleIds: many(n, () => ID) })],
    ["images", 12, (n) => ({ existingImages: many(n, String) })],
  ])("limits the number of %s to %i", (_name, max, fields) => {
    expect(parse(fields(max)).success).toBe(true);
    expect(errorOf(fields(max + 1))).toContain(`max ${max}`);
  });

  test.each<[string, number, (text: string) => Record<string, unknown>]>([
    ["outcome", 300, (t) => ({ outcomes: [t] })],
    ["decision title", 150, (t) => ({ technicalDecisions: [{ ...decision(0), title: t }] })],
    ["decision text", 2000, (t) => ({ technicalDecisions: [{ ...decision(0), decision: t }] })],
    ["consequence", 300, (t) => ({ technicalDecisions: [{ ...decision(0), consequences: [t] }] })],
    ["challenge problem", 2000, (t) => ({ challenges: [{ ...challenge(0), problem: t }] })],
    ["metric value", 80, (t) => ({ metrics: [{ label: "l", value: t }] })],
    ["meta title", 120, (t) => ({ seo: { metaTitle: t } })],
    ["meta description", 300, (t) => ({ seo: { metaDescription: t } })],
    ["keyword", 50, (t) => ({ seo: { keywords: [t] } })],
    ["lead", 600, (t) => ({ caseStudy: { lead: t } })],
    ["step title", 80, (t) => ({ caseStudy: { steps: [{ title: t, text: "x" }] } })],
    ["step text", 600, (t) => ({ caseStudy: { steps: [{ title: "x", text: t }] } })],
    ["section heading", 120, (t) => ({ caseStudy: { sections: [{ heading: t, text: "x" }] } })],
    ["section text", 3000, (t) => ({ caseStudy: { sections: [{ heading: "x", text: t }] } })],
    ["fact label", 40, (t) => ({ caseStudy: { facts: [{ label: t, value: "x" }] } })],
    ["fact value", 120, (t) => ({ caseStudy: { facts: [{ label: "x", value: t }] } })],
  ])("limits a %s to %i characters", (_name, max, fields) => {
    expect(parse(fields(a(max))).success).toBe(true);
    expect(errorOf(fields(a(max + 1)))).toContain(`max ${max} characters`);
  });

  test("names the row and the missing part, counting the empty rows above it", () => {
    const steps = [step(0), { title: "", text: "" }, { title: "Only a title", text: " " }];
    expect(errorOf({ caseStudy: { steps } })).toBe("Case study step 3: text is missing");
    expect(errorOf({ challenges: [{ ...challenge(0), impact: "" }] })).toBe("Challenge 1: impact is missing");
    expect(errorOf({ technicalDecisions: [{ title: "T" }] })).toBe("Technical decision 1: context is missing");
  });

  test("drops rows that are completely empty", () => {
    const result = parse({
      caseStudy: { facts: [{ label: " ", value: "" }] },
      technicalDecisions: [{ title: "", context: "", decision: "", consequences: [] }],
    });
    expect(result).toMatchObject({ success: true, data: { caseStudy: { facts: [] }, technicalDecisions: [] } });
  });

  test("refuses a loop, a status or an id it does not know", () => {
    expect(errorOf({ loopKey: "snake" })).toBe("Loop is not one of the choices");
    expect(parse({ publicationStatus: "live" }).success).toBe(false);
    expect(parse({ skillIds: ["abcdefghijkl"] }).success).toBe(false);
  });
});

describe("database id", () => {
  test("is 24 hex characters", () => {
    expect(objectIdSchema.safeParse(ID).success).toBe(true);
    for (const value of ["", "abcdefghijkl", `${ID}0`, null, 1, undefined]) {
      expect(objectIdSchema.safeParse(value).success).toBe(false);
    }
  });
});

describe("award score", () => {
  const schema = z.object(scoreFields).superRefine(checkScore);

  test.each([{}, { scoreValue: null, scoreMax: null }, { scoreValue: 0, scoreMax: 1 }, { scoreValue: 10, scoreMax: 10 }])(
    "accepts %j",
    (value) => {
      expect(schema.safeParse(value).success).toBe(true);
    }
  );

  test.each([
    { scoreValue: 1 },
    { scoreMax: 1 },
    { scoreValue: 1, scoreMax: null },
    { scoreValue: null, scoreMax: 1 },
    { scoreValue: 11, scoreMax: 10 },
    { scoreValue: 1.5, scoreMax: 10 },
    { scoreValue: -1, scoreMax: 10 },
    { scoreValue: 0, scoreMax: 0 },
    { scoreValue: 1, scoreMax: 1_000_001 },
  ])("refuses %j", (value) => {
    expect(schema.safeParse(value).success).toBe(false);
  });
});

describe("timeline year", () => {
  test.each([["2000", 2000], ["2100", 2100], [" 2027 ", 2027], ["", null]])("reads %j", (raw, year) => {
    expect(timelineYearSchema.parse(raw)).toBe(year);
  });

  test.each(["1999", "2101", "27", "02027", "2027.5", "next year", null])("refuses %j", (raw) => {
    expect(timelineYearSchema.safeParse(raw).success).toBe(false);
  });
});
