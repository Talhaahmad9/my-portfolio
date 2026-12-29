import { describe, expect, test } from "vitest";
import { dropAsterisks, linkToolsAndProjects, projectSentence, splitAccent, toolSentence } from "@/lib/public/tool-links";

describe("linkToolsAndProjects", () => {
  const { tools, projects } = linkToolsAndProjects(
    ["TypeScript", "Next.js", "Rust"],
    [
      { title: "Market Mayhem", technologies: ["Next.js"] },
      { title: "Stow", technologies: [] },
      { title: "Vestra", technologies: ["Next.js", "TypeScript", "Hidden"] },
    ],
  );

  test("shows only tools a project uses, in their own order", () => {
    expect(tools).toEqual([
      { name: "TypeScript", projects: ["Vestra"] },
      { name: "Next.js", projects: ["Market Mayhem", "Vestra"] },
    ]);
  });

  test("shows only projects with a tool, and only listed tools", () => {
    expect(projects).toEqual([
      { title: "Market Mayhem", tools: ["Next.js"] },
      { title: "Vestra", tools: ["TypeScript", "Next.js"] },
    ]);
  });

  test("names the link both ways", () => {
    expect(toolSentence(tools[1]!)).toBe("Next.js: Market Mayhem, Vestra.");
    expect(projectSentence(projects[1]!)).toBe("Vestra uses TypeScript, Next.js.");
  });
});

describe("asterisks", () => {
  test.each([
    ["none", "I build apps.", "I build apps.", []],
    ["one", "5 * 3 apps.", "5 * 3 apps.", []],
    ["a pair", "I build *web apps*.", "I build web apps.", ["web apps"]],
    ["two pairs", "*Web* and *AI* apps.", "Web and AI apps.", ["Web", "AI"]],
  ])("%s", (_name, text, plain, accented) => {
    expect(splitAccent(text).filter((part) => part.accent).map((part) => part.text)).toEqual(accented);
    expect(dropAsterisks(text)).toBe(plain);
  });
});
