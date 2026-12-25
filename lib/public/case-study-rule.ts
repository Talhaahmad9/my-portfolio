interface CaseStudySources {
  publicationStatus?: string;
  slug?: string;
  caseStudy?: { lead?: string; steps?: unknown[]; sections?: unknown[] };
}

/** The one rule for the Work link, the page and the sitemap. */
export function hasCaseStudy({ publicationStatus, slug, caseStudy }: CaseStudySources): boolean {
  return (
    publicationStatus === "published" &&
    Boolean(slug?.trim()) &&
    Boolean(caseStudy?.lead?.trim()) &&
    Boolean(caseStudy?.steps?.length || caseStudy?.sections?.length)
  );
}
