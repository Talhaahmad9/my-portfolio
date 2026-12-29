export const SITE_URL = "https://talhaahmad.me";

/** The one identity every page's markup names. */
export const PERSON = { "@type": "Person", "@id": `${SITE_URL}/#person`, url: SITE_URL };

// "<" is escaped so content can never close the surrounding script tag.
export function toJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
