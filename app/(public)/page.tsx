// Server Component — no "use client" directive here.
import { toJsonLd } from "@/lib/json-ld";
import HeroSection   from "@/components/hero/hero-section";
import AboutSection  from "@/components/about/about-section";
import CertificationsSection from "@/components/about/certifications-section";
import WorkSection   from "@/components/projects/work-section";
import RecognitionSection from "@/components/recognition/recognition-section";
import Footer        from "@/components/contact/footer";

import TimelineSection from "@/components/timeline/timeline-section";

import { getCanonicalSiteSettings, getCanonicalSiteSeo } from "@/lib/public/site-settings";
import { getPublishedProjectsForPublic } from "@/lib/public/projects";
import { getPublishedAwardsForPublic } from "@/lib/public/awards";
import { getPublishedCertificationsForPublic } from "@/lib/public/certifications";
import { getPublishedSkillsForPublic } from "@/lib/public/skills";
import { getPublicTimeline } from "@/lib/public/timeline";

import SplashCursor from "@/components/effects/splash-cursor";

export default async function Home() {
  const projects = await getPublishedProjectsForPublic();
  const awards = await getPublishedAwardsForPublic();
  const certifications = await getPublishedCertificationsForPublic();
  const skills = await getPublishedSkillsForPublic();
  const timeline = await getPublicTimeline();
  
  const siteContent = await getCanonicalSiteSettings();
  const siteSeo = await getCanonicalSiteSeo();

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
        "@type": "Person",
        "@id": "https://talhaahmad.me/#person",
        "name": siteContent.identity.fullName || "Talha Ahmad",
        "url": "https://talhaahmad.me",
        "jobTitle": siteContent.identity.headline,
        "sameAs": siteContent.socials.map((s) => s.url).filter(Boolean)
      },
      {
        "@type": "WebSite",
        "@id": "https://talhaahmad.me/#website",
        "url": "https://talhaahmad.me",
        "name": siteSeo.title,
        "publisher": {
          "@id": "https://talhaahmad.me/#person"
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
        <CertificationsSection certifications={certifications} />
        <Footer
          email={siteContent.contact.email}
          socials={siteContent.socials}
          copyrightText={siteContent.footer.copyrightText}
        />
      </main>
    </>
  );
}
