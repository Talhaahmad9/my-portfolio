import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import BackLink from "@/components/shared/back-link";
import ButtonLink from "@/components/shared/button-link";
import { getDownloadFilename } from "@/lib/getDownloadFilename";
import { PERSON, toJsonLd } from "@/lib/json-ld";
import { getCvData } from "@/lib/public/cv";
import { cvDescription } from "@/lib/public/cv-description";
import { projectLink } from "@/lib/public/project-link";
import { scoreCase } from "@/lib/public/recognition";
import { socialImage } from "@/lib/public/share-image";
import { dropAsterisks } from "@/lib/public/tool-links";

export async function generateMetadata(): Promise<Metadata> {
  let title = "Resume | Talha Ahmad";
  let description =
    "The resume of Talha Ahmad.";
  let noIndex = false;
  let ogImageUrl: string | undefined;

  try {
    const data = await getCvData();
    title = `Resume | ${data.siteContent.identity.fullName}`;
    description = cvDescription(data.siteContent.identity);
    noIndex = data.seo.noIndex;
    ogImageUrl = data.seo.ogImageUrl;
  } catch (error) {
    console.error("Failed to load resume metadata:", error);
  }

  const siteOrigin = "https://talhaahmad.me";
  const image = socialImage(ogImageUrl, title);

  return {
    title,
    description,
    metadataBase: new URL(siteOrigin),
    alternates: {
      canonical: `${siteOrigin}/cv`,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      type: "profile",
      locale: "en_US",
      url: `${siteOrigin}/cv`,
      title,
      description,
      siteName: "Talha Ahmad Portfolio",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

const LINK = "inline-block min-h-11 py-[9px] text-orange underline underline-offset-4 hover:text-text";
const NAME = "font-[650] text-text";
// A row is never split across printed pages.
const ROW = "break-inside-avoid border-t border-hairline py-4 first-of-type:border-t-0";
const DATED = `${ROW} grid grid-cols-[170px_minmax(0,1fr)] gap-x-6 max-[521px]:grid-cols-1`;

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hairline pt-8 pb-4">
      <h2 className="mb-2 break-after-avoid text-[26px] leading-tight font-extrabold text-text">{title}</h2>
      {children}
    </section>
  );
}

function Highlights({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export default async function CvPage() {
  const { siteContent, experience, skillGroups, selectedProjects, awards, certifications, resume } = await getCvData();
  const { identity, contact, socials, about, hero } = siteContent;
  // The hero subtitle repeats the bio, so it only stands in for a missing one.
  const summary = about.bioParagraphs.length > 0 ? about.bioParagraphs.map(dropAsterisks) : [hero.subtitle].filter(Boolean);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "mainEntity": {
      ...PERSON,
      "name": identity.fullName || "Talha Ahmad",
      "jobTitle": identity.headline,
      "sameAs": socials.map((s) => s.url).filter(Boolean)
    }
  };

  return (
    <main data-resume className="min-h-screen px-gutter pt-28 pb-section text-body break-words text-text-soft print:min-h-0 print:p-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
      />
      <div className="mx-auto max-w-[1000px]">
        <BackLink href="/">Back to home</BackLink>

        <div className="break-inside-avoid pb-8">
          <h1 className="text-headline text-balance text-text">{identity.fullName}</h1>
          <p className="mt-3 text-lead text-text">{identity.headline}</p>
          <p className="mt-1">{identity.location}</p>
          <div className="flex flex-wrap gap-x-6">
            <a href={`mailto:${contact.email}`} className={`${LINK} break-all`}>
              {contact.email}
            </a>
            {socials.map((social) => (
              <a key={social.platform} href={social.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                {social.label || social.platform}
              </a>
            ))}
          </div>
          {resume?.fileUrl && (
            <ButtonLink
              href="/api/resume/download"
              variant="solid"
              target="_blank"
              rel="noopener noreferrer"
              download={getDownloadFilename(resume.label, resume.fileUrl)}
              className="mt-4 print:hidden"
            >
              Download the PDF
            </ButtonLink>
          )}
        </div>

        {summary.length > 0 && (
          <Part title="Summary">
            {summary.map((paragraph, index) => (
              <p key={index} className="mb-3 max-w-[62ch]">
                {paragraph}
              </p>
            ))}
          </Part>
        )}

        {experience.roles.length > 0 && (
          <Part title="Experience">
            {experience.roles.map((role) => (
              <div key={role.id} className={DATED}>
                <p>{role.periodText}</p>
                <div>
                  <h3 className={NAME}>{role.roleTitle}</h3>
                  <p className="text-text">{[role.organization, role.location].filter(Boolean).join(", ")}</p>
                  <p className="mt-2 max-w-[62ch]">{role.summary}</p>
                  <Highlights items={role.highlights} />
                </div>
              </div>
            ))}
          </Part>
        )}

        {selectedProjects.length > 0 && (
          <Part title="Projects">
            <ul>
              {selectedProjects.map((project) => {
                const link = projectLink(project);
                return (
                  <li key={project.id} className={ROW}>
                    <h3 className={NAME}>{project.title}</h3>
                    <p className="max-w-[62ch]">{project.description}</p>
                    {project.technologies.length > 0 && <p className="text-text-muted">{project.technologies.join(", ")}</p>}
                    {link && (
                      <Link href={link.href} className={LINK}>
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </Part>
        )}

        {awards.length > 0 && (
          <Part title="Recognition">
            <ul>
              {awards.map((award) => {
                const result = scoreCase(award);
                const score = result.kind === "dots" ? `${result.value} of ${result.max}` : result.kind === "text" ? result.text : "";
                return (
                  <li key={award.id} className={ROW}>
                    <h3 className="inline font-[650] text-text">{award.title}</h3>
                    {[award.eventLabel, award.storedPlacement, score].filter(Boolean).map((fact) => ` · ${fact}`)}
                  </li>
                );
              })}
            </ul>
          </Part>
        )}

        {experience.education.length > 0 && (
          <Part title="Education">
            {experience.education.map((school) => (
              <div key={school.id} className={DATED}>
                <p>{school.periodText}</p>
                <div>
                  <h3 className={NAME}>{[school.degree, school.field].filter(Boolean).join(" in ")}</h3>
                  <p className="text-text">{[school.institution, school.location].filter(Boolean).join(", ")}</p>
                  {school.summary && <p className="mt-2 max-w-[62ch]">{school.summary}</p>}
                  <Highlights items={school.highlights} />
                </div>
              </div>
            ))}
          </Part>
        )}

        {skillGroups.length > 0 && (
          <Part title="Skills">
            <dl>
              {skillGroups.map((group) => (
                <div key={group.category} className={DATED}>
                  <dt className={`${NAME} first-letter:uppercase`}>{group.category}</dt>
                  <dd>{group.skills.map((skill) => skill.name).join(", ")}</dd>
                </div>
              ))}
            </dl>
          </Part>
        )}

        {certifications.length > 0 && (
          <Part title="Courses">
            <ul>
              {certifications.map((course) => (
                <li key={course.id} className={ROW}>
                  <h3>
                    <Link href={`/certificates/${course.publicId}`} className={`${LINK} font-[650]`}>
                      {course.name}
                    </Link>
                  </h3>
                  <p>{course.issuer}</p>
                </li>
              ))}
            </ul>
          </Part>
        )}
      </div>
    </main>
  );
}
