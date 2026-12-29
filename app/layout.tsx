import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

import { SHARE_IMAGE, socialImage } from "@/lib/public/share-image";
import { getCanonicalSiteSeo } from "@/lib/public/site-settings";

export async function generateMetadata(): Promise<Metadata> {
  let seo: {
    title: string;
    description: string;
    ogImageUrl: string;
    noIndex: boolean;
    canonicalUrl: string;
  } = {
    title: "Talha Ahmad | Full-Stack Developer",
    description: "Full-Stack Developer building high-performance web applications and production-grade AI systems.",
    ogImageUrl: SHARE_IMAGE.url,
    noIndex: false,
    canonicalUrl: "https://talhaahmad.me",
  };

  try {
    seo = await getCanonicalSiteSeo();
  } catch (error) {
    console.error("Failed to load canonical SEO settings for root metadata:", error);
  }

  const image = socialImage(seo.ogImageUrl, seo.title);

  return {
    title: seo.title,
    description: seo.description,
    metadataBase: new URL(seo.canonicalUrl),
    alternates: {
      canonical: seo.canonicalUrl,
    },
    robots: seo.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    verification: {
      google: "76_987pdZ9u8OKA3pi0fkXpOklT-QRGBv0msa2sQ8VY",
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: seo.canonicalUrl,
      siteName: "Talha Ahmad",
      title: seo.title,
      description: seo.description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [image],
    },
  };
}

// ─── Root Layout ──────────────────────────────────────────────────────────────
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="motion-safe:scroll-smooth">
      <body className="relative overflow-x-hidden bg-[#0d1117] text-white antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
