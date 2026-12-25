import type { Metadata } from "next";
import { toJsonLd } from "@/lib/json-ld";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import CaseStudy from "@/components/projects/case-study";
import { getPublicCaseStudyBySlug } from "@/lib/public/project-case-study";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const caseStudy = await getPublicCaseStudyBySlug(slug);

  if (!caseStudy) {
    return {
      title: "Project Not Found | Talha Ahmad",
      robots: { index: false, follow: false },
    };
  }

  const siteOrigin = "https://talhaahmad.me";
  const canonicalUrl = `${siteOrigin}/projects/${caseStudy.slug}`;

  return {
    title: caseStudy.seo.metaTitle,
    description: caseStudy.seo.metaDescription,
    keywords: caseStudy.seo.keywords,
    metadataBase: new URL(siteOrigin),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: caseStudy.seo.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: canonicalUrl,
      title: caseStudy.seo.metaTitle,
      description: caseStudy.seo.metaDescription,
      siteName: "Talha Ahmad Portfolio",
      images: caseStudy.seo.ogImageUrl
        ? [
            {
              url: caseStudy.seo.ogImageUrl,
              alt: caseStudy.title,
            },
          ]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: caseStudy.seo.metaTitle,
      description: caseStudy.seo.metaDescription,
      images: caseStudy.seo.ogImageUrl ? [caseStudy.seo.ogImageUrl] : undefined,
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const project = await getPublicCaseStudyBySlug(slug);

  if (!project) notFound();
  if (!project.caseStudy) redirect("/#work");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "name": project.title,
    "description": project.shortDescription,
    "url": `https://talhaahmad.me/projects/${project.slug}`,
    "author": {
      "@type": "Person",
      "name": "Talha Ahmad"
    }
  };

  return (
    <main className="mx-auto min-h-screen max-w-[800px] px-[clamp(20px,4vw,56px)] pt-28 pb-section">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <Link href="/#work" className="mb-6 inline-block min-h-11 py-[9px] font-[650] text-orange underline underline-offset-4 hover:text-text">
        ← Back to Work
      </Link>
      <CaseStudy as="h1" title={project.title} caseStudy={project.caseStudy} githubUrl={project.githubUrl} />
    </main>
  );
}
