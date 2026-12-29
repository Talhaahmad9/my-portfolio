import "server-only";
import { connectDB } from "@/lib/db/mongo";
import { ProjectModel, IProject, ICaseStudy } from "@/lib/db/models/Project";
import { hasCaseStudy } from "@/lib/public/case-study-rule";
import { getCanonicalSiteSeo } from "@/lib/public/site-settings";

export interface PublicCaseStudyViewModel {
  title: string;
  slug: string;
  shortDescription: string;
  githubUrl?: string;
  /** Missing when the project is published but fails the case study rule. */
  caseStudy?: ICaseStudy;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string[];
    noIndex: boolean;
    ogImageUrl: string;
  };
}

/** `null` for an unknown or unpublished slug. */
export async function getPublicCaseStudyBySlug(slug: string): Promise<PublicCaseStudyViewModel | null> {
  if (!slug || !slug.trim()) return null;

  await connectDB();

  const doc = (await ProjectModel.findOne({
    slug: slug.trim().toLowerCase(),
    publicationStatus: "published",
  }).lean()) as unknown as IProject | null;

  if (!doc) return null;

  const siteSeo = await getCanonicalSiteSeo();
  const shortDescription = doc.shortDescription || "";

  return {
    title: doc.title,
    slug: doc.slug || slug,
    shortDescription,
    githubUrl: doc.githubUrl || undefined,
    caseStudy: hasCaseStudy(doc) ? doc.caseStudy : undefined,
    seo: {
      metaTitle: doc.seo?.metaTitle || `${doc.title} — Case Study | Talha Ahmad`,
      metaDescription: doc.seo?.metaDescription || shortDescription,
      keywords: doc.seo?.keywords || [],
      noIndex: siteSeo.noIndex,
      ogImageUrl: doc.bannerUrl || doc.thumbnailUrl || doc.images?.[0] || siteSeo.ogImageUrl,
    },
  };
}
