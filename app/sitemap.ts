import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/json-ld";
import { getPublishedProjectsForPublic } from "@/lib/public/projects";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // No lastModified here: there is no true date for these two.
  const staticRoutes: MetadataRoute.Sitemap = [{ url: SITE_URL }, { url: `${SITE_URL}/cv` }];

  try {
    const projects = await getPublishedProjectsForPublic();
    const caseStudyRoutes: MetadataRoute.Sitemap = projects
      .filter((p) => p.caseStudyUrl)
      .map((p) => ({ url: `${SITE_URL}${p.caseStudyUrl}`, lastModified: p.updatedAt }));

    return [...staticRoutes, ...caseStudyRoutes];
  } catch (error) {
    console.error("Failed to generate project sitemap entries:", error);
    return staticRoutes;
  }
}
