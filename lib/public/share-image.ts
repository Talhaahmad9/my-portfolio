/** The default social image of every public page. */
export const SHARE_IMAGE = {
  url: "/share-image.png",
  width: 1200,
  height: 630,
  alt: "Talha Ahmad. I build web apps and AI-powered tools.",
};

/** A page's own image or the admin's. Only the share image has a known size. */
export const socialImage = (url: string | undefined, alt: string) => (!url || url === SHARE_IMAGE.url ? SHARE_IMAGE : { url, alt });
