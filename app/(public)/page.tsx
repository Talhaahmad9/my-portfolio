// Server Component — no "use client" directive here.
import type { Metadata } from "next";
import { PERSON, SITE_URL, toJsonLd } from "@/lib/json-ld";
import { siteOpenGraph } from "@/lib/public/share-image";
import HeroSection   from "@/components/hero/hero-section";
import AboutSection  from "@/components/about/about-section";
import CoursesSection from "@/components/about/courses-section";
import WorkSection   from "@/components/projects/work-section";
import RecognitionSection from "@/components/recognition/recognition-section";
import ContactSection from "@/components/contact/contact-section";

import TimelineSection from "@/components/timeline/timeline-section";

import { getCanonicalSiteSettings, getCanonicalSiteSeo } from "@/lib/public/site-settings";
import { getPublishedProjectsForPublic } from "@/lib/public/projects";
import { getPublishedAwardsForPublic } from "@/lib/public/awards";
import { getPublishedCertificationsForPublic } from "@/lib/public/certifications";
import { getPublishedSkillsForPublic } from "@/lib/public/skills";
import { getPublicTimeline } from "@/lib/public/timeline";

import SplashCursor from "@/components/effects/splash-cursor";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getCanonicalSiteSeo();
  return {
    alternates: { canonical: SITE_URL },
    openGraph: { ...siteOpenGraph(seo), url: SITE_URL },
  };
}

export default async function Home() {
  const projects = await getPublishedProjectsForPublic();
  const awards = await getPublishedAwardsForPublic();
  const certifications = await getPublishedCertificationsForPublic();
  const skills = await getPublishedSkillsForPublic();
  const timeline = await getPublicTimeline();
  
  const siteContent = await getCanonicalSiteSettings();

  const defaultTypewriterStrings = [
    siteContent.hero.title,
    "Next.js Developer",
    "Frontend Developer",
    "Backend Developer",
  ];
  const heroTypewriterStrings = (
    siteContent.hero.typewriterStrings.length > 0 ? siteContent.hero.typewriterStrings : defaultTypewriterStrings
  ).filter((s, i, a) => Boolean(s) && a.indexOf(s) === i);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...PERSON,
        "name": siteContent.identity.fullName || "Talha Ahmad",
        "jobTitle": siteContent.identity.headline,
        "sameAs": siteContent.socials.map((s) => s.url).filter(Boolean)
      },
      {
        "@type": "WebSite",
        "@id": "https://talhaahmad.me/#website",
        "url": "https://talhaahmad.me",
        "name": siteContent.identity.fullName,
        "publisher": {
          "@id": PERSON["@id"]
        }
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <SplashCursor />
      <main>
        <HeroSection
          greeting={siteContent.hero.greeting}
          name={siteContent.identity.fullName}
          roles={heroTypewriterStrings}
          tagline={siteContent.hero.subtitle}
          location={siteContent.identity.location}
          ctaPrimaryText={siteContent.hero.ctaPrimaryText}
          ctaPrimaryHref={siteContent.hero.ctaPrimaryHref}
          ctaSecondaryText={siteContent.hero.ctaSecondaryText}
          ctaSecondaryHref={siteContent.hero.ctaSecondaryHref}
        />
        <WorkSection projects={projects} />
        <TimelineSection {...timeline} />
        <AboutSection
          bioParagraphs={siteContent.about.bioParagraphs}
          skillNames={skills.map((skill) => skill.name)}
          projects={projects}
        />
        <RecognitionSection awards={awards} />
        <CoursesSection certifications={certifications} />
        <ContactSection email={siteContent.contact.email} socials={siteContent.socials} />
      </main>
    </>
  );
}
