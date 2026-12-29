import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import BackLink from "@/components/shared/back-link";
import ButtonLink from "@/components/shared/button-link";
import { notFoundMetadata } from "@/components/shared/not-found";
import { SITE_URL } from "@/lib/json-ld";
import { isPdf, isWebAddress } from "@/lib/public/certificate-links";
import { getPublishedCertificateByPublicId } from "@/lib/public/certifications";
import { socialImage } from "@/lib/public/share-image";
import { getCanonicalSiteSeo } from "@/lib/public/site-settings";

interface CertificatePageProps {
  params: Promise<{
    publicId: string;
  }>;
}

const LINK = "inline-block min-h-11 py-[9px] text-orange underline underline-offset-4 hover:text-text";

const issueDay = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: CertificatePageProps): Promise<Metadata> {
  const { publicId } = await params;
  const certificate = await getPublishedCertificateByPublicId(publicId);

  if (!certificate) return notFoundMetadata;

  const title = `${certificate.name} | Certificate`;
  const description = `${certificate.name} issued by ${certificate.issuer}`;

  // A PDF is no picture, so it gets the site's image.
  const image = isPdf(certificate.mediaUrl)
    ? socialImage((await getCanonicalSiteSeo()).ogImageUrl, title)
    : { url: certificate.mediaUrl, alt: certificate.name };

  const url = `${SITE_URL}/certificates/${publicId}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: {
      index: false,
      follow: false,
    },
    openGraph: {
      url,
      title,
      description,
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

export default async function CertificatePage({ params }: CertificatePageProps) {
  const { publicId } = await params;
  const certificate = await getPublishedCertificateByPublicId(publicId);

  if (!certificate) {
    notFound();
  }

  const { name, issuer, issueDate, description, mediaUrl, credentialUrl } = certificate;
  const pdf = isPdf(mediaUrl);

  return (
    <main className="min-h-screen px-gutter pt-28 pb-section text-body break-words text-text-soft">
      <div className="mx-auto max-w-[800px]">
        <BackLink href="/#certifications">Back to Courses</BackLink>
        <h1 className="text-title text-balance text-text">{name}</h1>
        <p className="mt-3 text-lead text-text">
          Issued by {issuer}
          {issueDate && `, ${issueDay.format(new Date(issueDate))}`}
        </p>
        {description && <p className="mt-4 max-w-[62ch] whitespace-pre-line">{description}</p>}

        {pdf ? (
          <ButtonLink href={mediaUrl} variant="solid" target="_blank" rel="noopener noreferrer" className="mt-8">
            Open the certificate (PDF)
          </ButtonLink>
        ) : (
          // The box has its size before the picture arrives, so nothing shifts.
          <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-card border border-frame bg-canvas">
            <Image src={mediaUrl} alt={name} fill sizes="(max-width: 800px) 100vw, 800px" className="object-contain" priority />
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-x-6">
          {!pdf && (
            <a href={mediaUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              Open the full image
            </a>
          )}
          {credentialUrl && isWebAddress(credentialUrl) && (
            <a href={credentialUrl} target="_blank" rel="noopener noreferrer" className={LINK}>
              Check it with {issuer}
            </a>
          )}
        </div>
      </div>
    </main>
  );
}
