export interface ProjectLink {
  href: string;
  label: string;
}

interface LinkSources {
  caseStudyUrl?: string;
  githubUrl?: string;
  liveUrl?: string;
}

const isPyPi = (url: string) => URL.canParse(url) && new URL(url).hostname === "pypi.org";

/** The one link a project gets in the Work list. A live site is never linked. */
export function projectLink({ caseStudyUrl, githubUrl, liveUrl }: LinkSources): ProjectLink | undefined {
  if (caseStudyUrl) return { href: caseStudyUrl, label: "Read how it works" };
  const pypi = [githubUrl, liveUrl].find((url): url is string => Boolean(url) && isPyPi(url!));
  if (pypi) return { href: pypi, label: "Open it on PyPI" };
  return githubUrl ? { href: githubUrl, label: "Open it on GitHub" } : undefined;
}
