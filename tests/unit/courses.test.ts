import { describe, expect, test } from "vitest";
import { coursesSentence, shortCourseName, type Course } from "@/lib/public/courses";

const course = (name: string, issuer = "Udemy", shortName?: string): Course => ({ publicId: name, name, issuer, shortName });
const read = (courses: Course[]) =>
  coursesSentence(courses)
    .map((part) => (typeof part === "string" ? part : part.label))
    .join("");

describe("short name", () => {
  test.each([
    ["React – The Complete Guide", "React"],
    ["CSS - The Complete Guide", "CSS"],
    ["TypeScript (2026)", "TypeScript"],
    ["Full-stack web development", "Full-stack web development"],
  ])("cuts %s", (name, short) => {
    expect(shortCourseName({ name })).toBe(short);
  });

  test("uses the stored one first", () => {
    expect(shortCourseName({ name: "React – The Complete Guide", shortName: "React 19" })).toBe("React 19");
  });
});

describe("sentence", () => {
  test("is empty with no courses", () => {
    expect(coursesSentence([])).toEqual([]);
  });

  test("reads one, two and four", () => {
    expect(read([course("React")])).toBe("One course on Udemy: React.");
    expect(read([course("React"), course("CSS")])).toBe("Two on Udemy: React and CSS.");
    expect(read([course("React"), course("CSS"), course("TypeScript"), course("Web (x)", "Udemy", "web")])).toBe(
      "Four on Udemy: React, CSS, TypeScript and web."
    );
  });

  test("uses digits over ten", () => {
    expect(read(Array.from({ length: 11 }, (_, i) => course(`C${i}`)))).toMatch(/^11 on Udemy: C0, .*C9 and C10\.$/);
  });

  test("names each issuer when they differ", () => {
    expect(read([course("React"), course("CSS", "Coursera"), course("Go")])).toBe(
      "Three courses: React (Udemy), CSS (Coursera) and Go (Udemy)."
    );
  });

  test("links by publicId", () => {
    expect(coursesSentence([course("React")])[1]).toEqual({ publicId: "React", label: "React" });
  });
});
