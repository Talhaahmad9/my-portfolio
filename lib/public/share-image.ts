/** The default social image of every public page. */
export const SHARE_IMAGE = {
  url: "/share-image.png",
  width: 1200,
  height: 630,
  alt: "Talha Ahmad. I build web apps and AI-powered tools.",
};

/** A page's own image or the admin's. Only the share image has a known size. */
export const socialImage = (url: string | undefined, alt: string) => (!url || url === SHARE_IMAGE.url ? SHARE_IMAGE : { url, alt });

/** The site's own Open Graph values. No `url`: only the home page may claim the home address. */
export const siteOpenGraph = (seo: { title: string; description: string; ogImageUrl: string }) => ({
  type: "website" as const,
  locale: "en_US",
  siteName: "Talha Ahmad",
  title: seo.title,
  description: seo.description,
  images: [socialImage(seo.ogImageUrl, seo.title)],
});
