// Rules for a certificate's two addresses. No database import, so unit tests can use it.

/** Keeps `javascript:` and other schemes out of a link. */
export const isWebAddress = (url: string) => URL.canParse(url) && ["http:", "https:"].includes(new URL(url).protocol);

/** next/image cannot show a PDF. The upload names files by their real type, so the ending is enough. */
export const isPdf = (url: string) =>
  URL.canParse(url, "https://talhaahmad.me") && new URL(url, "https://talhaahmad.me").pathname.toLowerCase().endsWith(".pdf");
