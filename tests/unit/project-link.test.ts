import { describe, expect, test } from "vitest";
import { projectLink } from "@/lib/public/project-link";

const github = "https://github.com/Talhaahmad9/stow";
const pypi = "https://pypi.org/project/llm-project-generator/";

describe("projectLink", () => {
  test("prefers the case study", () => {
    expect(projectLink({ caseStudyUrl: "/projects/a", githubUrl: github })).toEqual({ href: "/projects/a", label: "Read how it works" });
  });

  test("finds a PyPI address in either saved URL", () => {
    expect(projectLink({ githubUrl: github, liveUrl: pypi })).toEqual({ href: pypi, label: "Open it on PyPI" });
    expect(projectLink({ githubUrl: pypi })).toEqual({ href: pypi, label: "Open it on PyPI" });
  });

  test("never links a live site", () => {
    expect(projectLink({ liveUrl: "https://example.com" })).toBeUndefined();
    expect(projectLink({ liveUrl: "https://example.com/pypi.org", githubUrl: github })).toEqual({ href: github, label: "Open it on GitHub" });
  });
});
