// "<" is escaped so content can never close the surrounding script tag.
export function toJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
